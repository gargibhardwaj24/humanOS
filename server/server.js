const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/entries", require("./routes/entries"));
app.use("/api/focus", require("./routes/focus"));
app.use("/api/goals", require("./routes/goals"));
app.use("/api/profile", require("./routes/profile"));

app.listen(5000, () => {
  console.log("Server running on port 5000");
});