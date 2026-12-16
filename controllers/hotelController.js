
import Hotel from "../models/Hotel.js";
import Destination from "../models/Destination.js";

// GET ALL HOTELS
export const getHotels = async (req, res) => {
  try {
    const {
      search,
      destination,
      minPrice,
      maxPrice,
      rating,
    } = req.query;

    const filter = { isActive: true };

    // Search by hotel name or location
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by destination slug
    if (destination) {
      const destinationData = await Destination.findOne({
        slug: destination,
      });

      if (!destinationData) {
        return res.status(200).json({
          success: true,
          count: 0,
          hotels: [],
        });
      }

      filter.destination = destinationData._id;
    }

    if (minPrice || maxPrice) {
      filter.pricePerNight = {};

      if (minPrice) {
        filter.pricePerNight.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.pricePerNight.$lte = Number(maxPrice);
      }
    }

    if (rating) {
      filter.rating = { $gte: Number(rating) };
    }

    const hotels = await Hotel.find(filter)
      .populate("destination", "name slug location")
      .sort({ rating: -1, pricePerNight: 1 });

    res.status(200).json({
      success: true,
      count: hotels.length,
      hotels,
    });
  } catch (error) {
    console.error("Get hotels error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch hotels.",
    });
  }
};

// GET SINGLE HOTEL
export const getHotelById = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("destination", "name slug location");

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found.",
      });
    }

    res.status(200).json({
      success: true,
      hotel,
    });
  } catch (error) {
    console.error("Get hotel error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch hotel details.",
    });
  }
};
