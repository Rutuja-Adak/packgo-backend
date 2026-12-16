
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Destination from "./models/Destination.js";

dotenv.config();

const destinations = [
  {
    name: "Manali",
    slug: "manali",
    state: "Himachal Pradesh",
    region: "North India",
    description: "Explore beautiful mountains and valleys.",
    category: ["Mountain", "Adventure"],
    isPopular: true,
  },
  {
    name: "Jaipur",
    slug: "jaipur",
    state: "Rajasthan",
    region: "North India",
    description: "Discover royal palaces and rich heritage.",
    category: ["Heritage", "Culture"],
    isPopular: true,
  },
  {
    name: "Udaipur",
    slug: "udaipur",
    state: "Rajasthan",
    region: "West India",
    description: "Experience lakes and beautiful palaces.",
    category: ["Lake", "Heritage"],
    isPopular: true,
  },
  {
    name: "Goa",
    slug: "goa",
    state: "Goa",
    region: "West India",
    description: "Enjoy beaches and coastal experiences.",
    category: ["Beach", "Adventure"],
    isPopular: true,
  },
  {
    name: "Varanasi",
    slug: "varanasi",
    state: "Uttar Pradesh",
    region: "North India",
    description: "Discover India's spiritual heritage.",
    category: ["Culture", "Spiritual"],
    isPopular: true,
  },
];

const seedData = async () => {
  try {
    await connectDB();

    await Destination.deleteMany({});

    await Destination.insertMany(destinations);

    console.log("Destinations inserted successfully!");

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
