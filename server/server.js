const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Serve uploaded files statically
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/entries", require("./routes/entries"));
app.use("/api/focus", require("./routes/focus"));
app.use("/api/goals", require("./routes/goals"));
app.use("/api/intents", require("./routes/intents"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/gemini", require("./routes/gemini"));
app.use("/api/vision", require("./routes/vision"));

app.listen(5000, () => {
  console.log("Server running on port 5000");
});