const express = require("express");
const router = express.Router();
const Intent = require("../models/Intent");
const ActionSystem = require("../models/ActionSystem");
const BehaviorLog = require("../models/BehaviorLog");
const DailyTask = require("../models/DailyTask");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const { status } = req.query;
    let filter = { userId: req.userId };
    if (status) filter.status = status;
    const intents = await Intent.find(filter).sort({ createdAt: -1 });
    res.json(intents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Get all active intents with progress stats ──
router.get("/stats", auth, async (req, res) => {
  try {
    const intents = await Intent.find({ userId: req.userId, status: "active" }).sort({ createdAt: -1 });
    if (!intents || intents.length === 0) return res.json([]);

    const intentIds = intents.map(i => i._id);

    // Aggregate task stats per intent
    const taskStats = await DailyTask.aggregate([
      { $match: { userId: req.userId, intentId: { $in: intentIds } } },
      {
        $group: {
          _id: "$intentId",
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
          skippedTasks: { $sum: { $cond: [{ $eq: ["$status", "skipped"] }, 1, 0] } },
          totalMinutes: { $sum: "$estimatedMinutes" },
          completedMinutes: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, "$estimatedMinutes", 0] }
          }
        }
      }
    ]);

    // Get system counts per intent
    const systemCounts = await ActionSystem.aggregate([
      { $match: { userId: req.userId, intentId: { $in: intentIds }, isActive: true } },
      { $group: { _id: "$intentId", count: { $sum: 1 } } }
    ]);

    const statsMap = {};
    taskStats.forEach(s => { statsMap[s._id.toString()] = s; });
    const sysMap = {};
    systemCounts.forEach(s => { sysMap[s._id.toString()] = s.count; });

    const result = intents.map(intent => {
      const stats = statsMap[intent._id.toString()] || { totalTasks: 0, completedTasks: 0, skippedTasks: 0, totalMinutes: 0, completedMinutes: 0 };
      const progress = stats.totalTasks > 0
        ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
        : 0;

      return {
        _id: intent._id,
        title: intent.title,
        description: intent.description,
        templateId: intent.templateId,
        status: intent.status,
        createdAt: intent.createdAt,
        startDate: intent.startDate,
        targetDate: intent.targetDate,
        preferences: intent.preferences,
        systemCount: sysMap[intent._id.toString()] || 0,
        stats: {
          totalTasks: stats.totalTasks,
          completedTasks: stats.completedTasks,
          skippedTasks: stats.skippedTasks,
          totalMinutes: stats.totalMinutes,
          completedMinutes: stats.completedMinutes,
          progress
        }
      };
    });

    res.json(result);
  } catch (err) {
    console.error("Intent stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const intent = await Intent.findOne({ _id: req.params.id, userId: req.userId });
    if (!intent) return res.status(404).json({ error: "Intent not found" });
    res.json(intent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, templateId, targetDate, preferences, systems } = req.body;

    // Sanitize targetDate: empty string, "null", or invalid → null
    let cleanTargetDate = null;
    if (targetDate && targetDate !== "null") {
      const d = new Date(targetDate);
      if (!isNaN(d.getTime())) cleanTargetDate = d;
    }

    // Sanitize preferences
    const cleanPrefs = {
      dailyTaskCount: Math.min(7, Math.max(2, parseInt(preferences?.dailyTaskCount) || 4)),
      effortLevel: ['light', 'balanced', 'intense'].includes(preferences?.effortLevel)
        ? preferences.effortLevel : 'balanced'
    };

    const newIntent = new Intent({
      userId: req.userId,
      title,
      description: description || "",
      templateId: templateId || "custom",
      targetDate: cleanTargetDate,
      preferences: cleanPrefs
    });
    const savedIntent = await newIntent.save();

    if (systems && Array.isArray(systems) && systems.length > 0) {
      const VALID_CATEGORIES = ["practice", "learn", "build", "apply", "reflect"];
      const VALID_EFFORTS = ["light", "medium", "deep"];
      const VALID_RECURRENCES = ["daily", "weekly", "biweekly", "once"];

      const systemDocs = systems.map(s => ({
        userId: req.userId,
        intentId: savedIntent._id,
        name: s.name,
        description: s.description || "",
        icon: s.icon || "target",
        color: s.color || "#6b9e1f",
        weight: s.weight || 20,
        baseWeight: s.weight || 20,
        isActive: s.isActive !== false,
        taskTemplates: (s.taskTemplates || []).map(t => ({
          title: t.title,
          category: VALID_CATEGORIES.includes(t.category) ? t.category : "practice",
          effort: VALID_EFFORTS.includes(t.effort) ? t.effort : "medium",
          estimatedMinutes: t.estimatedMinutes || 30,
          recurrence: VALID_RECURRENCES.includes(t.recurrence) ? t.recurrence : "daily"
        }))
      }));

      try {
        await ActionSystem.insertMany(systemDocs);
      } catch (sysErr) {
        console.error("Failed to save action systems:", sysErr.message);
        // Don't fail the whole request — intent is already saved
      }
    }

    await BehaviorLog.create({
      userId: req.userId,
      intentId: savedIntent._id,
      event: "intent_created",
      metadata: { notes: `Created intent: ${title}` }
    });

    res.status(201).json(savedIntent);
  } catch (err) {
    console.error("Intent creation error:", err.message || err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message).join(', ');
      return res.status(400).json({ error: `Validation failed: ${messages}` });
    }
    res.status(400).json({ error: err.message || "Bad request" });
  }
});

router.patch("/:id", auth, async (req, res) => {
  try {
    // Whitelist allowed fields
    const allowed = ["title", "description", "status", "targetDate", "preferences"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const updatedIntent = await Intent.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true }
    );
    if (!updatedIntent) return res.status(404).json({ error: "Intent not found" });

    if (updates.status === "completed") {
      await BehaviorLog.create({
        userId: req.userId,
        intentId: updatedIntent._id,
        event: "intent_completed"
      });
    }

    res.json(updatedIntent);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Intent.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ error: "Intent not found" });

    await ActionSystem.deleteMany({ intentId: req.params.id, userId: req.userId });
    await DailyTask.deleteMany({ intentId: req.params.id, userId: req.userId });
    await BehaviorLog.deleteMany({ intentId: req.params.id, userId: req.userId });

    res.json({ message: "Intent and related data deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/systems", auth, async (req, res) => {
  try {
    const systems = await ActionSystem.find({
      intentId: req.params.id,
      userId: req.userId
    }).sort({ weight: -1 });
    res.json(systems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/systems", auth, async (req, res) => {
  try {
    const { name, description, icon, color, weight, taskTemplates } = req.body;
    const system = new ActionSystem({
      userId: req.userId,
      intentId: req.params.id,
      name,
      description: description || "",
      icon: icon || "target",
      color: color || "#6b9e1f",
      weight: weight || 20,
      baseWeight: weight || 20,
      taskTemplates: taskTemplates || []
    });
    const saved = await system.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.patch("/:id/systems/:sid", auth, async (req, res) => {
  try {
    // Whitelist allowed fields
    const allowed = ["name", "description", "icon", "color", "weight", "baseWeight", "isActive", "taskTemplates"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const oldSystem = await ActionSystem.findOne({
      _id: req.params.sid,
      intentId: req.params.id,
      userId: req.userId
    });
    if (!oldSystem) return res.status(404).json({ error: "System not found" });

    if (updates.weight !== undefined && updates.weight !== oldSystem.weight) {
      await BehaviorLog.create({
        userId: req.userId,
        intentId: req.params.id,
        systemId: req.params.sid,
        event: "weight_adjusted",
        metadata: { oldWeight: oldSystem.weight, newWeight: updates.weight }
      });
    }

    if (updates.isActive === false && oldSystem.isActive === true) {
      await BehaviorLog.create({
        userId: req.userId, intentId: req.params.id, systemId: req.params.sid,
        event: "system_paused"
      });
    } else if (updates.isActive === true && oldSystem.isActive === false) {
      await BehaviorLog.create({
        userId: req.userId, intentId: req.params.id, systemId: req.params.sid,
        event: "system_resumed"
      });
    }

    const updated = await ActionSystem.findOneAndUpdate(
      { _id: req.params.sid, intentId: req.params.id, userId: req.userId },
      updates,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id/systems/:sid", auth, async (req, res) => {
  try {
    const deleted = await ActionSystem.findOneAndDelete({
      _id: req.params.sid,
      intentId: req.params.id,
      userId: req.userId
    });
    if (!deleted) return res.status(404).json({ error: "System not found" });

    await DailyTask.deleteMany({ systemId: req.params.sid, userId: req.userId });
    res.json({ message: "System deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
