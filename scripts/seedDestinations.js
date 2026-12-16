
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";

import Destination from "../models/Destination.js";
import destinations from "../data/destinations.json" with { type: "json" };

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const generateSlug = (name, city) => {
  return `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const seedDestinations = async () => {
  try {
    if (destinations.length !== 50) {
      throw new Error(
        `Expected 50 destinations, found ${destinations.length}`
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    const operations = destinations.map((destination) => {
      const slug = generateSlug(destination.name, destination.city);

      return {
        updateOne: {
          filter: { slug },
          update: {
            $set: {
              ...destination,
              slug,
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
          },
          upsert: true,
        },
      };
    });

    await Destination.bulkWrite(operations);

    const validSlugs = destinations.map((destination) =>
      generateSlug(destination.name, destination.city)
    );

    const deleteResult = await Destination.deleteMany({
      slug: { $nin: validSlugs },
    });

    const total = await Destination.countDocuments();

    console.log("\n========== SEED SUMMARY ==========");
    console.log("Records in JSON:", destinations.length);
    console.log("Extra records deleted:", deleteResult.deletedCount);
    console.log("Total records in MongoDB:", total);
    console.log("=================================");

    if (total !== 50) {
      throw new Error(`Database should contain 50 records, found ${total}`);
    }

    console.log("Successfully synchronized 50 destinations.");

  } catch (error) {
    console.error("Error importing destinations:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

seedDestinations();
