
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import connectDB from "./config/db.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import translatorRoutes from "./routes/translatorRoutes.js";
import hotelRoutes from "./routes/hotelRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import flightRoutes from "./routes/flightRoutes.js";
import flightBookingRoutes from "./routes/flightBookingRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminHotelRoutes from "./routes/adminHotelRoutes.js";
import adminFlightRoutes from "./routes/adminFlightRoutes.js";
import adminBookingRoutes from "./routes/adminBookingRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.ADMIN_URL,
  "https://packgo-frontend.vercel.app",
  "https://packgo-admin.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// Connect MongoDB before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// API routes
app.use("/api/destinations", destinationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/translator", translatorRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/flights", flightRoutes);
app.use("/api/flight-bookings", flightBookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/hotels", adminHotelRoutes);
app.use("/api/admin/flights", adminFlightRoutes);
app.use("/api/admin/bookings", adminBookingRoutes);
app.use("/api/admin/users", adminUserRoutes);

// Test API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PackGo Backend is Running!",
  });
});

// Local development server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// Only start app.listen locally.
// Vercel imports the exported Express application.
if (process.env.VERCEL !== "1") {
  startServer();
}

export default app;
