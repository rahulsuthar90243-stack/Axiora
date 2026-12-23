import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { callBackendApi } from "../../services/backendAPI.js";

export function registerProjectTool(server: McpServer, token: string) {
  server.registerTool(
    "get_projects",
    {
      title: "Get Projects",
      description: "Fetch projects of the authenticated BMP user.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const projects = await callBackendApi("/get/project", token);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(projects),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch projects from BMP Backend.",
            },
          ],
          isError: true,
        };
      }
    },
  );

  // NEW TOOL: Get Project Status
  server.registerTool(
    "get_project_status",
    {
      title: "Project Status",
      description:
        "Fetch project statistics grouped by status. Use when the admin asks about planned, active, on-hold, completed, or cancelled projects.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const status = await callBackendApi("/api/status/card", token);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(status),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch project status from BMP Backend.",
            },
          ],
          isError: true,
        };
      }
    },
  );
}
