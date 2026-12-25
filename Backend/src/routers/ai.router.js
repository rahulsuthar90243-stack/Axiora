import { Router } from "express";
import { chatWithAI } from "../controllers/ai.controller.js";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js"
import { getAIChatHistory } from "../controllers/ai.controller.js";
import { deleteChatHistory } from "../controllers/ai.controller.js";

const router = Router();

router.post("/ai-chat",
    authMiddleware,
    chatWithAI
);

router.get("/ai-chat/history", 
    authMiddleware,
    getAIChatHistory
)

router.post("/delete-chat/:chatId", 
    authMiddleware,
    deleteChatHistory
)

export default router;
