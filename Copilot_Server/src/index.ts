
import "dotenv/config";

import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import cookieParser from "cookie-parser";

import { createMcpServer } from "./mcp/server.js";

// 1. Create MCP Handler
const handler = createMcpHandler((ctx) => {
  const authorization = ctx.requestInfo?.headers.get("authorization") ?? " ";

  const token = authorization.startsWith("Bearer ")
  ? authorization.slice(7)
  : "";

  return createMcpServer(token);
});

// 2. Create Express application
const HOST = process.env.HOST ?? "0.0.0.0";
const PORT = Number(process.env.PORT ?? process.env.MCP_PORT ?? 4100);

const app = createMcpExpressApp({ host: HOST });

app.use(cookieParser());

app.get("/internal/auth-check", async (req, res) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      return res.status(401).json({
        message: "JWT token not received",
      });
    }

    // Ask BMP Backend to verify this user's JWT
    const response = await fetch(
      `${process.env.BMP_BACKEND_URL}/auth-check`,
      {
        method: "GET",
        headers: {
          Authorization: authorization,
        },
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      message: "Authentication verification failed",
    });
  }
});

// 3. Temporary authentication test
app.get("/auth", (req, res) => {
  const token = req.cookies?.token;

  res.json({
    cookieReceived: Boolean(token),
    message: token
      ? "JWT Cookie received successfully"
      : "JWT Cookie not received",
  });
});

// 4. Connect MCP Handler to Express
const nodeHandler = toNodeHandler(handler);

app.all("/mcp", (req, res) => {
  void nodeHandler(req, res, req.body);
});

// 5. Start MCP Server
app.listen(PORT, HOST, () => {
  console.log(`BMP MCP Server running on http://${HOST}:${PORT}`);
  console.log(`MCP Endpoint: http://${HOST}:${PORT}/mcp`);
});
