import mongoose from "mongoose";
import { projectModel } from "../models/project.model.js";
import { userModel } from "../models/user.model.js";

export async function canMessageUser(sender, recipientId) {
  const senderId = sender?.id || sender?.userid || sender?._id;
  const companyId = sender?.companyId;

  if (
    !senderId ||
    !companyId ||
    !mongoose.Types.ObjectId.isValid(recipientId) ||
    String(senderId) === String(recipientId)
  ) {
    return false;
  }

  const recipient = await userModel
    .findOne({ _id: recipientId, companyId })
    .select("_id role")
    .lean();

  if (!recipient) return false;

  if (sender.role === "admin") {
    return ["manager", "employee"].includes(recipient.role);
  }

  if (
    ["manager", "employee"].includes(sender.role) &&
    recipient.role === "admin"
  ) {
    return true;
  }

  if (sender.role === "manager" && recipient.role === "employee") {
    return Boolean(
      await projectModel.exists({
        companyId,
        manager: senderId,
        members: recipient._id,
      }),
    );
  }

  if (sender.role === "employee" && recipient.role === "manager") {
    return Boolean(
      await projectModel.exists({
        companyId,
        manager: recipient._id,
        members: senderId,
      }),
    );
  }

  if (sender.role === "employee" && recipient.role === "employee") {
    const managerIds = await projectModel.distinct("manager", {
      companyId,
      members: senderId,
    });

    return managerIds.length > 0
      ? Boolean(
          await projectModel.exists({
            companyId,
            manager: { $in: managerIds },
            members: recipient._id,
          }),
        )
      : false;
  }

  return false;
}
