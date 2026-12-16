
import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import Trip from "../models/Trip.js";

const categories = [
  "Flights",
  "Hotels",
  "Food",
  "Transport",
  "Shopping",
  "Activities",
  "Other",
];

// Check whether the logged-in user owns the trip
const findUserTrip = async (tripId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return null;
  }

  return Trip.findOne({
    _id: tripId,
    user: userId,
  });
};

// CREATE EXPENSE
export const createExpense = async (req, res) => {
  try {
    const { tripId, title, category, amount, expenseDate, notes } = req.body;

    if (!tripId || !title || !category || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Trip, title, category and amount are required.",
      });
    }

    const trip = await findUserTrip(tripId, req.user._id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    if (!categories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense category.",
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Expense amount must be greater than zero.",
      });
    }

    const expense = await Expense.create({
      user: req.user._id,
      trip: tripId,
      title,
      category,
      amount: numericAmount,
      expenseDate: expenseDate || Date.now(),
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to add expense.",
    });
  }
};

// GET ALL EXPENSES FOR A TRIP
export const getTripExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;

    const trip = await findUserTrip(tripId, req.user._id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    const expenses = await Expense.find({
      trip: tripId,
      user: req.user._id,
    }).sort({ expenseDate: -1, createdAt: -1 });

    const totalSpent = expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );

    const categoryTotals = expenses.reduce((totals, expense) => {
      totals[expense.category] =
        (totals[expense.category] || 0) + expense.amount;

      return totals;
    }, {});

    return res.status(200).json({
      success: true,
      totalExpenses: expenses.length,
      totalSpent,
      remainingBudget: Math.max(0, trip.budget - totalSpent),
      overBudget: totalSpent > trip.budget,
      categoryTotals,
      expenses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to load expenses.",
    });
  }
};

// UPDATE EXPENSE
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, amount, expenseDate, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    const expense = await Expense.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    if (title !== undefined) expense.title = title;
    if (category !== undefined) {
      if (!categories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid expense category.",
        });
      }
      expense.category = category;
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);

      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Expense amount must be greater than zero.",
        });
      }

      expense.amount = numericAmount;
    }

    if (expenseDate !== undefined) expense.expenseDate = expenseDate;
    if (notes !== undefined) expense.notes = notes;

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update expense.",
    });
  }
};

// DELETE EXPENSE
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to delete expense.",
    });
  }
};
