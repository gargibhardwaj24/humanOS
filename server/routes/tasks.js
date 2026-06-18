const express = require("express");
const router = express.Router();
const DailyTask = require("../models/DailyTask");
const ActionSystem = require("../models/ActionSystem");
const BehaviorLog = require("../models/BehaviorLog");
const Intent = require("../models/Intent");
const auth = require("../middleware/auth");
const { callGemini } = require("../utils/gemini");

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
    const { energy } = req.body || {};

    const activeIntents = await Intent.find({ userId: req.userId, status: "active" });
    if (!activeIntents || activeIntents.length === 0) {
      return res.json({ tasks: [], generated: false, message: "No active intent" });
    }

    // Any tasks still pending from a previous day are treated as SKIPPED when the
    // user pulls a fresh batch — uncompleted work doesn't silently carry over.
    const stalePending = await DailyTask.find({
      userId: req.userId,
      status: "pending",
      scheduledDate: { $lt: start }
    });
    if (stalePending.length > 0) {
      const now = new Date();
      const timeOfDay = now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening";

      await DailyTask.updateMany(
        { _id: { $in: stalePending.map(t => t._id) } },
        { status: "skipped", skippedAt: now }
      );

      await BehaviorLog.insertMany(
        stalePending.map(t => ({
          userId: req.userId,
          intentId: t.intentId,
          systemId: t.systemId,
          taskId: t._id,
          event: "task_skipped",
          metadata: { timeOfDay, notes: "Auto-skipped: not completed before new tasks were generated" }
        }))
      );

      // Bump skip metrics and break the streak on each affected system.
      const systemIds = [...new Set(stalePending.map(t => t.systemId?.toString()).filter(Boolean))];
      for (const sid of systemIds) {
        const count = stalePending.filter(t => t.systemId?.toString() === sid).length;
        await ActionSystem.findByIdAndUpdate(sid, {
          $inc: { "metrics.totalSkipped": count },
          $set: { "metrics.currentStreak": 0 }
        });
      }
    }

    const existingTasks = await DailyTask.find({
      userId: req.userId,
      scheduledDate: { $gte: start, $lte: end }
    });

    // Only count real (AI-generated) tasks as satisfying an intent. Intents that
    // only have fallback placeholders should be retried so a transient AI/quota
    // failure doesn't freeze the user's day on generic "Focus session" tasks.
    const intentsWithRealTasks = new Set(
      existingTasks.filter(t => !t.isFallback).map(t => t.intentId.toString())
    );
    const intentsNeedingTasks = activeIntents.filter(i => !intentsWithRealTasks.has(i._id.toString()));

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

      // Fetch last 2 days of tasks to provide context to Gemini
      const twoDaysAgo = new Date();
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
      const recentTasks = await DailyTask.find({
        userId: req.userId,
        intentId: intent._id,
        scheduledDate: { $gte: twoDaysAgo }
      });

      const recentProgressText = recentTasks.map(t => 
        `- [${t.systemName}] ${t.title} (${t.status})`
      ).join("\n");

      const systemDescriptions = systems.map(s =>
        `- ${s.name} (Weight: ${s.weight}%)`
      ).join("\n");

      const energyGuidance = energy
        ? `\nThe user's self-reported energy level for today is: ${String(energy).toUpperCase()}.
- If LOW: favor lighter, shorter tasks (light effort, 15-25 min) and avoid stacking deep-work blocks.
- If MEDIUM: aim for a balanced mix of light and medium tasks.
- If HIGH: it's a good day for deep, challenging tasks (deep effort, up to 60 min).
Factor this energy level into the effort and estimatedMinutes you assign.\n`
        : "";

      const prompt = `You are an intelligent, daily progressive task generator for a productivity app.
The user is working towards this specific goal: "${intent.title}"
${intent.description ? `Goal Context: ${intent.description}` : ""}

The goal is currently broken down into these active action systems/categories:
${systemDescriptions}

Here is the user's recent task history (from the last 48 hours):
${recentProgressText || "No recent tasks. This might be their first day, or they took a break."}
${energyGuidance}
Your job is to generate EXACTLY ${dailyCount} NEW, highly actionable tasks for TODAY.
IMPORTANT RULES:
1. DO NOT ASSIGN REPEATING HABITS. We want the user to progressively move forward towards their goal.
2. Consider what they completed recently to advance them to the next logical step.
3. If they skipped tasks recently, you can break those skipped tasks into smaller steps, re-assign them if they are critical blocking steps, or pivot to a different approach.
4. Distribute the tasks across their systems, favoring systems with higher weight percentages.
5. Provide a specific, actionable title, effort level (light, medium, deep), estimated minutes (15-60), and the exact system name it belongs to.
6. The systemName MUST exactly match one of the systems provided above.

Return ONLY a valid JSON array with this exact structure, no markdown fences:
[
  {
    "title": "Specific progressive action step",
    "description": "A 1-2 sentence detailed description of what to do for this task",
    "category": "practice|learn|build|apply|reflect|mixed",
    "effort": "light|medium|deep",
    "estimatedMinutes": 30,
    "systemName": "Exact System Name"
  }
]`;

      let generatedTasks = [];
      let usedFallback = false;
      try {
        const text = await callGemini(prompt, { useTaskKey: true });
        let jsonStr = text;
        const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (fenceMatch) {
          jsonStr = fenceMatch[1].trim();
        }
        generatedTasks = JSON.parse(jsonStr);
      } catch (aiErr) {
        console.error("AI Generation failed, falling back to basic task slots", aiErr.message || aiErr);
        // Fallback to minimal placeholder tasks if AI fails. These are flagged so
        // the next /generate call retries the AI instead of treating them as final.
        usedFallback = true;
        generatedTasks = systems.map(s => ({
          title: `Focus session: ${s.name}`,
          description: `Spend some focused time working on the active tasks in your ${s.name} system.`,
          category: 'mixed',
          effort: 'medium',
          estimatedMinutes: 30,
          systemName: s.name
        })).slice(0, dailyCount);
      }

      // Clear any stale, untouched fallback placeholders for this intent before
      // (re)generating, so retries replace them instead of duplicating.
      await DailyTask.deleteMany({
        userId: req.userId,
        intentId: intent._id,
        scheduledDate: { $gte: start, $lte: end },
        isFallback: true,
        status: "pending"
      });

      // Map generated tasks back to actual system IDs
      for (const t of generatedTasks) {
        // Try to match systemName precisely or fallback to first active system
        const matchedSystem = systems.find(s => s.name === t.systemName) || systems[0];
        if (matchedSystem) {
          allGeneratedTasks.push({
            userId: req.userId,
            intentId: intent._id,
            systemId: matchedSystem._id,
            title: t.title,
            description: t.description || `Focused action session for the ${matchedSystem.name} system.`,
            category: t.category || 'mixed',
            effort: t.effort || 'medium',
            estimatedMinutes: t.estimatedMinutes || 30,
            isFallback: usedFallback,
            status: "pending",
            scheduledDate: start,
            systemName: matchedSystem.name,
            systemColor: matchedSystem.color,
            systemIcon: matchedSystem.icon
          });
        }
      }
    }

    let savedTasks = [];
    if (allGeneratedTasks.length > 0) {
      savedTasks = await DailyTask.insertMany(allGeneratedTasks);
    }

    // Re-query so the response reflects any stale fallback tasks we deleted above.
    const finalTasks = await DailyTask.find({
      userId: req.userId,
      scheduledDate: { $gte: start, $lte: end }
    }).sort({ effort: -1, createdAt: 1 });

    res.json({ tasks: finalTasks, generated: savedTasks.length > 0, message: `Generated ${savedTasks.length} tasks` });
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
      const parsedDays = Math.min(Math.max(parseInt(days) || 7, 1), 365);
      const since = new Date();
      since.setDate(since.getDate() - parsedDays);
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
      const parsedDays = Math.min(Math.max(parseInt(days) || 7, 1), 365);
      const since = new Date();
      since.setDate(since.getDate() - parsedDays);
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
