const mongoose = require("mongoose");

const DailyTaskSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  intentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Intent",
    required: true
  },
  systemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ActionSystem",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ["practice", "learn", "build", "apply", "reflect", "mixed"],
    default: "practice"
  },
  effort: {
    type: String,
    enum: ["light", "medium", "deep"],
    default: "medium"
  },
  estimatedMinutes: {
    type: Number,
    default: 30
  },
  isFallback: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ["pending", "completed", "skipped", "deferred"],
    default: "pending"
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  completedAt: {
    type: Date,
    default: null
  },
  skippedAt: {
    type: Date,
    default: null
  },
  moodAtCompletion: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: ""
  },
  notes: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("DailyTask", DailyTaskSchema);
