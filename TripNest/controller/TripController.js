import cloudinary from "../config/Cloudinary.js";
import HttpError from "../middleware/HttpError.js";
import Trip from "../model/TripModel.js";
// Add Trip
const add = async (req, res, next) => {
  try {
    const {
      TripTitle,
      Destination,
      StartLocation,
      StartDate,
      EndDate,
      Description,
      Budget,
      Status,
    } = req.body;

    const newTrip = new Trip({
      TripTitle,
      Destination,
      StartLocation,
      StartDate,
      EndDate,
      Description,
      Budget,
      Status,
      TripImage: req.file?.path || "",
      cloudinary_id: req.file?.filename || "",
    });

    await newTrip.save();

    res.status(201).json({
      success: true,
      message: "New Trip added successfully",
      newTrip,
    });
  } catch (error) {
    next(new HttpError(error.message));
  }
};

// Get All Trips
const getall = async (req, res, next) => {
  try {
    const TripData = await Trip.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "All trips found successfully",
      TripData,
    });
  } catch (error) {
    next(new HttpError(error.message));
  }
};

// Delete Trip
const Delete = async (req, res, next) => {
  try {
    const TripData = await Trip.findById(req.params.id);

    if (!TripData) {
      return next(new HttpError("Trip not found", 404));
    }

    if (TripData.cloudinary_id) {
      await cloudinary.uploader.destroy(TripData.cloudinary_id);
    }

    await Trip.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Trip deleted successfully",
    });
  } catch (error) {
    next(new HttpError(error.message));
  }
};

// Update Trip
const update = async (req, res, next) => {
  try {
    const TripData = await Trip.findById(req.params.id);

    if (!TripData) {
      return next(new HttpError("Trip not found", 404));
    }

    const updates = Object.keys(req.body);

    const allowField = [
      "TripTitle",
      "Destination",
      "StartLocation",
      "StartDate",
      "EndDate",
      "Description",
      "Budget",
      "Status",
    ];

    const isValidUpdate = updates.every((field) => allowField.includes(field));

    if (!isValidUpdate) {
      return next(new HttpError("Invalid update fields", 400));
    }

    if (req.file) {
      if (TripData.cloudinary_id) {
        await cloudinary.uploader.destroy(TripData.cloudinary_id);
      }

      TripData.TripImage = req.file.path;
      TripData.cloudinary_id = req.file.filename;
    }

    updates.forEach((field) => {
      TripData[field] = req.body[field];
    });

    await TripData.save();

    res.status(200).json({
      success: true,
      message: "Trip updated successfully",
      TripData,
    });
  } catch (error) {
    next(new HttpError(error.message));
  }
};

export default { add, getall, Delete, update };
