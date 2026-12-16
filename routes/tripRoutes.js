
import express from "express";

import {
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} from "../controllers/tripController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All trip routes require login
router.use(protect);

// Create a new trip
router.post("/", createTrip);

// Get all trips of logged-in user
router.get("/", getMyTrips);

// Get one trip
router.get("/:id", getTripById);

// Update a trip
router.put("/:id", updateTrip);

// Delete a trip
router.delete("/:id", deleteTrip);

export default router;
