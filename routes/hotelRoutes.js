
import express from "express";
import {
  getHotels,
  getHotelById,
} from "../controllers/hotelController.js";

const router = express.Router();

// Get all hotels with optional filters
router.get("/", getHotels);

// Get single hotel details
router.get("/:id", getHotelById);

export default router;
