import express from "express";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js";
import roleMiddleware from "../authenticatio.Middleware/role.middle.js";
import {
  createTask,
  getTasks,
} from "../controllers/taskControllers.js/taskContro.js";
import deleteTask from "../controllers/taskControllers.js/deleteTask.js";

const router = express.Router();

router.post(
  "/task/:projectId",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  createTask,
);

router.get(
  "/tasks",
  authMiddleware,
  roleMiddleware("admin", "manager", "employee"),
  getTasks,
);

router.delete(
  "/task/:taskId",
  authMiddleware,
  roleMiddleware("admin", "manager", "employee"),
  deleteTask,
);

export default router;
