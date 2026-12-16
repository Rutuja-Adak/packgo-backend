
import Booking from "../models/Booking.js";
import FlightBooking from "../models/FlightBooking.js";

// Get all hotel bookings
export const getAdminHotelBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate({
        path: "hotel",
        select: "name location image",
        populate: {
          path: "destination",
          select: "name city",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all flight bookings
export const getAdminFlightBookings = async (req, res) => {
  try {
    const bookings = await FlightBooking.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update hotel booking status
export const updateHotelBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["pending", "confirmed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hotel booking status",
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("hotel", "name location");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Hotel booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hotel booking status updated successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update flight booking status
export const updateFlightBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["confirmed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid flight booking status",
      });
    }

    const booking = await FlightBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Flight booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Flight booking status updated successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
