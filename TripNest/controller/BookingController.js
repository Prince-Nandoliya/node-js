import mongoose from "mongoose";
import Booking from "../model/BookingModel.js";
import Trip from "../model/TripModel.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[+\d][\d\s()-]{6,19}$/;

// 1. Add New Booking
const addBooking = async (req, res) => {
  try {
    const {
      userId,
      tripId,
      name,
      email,
      mobile,
      persons,
      travelDate,
      description,
    } = req.body;

    const cleanUserId = typeof userId === "string" ? userId.trim() : "";
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanMobile = typeof mobile === "string" ? mobile.trim() : "";
    const cleanDescription =
      typeof description === "string" ? description.trim().slice(0, 1000) : "";

    if (
      !cleanUserId ||
      !tripId ||
      !cleanName ||
      !cleanEmail ||
      !cleanMobile ||
      persons === undefined ||
      persons === null ||
      persons === "" ||
      !travelDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID",
      });
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (!MOBILE_REGEX.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid mobile number",
      });
    }

    const personsNum = Number(persons);

    if (!Number.isInteger(personsNum) || personsNum < 1 || personsNum > 20) {
      return res.status(400).json({
        success: false,
        message: "Persons count must be a whole number between 1 and 20",
      });
    }

    const date = new Date(travelDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel date",
      });
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const dayStart = new Date(date);
    dayStart.setUTCHours(0, 0, 0, 0);

    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    if (dayStart < todayStart) {
      return res.status(400).json({
        success: false,
        message: "Travel date cannot be in the past",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    // Prevent duplicate active bookings
    const existing = await Booking.findOne({
      userId: cleanUserId,
      tripId,
      travelDate: {
        $gte: dayStart,
        $lt: dayEnd,
      },
      status: { $ne: "Cancelled" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "You already have an active booking for this trip on that date",
      });
    }

    const totalPrice = Number(trip.price) * personsNum;

    // Create Booking
    const booking = await Booking.create({
      userId: cleanUserId,
      tripId,
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      persons: personsNum,
      totalPrice,
      travelDate: dayStart,
      description: cleanDescription,
    });

    return res.status(201).json({
      success: true,
      message: "Booking confirmed successfully!",
      data: booking,
    });
  } catch (error) {
    console.error("addBooking error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get My Bookings
const getMyBookings = async (req, res) => {
  try {
    const userId =
      typeof req.params.userId === "string" ? req.params.userId.trim() : "";

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const bookings = await Booking.find({ userId })
      .populate("tripId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("getMyBookings error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Cancel Booking
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const userId =
      typeof req.body?.userId === "string" ? req.body.userId.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking already cancelled",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    console.error("cancelBooking error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  addBooking,
  getMyBookings,
  cancelBooking,
};
