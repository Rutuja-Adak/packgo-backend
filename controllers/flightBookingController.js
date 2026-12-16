
import FlightBooking from "../models/FlightBooking.js";

export const createFlightBooking = async (req, res) => {
  try {
    const {
      flightId,
      airline,
      flightNumber,
      source,
      destination,
      departureTime,
      arrivalTime,
      passengers,
      passengerName,
      passengerEmail,
      passengerPhone,
      pricePerPerson,
    } = req.body;

    if (
      !flightId ||
      !airline ||
      !flightNumber ||
      !source ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      !passengerName ||
      !passengerEmail ||
      !passengerPhone ||
      passengers === undefined ||
      pricePerPerson === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details.",
      });
    }

    const passengerCount = Number(passengers);
    const price = Number(pricePerPerson);
    const departure = new Date(departureTime);
    const arrival = new Date(arrivalTime);

    if (
      !Number.isInteger(passengerCount) ||
      passengerCount < 1 ||
      passengerCount > 9
    ) {
      return res.status(400).json({
        success: false,
        message: "Passengers must be between 1 and 9.",
      });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid flight price.",
      });
    }

    if (
      Number.isNaN(departure.getTime()) ||
      Number.isNaN(arrival.getTime()) ||
      arrival <= departure
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid flight departure or arrival time.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passengerEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (String(passengerPhone).trim().length < 7) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid phone number.",
      });
    }

    const totalPrice = price * passengerCount;

    const booking = await FlightBooking.create({
      user: req.user._id,
      flightId,
      airline,
      flightNumber,
      source,
      destination,
      departureTime: departure,
      arrivalTime: arrival,
      passengers: passengerCount,
      passengerName: passengerName.trim(),
      passengerEmail: passengerEmail.trim().toLowerCase(),
      passengerPhone: passengerPhone.trim(),
      pricePerPerson: price,
      totalPrice,
    });

    res.status(201).json({
      success: true,
      message: "Flight booked successfully.",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create flight booking.",
      error: error.message,
    });
  }
};

export const getMyFlightBookings = async (req, res) => {
  try {
    const bookings = await FlightBooking.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch flight bookings.",
      error: error.message,
    });
  }
};

export const cancelFlightBooking = async (req, res) => {
  try {
    const booking = await FlightBooking.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Flight booking not found.",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "This booking is already cancelled.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Flight booking cancelled successfully.",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to cancel flight booking.",
      error: error.message,
    });
  }
};
