import activityModel from "../models/activity.model.js";

const MAX_TASK_TITLE_LENGTH = 48;

const getTaskActivityDescription = ({ action, taskTitle, assigneeName }) => {
  const title = taskTitle.trim();
  const shortTitle =
    title.length > MAX_TASK_TITLE_LENGTH
      ? `${title.slice(0, MAX_TASK_TITLE_LENGTH - 3).trimEnd()}...`
      : title;
  const actionLabel = {
    created: "Created",
    updated: "Updated",
    deleted: "Deleted",
    assigned: "Assigned",
  }[action] || "Updated";
  const assignee =
    action === "assigned" && assigneeName ? ` to ${assigneeName}` : "";

  return `${actionLabel} task: ${shortTitle}${assignee}`;
};

export const logActivity = async ({
  userId,
  action,
  entityType,
  entityId,
  description,
  taskTitle,
  assigneeName,
}) => {
  try {
    await activityModel.create({
      user: userId,
      action,
      entityType,
      entityId,
      description:
        entityType === "task" && typeof taskTitle === "string" && taskTitle.trim()
          ? getTaskActivityDescription({ action, taskTitle, assigneeName })
          : description,
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};


export default logActivity;