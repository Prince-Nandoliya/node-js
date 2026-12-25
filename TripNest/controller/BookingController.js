import Booking from "../model/BookingModel.js";
import Trip from "../model/TripModel.js";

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

    if (
      !userId ||
      !tripId ||
      !name ||
      !email ||
      !mobile ||
      !persons ||
      !travelDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields are required",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    if (!Number.isInteger(Number(persons)) || Number(persons) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid persons count",
      });
    }

    const date = new Date(travelDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel date",
      });
    }

    const totalPrice = trip.price * Number(persons);

    const booking = await Booking.create({
      userId,
      tripId,
      name,
      email,
      mobile,
      persons: Number(persons),
      totalPrice,
      travelDate: date,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Booking added successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get My Bookings
const getMyBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ userId })
      .populate("tripId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Cancel Booking
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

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

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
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
