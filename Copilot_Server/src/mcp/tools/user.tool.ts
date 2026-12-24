import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { callBackendApi } from "../../services/backendAPI.js";

export function userTools(server: McpServer, token: string) {
  server.registerTool(
    "get_users",
    {
      title: "Get Company Users",
      description: "Fetch available users from the authenticated user's company. Use when the admin asks about team members, employees, managers, or user information.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const users = await callBackendApi("/users", token);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(users),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch users from BMP Backend.",
            },
          ],
          isError: true,
        };
      }
    },
  );
}
