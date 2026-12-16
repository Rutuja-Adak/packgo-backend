
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";
import axios from "axios";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

import Destination from "../models/Destination.js";
import cloudinary from "../config/cloudinary.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const MONGO_URI = process.env.MONGO_URI;

async function updateDestinationImage() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected successfully.");

    // Enter the destination slug here
    const DESTINATION_SLUG = "hawa-mahal-jaipur";

    // Enter either a local image path or an image URL
    const NEW_IMAGE = "C:/Users/Hari Om/Downloads/hawa.jpg";

    const destination = await Destination.findOne({
      slug: DESTINATION_SLUG,
    });

    if (!destination) {
      throw new Error("Destination not found in MongoDB.");
    }

    let imageBuffer;

    // Download image from URL or read from local file
    if (NEW_IMAGE.startsWith("http://") || NEW_IMAGE.startsWith("https://")) {
      const response = await axios.get(NEW_IMAGE, {
        responseType: "arraybuffer",
        timeout: 30000,
      });

      const contentType = response.headers["content-type"] || "";

      if (!contentType.startsWith("image/")) {
        throw new Error("The provided URL did not return an image.");
      }

      imageBuffer = Buffer.from(response.data);
    } else {
      if (!fs.existsSync(NEW_IMAGE)) {
        throw new Error("Local image file not found: " + NEW_IMAGE);
      }

      imageBuffer = fs.readFileSync(NEW_IMAGE);
    }

    // Optimize image
    const optimizedImage = await sharp(imageBuffer)
      .rotate()
      .resize(1600, 1200, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 82,
        mozjpeg: true,
      })
      .toBuffer();

    // Upload and replace the existing Cloudinary image
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "packgo/destinations",
          public_id: destination.slug,
          overwrite: true,
          resource_type: "image",
          format: "jpg",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(optimizedImage);
    });

    // Update MongoDB
    destination.image = uploadResult.secure_url;
    destination.imagePublicId = uploadResult.public_id;
    destination.imageUploadAttemptedAt = new Date();
    destination.imageUploadRetryAfter = null;

    await destination.save();

    console.log("\n========== IMAGE UPDATED ==========");
    console.log("Destination:", destination.name);
    console.log("New Image URL:", destination.image);
    console.log("Cloudinary ID:", destination.imagePublicId);
    console.log("===================================");

  } catch (error) {
    console.error("IMAGE UPDATE FAILED:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
}

updateDestinationImage();
