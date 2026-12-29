import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import HttpError from "./middleware/HttpError.js";
import TripRoutes from "./Routes/TripRoutes.js";
import BookingRoutes from "./Routes/BookingRoutes.js";
import {
  emailProvider,
  isEmailConfigured,
  verifyEmailConfig,
} from "./config/sendEmail.js";

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || !allowedOrigins || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new HttpError("Not allowed by CORS", 403));
    },
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "TripNest API is running" });
});

app.get("/api/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "ok" : "degraded",
    dbConnected: dbReady,
    emailConfigured: isEmailConfigured,
    emailProvider,
  });
});

app.use("/api/trip", TripRoutes);
app.use("/api/booking", BookingRoutes);

app.use((req, res, next) => {
  next(new HttpError("Requested route not found", 404));
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  res
    .status(error.StatusCode || 500)
    .json({ success: false, message: error.message || "Internal server error" });
});

const port = process.env.PORT || 5000;

async function server() {
  try {
    await connectDB();

    // Non-blocking SMTP health check so startup logs clearly show email status
    verifyEmailConfig().catch(() => {});

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

server();
