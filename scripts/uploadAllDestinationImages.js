
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";
import axios from "axios";
import sharp from "sharp";

import Destination from "../models/Destination.js";
import cloudinary from "../config/cloudinary.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

const MAX_DESTINATIONS = 5;
const WAIT_MS = 3000;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ==========================================
// DOWNLOAD IMAGE
// ==========================================

const downloadImage = async (imageUrl) => {
  try {
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "PackGoTravelApp/1.0 (destination image research)",
        Accept: "image/*",
        Referer: "https://commons.wikimedia.org/",
      },
      timeout: 30000,
      maxRedirects: 5,
    });

    const contentType =
      response.headers["content-type"] || "";

    if (!contentType.toLowerCase().startsWith("image/")) {
      const responseText = Buffer.from(response.data)
        .toString("utf8")
        .slice(0, 1000);

      console.error("WIKIMEDIA DOWNLOAD DIAGNOSTICS:", {
        status: response.status,
        contentType,
        finalUrl: response.request?.res?.responseUrl,
        response: responseText,
      });

      throw new Error(
        `Invalid image response: ${contentType}`
      );
    }

    const imageBuffer = Buffer.from(response.data);

    if (!imageBuffer.length) {
      throw new Error("Downloaded image is empty.");
    }

    return imageBuffer;
  } catch (error) {
    let responseDetails = error.response?.data;

    if (Buffer.isBuffer(responseDetails)) {
      responseDetails = responseDetails
        .toString("utf8")
        .slice(0, 1000);
    }

    console.error("IMAGE DOWNLOAD ERROR:", {
      message: error.message,
      status: error.response?.status,
      contentType:
        error.response?.headers?.["content-type"],
      response: responseDetails,
    });

    throw error;
  }
};

// ==========================================
// TEXT HELPERS
// ==========================================

const cleanText = (value = "") => {
  return String(value)
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#160;/g, " ")
    .trim();
};

const normalize = (value = "") => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
};

// ==========================================
// SEARCH DESTINATION IMAGE
// No licence filtering
// ==========================================

const findDestinationImage = async (destination) => {
  const searchQuery = [
    destination.name,
    destination.city,
    destination.state,
  ].join(" ");

  const response = await axios.get(COMMONS_API, {
    params: {
      action: "query",
      format: "json",
      generator: "search",
      gsrsearch: searchQuery,
      gsrnamespace: 6,
      gsrlimit: 30,
      prop: "imageinfo",
      iiprop: "url|extmetadata|mime",
      iiurlwidth: 1200,
    },
    headers: {
      "User-Agent":
        "PackGoTravelApp/1.0 (destination image research)",
    },
    timeout: 20000,
  });

  const pages = response.data.query?.pages || {};

  const name = normalize(destination.name);
  const city = normalize(destination.city);
  const state = normalize(destination.state);

  const nameTokens = name
    .split(" ")
    .filter((word) => word.length > 2);

  const candidates = Object.values(pages).map((page) => {
    const info = page.imageinfo?.[0];

    if (!info) return null;

    const metadata = info.extmetadata || {};

    const title = cleanText(page.title);

    const description = cleanText(
      metadata.ImageDescription?.value || ""
    );

    const searchableText = normalize(
      `${title} ${description}`
    );

    // Accept actual image files only.
    const mime = info.mime || "";

    if (!mime.toLowerCase().startsWith("image/")) {
      return null;
    }

    let score = 0;

    // Exact destination name match.
    if (searchableText.includes(name)) {
      score += 10;
    }

    // Destination name word matches.
    const matchedTokens = nameTokens.filter((word) =>
      searchableText.includes(word)
    );

    score += matchedTokens.length * 3;

    // Correct city match.
    if (city && searchableText.includes(city)) {
      score += 5;
    }

    // Correct state match.
    if (state && searchableText.includes(state)) {
      score += 2;
    }

    const author = cleanText(
      metadata.Artist?.value || ""
    );

    const license = cleanText(
      metadata.LicenseShortName?.value || ""
    );

    const licenseUrl =
      metadata.LicenseUrl?.value || "";

    return {
      title,
      description,
      imageUrl: info.thumburl || info.url || "",
      author,
      license,
      licenseUrl,
      source: `https://commons.wikimedia.org/?curid=${page.pageid}`,
      score,
      hasNameMatch: matchedTokens.length > 0,
    };
  });

  const suitableCandidates = candidates
    .filter(
      (image) =>
        image &&
        image.imageUrl &&
        image.hasNameMatch &&
        image.score >= 5
    )
    .sort((a, b) => b.score - a.score);

  console.log(
    `Relevant image candidates found: ${suitableCandidates.length}`
  );

  return suitableCandidates[0] || null;
};

// ==========================================
// UPLOAD DESTINATION IMAGE
// ==========================================

const uploadDestinationImage = async (destination) => {
  let uploadedPublicId = null;

  try {
    console.log(
      `\nSearching: ${destination.name}, ${destination.city}`
    );

    const selectedImage =
      await findDestinationImage(destination);

    if (!selectedImage) {
      console.log("No relevant destination image found.");
      return "not-found";
    }

    console.log("Selected image:", selectedImage.title);
    console.log(
      "Photographer:",
      selectedImage.author || "Not specified"
    );
    console.log(
      "Image URL:",
      selectedImage.imageUrl
    );

    const downloadedBuffer = await downloadImage(
      selectedImage.imageUrl
    );

    const imageBuffer = await sharp(downloadedBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 82,
        mozjpeg: true,
      })
      .toBuffer();

    console.log(
      "Original size:",
      (downloadedBuffer.length / 1024 / 1024).toFixed(2),
      "MB"
    );

    console.log(
      "Optimized size:",
      (imageBuffer.length / 1024 / 1024).toFixed(2),
      "MB"
    );

    // Upload to Cloudinary.
    const uploaded = await new Promise((resolve, reject) => {
      const uploadStream =
        cloudinary.uploader.upload_stream(
          {
            folder: "packgo/destinations",
            public_id: destination.slug,
            overwrite: true,
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result);
            }
          }
        );

      uploadStream.end(imageBuffer);
    });

    uploadedPublicId = uploaded.public_id;

    // Save details in MongoDB.
    const updateResult = await Destination.updateOne(
      { _id: destination._id },
      {
        $set: {
          image: uploaded.secure_url,
          imagePublicId: uploaded.public_id,
          imageSource: selectedImage.source,
          imageAuthor: selectedImage.author || "",
          imageLicense: selectedImage.license || "",
          imageLicenseUrl: selectedImage.licenseUrl || "",
        },
      }
    );

    if (updateResult.matchedCount !== 1) {
      throw new Error(
        "Destination was not found in MongoDB."
      );
    }

    console.log("Cloudinary upload successful!");
    console.log("Image URL:", uploaded.secure_url);

    return "success";
  } catch (error) {
    let responseDetails = error.response?.data;

    if (Buffer.isBuffer(responseDetails)) {
      responseDetails = responseDetails
        .toString("utf8")
        .slice(0, 1000);
    }

    console.error(`Failed: ${destination.name}`);

    console.error("ERROR DETAILS:", {
      message: error.message,
      status: error.response?.status,
      contentType:
        error.response?.headers?.["content-type"],
      response: responseDetails,
    });

    // Clean up Cloudinary if MongoDB saving failed.
    if (uploadedPublicId) {
      try {
        const savedDestination =
          await Destination.findById(destination._id);

        if (
          savedDestination?.imagePublicId !==
          uploadedPublicId
        ) {
          await cloudinary.uploader.destroy(
            uploadedPublicId
          );

          console.log("Unnecessary Cloudinary image removed.");
        }
      } catch (cleanupError) {
        console.error(
          "Cloudinary cleanup failed:",
          cleanupError.message
        );
      }
    }

    return "failed";
  }
};

// ==========================================
// PROCESS DESTINATIONS
// ==========================================

const uploadAllDestinationImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    const destinations = await Destination.find({
      $and: [
        {
          $or: [
            { imagePublicId: "" },
            { imagePublicId: { $exists: false } },
            { imagePublicId: null },
          ],
        },
        {
          $or: [
            { imageUploadRetryAfter: null },
            { imageUploadRetryAfter: { $exists: false } },
            {
              imageUploadRetryAfter: {
                $lte: new Date(),
              },
            },
          ],
        },
      ],
    }).sort({ name: 1 });

    console.log(
      `Destinations waiting for images: ${destinations.length}`
    );

    const batch = destinations.slice(
      0,
      MAX_DESTINATIONS
    );

    if (batch.length === 0) {
      console.log("All destinations already have images.");
      return;
    }

    console.log(
      `Processing this run: ${batch.length} destinations.`
    );

    let successful = 0;
    let notFound = 0;
    let failed = 0;

    for (const destination of batch) {
      const result =
        await uploadDestinationImage(destination);

      if (result === "success") {
        successful++;
      } else if (result === "not-found") {
        notFound++;
      } else {
        failed++;
      }

      await Destination.updateOne(
        { _id: destination._id },
        {
          $set: {
            imageUploadAttemptedAt: new Date(),
          },
        }
      );

      await sleep(WAIT_MS);
    }

    console.log("\n========== UPLOAD SUMMARY ==========");
    console.log("Processed:", batch.length);
    console.log("Successful:", successful);
    console.log("No suitable image:", notFound);
    console.log("Failed:", failed);
    console.log("====================================");
  } catch (error) {
    console.error(
      "Bulk upload error:",
      error.message
    );
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    console.log("MongoDB connection closed.");
  }
};

uploadAllDestinationImages();
