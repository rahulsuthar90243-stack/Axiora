//this file is used to register the health tool for the MCP server
import * as z from "zod/v4";
import type { McpServer } from "@modelcontextprotocol/server";

export function registerHealthTool(server: McpServer) {
  server.registerTool(
    "health_check",
    {
      title: "MCP Server Health Check",
      description: "Check whether the BMP MCP Server is running.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => ({
      content: [
        {
          type: "text",
          text: "BMP MCP Server is healthy!",
        },
      ],
    })
  );
}
