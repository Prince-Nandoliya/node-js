import express from "express";
import BookingController from "../controller/BookingController.js";

const router = express.Router();

router.post("/add", BookingController.addBooking);

router.get("/my-bookings/:userId", BookingController.getMyBookings);

router.patch("/cancel/:id", BookingController.cancelBooking);

export default router;
