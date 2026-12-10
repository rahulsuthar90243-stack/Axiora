import mongoose from "mongoose";
import { message } from "../models/message.model.js";
import { canMessageUser } from "../Utils/messagingAccess.js";

export const getUnreadMessageCounts = async (req, res) => {
  try {
    const unreadBySender = await message.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(req.user.id),
          isRead: false,
        },
      },
      {
        $group: {
          _id: "$sender",
          count: { $sum: 1 },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: Object.fromEntries(
        unreadBySender.map(({ _id, count }) => [String(_id), count]),
      ),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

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

export const markMessagesRead = async (req, res) => {
  try {
    const myId = req.user.id;
    const { otherUserId } = req.params;

    if (!(await canMessageUser(req.user, otherUserId))) {
      return res.status(403).json({ message: "You are not allowed to view this conversation." });
    }

    const conversationId = [myId, otherUserId].sort().join("_");
    await message.updateMany(
      { conversationId, receiver: myId, isRead: false },
      { $set: { isRead: true } },
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};