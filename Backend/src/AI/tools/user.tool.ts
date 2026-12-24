import { Type } from "@google/genai";

export const userTools = [
  {
    name: "get_users",
    description: "Fetch available users from the authenticated user's company. Use when the admin asks about team members, employees, managers, or user information.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];
