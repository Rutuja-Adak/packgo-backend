
import express from "express";

import {
  getAdminHotels,
  createHotel,
  updateHotel,
  deleteHotel,
  uploadHotelImage,
} from "../controllers/adminHotelController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(adminOnly);

// View all hotels
router.get("/", getAdminHotels);

// Add a hotel
router.post("/", createHotel);

// Upload or replace hotel image
router.put("/:id/image", upload.single("image"), uploadHotelImage);

// Edit hotel
router.put("/:id", updateHotel);

// Delete hotel
router.delete("/:id", deleteHotel);

export default router;
