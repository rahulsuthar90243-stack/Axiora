import { userModel } from "../models/user.model.js";
import { projectModel } from "../models/project.model.js";

const getAllUser = async (req, res) => {

  try {

    const companyID = req.user.companyId;
    let userFilter = { companyId: companyID };

    if (req.user.role === "manager") {
      userFilter = { companyId: companyID, role: "admin" };
    } else if (req.user.role === "employee") {
      const userId = req.user.id || req.user.userid || req.user._id;
      const managerIds = await projectModel.distinct("manager", {
        companyId: companyID,
        members: userId,
      });
      const assignedEmployeeIds = managerIds.length
        ? await projectModel.distinct("members", {
            companyId: companyID,
            manager: { $in: managerIds },
          })
        : [];

      userFilter = {
        companyId: companyID,
        $or: [
          { role: "admin" },
          { role: "employee", _id: { $in: assignedEmployeeIds } },
        ],
      };
    }

    const users = await userModel.find(userFilter).select("-password").lean();
    const usersWithOnlineStatus = users.map((user) => ({
      ...user,
      isOnline: Boolean(user.isOnline),
    }));

    return res.status(200).json({
      success: true,
      users: usersWithOnlineStatus,
    });
  } catch (error) {
    res.status(500).json({
        success: true,
        message: "Internal server error"
    })
  }
};


export default getAllUser;