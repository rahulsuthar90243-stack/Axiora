import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";
import { executeMcpTool } from "./services/mcp-client.ts";
import { SYSTEM_INSTRUCTION} from "./system_instruction.ts";
import { allTools } from "./tools/index.ts";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set");
}

const ai = new GoogleGenAI({
  apiKey,
});

// Maximum number of tool execution rounds
const MAX_ROUNDS = 5;

const ENTITY_TOOL_KEYS: Record<string, string> = {
  get_tickets: "tickets",
  get_tasks: "tasks",
  get_projects: "projects",
};

function parseStructuredReply(
  rawText: string | undefined,
): { reply: string; matchedIds: string[] | null } {
  const text = (rawText ?? "").trim();
  if (!text) {
    return { reply: "", matchedIds: null };
  }

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof parsed.reply === "string" &&
      Array.isArray(parsed.matchedIds)
    ) {
      return {
        reply: parsed.reply,
        matchedIds: parsed.matchedIds.map((id: unknown) => String(id)),
      };
    }
  } catch {
    // Plain text / markdown response when no entity JSON was returned
  }

  return { reply: text, matchedIds: null };
}

function filterEntityItemsByIds(
  items: any[] | null,
  matchedIds: string[] | null,
): any[] | null {
  if (!items) return null;
  if (matchedIds === null) return items;

  const idSet = new Set(matchedIds);
  return items.filter((item) => {
    const itemId = item?._id ?? item?.id;
    return itemId !== undefined && itemId !== null && idSet.has(String(itemId));
  });
}

function getEntityItems(toolName: string, toolResult: any): any[] | null {
  const collectionKey = ENTITY_TOOL_KEYS[toolName];
  if (!collectionKey || toolResult?.isError) return null;

  const textResult = toolResult?.content?.find(
    (item: any) => item.type === "text" && typeof item.text === "string",
  )?.text;
  if (!textResult) return null;

  let payload: any;
  try {
    payload = JSON.parse(textResult);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }

  const items = Array.isArray(payload) ? payload : payload?.[collectionKey];
  return Array.isArray(items) ? items : null;
}

async function extractMatchedEntityReply(
  contents: any[],
): Promise<{ reply: string; matchedIds: string[] } | null> {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      ...contents,
      {
        role: "user",
        parts: [
          {
            text: "Convert your previous answer into JSON with a short summary in 'reply' (do not repeat every field since cards will be shown) and the exact '_id' or 'id' values of ONLY the matching items in 'matchedIds'.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          matchedIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["reply", "matchedIds"],
      },
    },
  });

  const parsed = parseStructuredReply(response.text);
  if (parsed.matchedIds === null) return null;
  return { reply: parsed.reply, matchedIds: parsed.matchedIds };
}

// Function to send message to Gemini
export const askGemini = async (
  message: string,
  token: string,
  history: { role: "user" | "assistant"; text: string }[] = [],
) => {
  const contents: any[] = [
    ...history.map(({ role, text }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text }],
    })),
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];
  let entityItems: any[] | null = null;

  // Function Calling Loop
  for (let round = 0; round < MAX_ROUNDS; round++) {
    // console.log(`Gemini Round: ${round + 1}`);

    // Step 1: Send conversation to Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents,

      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [
          {
            functionDeclarations: allTools,
          },
        ],
      },
    });

    // Step 2: Get Gemini response
    const candidate = response.candidates?.[0];

    if (!candidate?.content) {
      throw new Error("Gemini returned an empty response");
    }

    // Save Gemini response in conversation history
    contents.push(candidate.content);

    // Step 3: Check whether Gemini requested any tools
    const functionCalls = response.functionCalls ?? [];

    // If no tool is requested, return final response
    if (functionCalls.length === 0) {
      // console.log("Final Gemini Response:", response.text);
      let { reply, matchedIds } = parseStructuredReply(response.text);

      if (entityItems && entityItems.length > 0 && matchedIds === null) {
        const structured = await extractMatchedEntityReply(contents);
        if (structured) {
          reply = structured.reply;
          matchedIds = structured.matchedIds;
        }
      }

      const filteredItems = filterEntityItemsByIds(entityItems, matchedIds);

      return {
        reply,
        ui:
          filteredItems && filteredItems.length > 0
            ? { type: "cards", items: filteredItems }
            : null,
      };
    }

    // Step 4: Execute all requested tools
    const functionResponses = [];

    for (const functionCall of functionCalls) {
      if (!functionCall.name) {
        throw new Error("Function name is missing");
      }

      // console.log("Gemini Requested Tool:", functionCall.name);

      // Check supported tool
      // if (functionCall.name !== "get_projects") {
      //   throw new Error(`Unknown tool: ${functionCall.name}`);
      // }
      const allowedToolNames = new Set(allTools.map((tool) => tool.name));

      if (!allowedToolNames.has(functionCall.name)) {
        throw new Error(`Unknown tool: ${functionCall.name}`);
      }
      
      // Execute MCP tool
      const toolResult = await executeMcpTool(
        functionCall.name,
        functionCall.args ?? {},
        token,
      );

      // console.log("MCP Tool Result:", toolResult);
      entityItems = getEntityItems(functionCall.name, toolResult) ?? entityItems;

      // Prepare tool response for Gemini
      functionResponses.push({
        functionResponse: {
          name: functionCall.name,
          response: {
            result: toolResult,
          },
        },
      });
    }

    // Step 5: Send all tool results back to Gemini
    contents.push({
      role: "user",
      parts: functionResponses,
    });

    // Loop continues: Gemini gets another chance to decide
  }

  // Stop if maximum rounds are reached
  throw new Error("Maximum tool execution rounds reached");
};
