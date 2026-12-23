import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";
import { executeMcpTool } from "./services/mcp-client.ts";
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

// Function to send message to Gemini
export const askGemini = async (message: string, token: string) => {
  // Store complete conversation history for Gemini
  const contents: any[] = [
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  // Function Calling Loop
  for (let round = 0; round < MAX_ROUNDS; round++) {
    console.log(`Gemini Round: ${round + 1}`);

    // Step 1: Send conversation to Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents,

      config: {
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
      console.log("Final Gemini Response:", response.text);
      return response.text;
    }

    // Step 4: Execute all requested tools
    const functionResponses = [];

    for (const functionCall of functionCalls) {
      if (!functionCall.name) {
        throw new Error("Function name is missing");
      }

      console.log("Gemini Requested Tool:", functionCall.name);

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

      console.log("MCP Tool Result:", toolResult);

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
