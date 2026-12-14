import mongoose from "mongoose";
import { projectModel } from "../../models/project.model.js";
import { taskModel } from "../../models/task.model.js";
import { userModel } from "../../models/user.model.js";
import { logActivity } from "../../Utils/logActivity.js";

const getUserId = (user) => user?.id || user?.userid || user?._id;

const isProjectMember = (project, userId) =>
  (project.members || []).some(
    (memberId) => memberId.toString() === userId.toString(),
  );

export const createTask = async (req, res) => {
  try {
    const userId = getUserId(req.user);
    const userRole = req.user?.role || req.user?.userRole;
    const companyId = req.user?.companyId;
    const { projectId } = req.params;
    const {
      title,
      description = "",
      status = "todo",
      priority = "medium",
      dueDate,
      assignee,
    } = req.body;

    if (!userId || !companyId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated company account required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "A task title between 1 and 200 characters is required",
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Task description must be text",
      });
    }

    if (!["todo", "in_progress", "done"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    if (!["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    const parsedDueDate = dueDate ? new Date(dueDate) : undefined;
    if (dueDate && Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    const project = await projectModel.findOne({ _id: projectId, companyId });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (userRole === "manager" && project.manager.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only create tasks in projects you manage",
      });
    }

    if (userRole === "employee" && !isProjectMember(project, userId)) {
      return res.status(403).json({
        success: false,
        message: "You can only create tasks in projects assigned to you",
      });
    }

    let assigneeId;
    let assigneeName;
    if (userRole === "employee") {
      if (assignee && assignee.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only create tasks assigned to yourself",
        });
      }

      const employee = await userModel.findOne({
        _id: userId,
        companyId,
        role: "employee",
      });
      if (!employee) {
        return res.status(403).json({
          success: false,
          message: "Employee account required",
        });
      }

      assigneeId = employee._id;
      assigneeName = employee.username;
    } else if (assignee) {
      if (!mongoose.Types.ObjectId.isValid(assignee)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }

      const employee = await userModel.findOne({
        _id: assignee,
        companyId,
        role: "employee",
      });
      if (!employee || !isProjectMember(project, employee._id)) {
        return res.status(400).json({
          success: false,
          message: "Assignee must be an employee who belongs to the project",
        });
      }
      assigneeId = employee._id;
      assigneeName = employee.username;
    }

    const task = await taskModel.create({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      dueDate: parsedDueDate,
      assignee: assigneeId,
      project: project._id,
    });

    await logActivity({
      userId,
      action: "created",
      entityType: "task",
      entityId: task._id,
      taskTitle: task.title,
    });

    if (assigneeId) {
      await logActivity({
        userId,
        action: "assigned",
        entityType: "task",
        entityId: task._id,
        taskTitle: task.title,
        assigneeName,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create Task Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

export const getTasks = async (req, res) => {
  try {
    const userId = getUserId(req.user);
    const userRole = req.user?.role || req.user?.userRole;
    const companyId = req.user?.companyId;

    if (!userId || !companyId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated company account required",
      });
    }

    if (!["admin", "manager", "employee"].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const projectFilter = { companyId };
    if (userRole === "manager") {
      projectFilter.$or = [{ manager: userId }, { members: userId }];
    } else if (userRole === "employee") {
      projectFilter.members = userId;
    }

    const projects = await projectModel.find(projectFilter).select("_id");
    const filter = {
      project: { $in: projects.map((project) => project._id) },
    };
    if (userRole === "employee") {
      filter.assignee = userId;
    }

    const tasks = await taskModel
      .find(filter)
      .populate({ path: "project", select: "name" })
      .populate({ path: "assignee", select: "username email" })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get Tasks Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const userId = getUserId(req.user);
    const userRole = req.user?.role || req.user?.userRole;
    const companyId = req.user?.companyId;
    const { taskId } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = ["todo", "in_progress", "done"];

    if (!userId || !companyId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated company account required",
      });
    }

    if (!["admin", "manager", "employee"].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    const task = await taskModel.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (
      userRole === "employee" &&
      task.assignee?.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update tasks assigned to you",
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
        message: "You can only update tasks from projects you manage",
      });
    }

    if (task.status !== status) {
      task.status = status;
      await task.save();

      await logActivity({
        userId,
        action: "updated",
        entityType: "task",
        entityId: task._id,
        taskTitle: task.title,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      task: {
        _id: task._id,
        status: task.status,
      },
    });
  } catch (error) {
    console.error("Update Task Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update task status",
    });
  }
};
