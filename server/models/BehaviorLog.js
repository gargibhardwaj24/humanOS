const mongoose = require("mongoose");

const BehaviorLogSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  intentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Intent",
    default: null
  },
  event: {
    type: String,
    enum: [
      "task_completed", "task_skipped", "task_deferred",
      "system_paused", "system_resumed", "weight_adjusted",
      "mood_input", "session_started", "session_ended",
      "intent_created", "intent_completed"
    ],
    required: true
  },
  systemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ActionSystem",
    default: null
  },
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DailyTask",
    default: null
  },
  metadata: {
    mood: { type: String, default: null },
    energy: { type: String, enum: ["low", "medium", "high", null], default: null },
    timeOfDay: { type: String, default: null },
    completionTime: { type: Number, default: null },
    streak: { type: Number, default: null },
    oldWeight: { type: Number, default: null },
    newWeight: { type: Number, default: null },
    notes: { type: String, default: null }
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("BehaviorLog", BehaviorLogSchema);
