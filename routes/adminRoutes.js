
import express from "express";
import { getAdminStats } from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only logged-in administrators can access these routes
router.use(protect);
router.use(adminOnly);

// Admin dashboard statistics
router.get("/stats", getAdminStats);

export default router;
