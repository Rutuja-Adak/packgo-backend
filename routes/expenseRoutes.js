
import express from "express";

import {
  createExpense,
  getTripExpenses,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All expense routes require login
router.use(protect);

// Add expense to a trip
router.post("/", createExpense);

// Get expenses for a particular trip
router.get("/trip/:tripId", getTripExpenses);

// Update an expense
router.put("/:id", updateExpense);

// Delete an expense
router.delete("/:id", deleteExpense);

export default router;
