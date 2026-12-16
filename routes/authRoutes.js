
import express from "express";

import {
  registerUser,
  verifyEmail,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Registration and email verification
router.post("/register", registerUser);
router.get("/verify-email", verifyEmail);

// Login
router.post("/login", loginUser);

// Forgot and reset password
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Current logged-in user
router.get("/me", protect, getMe);

export default router;
