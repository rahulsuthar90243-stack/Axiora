import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { callBackendApi } from "../../services/backendAPI.js";

export function ticketTools(server: McpServer, token: string) {
  server.registerTool(
    "get_tickets",
    {
      title: "Get Support Tickets",
      description: "Fetch support tickets visible to the authenticated user. Use when the user asks about open, unresolved, escalated, or critical support tickets.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const tickets = await callBackendApi("/tickets", token);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(tickets),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch tickets from BMP Backend.",
            },
          ],
          isError: true,
        };
      }
    },
  );
}
