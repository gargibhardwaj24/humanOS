const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

// Trust proxy is required for express-rate-limit when hosted on Render/Heroku
app.set("trust proxy", 1);

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }, // allow serving uploaded images cross-origin
}));

// CORS — reads allowed origins from env, falls back to localhost for dev
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map(s => s.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Body parsing with size limits to prevent DoS
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Global API rate limiter — prevents spam on data routes
// Auth routes have their own stricter limiters that override this
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000, // 2000 requests per window per IP — dashboard fires 5+ calls per page load
  message: { error: "Too many requests. Please slow down." },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (req.path.startsWith("/uploads")) return true;
    // Never rate-limit the silent token refresh — hitting the limit here
    // would silently log users out. The /auth/login limiter is the gate.
    if (req.path === "/auth/refresh") return true;
    // Keepalive ping hit by external cron (e.g. cron-job.org) to prevent
    // Render free-tier spin-down. Must not be rate-limited.
    if (req.path === "/ping") return true;
    return false;
  },
});
app.use("/api/", apiLimiter);

// Keepalive endpoint — point an external cron at GET /api/ping to keep
// the Render free-tier instance warm. Returns quickly without touching the DB.
app.get("/api/ping", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Serve uploaded files statically
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/entries", require("./routes/entries"));
app.use("/api/focus", require("./routes/focus"));
app.use("/api/goals", require("./routes/goals"));
app.use("/api/intents", require("./routes/intents"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/gemini", require("./routes/gemini"));
app.use("/api/vision", require("./routes/vision"));

// Global error handler — hide internal details in production
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err);
  const message = process.env.NODE_ENV === "production"
    ? "Internal server error"
    : err.message || "Internal server error";
  res.status(err.status || 500).json({ error: message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});