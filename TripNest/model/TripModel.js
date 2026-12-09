import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    destination: {
      type: String,
      required: true,
    },

    country: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Beach Escapes",
        "Cultural Experiences",
        "Adventure Trips",
        "City Breaks",
        "Nature Retreats",
        "Luxury Getaways",
      ],
    },

    price: {
      type: Number,
      required: true,
    },

    duration: {
      type: String,
      required: true,
    },

    rating: {
      type: Number,
      default: 0,
    },

    reviewsCount: {
      type: Number,
      default: 0,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Moderate", "Challenging"],
      required: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    image: {
      type: String,
      required: true,
    },

    gallery: {
      type: [String],
      default: [],
    },

    overview: {
      type: String,
      required: true,
    },

    highlights: {
      type: [String],
      default: [],
    },

    itinerary: [
      {
        day: Number,
        title: String,
        description: String,
      },
    ],

    inclusions: {
      type: [String],
      default: [],
    },

    exclusions: {
      type: [String],
      default: [],
    },

    bestTimeToVisit: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;
