import { Type } from "@google/genai";

export const ticketTools = [
  {
    name: "get_tickets",
    description: "Fetch support tickets visible to the authenticated user. Use when the user asks about open, unresolved, escalated, or critical support tickets.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];
