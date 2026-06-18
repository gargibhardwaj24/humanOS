export function rebalanceWeights(systems, behaviorLogs = []) {
  if (!systems || systems.length === 0) return systems;

  const updated = systems.map(system => {
    let weightDelta = 0;
    const rate = system.metrics?.avgCompletionRate ?? 0.5;
    const streak = system.metrics?.currentStreak ?? 0;
    const totalSkipped = system.metrics?.totalSkipped ?? 0;
    const totalCompleted = system.metrics?.totalCompleted ?? 0;
    const lastActive = system.metrics?.lastActiveDate ? new Date(system.metrics.lastActiveDate) : null;

    if (rate < 0.3 && totalCompleted + totalSkipped > 5) {
      weightDelta -= 5;
    } else if (rate > 0.8 && totalCompleted > 10) {
      weightDelta -= 2;
    }

    if (streak >= 7) {
      weightDelta += 0;
    } else if (streak >= 3) {
      weightDelta += 1;
    }

    if (lastActive) {
      const daysSinceActive = Math.floor((Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceActive >= 3) {
        weightDelta += Math.min(daysSinceActive, 8);
      }
    }

    const recentSkips = behaviorLogs.filter(
      l => l.systemId === system._id && l.event === "task_skipped"
    ).length;
    if (recentSkips >= 3) {
      weightDelta -= 3;
    }

    const newWeight = Math.max(5, Math.min(60, (system.weight || system.baseWeight || 20) + weightDelta));

    return { ...system, weight: Math.round(newWeight) };
  });

  const totalWeight = updated.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight > 0) {
    return updated.map(s => ({
      ...s,
      weight: Math.round((s.weight / totalWeight) * 100)
    }));
  }

  return updated;
}

export function calculateMomentum(systems, recentTasks = []) {
  const totalCompleted = recentTasks.filter(t => t.status === "completed").length;
  const totalTasks = recentTasks.length;
  const completionRate = totalTasks > 0 ? totalCompleted / totalTasks : 0;

  let longestStreak = 0;
  let currentStreak = 0;
  systems.forEach(s => {
    const streak = s.metrics?.currentStreak || 0;
    if (streak > longestStreak) longestStreak = streak;
    currentStreak += streak;
  });

  const activeSystems = systems.filter(s => s.isActive).length;
  const systemHealth = systems.map(s => {
    const rate = s.metrics?.avgCompletionRate ?? 0;
    if (rate >= 0.7) return "thriving";
    if (rate >= 0.4) return "steady";
    if (rate > 0) return "needs-attention";
    return "dormant";
  });

  const overallScore = Math.round(
    (completionRate * 50) +
    (Math.min(longestStreak, 14) / 14 * 25) +
    (activeSystems / Math.max(systems.length, 1) * 25)
  );

  return {
    overallScore: Math.min(100, overallScore),
    completionRate: Math.round(completionRate * 100),
    longestStreak,
    currentStreak,
    activeSystems,
    systemHealth,
    trend: completionRate > 0.6 ? "rising" : completionRate > 0.3 ? "steady" : "declining"
  };
}

export function getSystemHealthColor(healthStatus) {
  switch (healthStatus) {
    case "thriving": return "#4aa02c";
    case "steady": return "#a4cc49";
    case "needs-attention": return "#e6a817";
    case "dormant": return "#999";
    default: return "#999";
  }
}

export function getEffortEmoji(effort) {
  switch (effort) {
    case "light": return "🌱";
    case "medium": return "⚡";
    case "deep": return "🔥";
    default: return "⚡";
  }
}

export function getCategoryLabel(category) {
  switch (category) {
    case "practice": return "Practice";
    case "learn": return "Learn";
    case "build": return "Build";
    case "apply": return "Apply";
    case "reflect": return "Reflect";
    case "mixed": return "Mixed";
    default: return category;
  }
}
