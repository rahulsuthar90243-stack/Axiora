import express from "express";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js";
import {
  getMessages,
  getUnreadMessageCounts,
  markMessagesRead,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/messages/unread-counts",
    authMiddleware,
    getUnreadMessageCounts
);
router.get("/messages/:otherUserId",
    authMiddleware,
    getMessages
);
router.patch("/messages/:otherUserId/read",
    authMiddleware,
    markMessagesRead
);

export default router;