const mongoose = require("mongoose");

const GoalSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    default: "anonymous"
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'yearly'],
    required: true,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model("Goal", GoalSchema);
