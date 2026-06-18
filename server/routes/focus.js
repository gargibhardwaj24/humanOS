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
    const { taskName, duration, actualDuration, status } = req.body;

    // Input validation — must match FocusSession model enum exactly
    const validStatuses = ["completed", "abandoned", "in_progress"];
    const cleanStatus = validStatuses.includes(status) ? status : "in_progress";
    
    const newSession = new FocusSession({
      userId: req.userId,
      taskName: typeof taskName === "string" ? taskName.trim().slice(0, 200) : "Focus Session",
      duration: Number.isFinite(duration) ? Math.min(Math.max(duration, 0), 1440) : 25,
      actualDuration: Number.isFinite(actualDuration) ? Math.min(Math.max(actualDuration, 0), 1440) : undefined,
      status: cleanStatus
    });
    
    const savedSession = await newSession.save();
    res.status(201).json(savedSession);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const { actualDuration, status } = req.body;
    
    const updatedSession = await FocusSession.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: { actualDuration, status } },
      { new: true }
    );
    
    if (!updatedSession) {
      return res.status(404).json({ error: "Session not found" });
    }
    
    res.json(updatedSession);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
