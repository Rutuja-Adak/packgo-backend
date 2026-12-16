
import express from "express";

import {
  getAdminUsers,
  updateUserStatus,
} from "../controllers/adminUserController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all admin user routes
router.use(protect);
router.use(adminOnly);

// Get all registered users
router.get("/", getAdminUsers);

// Activate or deactivate a user
router.put("/:id/status", updateUserStatus);

export default router;
