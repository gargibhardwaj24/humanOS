const mongoose = require("mongoose");

const TaskTemplateSchema = new mongoose.Schema({
  title: { type: String, required: true },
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
  estimatedMinutes: { type: Number, default: 30 },
  recurrence: {
    type: String,
    enum: ["daily", "weekly", "biweekly", "once"],
    default: "daily"
  }
}, { _id: true });

const ActionSystemSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  intentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Intent",
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  icon: {
    type: String,
    default: "target"
  },
  color: {
    type: String,
    default: "#6b9e1f"
  },
  weight: {
    type: Number,
    default: 20,
    min: 0,
    max: 100
  },
  baseWeight: {
    type: Number,
    default: 20
  },
  isActive: {
    type: Boolean,
    default: true
  },
  taskTemplates: [TaskTemplateSchema],
  metrics: {
    totalCompleted: { type: Number, default: 0 },
    totalSkipped: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    avgCompletionRate: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: null }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ActionSystem", ActionSystemSchema);
