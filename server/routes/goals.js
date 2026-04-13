const express = require("express");
const router = express.Router();
const Goal = require("../models/Goal");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const { category, parentId } = req.query;
    let filter = { userId: req.userId };
    if (category) filter.category = category;
    if (parentId === "null" || parentId === "") {
      filter.parentId = null;
    } else if (parentId) {
      filter.parentId = parentId;
    }
    const goals = await Goal.find(filter).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const {
      title, description, category,
      parentId = null,
      parentContinent = null,
      parentCountry = null,
      parentState = null,
    } = req.body;
    const newGoal = new Goal({
      userId: req.userId, title, description, category,
      parentId, parentContinent, parentCountry, parentState,
    });
    const savedGoal = await newGoal.save();
    res.status(201).json(savedGoal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.patch("/:id", auth, async (req, res) => {
  try {
    const updates = req.body;
    const updatedGoal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true }
    );
    if (!updatedGoal) return res.status(404).json({ error: "Goal not found" });
    res.json(updatedGoal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ error: "Goal not found" });

    await Goal.deleteMany({ parentId: req.params.id, userId: req.userId });
    res.json({ message: "Goal deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
