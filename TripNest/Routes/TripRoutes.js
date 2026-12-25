import express from "express";
import TripController from "../controller/TripController.js";

const router = express.Router();

router.post("/add", TripController.addTrip);

router.get("/all", TripController.getAllTrips);

router.get("/getTripsById/:id", TripController.getSingleTrip);

router.delete("/delete/:id", TripController.deleteTrip);

router.patch("/update/:id", TripController.updateTrip);

export default router;
