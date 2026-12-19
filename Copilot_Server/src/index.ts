// this file is used to start the BMP MCP server
import "dotenv/config";

import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";

import { createMcpServer } from "./mcp/server.js";



// 1. Create MCP Handler
const handler = createMcpHandler(() => {
  return createMcpServer();
});

// 2. Create Express application
const app = createMcpExpressApp();

// 3. Connect MCP Handler to Express
const nodeHandler = toNodeHandler(handler);

app.all("/mcp", (req, res) => {
  void nodeHandler(req, res, req.body);
});

// 4. Start MCP Server
const PORT = Number(process.env.MCP_PORT ?? 4100);

app.listen(PORT, "127.0.0.1", () => {
  console.log(`BMP MCP Server running on port ${PORT}`);
  console.log(`MCP Endpoint: http://127.0.0.1:${PORT}/mcp`);
});
