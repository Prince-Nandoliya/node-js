import express from "express";
import connectDB from "./config/db.js";
import HttpError from "./middleware/HttpError.js";
import dotenv from "dotenv";
import TripRoutes from "./Routes/TripRoutes.js";
import BookingRoutes from "./Routes/BookingRoutes.js";
import cors from "cors";

dotenv.config({ path: "./.env" });

const app = express();

app.use(cors());

app.get("/", (req, res) => {
  res.json("hello from server");
});

app.use(express.json());

app.use("/api/trip", TripRoutes);

app.use("/api/booking", BookingRoutes);

app.use((req, res, next) => {
  next(new HttpError("requested routes are not found"));
});

app.use((Error, req, res, next) => {
  if (req.headersSent) {
    return next(Error);
  }

  res
    .status(Error.StatusCode || 500)
    .json({ message: Error.message || "internal server error" });
});

const port = 5000;

async function server() {
  try {
    const connect = await connectDB();

    if (!connect) {
      console.log("Database connection failed");
    }
    app.listen(port, (err) => {
      if (err) {
        return console.log(err.message);
      }

      console.log(`server runing on port${port}`);
    });
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
}
server();
