import { askGemini } from "../AI/gemini.ts";
import { AiChat } from "../models/aiChat.model.js";
import mongoose from "mongoose";

export const chatWithAI = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    const userId = req.user.id;
    let chat = null;
    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      chat = await AiChat.findOne({ _id: conversationId, userId });
      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }
    }

    const token = req.cookies.token;
    const history = (chat?.messages ?? []).map(({ role, text }) => ({
      role,
      text,
    }));
    const { reply, ui } = await askGemini(message.trim(), token, history);
    const newMessages = [
      { role: "user", text: message.trim() },
      { role: "assistant", text: reply || "No reply", ui },
    ];

    if (chat) {
      chat.messages.push(...newMessages);
      await chat.save();
    } else {
      chat = await AiChat.create({
        userId,
        title: message.trim().slice(0, 40),
        messages: newMessages,
      });
    }

    return res.status(200).json({
      success: true,
      reply,
      ui,
      chatId: chat._id,
    });

  } catch (error) {
    console.error("AI Chat Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI response failed",
    });
  }
};



export const getAIChatHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const chats = await AiChat.find({ userId })
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: chats,
    });
  } catch (error) {
    console.error("AI History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch AI chat history",
    });
  }
};


export const deleteChatHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const chatId =
      req.params?.chatId ||
      req.params?.id ||
      req.params?.conversationId ||
      req.body?.conversationId;

    if (chatId) {
      if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      const deletedChat = await AiChat.findOneAndDelete({
        _id: chatId,
        userId,
      });

      if (!deletedChat) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Chat history deleted successfully",
        deletedCount: 1,
        chatId: deletedChat._id,
      });
    }

    const result = await AiChat.deleteMany({ userId });

    return res.status(200).json({
      success: true,
      message: "Chat history deleted successfully",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("AI Delete History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete AI chat history",
    });
  }
};