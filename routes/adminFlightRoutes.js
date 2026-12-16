
import express from "express";

import {
  getAdminFlights,
  createFlight,
  updateFlight,
  deleteFlight,
} from "../controllers/adminFlightController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all admin flight routes
router.use(protect);
router.use(adminOnly);

// Get all flights
router.get("/", getAdminFlights);

// Add a new flight
router.post("/", createFlight);

// Update flight
router.put("/:id", updateFlight);

// Delete flight
router.delete("/:id", deleteFlight);

export default router;
