
import express from "express";

import {
  getAdminHotelBookings,
  getAdminFlightBookings,
  updateHotelBookingStatus,
  updateFlightBookingStatus,
} from "../controllers/adminBookingController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all admin booking routes
router.use(protect);
router.use(adminOnly);

// Get all hotel bookings
router.get("/hotels", getAdminHotelBookings);

// Get all flight bookings
router.get("/flights", getAdminFlightBookings);

// Update hotel booking status
router.put("/hotels/:id/status", updateHotelBookingStatus);

// Update flight booking status
router.put("/flights/:id/status", updateFlightBookingStatus);

export default router;
