const express = require("express");
const router = express.Router();
const FocusSession = require("../models/FocusSession");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const { today } = req.query;
    let filter = { userId: req.userId };

    if (today === 'true') {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      
      filter.sessionDate = { $gte: startOfDay, $lt: endOfDay };
    }

    const sessions = await FocusSession.find(filter).sort({ sessionDate: -1 });
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { taskName, duration, status } = req.body;
    
    const newSession = new FocusSession({
      userId: req.userId,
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
