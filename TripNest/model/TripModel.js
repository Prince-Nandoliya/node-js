import mongoose from "mongoose";

const TripSchema = new mongoose.Schema(
  {
    TripTitle: {
      type: String,
      required: true,
      trim: true,
    },

    Destination: {
      type: String,
      required: true,
    },

    StartLocation: {
      type: String,
      required: true,
    },

    StartDate: {
      type: Date,
      required: true,
    },

    EndDate: {
      type: Date,
      required: true,
    },

    Description: {
      type: String,
      required: true,
    },

    Budget: {
      type: Number,
      required: true,
      min: 0,
    },

    TripImage: {
      type: String,
      default: "",
    },
    cloudinary_id: {
      type: String,
    },

    Status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Completed"],
      default: "Upcoming",
    },
  },
  { timestamps: true },
);

const Trip = mongoose.model("Trip", TripSchema);

export default Trip;
