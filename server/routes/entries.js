const express = require("express");
const router = express.Router();
const Entry = require("../models/Entry");

// Get all entries for a specific month/year
router.get("/", async (req, res) => {
  try {
    const { month, year } = req.query;
    let filter = {};
    
    // If month/year provided, filter by that month. Else, get all.
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      filter.entryDate = { $gte: startDate, $lt: endDate };
    }
    
    const entries = await Entry.find(filter).sort({ entryDate: 1 });
    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Add a new entry (marble dropped)
router.post("/", async (req, res) => {
  try {
    const { moodId, color, position, journal, reason, userId = "anonymous" } = req.body;
    
    const newEntry = new Entry({
      userId,
      moodId,
      color,
      position,
      journal,
      reason
    });
    
    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

module.exports = router;
