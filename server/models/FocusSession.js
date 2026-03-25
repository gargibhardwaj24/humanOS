const mongoose = require("mongoose");

const FocusSessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    default: "anonymous"
  },
  taskName: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['completed', 'abandoned'],
    required: true,
  },
  sessionDate: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model("FocusSession", FocusSessionSchema);
