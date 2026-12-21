//this file is used to create the MCP server

import { McpServer } from "@modelcontextprotocol/server";
import { registerHealthTool } from "./tools/health.tool.js";
import { registerProjectTool } from "./tools/project.tool.js";

export function createMcpServer(token: string): McpServer {
    const server = new McpServer({
        name: "bmp-copilot-mcp-server",
        version: "1.0.0",
    });

    // Register health tool
    registerHealthTool(server);
    registerProjectTool(server, token);

    return server
}


