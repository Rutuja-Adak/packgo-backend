
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";

import Destination from "../models/Destination.js";
import cloudinary from "../config/cloudinary.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Verified Wikimedia Commons photograph: Candidate 6
const imageDetails = {
  imageUrl:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Jaipur%2C_India%2C_Hawa_Mahal_Palace.jpg/1280px-Jaipur%2C_India%2C_Hawa_Mahal_Palace.jpg",

  author: "Vyacheslav Argenberg",

  license: "CC BY 4.0",

  licenseUrl: "https://creativecommons.org/licenses/by/4.0",

  source:
    "https://commons.wikimedia.org/wiki/File:Jaipur,_India,_Hawa_Mahal_Palace.jpg",
};

const uploadHawaMahalImage = async () => {
  let newPublicId = null;

  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    // Find the existing Hawa Mahal destination
    const destination = await Destination.findOne({
      slug: "hawa-mahal-jaipur",
    });

    if (!destination) {
      throw new Error(
        "Hawa Mahal destination not found. Run your seed script first."
      );
    }

    // Upload the remote Wikimedia image directly to Cloudinary
    console.log("Uploading Hawa Mahal image to Cloudinary...");

    const uploadedImage = await cloudinary.uploader.upload(
      imageDetails.imageUrl,
      {
        folder: "packgo/destinations",
        public_id: "hawa-mahal-jaipur",
        overwrite: true,
        resource_type: "image",
      }
    );

    newPublicId = uploadedImage.public_id;

    // Save Cloudinary and attribution details in MongoDB
    const oldPublicId = destination.imagePublicId;

    destination.image = uploadedImage.secure_url;
    destination.imagePublicId = uploadedImage.public_id;
    destination.imageSource = imageDetails.source;
    destination.imageAuthor = imageDetails.author;
    destination.imageLicense = imageDetails.license;
    destination.imageLicenseUrl = imageDetails.licenseUrl;

    await destination.save();

    // Delete the old Cloudinary image only after MongoDB saves successfully
    if (oldPublicId && oldPublicId !== newPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old image deletion failed:", deleteError.message);
      }
    }

    console.log("\nHawa Mahal image uploaded successfully!");
    console.log("Cloudinary URL:", destination.image);
    console.log("Photographer:", destination.imageAuthor);
    console.log("Licence:", destination.imageLicense);
    console.log("Licence URL:", destination.imageLicenseUrl);
  } catch (error) {
    console.error("\nImage upload failed:", error.message);

    // Clean up the newly uploaded image if MongoDB update failed
    if (newPublicId) {
      try {
        await cloudinary.uploader.destroy(newPublicId);
      } catch (deleteError) {
        console.error("Cloudinary cleanup failed:", deleteError.message);
      }
    }
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

uploadHawaMahalImage();
