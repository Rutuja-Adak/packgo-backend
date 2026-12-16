
import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
  {
    // Destination name
    name: {
      type: String,
      required: true,
      trim: true,
    },
slug: {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true,
},
    // City and state information
    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      default: "India",
    },

    // Geographical region
    region: {
      type: String,
      required: true,
      enum: [
        "North India",
        "South India",
        "East India",
        "West India",
        "Central India",
        "Northeast India",
      ],
    },

    // Destination category
    category: {
      type: String,
      required: true,
      trim: true,
    },

    // Destination description
    description: {
      type: String,
      required: true,
    },

    // Main destination image URL
   image: {
  type: String,
  default: "",
},

imagePublicId: {
  type: String,
  default: "",
},
imageSource: {
  type: String,
  default: "",
},

imageAuthor: {
  type: String,
  default: "",
},

imageLicense: {
  type: String,
  default: "",
},

imageLicenseUrl: {
  type: String,
  default: "",
},imageUploadAttemptedAt: {
  type: Date,
  default: null,
},
imageUploadRetryAfter: {
  type: Date,
  default: null,
},
    // Additional destination images
    gallery: {
      type: [String],
      default: [],
    },

    // Popular destination or not
    popular: {
      type: Boolean,
      default: false,
    },

    // Featured destination or not
    featured: {
      type: Boolean,
      default: false,
    },

    // Best time to visit
    bestTimeToVisit: {
      type: String,
      default: "",
    },

    // Approximate entry fee
    entryFee: {
      type: String,
      default: "Not specified",
    },

    // Search keywords
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Search destinations by name, city, state and description
destinationSchema.index({
  name: "text",
  city: "text",
  state: "text",
  description: "text",
});

const Destination = mongoose.model(
  "Destination",
  destinationSchema
);

export default Destination;
