import mongoose from "mongoose";
import Booking from "../model/BookingModel.js";
import Trip from "../model/TripModel.js";
import sendEmail from "../utils/sendEmail.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[+\d][\d\s()-]{6,19}$/;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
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

    // Prevent accidental duplicate active booking for the same user, trip, and date
    const existing = await Booking.findOne({
      userId: cleanUserId,
      tripId,
      travelDate: { $gte: dayStart, $lt: dayEnd },
      status: { $ne: "Cancelled" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You already have an active booking for this trip on that date",
      });
    }

    const totalPrice = Number(trip.price) * personsNum;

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

    let emailSent = false;

    try {
      await sendEmail({
        to: cleanEmail,
        subject: "TripNest - Booking Confirmation",
        html: `
          <div style="font-family: Arial, sans-serif; color: #10203a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            <div style="background: #0b1628; color: #ffffff; padding: 24px 28px;">
              <h2 style="margin: 0; color: #ebd299;">TripNest</h2>
              <p style="margin: 6px 0 0; color: #cbd5e1;">Booking Confirmation</p>
            </div>
            <div style="padding: 24px 28px;">
              <h3 style="margin-top: 0;">Hello ${escapeHtml(cleanName)},</h3>
              <p>Your booking request has been received and saved successfully.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                <tr><td style="padding: 8px 0; color: #5b6b82;">Booking ID</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(booking._id)}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Trip</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(trip.name)}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Destination</td><td style="padding: 8px 0;">${escapeHtml(trip.destination || "N/A")}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Travel Date</td><td style="padding: 8px 0;">${escapeHtml(dayStart.toDateString())}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Persons</td><td style="padding: 8px 0;">${personsNum}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Total Price</td><td style="padding: 8px 0; font-weight: bold;">₹${totalPrice.toLocaleString("en-IN")}</td></tr>
                <tr><td style="padding: 8px 0; color: #5b6b82;">Status</td><td style="padding: 8px 0;">${escapeHtml(booking.status)}</td></tr>
                ${cleanDescription ? `<tr><td style="padding: 8px 0; color: #5b6b82;">Special Requests</td><td style="padding: 8px 0;">${escapeHtml(cleanDescription)}</td></tr>` : ""}
              </table>
              <p style="margin-bottom: 0;">Thank you for choosing <strong>TripNest</strong>!</p>
            </div>
          </div>
        `,
      });
      emailSent = true;
      console.log(`Booking confirmation email sent for booking ${booking._id}`);
    } catch (emailError) {
      console.error(
        `Failed to send booking confirmation email for booking ${booking._id}:`,
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Booking confirmed and confirmation email sent!"
        : "Booking saved successfully, but confirmation email could not be sent.",
      data: booking,
      emailSent,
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
