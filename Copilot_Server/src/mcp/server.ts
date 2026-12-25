//this file is used to create the MCP server
import { McpServer } from "@modelcontextprotocol/server";
import { registerHealthTool } from "./tools/health.tool.js";

// tools
import { registerProjectTool } from "./tools/project.tool.js";
import { taskTools } from "./tools/task.tool.js";
import { ticketTools } from "./tools/ticket.tool.js";
import { userTools } from "./tools/user.tool.js";

export function createMcpServer(token: string): McpServer {
    const server = new McpServer({
        name: "bmp-copilot-mcp-server",
        version: "1.0.0",
    });

    // Register health tool
    registerHealthTool(server);
    registerProjectTool(server, token);
    taskTools(server, token);
    ticketTools(server, token);
    userTools(server, token);
   

    return server
}


