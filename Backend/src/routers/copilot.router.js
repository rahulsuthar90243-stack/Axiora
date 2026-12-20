import express from "express";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js";
import forwardCopilot from "../controllers/forwardCopilot.controller.js";

const copilotRoute = express.Router();

copilotRoute.get("/auth-check", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "User authenticated successfully",
  });
});

copilotRoute.get("/forward-auth", authMiddleware, forwardCopilot)

export default copilotRoute;