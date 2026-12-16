
import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    // User who created this trip
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Selected destination
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      required: true,
    },

    // Trip dates
    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    // Number of travellers
    travelers: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
      default: 1,
    },

    // Estimated trip budget
    budget: {
      type: Number,
      min: 0,
      default: 0,
    },

    // Additional information
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    // Trip status
    status: {
      type: String,
      enum: ["planned", "completed", "cancelled"],
      default: "planned",
    },
  },
  {
    timestamps: true,
  }
);

// Validate trip dates
tripSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.endDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate(
      "endDate",
      "End date cannot be before start date."
    );
  }
});

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;
