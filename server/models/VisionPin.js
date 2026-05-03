const mongoose = require("mongoose");

const VisionPinSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageUrl: { type: String, required: true },
  caption: { type: String, default: "" },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

VisionPinSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("VisionPin", VisionPinSchema);
