import { message } from "../models/message.model.js";
import { canMessageUser } from "../Utils/messagingAccess.js";

export const getMessages = async (req, res) => {
  try {
    const myId = req.user.id;
    const { otherUserId } = req.params;

    if (!(await canMessageUser(req.user, otherUserId))) {
      return res.status(403).json({ message: "You are not allowed to view this conversation." });
    }

    const conversationId = [myId, otherUserId].sort().join("_");

    const messages = await message.find({ conversationId }).sort({ createdAt: 1 });
    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};