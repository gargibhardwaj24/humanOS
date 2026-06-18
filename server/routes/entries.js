const express = require("express");
const router = express.Router();
const Entry = require("../models/Entry");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    let filter = { userId: req.userId };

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

router.post("/", auth, async (req, res) => {
  try {
    const { moodId, color, position, journal, reason } = req.body;
    
    // Input validation
    if (!moodId || typeof moodId !== "string") {
      return res.status(400).json({ error: "moodId is required" });
    }
    if (!color || typeof color !== "string") {
      return res.status(400).json({ error: "color is required" });
    }

    const newEntry = new Entry({
      userId: req.userId,
      moodId: moodId.trim().slice(0, 50),
      color: color.trim().slice(0, 20),
      position,
      journal: typeof journal === "string" ? journal.trim().slice(0, 5000) : "",
      reason: typeof reason === "string" ? reason.trim().slice(0, 200) : ""
    });
    
    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const entry = await Entry.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!entry) return res.status(404).json({ error: "Entry not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
