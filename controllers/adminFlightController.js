
import Flight from "../models/Flight.js";

// GET ALL FLIGHTS (including inactive flights)
export const getAdminFlights = async (req, res) => {
  try {
    const flights = await Flight.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: flights.length,
      flights,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch flights.",
      error: error.message,
    });
  }
};

// ADD NEW FLIGHT
export const createFlight = async (req, res) => {
  try {
    const {
      airline,
      flightNumber,
      source,
      destination,
      departureTime,
      arrivalTime,
      duration,
      price,
      stops,
      availableSeats,
      isActive,
    } = req.body;

    if (
      !airline ||
      !flightNumber ||
      !source ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      !duration ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required flight details.",
      });
    }

    const departure = new Date(departureTime);
    const arrival = new Date(arrivalTime);

    if (
      Number.isNaN(departure.getTime()) ||
      Number.isNaN(arrival.getTime()) ||
      arrival <= departure
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid departure and arrival times.",
      });
    }

    const flight = await Flight.create({
      airline,
      flightNumber,
      source,
      destination,
      departureTime: departure,
      arrivalTime: arrival,
      duration,
      price: Number(price),
      stops: stops === undefined ? 0 : Number(stops),
      availableSeats:
        availableSeats === undefined ? 100 : Number(availableSeats),
      isActive: isActive === undefined ? true : isActive,
    });

    res.status(201).json({
      success: true,
      message: "Flight added successfully.",
      flight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add flight.",
      error: error.message,
    });
  }
};

// UPDATE FLIGHT
export const updateFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: "Flight not found.",
      });
    }

    const allowedFields = [
      "airline",
      "flightNumber",
      "source",
      "destination",
      "departureTime",
      "arrivalTime",
      "duration",
      "price",
      "stops",
      "availableSeats",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        flight[field] = req.body[field];
      }
    });

    if (req.body.departureTime !== undefined) {
      flight.departureTime = new Date(req.body.departureTime);
    }

    if (req.body.arrivalTime !== undefined) {
      flight.arrivalTime = new Date(req.body.arrivalTime);
    }

    if (
      Number.isNaN(new Date(flight.departureTime).getTime()) ||
      Number.isNaN(new Date(flight.arrivalTime).getTime()) ||
      flight.arrivalTime <= flight.departureTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid departure or arrival time.",
      });
    }

    if (req.body.price !== undefined) {
      flight.price = Number(req.body.price);
    }

    if (req.body.stops !== undefined) {
      flight.stops = Number(req.body.stops);
    }

    if (req.body.availableSeats !== undefined) {
      flight.availableSeats = Number(req.body.availableSeats);
    }

    await flight.save();

    res.status(200).json({
      success: true,
      message: "Flight updated successfully.",
      flight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update flight.",
      error: error.message,
    });
  }
};

// DELETE FLIGHT
export const deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: "Flight not found.",
      });
    }

    await Flight.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Flight deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete flight.",
      error: error.message,
    });
  }
};
