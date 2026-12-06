import mongoose from "mongoose";
import { taskModel } from "../../models/task.model.js";
import { projectModel } from "../../models/project.model.js";
import { logActivity} from "../../Utils/logActivity.js";

const getUserId = (user) => user?.id || user?.userid || user?._id;

export const deleteTask = async (req, res) => {
  try {
    const userId = getUserId(req.user);
    const userRole = req.user?.role || req.user?.userRole;
    const companyId = req.user?.companyId;
    const { taskId } = req.params;

    if (!userId || !companyId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated company account required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const project = await projectModel.findOne({
      _id: task.project,
      companyId,
    });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (
      userRole === "manager" &&
      project.manager.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete tasks from projects you manage",
      });
    }

    if (userRole !== "admin" && userRole !== "manager") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await task.deleteOne();

    await logActivity({
      userId,
      action: "deleted",
      entityType: "task",
      entityId: task._id,
      taskTitle: task.title,
    });

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete Task Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};

export default deleteTask;
