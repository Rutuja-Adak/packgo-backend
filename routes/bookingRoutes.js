
import express from "express";

import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All booking routes require login
router.use(protect);

// Create booking
router.post("/", createBooking);

// Get logged-in user's bookings
router.get("/my-bookings", getMyBookings);

// Cancel booking
router.put("/:id/cancel", cancelBooking);

export default router;
