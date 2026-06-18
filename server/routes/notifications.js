const express = require("express");
const router = express.Router();
const FocusSession = require("../models/FocusSession");
const DailyTask = require("../models/DailyTask");
const User = require("../models/user");
const auth = require("../middleware/auth");

// Demo account: always show sample notifications (both types) so the page can be
// previewed without seeding real focus/task data or waiting for month end.
const DEMO_EMAIL = "test@gmail.com";

function demoNotifications(now) {
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
  return [
    {
      id: "demo-weekly-report",
      type: "weekly_report",
      title: "Your weekly report is ready",
      body: "This week so far: 12.5h of focus and 9 tasks completed. Take a moment to review your weekly report.",
      time: hoursAgo(3),
      unread: true,
    },
    {
      id: "demo-productive-day",
      type: "productive_day",
      title: "Wednesday, June 17 was your most productive day",
      body: "Your standout day in June: 4.2h of focus and 6 tasks completed. Great work!",
      time: hoursAgo(20),
      unread: true,
    },
  ];
}

// Local-day key (YYYY-MM-DD) for a date, so sessions/tasks group by calendar day.
function dayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function startOfWeek(now) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Make Monday the first day of the week (getDay(): 0 = Sun ... 6 = Sat).
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

// Focus minutes credited to a session — prefer the actual elapsed time, fall
// back to the planned duration. Only completed sessions count toward "productivity".
function sessionMinutes(s) {
  if (Number.isFinite(s.actualDuration) && s.actualDuration > 0) return s.actualDuration;
  return Number.isFinite(s.duration) ? s.duration : 0;
}

router.get("/", auth, async (req, res) => {
  try {
    const now = new Date();
    const notifications = [];

    // Demo account short-circuit — return canned samples for previewing the UI.
    const user = await User.findById(req.userId).select("email");
    if (user && user.email === DEMO_EMAIL) {
      return res.json({ notifications: demoNotifications(now) });
    }

    // ----- Weekly report reminder (current week) -----
    const weekStart = startOfWeek(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const [weekSessions, weekTasks] = await Promise.all([
      FocusSession.find({
        userId: req.userId,
        status: "completed",
        sessionDate: { $gte: weekStart, $lt: weekEnd },
      }),
      DailyTask.countDocuments({
        userId: req.userId,
        status: "completed",
        completedAt: { $gte: weekStart, $lt: weekEnd },
      }),
    ]);

    const weekMinutes = weekSessions.reduce((sum, s) => sum + sessionMinutes(s), 0);
    const weekHours = Math.round((weekMinutes / 60) * 10) / 10;

    notifications.push({
      id: `weekly-report-${dayKey(weekStart)}`,
      type: "weekly_report",
      title: "Your weekly report is ready",
      body: `This week so far: ${weekHours}h of focus and ${weekTasks} task${weekTasks === 1 ? "" : "s"} completed. Take a moment to review your weekly report.`,
      time: weekStart.toISOString(),
      unread: true,
    });

    // ----- Most productive day of the month (shown near month end) -----
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = daysInMonth - now.getDate();
    // "Month end" window — surface the recap in the final stretch of the month.
    if (daysLeft <= 3) {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      const [monthSessions, monthTasks] = await Promise.all([
        FocusSession.find({
          userId: req.userId,
          status: "completed",
          sessionDate: { $gte: monthStart, $lt: monthEnd },
        }),
        DailyTask.find({
          userId: req.userId,
          status: "completed",
          completedAt: { $gte: monthStart, $lt: monthEnd },
        }),
      ]);

      // Aggregate focus minutes + completed tasks per calendar day.
      const perDay = {};
      const bucket = (key) => (perDay[key] = perDay[key] || { minutes: 0, tasks: 0 });
      monthSessions.forEach((s) => { bucket(dayKey(s.sessionDate)).minutes += sessionMinutes(s); });
      monthTasks.forEach((t) => { bucket(dayKey(t.completedAt)).tasks += 1; });

      // Combined score: each completed task counts as ~30 focus-minutes so a day
      // wins on the blend of "most focus hours + most tasks completed".
      let best = null;
      for (const [key, v] of Object.entries(perDay)) {
        const score = v.minutes + v.tasks * 30;
        if (!best || score > best.score) best = { key, score, ...v };
      }

      if (best && best.score > 0) {
        const bestDate = new Date(best.key + "T00:00:00");
        const label = bestDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });
        const bestHours = Math.round((best.minutes / 60) * 10) / 10;
        const monthName = now.toLocaleDateString("en-US", { month: "long" });
        notifications.push({
          id: `productive-day-${best.key}`,
          type: "productive_day",
          title: `${label} was your most productive day`,
          body: `Your standout day in ${monthName}: ${bestHours}h of focus and ${best.tasks} task${best.tasks === 1 ? "" : "s"} completed. Great work!`,
          time: monthEnd.toISOString(),
          unread: true,
        });
      }
    }

    res.json({ notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
