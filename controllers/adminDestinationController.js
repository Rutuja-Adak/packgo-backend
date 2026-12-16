
import Destination from "../models/Destination.js";
import cloudinary from "../config/cloudinary.js";

// Convert destination name into a URL-friendly slug
const generateSlug = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// CREATE DESTINATION
export const createDestination = async (req, res) => {
  try {
    const {
      name,
      slug,
      city,
      state,
      country,
      region,
      category,
      description,
      bestTimeToVisit,
      entryFee,
      tags,
      popular,
      featured,
      gallery,
    } = req.body;

    if (!name || !city || !state || !region || !category || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required destination fields.",
      });
    }

    const destinationSlug = generateSlug(slug || name);

    const existingDestination = await Destination.findOne({
      slug: destinationSlug,
    });

    if (existingDestination) {
      return res.status(409).json({
        success: false,
        message: "A destination with this slug already exists.",
      });
    }

    const destination = await Destination.create({
      name,
      slug: destinationSlug,
      city,
      state,
      country: country || "India",
      region,
      category,
      description,
      bestTimeToVisit: bestTimeToVisit || "",
      entryFee: entryFee || "Not specified",
      tags: tags || [],
      popular: popular ?? false,
      featured: featured ?? false,
      gallery: gallery || [],
    });

    res.status(201).json({
      success: true,
      message: "Destination created successfully.",
      destination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE DESTINATION
export const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;

    const destination = await Destination.findById(id);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found.",
      });
    }

    const allowedFields = [
      "name",
      "city",
      "state",
      "country",
      "region",
      "category",
      "description",
      "bestTimeToVisit",
      "entryFee",
      "tags",
      "popular",
      "featured",
      "gallery",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        destination[field] = req.body[field];
      }
    });

    if (req.body.slug !== undefined || req.body.name !== undefined) {
      const newSlug = generateSlug(
        req.body.slug || req.body.name || destination.name
      );

      const duplicate = await Destination.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another destination already uses this slug.",
        });
      }

      destination.slug = newSlug;
    }

    const updatedDestination = await destination.save();

    res.json({
      success: true,
      message: "Destination updated successfully.",
      destination: updatedDestination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE DESTINATION
export const deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;

    const destination = await Destination.findById(id);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found.",
      });
    }

    const imagePublicId = destination.imagePublicId;

    await Destination.findByIdAndDelete(id);

    // Delete the main image from Cloudinary if one exists
    if (imagePublicId) {
      try {
        await cloudinary.uploader.destroy(imagePublicId);
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary image cleanup failed:",
          cloudinaryError.message
        );
      }
    }

    res.json({
      success: true,
      message: "Destination deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
