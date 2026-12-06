import { userModel } from "../models/user.model.js";

const getProfile = async (req, res) => {
  try {
    const userId = req.user?.userid || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await userModel
      .findById(userId)
      .select("-password")
      .populate("companyId", "workspaceCode");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fatch successfully",
      user,
    });
  } catch (error) {
    console.log("Get Profile Error", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.userid || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const updates = {};
    if (req.body.username !== undefined) {
      if (typeof req.body.username !== "string" || !req.body.username.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name is required",
        });
      }
      updates.username = req.body.username.trim();
    }

    if (req.body.email !== undefined) {
      if (typeof req.body.email !== "string" || !req.body.email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Email address is required",
        });
      }
      updates.email = req.body.email.trim().toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No editable profile fields were provided",
      });
    }

    const user = await userModel
      .findByIdAndUpdate(userId, { $set: updates }, {
        new: true,
        runValidators: true,
      })
      .select("-password")
      .populate("companyId", "workspaceCode");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That email address is already in use",
      });
    }
    console.error("Update Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

export default getProfile;