import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { 
        type: String, 
        enum: ["user", "assistant"], 
        required: true 
    },
    text: { 
        type: String, 
        required: true 
    },
    ui: { 
        type: mongoose.Schema.Types.Mixed, 
        default: null 
    },
  },
  { _id: true, timestamps: true }
);

const aiChatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { 
        type: String, 
        default: "New Copilot Session" 
    },
    module: { 
        type: String, 
        default: "Workspace" 
    },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export const AiChat = mongoose.model("AiChat", aiChatSchema);