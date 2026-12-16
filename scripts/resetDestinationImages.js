
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";

import Destination from "../models/Destination.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const resetDestinationImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");

    const result = await Destination.updateMany(
      {},
      {
        $set: {
          image: "",
          imagePublicId: "",
          gallery: [],
          imageSource: "",
          imageAuthor: "",
          imageLicense: "",
          imageLicenseUrl: "",
          imageUploadAttemptedAt: null,
          imageUploadRetryAfter: null,
        },
      }
    );

    console.log("========== IMAGE RESET SUMMARY ==========");
    console.log("Destinations updated:", result.modifiedCount);
    console.log("Destination records preserved.");
    console.log("Old image information cleared.");

  } catch (error) {
    console.error("Reset failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

resetDestinationImages();
