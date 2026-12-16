
import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns";

import connectDB from "../config/db.js";
import Flight from "../models/Flight.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const flights = [
  {
    airline: "IndiGo",
    flightNumber: "6E-204",
    source: "Mumbai",
    destination: "Delhi",
    departureTime: "2027-01-15T06:00:00",
    arrivalTime: "2027-01-15T08:10:00",
    duration: "2h 10m",
    price: 4500,
    stops: 0,
    availableSeats: 85,
  },
  {
    airline: "Air India",
    flightNumber: "AI-805",
    source: "Mumbai",
    destination: "Delhi",
    departureTime: "2027-01-15T09:30:00",
    arrivalTime: "2027-01-15T11:45:00",
    duration: "2h 15m",
    price: 5200,
    stops: 0,
    availableSeats: 65,
  },
  {
    airline: "Akasa Air",
    flightNumber: "QP-112",
    source: "Mumbai",
    destination: "Delhi",
    departureTime: "2027-01-15T14:00:00",
    arrivalTime: "2027-01-15T16:20:00",
    duration: "2h 20m",
    price: 3900,
    stops: 0,
    availableSeats: 45,
  },
  {
    airline: "IndiGo",
    flightNumber: "6E-501",
    source: "Delhi",
    destination: "Mumbai",
    departureTime: "2027-01-15T07:00:00",
    arrivalTime: "2027-01-15T09:15:00",
    duration: "2h 15m",
    price: 4300,
    stops: 0,
    availableSeats: 70,
  },
  {
    airline: "Air India",
    flightNumber: "AI-601",
    source: "Delhi",
    destination: "Bengaluru",
    departureTime: "2027-01-15T08:00:00",
    arrivalTime: "2027-01-15T10:50:00",
    duration: "2h 50m",
    price: 6100,
    stops: 0,
    availableSeats: 55,
  },
  {
    airline: "IndiGo",
    flightNumber: "6E-301",
    source: "Bengaluru",
    destination: "Goa",
    departureTime: "2027-01-15T11:00:00",
    arrivalTime: "2027-01-15T12:20:00",
    duration: "1h 20m",
    price: 3200,
    stops: 0,
    availableSeats: 60,
  },
  {
    airline: "Vistara",
    flightNumber: "UK-811",
    source: "Delhi",
    destination: "Mumbai",
    departureTime: "2027-01-15T17:00:00",
    arrivalTime: "2027-01-15T19:15:00",
    duration: "2h 15m",
    price: 5800,
    stops: 0,
    availableSeats: 40,
  },
  {
    airline: "Akasa Air",
    flightNumber: "QP-220",
    source: "Pune",
    destination: "Bengaluru",
    departureTime: "2027-01-15T13:00:00",
    arrivalTime: "2027-01-15T14:30:00",
    duration: "1h 30m",
    price: 3500,
    stops: 0,
    availableSeats: 50,
  },
];

const seedFlights = async () => {
  try {
    await connectDB();

    await Flight.deleteMany({});

    await Flight.insertMany(flights);

    console.log(`${flights.length} sample flights inserted successfully.`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Flight seeding failed:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedFlights();
