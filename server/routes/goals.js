const express = require("express");
const router = express.Router();
const Goal = require("../models/Goal");

// Get goals, optionally filtered by category
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    let filter = {};
    if (category) {
      filter.category = category;
    }
    const goals = await Goal.find(filter).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Create a new goal
router.post("/", async (req, res) => {
  try {
    const { title, description, category, userId = "anonymous" } = req.body;
    const newGoal = new Goal({ userId, title, description, category });
    const savedGoal = await newGoal.save();
    res.status(201).json(savedGoal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

// Toggle complete / update a goal
router.patch("/:id", async (req, res) => {
  try {
    const updates = req.body;
    const updatedGoal = await Goal.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updatedGoal) return res.status(404).json({ error: "Goal not found" });
    res.json(updatedGoal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

// Delete a goal
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Goal.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Goal not found" });
    res.json({ message: "Goal deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
