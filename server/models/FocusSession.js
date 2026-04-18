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
  actualDuration: {
    type: Number,
    required: false,
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'abandoned'],
    required: true,
  },
  sessionDate: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model("FocusSession", FocusSessionSchema);
