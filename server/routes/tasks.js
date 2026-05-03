const express = require("express");
const router = express.Router();
const DailyTask = require("../models/DailyTask");
const ActionSystem = require("../models/ActionSystem");
const BehaviorLog = require("../models/BehaviorLog");
const Intent = require("../models/Intent");
const auth = require("../middleware/auth");

function getDateRange(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

router.get("/today", auth, async (req, res) => {
  try {
    const { intentId } = req.query;
    const { start, end } = getDateRange(new Date());
    const filter = {
      userId: req.userId,
      scheduledDate: { $gte: start, $lte: end }
    };
    if (intentId) filter.intentId = intentId;
    const tasks = await DailyTask.find(filter).sort({ effort: -1, createdAt: 1 });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/generate", auth, async (req, res) => {
  try {
    const { start, end } = getDateRange(new Date());

    const activeIntents = await Intent.find({ userId: req.userId, status: "active" });
    if (!activeIntents || activeIntents.length === 0) {
      return res.json({ tasks: [], generated: false, message: "No active intent" });
    }

    const existingTasks = await DailyTask.find({
      userId: req.userId,
      scheduledDate: { $gte: start, $lte: end }
    });

    const intentsWithTasks = new Set(existingTasks.map(t => t.intentId.toString()));
    const intentsNeedingTasks = activeIntents.filter(i => !intentsWithTasks.has(i._id.toString()));

    if (intentsNeedingTasks.length === 0) {
      return res.json({ tasks: existingTasks, generated: false, message: "Tasks already exist for today" });
    }

    let allGeneratedTasks = [];

    for (const intent of intentsNeedingTasks) {
      const systems = await ActionSystem.find({
        userId: req.userId,
        intentId: intent._id,
        isActive: true
      });
      if (systems.length === 0) continue;

      const dailyCount = intent.preferences?.dailyTaskCount || 4;
      const effortLevel = intent.preferences?.effortLevel || "balanced";

      const totalWeight = systems.reduce((sum, s) => sum + s.weight, 0);
      if (totalWeight === 0) continue;

      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 7);
      const recentTasks = await DailyTask.find({
        userId: req.userId,
        intentId: intent._id,
        scheduledDate: { $gte: weekStart }
      });
      const recentTitles = new Set(recentTasks.map(t => t.title));

      let taskSlots = [];

      systems.forEach(system => {
        const proportion = system.weight / totalWeight;
        const slotCount = Math.max(1, Math.round(proportion * dailyCount));

        let available = [...system.taskTemplates];
        
        // If the user created a custom system without predefined templates,
        // we provide a dynamic fallback template so they still get action items!
        if (available.length === 0) {
          available = [{
            title: `Focus session: ${system.name}`,
            category: 'mixed',
            effort: 'medium',
            estimatedMinutes: 30
          }];
        }

        if (effortLevel === "light") {
          const nonDeep = available.filter(t => t.effort !== "deep");
          if (nonDeep.length > 0) available = nonDeep;
        }

        available.sort(() => Math.random() - 0.5);

        const preferred = available.filter(t => !recentTitles.has(t.title));
        const pool = preferred.length > 0 ? preferred : available;

        for (let i = 0; i < slotCount && pool.length > 0; i++) {
          const template = pool[i % pool.length];
          taskSlots.push({
            userId: req.userId,
            intentId: intent._id,
            systemId: system._id,
            title: template.title,
            category: template.category || 'mixed',
            effort: template.effort || 'medium',
            estimatedMinutes: template.estimatedMinutes || 30,
            status: "pending",
            scheduledDate: start,
            systemName: system.name,
            systemColor: system.color,
            systemIcon: system.icon
          });
        }
      });

      let deepCount = taskSlots.filter(t => t.effort === "deep").length;
      if (deepCount > 1) {
        let kept = false;
        taskSlots = taskSlots.filter(t => {
          if (t.effort === "deep") {
            if (!kept) { kept = true; return true; }
            t.effort = "medium";
          }
          return true;
        });
      }

      taskSlots = taskSlots.slice(0, Math.min(dailyCount + 1, 7));
      allGeneratedTasks = allGeneratedTasks.concat(taskSlots);
    }

    let savedTasks = [];
    if (allGeneratedTasks.length > 0) {
      savedTasks = await DailyTask.insertMany(allGeneratedTasks);
    }

    const finalTasks = [...existingTasks, ...savedTasks];
    finalTasks.sort((a, b) => (b.effort === 'deep' ? 1 : 0) - (a.effort === 'deep' ? 1 : 0));

    res.json({ tasks: finalTasks, generated: true, message: `Generated ${savedTasks.length} tasks` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/:id", auth, async (req, res) => {
  try {
    const { status, moodAtCompletion, notes } = req.body;
    const task = await DailyTask.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });

    const updates = {};
    if (status) updates.status = status;
    if (moodAtCompletion) updates.moodAtCompletion = moodAtCompletion;
    if (notes !== undefined) updates.notes = notes;

    if (status === "completed") {
      updates.completedAt = new Date();
    } else if (status === "skipped") {
      updates.skippedAt = new Date();
    }

    const updated = await DailyTask.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true }
    );

    const eventMap = {
      completed: "task_completed",
      skipped: "task_skipped",
      deferred: "task_deferred"
    };
    if (status && eventMap[status]) {
      await BehaviorLog.create({
        userId: req.userId,
        intentId: task.intentId,
        systemId: task.systemId,
        taskId: task._id,
        event: eventMap[status],
        metadata: {
          mood: moodAtCompletion || null,
          timeOfDay: new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening",
          notes: notes || null
        }
      });

      const system = await ActionSystem.findById(task.systemId);
      if (system) {
        const metricsUpdate = {};
        if (status === "completed") {
          metricsUpdate["metrics.totalCompleted"] = (system.metrics.totalCompleted || 0) + 1;
          metricsUpdate["metrics.currentStreak"] = (system.metrics.currentStreak || 0) + 1;
          if ((system.metrics.currentStreak || 0) + 1 > (system.metrics.longestStreak || 0)) {
            metricsUpdate["metrics.longestStreak"] = (system.metrics.currentStreak || 0) + 1;
          }
          metricsUpdate["metrics.lastActiveDate"] = new Date();
        } else if (status === "skipped") {
          metricsUpdate["metrics.totalSkipped"] = (system.metrics.totalSkipped || 0) + 1;
          metricsUpdate["metrics.currentStreak"] = 0;
        }

        const total = (system.metrics.totalCompleted || 0) + (status === "completed" ? 1 : 0);
        const skipped = (system.metrics.totalSkipped || 0) + (status === "skipped" ? 1 : 0);
        if (total + skipped > 0) {
          metricsUpdate["metrics.avgCompletionRate"] = total / (total + skipped);
        }

        await ActionSystem.findByIdAndUpdate(task.systemId, metricsUpdate);
      }
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/history", auth, async (req, res) => {
  try {
    const { days, systemId, status, intentId } = req.query;
    let filter = { userId: req.userId };

    if (intentId) filter.intentId = intentId;
    if (days) {
      const since = new Date();
      since.setDate(since.getDate() - parseInt(days));
      filter.scheduledDate = { $gte: since };
    }
    if (systemId) filter.systemId = systemId;
    if (status) filter.status = status;

    const tasks = await DailyTask.find(filter).sort({ scheduledDate: -1 }).limit(200);
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/behavior", auth, async (req, res) => {
  try {
    const { intentId, event, systemId, taskId, metadata } = req.body;
    const log = new BehaviorLog({
      userId: req.userId,
      intentId: intentId || null,
      event,
      systemId: systemId || null,
      taskId: taskId || null,
      metadata: metadata || {}
    });
    const saved = await log.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/behavior/summary", auth, async (req, res) => {
  try {
    const { intentId, days } = req.query;
    let filter = { userId: req.userId };
    if (intentId) filter.intentId = intentId;
    if (days) {
      const since = new Date();
      since.setDate(since.getDate() - parseInt(days));
      filter.timestamp = { $gte: since };
    }

    const logs = await BehaviorLog.find(filter).sort({ timestamp: -1 }).limit(500);

    const summary = {
      totalEvents: logs.length,
      completed: logs.filter(l => l.event === "task_completed").length,
      skipped: logs.filter(l => l.event === "task_skipped").length,
      deferred: logs.filter(l => l.event === "task_deferred").length,
      moodDistribution: {},
      energyDistribution: {},
      timeOfDayDistribution: {}
    };

    logs.forEach(l => {
      if (l.metadata?.mood) {
        summary.moodDistribution[l.metadata.mood] = (summary.moodDistribution[l.metadata.mood] || 0) + 1;
      }
      if (l.metadata?.energy) {
        summary.energyDistribution[l.metadata.energy] = (summary.energyDistribution[l.metadata.energy] || 0) + 1;
      }
      if (l.metadata?.timeOfDay) {
        summary.timeOfDayDistribution[l.metadata.timeOfDay] = (summary.timeOfDayDistribution[l.metadata.timeOfDay] || 0) + 1;
      }
    });

    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
