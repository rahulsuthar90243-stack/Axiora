import { projectTools } from "./project.tools.ts";
import { taskTools } from "./task.tool.ts";
import { ticketTools } from "./ticket.tool.ts";
import { userTools } from "./user.tool.ts";

export const allTools = [
 ...projectTools,
 ...taskTools,
 ...ticketTools,
 ...userTools
]