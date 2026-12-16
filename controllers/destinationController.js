
import Destination from "../models/Destination.js";
import cloudinary from "../config/cloudinary.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

// Get all destinations with search, filters and pagination
export const getDestinations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 8,
      search = "",
      region = "",
      category = "",
      popular,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(500, Math.max(1, Number(limit) || 8));

    const filter = {};

    // Search by destination name, city or state
    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { city: { $regex: search.trim(), $options: "i" } },
        { state: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Filter by region
    if (region) {
      filter.region = region;
    }

    // Filter by category
    if (category) {
      filter.category = category;
    }

    // Filter popular destinations
    if (popular === "true") {
      filter.popular = true;
    }

    // Count matching destinations
    const totalDestinations = await Destination.countDocuments(filter);

    // Calculate pagination
    const totalPages = Math.ceil(totalDestinations / perPage);

    // Fetch destinations from MongoDB
    const destinations = await Destination.find(filter)
      .sort({ featured: -1, name: 1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .lean();

    // Send consistent API response
    return res.status(200).json({
      success: true,
      totalDestinations,
      currentPage,
      totalPages,
      destinations,
    });

  } catch (error) {
    console.error("Get destinations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch destinations",
    });
  }
};


// Get one destination using its slug

export const getDestinationBySlug = async (req, res) => {
  try {
    const destination = await Destination.findOne({
      slug: req.params.slug,
    });

    if (!destination) {
      return res.status(404).json({
        message: "Destination not found",
      });
    }

    return res.status(200).json({
      success: true,
      destination,
    });
  } catch (error) {
    console.error("Get destination by slug error:", error);

    return res.status(500).json({
      message: "Failed to fetch destination",
      error: error.message,
    });
  }
};


// Upload or replace a destination image
export const uploadDestinationImage = async (req, res) => {
  let uploadedPublicId = null;

  try {
    const { slug } = req.params;

    // Check whether an image was selected
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload",
      });
    }

    // Find destination in MongoDB
    const destination = await Destination.findOne({ slug });

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found",
      });
    }

    // Upload image to Cloudinary
    const uploadedImage = await uploadToCloudinary(
      req.file.buffer
    );

    uploadedPublicId = uploadedImage.publicId;

    // Keep previous image ID for replacement
    const oldPublicId = destination.imagePublicId;

    // Save new image information in MongoDB
    destination.image = uploadedImage.imageUrl;
    destination.imagePublicId = uploadedImage.publicId;

    try {
      await destination.save();
    } catch (databaseError) {
      // Remove newly uploaded image if MongoDB save fails
      await cloudinary.uploader.destroy(uploadedPublicId);
      throw databaseError;
    }

    // Delete old Cloudinary image after successful database update
    if (oldPublicId && oldPublicId !== uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Destination image uploaded successfully",
      destination,
    });

  } catch (error) {
    console.error("Destination image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  }
};

