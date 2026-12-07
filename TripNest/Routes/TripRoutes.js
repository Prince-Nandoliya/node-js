import express from "express";
import TripController from "../controller/TripController.js";
import uploads from "../middleware/uploads.js";

const router = express.Router();

router.post("/add", uploads.single("TripImage"), TripController.add);

router.get("/all", TripController.getall);

router.delete("/delete/:id", TripController.Delete);

router.patch("/update/:id", uploads.single("TripImage"), TripController.update);

export default router;
