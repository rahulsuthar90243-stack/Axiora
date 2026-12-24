import { Type } from "@google/genai";

export const taskTools = [
  {
    name: "get_tasks",
    description: "Fetch tasks visible to the authenticated user, including their available status, priority, assignee, and due-date details. Use when the user asks about pending, overdue, or assigned tasks.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];
