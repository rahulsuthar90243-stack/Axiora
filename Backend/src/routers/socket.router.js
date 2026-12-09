import express from "express";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js";
import { getMessages } from "../controllers/message.controller.js";

const router = express.Router();

router.get("/messages/:otherUserId",
    authMiddleware,
    getMessages
);

export default router;