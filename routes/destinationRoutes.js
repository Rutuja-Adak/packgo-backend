
import express from "express";

import {
  getDestinations,
  getDestinationBySlug,
  uploadDestinationImage,
} from "../controllers/destinationController.js";

import {
  createDestination,
  updateDestination,
  deleteDestination,
} from "../controllers/adminDestinationController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getDestinations);

// Admin-only CRUD routes
router.post("/", protect, adminOnly, createDestination);
router.put("/:id", protect, adminOnly, updateDestination);
router.delete("/:id", protect, adminOnly, deleteDestination);

// Admin-only image upload
router.put(
  "/:slug/image",
  protect,
  adminOnly,
  upload.single("image"),
  uploadDestinationImage
);

// Public destination details
router.get("/:slug", getDestinationBySlug);

export default router;
