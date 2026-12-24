
import { Type } from "@google/genai";

export const projectTools = [
  // Tool 1: Get all projects
  {
    name: "get_projects",
    description: "Fetch all projects of the authenticated BMP user.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },

  // Tool 2: Get project status
  {
    name: "get_project_status",
    description: "Fetch project statistics grouped by status. Use when the admin asks about planned, active, on-hold, completed, or cancelled projects.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },


  

  // Tool 3: Get project by ID (Example with inputSchema)
//   {
//     name: "get_project_by_id",
//     description: "Fetch a specific project using its project ID.",
//     parameters: {
//       type: Type.OBJECT,
//       properties: {
//         projectId:{
//           type: Type.STRING,
//           description: "The ID of the project to fetch.",
//         },
//       },
//       required: ["projectId"],
//     },
//   },
];
