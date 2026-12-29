import express from "express";
import TripController from "../controller/TripController.js";
import { requireAdmin } from "../middleware/HttpError.js";

const router = express.Router();

router.post("/add", requireAdmin, TripController.addTrip);

router.get("/all", TripController.getAllTrips);

router.get("/getTripsById/:id", TripController.getSingleTrip);

router.delete("/delete/:id", requireAdmin, TripController.deleteTrip);

router.patch("/update/:id", requireAdmin, TripController.updateTrip);

export default router;
