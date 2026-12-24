import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { callBackendApi } from "../../services/backendAPI.js";

export function taskTools(server: McpServer, token: string) {
  server.registerTool(
    "get_tasks",
    {
      title: "Get Tasks",
      description: "Fetch tasks visible to the authenticated user, including their available status, priority, assignee, and due-date details. Use when the user asks about pending, overdue, or assigned tasks.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const tasks = await callBackendApi("/tasks", token);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(tasks),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch tasks from BMP Backend.",
            },
          ],
          isError: true,
        };
      }
    },
  );
}
