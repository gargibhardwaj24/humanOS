const mongoose = require("mongoose");

const EntrySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true, 
    default: "anonymous"
  },
  moodId: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  position: {
    type: [Number], 
    required: false
  },
  entryDate: {
    type: Date,
    default: Date.now,
  },
  reason: {
    type: String,
    default: "",
  },
  journal: {
    type: String,
    default: "",
  }
});

module.exports = mongoose.model("Entry", EntrySchema);
