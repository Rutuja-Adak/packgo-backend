
import express from "express";

import {
  createFlightBooking,
  getMyFlightBookings,
  cancelFlightBooking,
} from "../controllers/flightBookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All flight booking routes require login
router.use(protect);

// Create a flight booking
router.post("/", createFlightBooking);

// Get logged-in user's flight bookings
router.get("/my-bookings", getMyFlightBookings);

// Cancel a flight booking
router.put("/:id/cancel", cancelFlightBooking);

export default router;
