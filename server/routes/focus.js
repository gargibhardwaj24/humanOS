const express = require("express");
const router = express.Router();
const FocusSession = require("../models/FocusSession");

// Get all focus sessions (optionally filtered by today)
router.get("/", async (req, res) => {
  try {
    const { today } = req.query;
    let filter = {};
    
    // Default: fetch sessions for this specific user. For now, it's global "anonymous"
    // Wait, the user wants "how many sessions are logged in per day"
    // Filtering by 'today' boolean
    if (today === 'true') {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      
      filter.sessionDate = { $gte: startOfDay, $lt: endOfDay };
    }
    
    // Sort descending by date
    const sessions = await FocusSession.find(filter).sort({ sessionDate: -1 });
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Save a newly finished or abandoned session
router.post("/", async (req, res) => {
  try {
    const { taskName, duration, status, userId = "anonymous" } = req.body;
    
    const newSession = new FocusSession({
      userId,
      taskName,
      duration,
      status
    });
    
    const savedSession = await newSession.save();
    res.status(201).json(savedSession);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

module.exports = router;
