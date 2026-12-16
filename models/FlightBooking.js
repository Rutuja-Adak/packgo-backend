
import mongoose from "mongoose";

const flightBookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    flightId: {
      type: String,
      required: true,
    },

    airline: {
      type: String,
      required: true,
    },

    flightNumber: {
      type: String,
      required: true,
    },

    source: {
      type: String,
      required: true,
    },

    destination: {
      type: String,
      required: true,
    },

    departureTime: {
      type: Date,
      required: true,
    },

    arrivalTime: {
      type: Date,
      required: true,
    },

    passengers: {
      type: Number,
      required: true,
      min: 1,
      max: 9,
    },

    passengerName: {
      type: String,
      required: true,
      trim: true,
    },

    passengerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    passengerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    pricePerPerson: {
      type: Number,
      required: true,
      min: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

const FlightBooking = mongoose.model(
  "FlightBooking",
  flightBookingSchema
);

export default FlightBooking;
