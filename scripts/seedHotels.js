
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Destination from "../models/Destination.js";
import Hotel from "../models/Hotel.js";

dotenv.config();

const seedHotels = async () => {
  try {
    await connectDB();

    // Get ALL destinations from MongoDB
    const destinations = await Destination.find();

    if (destinations.length === 0) {
      console.log("No destinations found. Add destinations first.");
      process.exit(0);
    }

    for (const destination of destinations) {
      const city = destination.city || destination.name;

      const hotels = [
        {
          name: `${city} Comfort Stay`,
          pricePerNight: 2500,
          rating: 4.2,
          totalReviews: 35,
          description: `A comfortable demo hotel near ${city}, perfect for travellers.`,
          amenities: ["Wi-Fi", "Parking", "Room Service"],
        },
        {
          name: `${city} Premium Retreat`,
          pricePerNight: 4500,
          rating: 4.6,
          totalReviews: 52,
          description: `A premium demo hotel near ${city} with modern facilities.`,
          amenities: ["Wi-Fi", "Swimming Pool", "Restaurant", "AC"],
        },
      ];

      for (const hotelData of hotels) {
        await Hotel.updateOne(
          {
            name: hotelData.name,
            destination: destination._id,
          },
          {
            $setOnInsert: {
              ...hotelData,
              destination: destination._id,
              location: city,
              image: "",
              imagePublicId: "",
              gallery: [],
              isActive: true,
            },
          },
          { upsert: true }
        );
      }

      console.log(`2 hotels added/checked for ${city}`);
    }

    console.log(
      `Hotel seeding completed! ${destinations.length * 2} demo hotels checked.`
    );

    process.exit(0);
  } catch (error) {
    console.error("Hotel seeding failed:", error.message);
    process.exit(1);
  }
};

seedHotels();
