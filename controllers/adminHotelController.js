
import Hotel from "../models/Hotel.js";
import Destination from "../models/Destination.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../config/cloudinary.js";

// GET ALL HOTELS FOR ADMIN
export const getAdminHotels = async (req, res) => {
  try {
    const hotels = await Hotel.find()
      .populate("destination", "name slug city state")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: hotels.length,
      hotels,
    });
  } catch (error) {
    console.error("Admin get hotels error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch hotels.",
    });
  }
};

// CREATE HOTEL
export const createHotel = async (req, res) => {
  try {
    const {
      name,
      destination,
      location,
      description,
      image,
      gallery,
      pricePerNight,
      rating,
      totalReviews,
      amenities,
      contactNumber,
      address,
      isActive,
    } = req.body;

    if (
      !name ||
      !destination ||
      !location ||
      !description ||
      pricePerNight === undefined ||
      pricePerNight === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required hotel details.",
      });
    }

    const destinationExists = await Destination.findById(destination);

    if (!destinationExists) {
      return res.status(404).json({
        success: false,
        message: "Selected destination was not found.",
      });
    }

    const hotel = await Hotel.create({
      name,
      destination,
      location,
      description,
      image: image || "",
      gallery: gallery || [],
      pricePerNight: Number(pricePerNight),
      rating: rating === undefined ? 0 : Number(rating),
      totalReviews:
        totalReviews === undefined ? 0 : Number(totalReviews),
      amenities: amenities || [],
      contactNumber: contactNumber || "",
      address: address || "",
      isActive: isActive === undefined ? true : isActive,
    });

    const populatedHotel = await Hotel.findById(hotel._id)
      .populate("destination", "name slug city state");

    res.status(201).json({
      success: true,
      message: "Hotel created successfully.",
      hotel: populatedHotel,
    });
  } catch (error) {
    console.error("Create hotel error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create hotel.",
    });
  }
};

// UPDATE HOTEL
export const updateHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found.",
      });
    }

    const allowedFields = [
      "name",
      "destination",
      "location",
      "description",
      "image",
      "gallery",
      "pricePerNight",
      "rating",
      "totalReviews",
      "amenities",
      "contactNumber",
      "address",
      "isActive",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        hotel[field] = req.body[field];
      }
    }

    if (req.body.destination) {
      const destinationExists = await Destination.findById(
        req.body.destination
      );

      if (!destinationExists) {
        return res.status(404).json({
          success: false,
          message: "Selected destination was not found.",
        });
      }
    }

    await hotel.save();

    const updatedHotel = await Hotel.findById(hotel._id)
      .populate("destination", "name slug city state");

    res.status(200).json({
      success: true,
      message: "Hotel updated successfully.",
      hotel: updatedHotel,
    });
  } catch (error) {
    console.error("Update hotel error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update hotel.",
    });
  }
};

// DELETE HOTEL
export const deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found.",
      });
    }

    await hotel.deleteOne();

    res.status(200).json({
      success: true,
      message: "Hotel deleted successfully.",
    });
  } catch (error) {
    console.error("Delete hotel error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete hotel.",
    });
  }
};

export const uploadHotelImage = async (req, res) => {
  let uploadedImage = null;

  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image to upload.",
      });
    }

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return res.status(404).json({
        message: "Hotel not found.",
      });
    }

    uploadedImage = await uploadToCloudinary(
      req.file.buffer,
      "packgo/hotels"
    );

    const oldImage = hotel.image;
    const oldPublicId = hotel.imagePublicId;

    hotel.image = uploadedImage.imageUrl;
    hotel.imagePublicId = uploadedImage.publicId;

    await hotel.save();

    // Delete the previous Cloudinary image after successful save.
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old hotel image deletion failed:", deleteError.message);
      }
    }

    return res.status(200).json({
      message: "Hotel image uploaded successfully.",
      hotel,
    });
  } catch (error) {
    // Clean up the newly uploaded image if saving fails.
    if (uploadedImage?.publicId) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.publicId);
      } catch (deleteError) {
        console.error("Cloudinary cleanup failed:", deleteError.message);
      }
    }

    console.error("Hotel image upload error:", error);

    return res.status(500).json({
      message: "Failed to upload hotel image.",
      error: error.message,
    });
  }
};

