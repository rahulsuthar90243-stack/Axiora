import { notification } from "../models/notification.model.js";
export const logNotification = async ({
  recipient,
  sender,
  companyId,
  title,
  message,
  type,
  entityType,
  entityId,
}) => {
  try {
    return await notification.create({
      recipient,
      sender,
      companyId,
      title,
      message,
      type,
      entityType,
      entityId,
    });
  } catch (error) {
    console.error("Notification logging failed:", error);
    return null;
  }
};

