const mongoose = require("mongoose");

const EntrySchema = new mongoose.Schema({
  userId: {
    type: String,
    // Required to associate marbles with a user, but we'll accept a generic one if auth isn't fully hooked up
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
    type: [Number], // Add position [x,y,z] for 3D state recovery if needed, otherwise drop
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
