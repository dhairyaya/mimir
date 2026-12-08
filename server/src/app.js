import "./config/env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import jobRoutes from "./routes/jobs.js";
import radarRoutes from "./routes/radar.js";

const app = express();
app.disable("x-powered-by");

const origins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/radar", radarRoutes);

app.use((req, res) => res.status(404).json({ message: "Not found." }));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body." });
  }
  if (err.name === "CastError") {
    return res.status(404).json({ message: "Not found." });
  }
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors ?? {})[0];
    return res.status(400).json({ message: first?.message || "Invalid input." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "An account with that email already exists." });
  }
  if (err.name?.includes("Mongo") || err.name === "MongooseError") {
    return res.status(503).json({ message: "Database unavailable. Try again shortly." });
  }

  console.error("[api]", err);
  return res.status(500).json({ message: "Something went wrong on our side." });
});

export default app;
