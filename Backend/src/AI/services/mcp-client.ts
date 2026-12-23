
import {Client,StreamableHTTPClientTransport} from "@modelcontextprotocol/client";
import "dotenv/config"

const MCP_SERVER_URL = process.env.MCP_SERVER_URL ?? "";

export const executeMcpTool = async (toolName: string, args: Record<string, unknown>,token: string) => {
  const client = new Client({
    name: "bmp-ai-client",
    version: "1.0.0",
  });

  const transport = new StreamableHTTPClientTransport(
    new URL(MCP_SERVER_URL),
    {
      requestInit: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    }
  );

  try {
    await client.connect(transport);

    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });

    return result;

  } finally {
    await client.close();
  }
};
