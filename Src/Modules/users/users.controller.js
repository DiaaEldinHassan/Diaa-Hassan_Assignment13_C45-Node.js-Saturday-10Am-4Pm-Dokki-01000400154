import { Router } from "express";
import { uploadAvatar } from "../../Middlewares/upload.middleware.js";
import { authorization, role, success, validation } from "../../index.js";
import { updateProfilePicture, addVisitor, updateUserData } from "./index.js";
import updateUserSchema from "./update.validation.js";
export const router = Router();

router.post(
  "/avatar",
  authorization([role.User, role.Admin]),
  uploadAvatar.single("avatar"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "No file provided" });
      }

      const url = `/uploads/${req.file.filename}`;
      const user = await updateProfilePicture(req.user._id, url);
      success(res, 200, user);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/visit/:profileId",
  authorization([role.User, role.Admin]),
  async (req, res, next) => {
    try {
      const visitors = await addVisitor(req.params.profileId, req.user._id);
      success(res, 200, { visitors });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/updateData",
  authorization([role.User, role.Admin]),
  validation(updateUserSchema),
  async (req, res, next) => {
    try {
      const user = await updateUserData(req.user, req.body);
      success(res, 201, user);
    } catch (error) {
      next(error);
    }
  },
);
