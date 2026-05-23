const mongoose = require("mongoose");

const GoalCacheSchema = new mongoose.Schema({
  // Normalized goal string for exact matching (lowercase, stop-words removed, sorted)
  normalizedGoal: { type: String, required: true, index: true },
  // Extracted keywords for fuzzy/overlap matching
  keywords: [String],
  // Original goal text (for display in trending suggestions)
  goalText: { type: String, required: true },
  // Short display title (extracted or generated)
  displayTitle: { type: String, default: "" },
  // Full cached response from Gemini: { questions, plan }
  response: { type: Object, required: true },
  // Number of times this cache entry was served
  hitCount: { type: Number, default: 1 },
  // Auto-expire after 14 days
  createdAt: { type: Date, default: Date.now, expires: 1209600 },
});

// Compound index for trending query: sort by hitCount descending
GoalCacheSchema.index({ hitCount: -1, createdAt: -1 });

module.exports = mongoose.model("GoalCache", GoalCacheSchema);
