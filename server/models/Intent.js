const mongoose = require("mongoose");

const IntentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  templateId: {
    type: String,
    default: "custom"
  },
  status: {
    type: String,
    enum: ["active", "paused", "completed", "archived"],
    default: "active"
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  targetDate: {
    type: Date,
    default: null
  },
  preferences: {
    dailyTaskCount: { type: Number, default: 4, min: 2, max: 7 },
    effortLevel: { type: String, enum: ["light", "balanced", "intense"], default: "balanced" }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Intent", IntentSchema);
