
import mongoose from "mongoose";
import Trip from "../models/Trip.js";
import Destination from "../models/Destination.js";

// =====================================
// CREATE A NEW TRIP
// =====================================

export const createTrip = async (req, res) => {
  try {
    const {
      destinationId,
      startDate,
      endDate,
      travelers,
      budget,
      notes,
    } = req.body;

    // Validate required fields
    if (!destinationId || !startDate || !endDate || !travelers) {
      return res.status(400).json({
        success: false,
        message: "Please provide destination, dates and travellers.",
      });
    }

    // Validate destination ID
    if (!mongoose.Types.ObjectId.isValid(destinationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid destination selected.",
      });
    }

    // Check destination exists
    const destination = await Destination.findById(destinationId);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found.",
      });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates.",
      });
    }

    // Compare calendar dates
    const startDay = Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      start.getUTCDate()
    );

    const endDay = Date.UTC(
      end.getUTCFullYear(),
      end.getUTCMonth(),
      end.getUTCDate()
    );

    if (endDay < startDay) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date.",
      });
    }

    const travelerCount = Number(travelers);
    const tripBudget = Number(budget ?? 0);

    if (
      !Number.isInteger(travelerCount) ||
      travelerCount < 1 ||
      travelerCount > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Travellers must be between 1 and 50.",
      });
    }

    if (!Number.isFinite(tripBudget) || tripBudget < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid budget.",
      });
    }

    // Create trip
    const trip = await Trip.create({
      user: req.user._id,
      destination: destinationId,
      startDate: start,
      endDate: end,
      travelers: travelerCount,
      budget: tripBudget,
      notes: notes || "",
    });

    const populatedTrip = await Trip.findById(trip._id)
      .populate(
        "destination",
        "name city state country image slug region"
      );

    return res.status(201).json({
      success: true,
      message: "Your trip has been created successfully!",
      trip: populatedTrip,
    });
  } catch (error) {
    console.error("Create trip error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create trip.",
    });
  }
};

// =====================================
// GET LOGGED-IN USER'S TRIPS
// =====================================

export const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      user: req.user._id,
    })
      .populate(
        "destination",
        "name city state country image slug region"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: trips.length,
      trips,
    });
  } catch (error) {
    console.error("Get trips error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your trips.",
    });
  }
};

// =====================================
// GET SINGLE TRIP
// =====================================

export const getTripById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID.",
      });
    }

    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate(
      "destination",
      "name city state country image slug region"
    );

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    return res.status(200).json({
      success: true,
      trip,
    });
  } catch (error) {
    console.error("Get single trip error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch trip details.",
    });
  }
};

// =====================================
// UPDATE TRIP
// =====================================

export const updateTrip = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID.",
      });
    }

    const allowedFields = [
      "destinationId",
      "startDate",
      "endDate",
      "travelers",
      "budget",
      "notes",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.destinationId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.destinationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid destination selected.",
        });
      }

      const destination = await Destination.findById(
        updates.destinationId
      );

      if (!destination) {
        return res.status(404).json({
          success: false,
          message: "Destination not found.",
        });
      }

      updates.destination = updates.destinationId;
      delete updates.destinationId;
    }

    if (updates.startDate !== undefined) {
      const start = new Date(updates.startDate);

      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid start date.",
        });
      }

      updates.startDate = start;
    }

    if (updates.endDate !== undefined) {
      const end = new Date(updates.endDate);

      if (Number.isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid end date.",
        });
      }

      updates.endDate = end;
    }

    if (updates.travelers !== undefined) {
      const count = Number(updates.travelers);

      if (!Number.isInteger(count) || count < 1 || count > 50) {
        return res.status(400).json({
          success: false,
          message: "Travellers must be between 1 and 50.",
        });
      }

      updates.travelers = count;
    }

    if (updates.budget !== undefined) {
      const amount = Number(updates.budget);

      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid budget.",
        });
      }

      updates.budget = amount;
    }

    if (
      updates.notes !== undefined &&
      (typeof updates.notes !== "string" || updates.notes.length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Notes must be text with a maximum of 1000 characters.",
      });
    }

    if (
      updates.status !== undefined &&
      !["planned", "completed", "cancelled"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip status.",
      });
    }

    // Find the user's trip
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    // Apply updates and validate the complete document
    Object.assign(trip, updates);

    await trip.save();

    const populatedTrip = await Trip.findById(trip._id)
      .populate(
        "destination",
        "name city state country image slug region"
      );

    return res.status(200).json({
      success: true,
      message: "Trip updated successfully!",
      trip: populatedTrip,
    });
  } catch (error) {
    console.error("Update trip error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update trip.",
    });
  }
};

// =====================================
// DELETE TRIP
// =====================================

export const deleteTrip = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID.",
      });
    }

    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trip deleted successfully!",
    });
  } catch (error) {
    console.error("Delete trip error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete trip.",
    });
  }
};
