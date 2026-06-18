const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { callGemini, getErrorMessage } = require("../utils/gemini");
const {
  normalizeGoal,
  keywordOverlap,
  findFallback,
  getAllFallbacks,
} = require("../utils/fallbackPlans");
const GoalCache = require("../models/GoalCache");
const auth = require("../middleware/auth");

// ── Per-user Gemini rate limiter — 3 AI calls per user per 24 h ──
const geminiLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3,
  keyGenerator: (req) => req.userId || req.ip,
  message: {
    error:
      "You've reached your daily AI limit. Try a suggested goal, or come back tomorrow!",
    rateLimited: true,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ── Helper: check if a Gemini error is a quota error ──
function is429(err) {
  const msg = err.message || "";
  return (
    err.status === 429 ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

// ── Helper: try to find a cached response for a goal ──
async function findCachedGoal(goalText) {
  const { normalized, keywords } = normalizeGoal(goalText);

  // 1. Try exact normalized match first
  const exact = await GoalCache.findOne({ normalizedGoal: normalized });
  if (exact) {
    exact.hitCount += 1;
    await exact.save();
    return exact.response;
  }

  // 2. Try fuzzy keyword overlap — find best match above 70%
  const candidates = await GoalCache.find({}).limit(100).lean();
  let bestMatch = null;
  let bestScore = 0;

  for (const candidate of candidates) {
    const score = keywordOverlap(keywords, candidate.keywords || []);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }

  if (bestScore >= 0.7 && bestMatch) {
    // Increment hit count on the matched cache entry
    await GoalCache.updateOne(
      { _id: bestMatch._id },
      { $inc: { hitCount: 1 } }
    );
    return bestMatch.response;
  }

  return null;
}

// ── Helper: save a Gemini response to the cache ──
async function cacheGoalResponse(goalText, response) {
  try {
    const { normalized, keywords } = normalizeGoal(goalText);
    const displayTitle = response.plan?.title || goalText;
    await GoalCache.findOneAndUpdate(
      { normalizedGoal: normalized },
      {
        normalizedGoal: normalized,
        keywords,
        goalText,
        displayTitle,
        response,
        hitCount: 1,
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    // Cache write failure is non-critical — just log it
    console.error("Cache write failed:", err.message);
  }
}

// ══════════════════════════════════════════════════════════════════
//  ENDPOINT: Generate questions + plan in a single Gemini call
// ══════════════════════════════════════════════════════════════════
router.post("/generate-goal", auth, geminiLimiter, async (req, res) => {
  try {
    const { goal } = req.body;
    if (!goal || !goal.trim()) {
      return res.status(400).json({ error: "Goal is required" });
    }

    const goalText = goal.trim();

    // ── Layer 1: Check cache ──
    const cached = await findCachedGoal(goalText);
    if (cached) {
      return res.json({ ...cached, source: "cache" });
    }

    // ── Layer 2: Check static fallback (before burning an API call) ──
    // Only use as fallback, not as primary — we want to generate if quota allows
    // (Fallback is used in the catch block below when API quota is exhausted)

    // ── Layer 3: Call Gemini ──
    const prompt = `You are an intelligent goal-planning assistant inside a productivity app called humanOS.

A user wants to achieve this goal: "${goalText}"

Your job is to do TWO things in a single response:

PART 1 — PROFILING QUESTIONS:
Generate 3-5 concise, high-signal profiling questions so the plan can be personalized later. For each question, also provide a sensible DEFAULT ANSWER that you'd guess based on the goal context.

Focus questions on:
1. Current skill/experience level (beginner/intermediate/advanced)
2. Background context (student, working professional, field, etc.)
3. Available time per week
4. Learning/working style preferences
5. Deadlines, constraints, or specific sub-goals

PART 2 — EXECUTION PLAN:
Generate a deeply personalized, structured execution plan ASSUMING the default answers you provided above. This plan should be ready to use immediately.

Your plan must include:
1. **Goal Breakdown (Systems)**: 4-6 key components/areas. Each "system" is a domain of action.
2. **System Weights (%)**: Must total 100%. Weight reflects importance given the assumed defaults.
3. **Task Templates**: For each system, 4-6 clear, repeatable daily/weekly actions. NOT vague milestones — real habits like "Practice X for 30 min", "Build 1 mini-project per week". Include estimated time in minutes and recurrence.
4. **Effort Targets**: Hours per week per system.
5. **Beginner Explanations**: If the assumed skill level is beginner, include a 1-2 sentence explanation of what each system is and why it matters. Empty string if advanced.
6. **Starter Focus**: Mark 2-3 systems to prioritize in weeks 1-2.
7. **Adaptive Philosophy**: Brief note about dynamic execution.

Assign each system a thematic color from: #4aa02c, #2d7a4f, #5c8a1a, #7ab648, #a4cc49, #8ea73e, #3d5a0f, #e07460, #5c6bc0, #ab47bc, #e67e22, #2e86c1, #27ae60, #8e44ad

Assign each system an icon from: target, code, book-open, cloud, server, terminal, git-branch, shield, users, mic, folder-code, file-text, hammer, brain, rocket, search, repeat, layout, pen-tool, check-circle, dumbbell, apple, moon, clipboard-list, message-circle

Return ONLY a valid JSON object with this EXACT structure, no markdown fences, no extra text:
{
  "questions": [
    {
      "id": "q1",
      "question": "Your question here?",
      "type": "select" | "text" | "number",
      "options": ["opt1", "opt2", "opt3"],
      "placeholder": "hint text"
    }
  ],
  "defaultAnswers": {
    "q1": "default answer value",
    "q2": "default answer value"
  },
  "plan": {
    "title": "Refined goal title",
    "description": "2-3 sentence description of what achieving this goal looks like",
    "systems": [
      {
        "name": "System Name",
        "description": "What this system covers",
        "explanation": "Beginner-friendly explanation (1-2 sentences). Empty string if user is advanced.",
        "weight": 25,
        "color": "#4aa02c",
        "icon": "code",
        "effortHoursPerWeek": 5,
        "isStarterFocus": true,
        "taskTemplates": [
          {
            "title": "Specific actionable task description",
            "category": "practice|learn|build|apply|reflect",
            "effort": "light|medium|deep",
            "estimatedMinutes": 30,
            "recurrence": "daily|weekly|biweekly"
          }
        ]
      }
    ],
    "starterFocusNote": "Brief explanation of why these systems should be prioritized first",
    "adaptivePhilosophy": "Brief note about dynamic execution"
  }
}`;

    const text = await callGemini(prompt);

    // Extract JSON from the response (handle markdown code fences)
    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const result = JSON.parse(jsonStr);

    // Validate structure
    if (
      !result.questions ||
      !Array.isArray(result.questions) ||
      !result.plan ||
      !result.plan.systems ||
      !Array.isArray(result.plan.systems)
    ) {
      throw new Error("Invalid response format from AI");
    }

    // Normalize weights to ensure they sum to 100
    const totalWeight = result.plan.systems.reduce(
      (sum, s) => sum + (s.weight || 0),
      0
    );
    if (totalWeight !== 100 && totalWeight > 0) {
      result.plan.systems = result.plan.systems.map((s) => ({
        ...s,
        weight: Math.round((s.weight / totalWeight) * 100),
      }));
    }

    // Ensure defaultAnswers exists
    if (!result.defaultAnswers) {
      result.defaultAnswers = {};
    }

    // Cache the response for future similar goals
    await cacheGoalResponse(goalText, result);

    res.json({ ...result, source: "ai" });
  } catch (err) {
    console.error("Gemini generate-goal error:", err.message || err);

    // ── Fallback: if quota exhausted, try static fallback plans ──
    if (is429(err)) {
      const goalText = (req.body.goal || "").trim();
      const fallback = findFallback(goalText);
      if (fallback) {
        return res.json({ ...fallback, source: "fallback", isFallback: true });
      }
      // No matching fallback — return the rate limit error
      return res.status(429).json({
        error:
          "The AI assistant has reached its daily limit. Try clicking a suggested goal below!",
        rateLimited: true,
      });
    }

    res.status(500).json({ error: getErrorMessage(err) });
  }
});

// ══════════════════════════════════════════════════════════════════
//  ENDPOINT: Regenerate plan with user-modified answers
//  (Optional — only called when user clicks "Regenerate with AI")
// ══════════════════════════════════════════════════════════════════
router.post("/regenerate-plan", auth, geminiLimiter, async (req, res) => {
  try {
    const { goal, answers } = req.body;
    if (!goal || !answers) {
      return res.status(400).json({ error: "Goal and answers are required" });
    }

    const answersText = answers
      .map((a) => `Q: ${a.question}\nA: ${a.answer}`)
      .join("\n\n");

    const prompt = `You are an intelligent goal-planning assistant for a productivity app called humanOS.

A user wants to achieve this goal: "${goal.trim()}"

Here is their profile based on profiling questions:

${answersText}

Now generate a deeply personalized, structured execution plan. Do NOT use generic templates. Adapt everything to this specific person's context, skill level, and constraints.

Your plan must include:

1. **Goal Breakdown (Systems)**: Identify 4-6 key components/areas required to achieve the goal.
2. **System Weights (%)**: Assign percentage weights (must total 100%).
3. **Actionable Task Templates**: For each system, define 4-6 clear, repeatable daily/weekly actions. Include estimated time in minutes and recurrence.
4. **Effort Targets**: Hours per week per system.
5. **Beginner Explanations**: If skill level is beginner, include 1-2 sentence explanation. Empty string if advanced.
6. **Starter Focus**: Mark 2-3 systems to prioritize first.
7. **Adaptive Philosophy**: Brief note about dynamic execution.

Assign each system a thematic color from: #4aa02c, #2d7a4f, #5c8a1a, #7ab648, #a4cc49, #8ea73e, #3d5a0f, #e07460, #5c6bc0, #ab47bc, #e67e22, #2e86c1, #27ae60, #8e44ad

Assign each system an icon from: target, code, book-open, cloud, server, terminal, git-branch, shield, users, mic, folder-code, file-text, hammer, brain, rocket, search, repeat, layout, pen-tool, check-circle, dumbbell, apple, moon, clipboard-list, message-circle

Return ONLY a valid JSON object with this exact structure, no markdown fences, no extra text:
{
  "title": "Refined goal title",
  "description": "2-3 sentence description",
  "systems": [
    {
      "name": "System Name",
      "description": "What this system covers",
      "explanation": "",
      "weight": 25,
      "color": "#4aa02c",
      "icon": "code",
      "effortHoursPerWeek": 5,
      "isStarterFocus": true,
      "taskTemplates": [
        {
          "title": "Specific actionable task",
          "category": "practice|learn|build|apply|reflect",
          "effort": "light|medium|deep",
          "estimatedMinutes": 30,
          "recurrence": "daily|weekly|biweekly"
        }
      ]
    }
  ],
  "starterFocusNote": "Why these systems first",
  "adaptivePhilosophy": "Dynamic execution note"
}`;

    const text = await callGemini(prompt);

    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const plan = JSON.parse(jsonStr);

    if (!plan.title || !plan.systems || !Array.isArray(plan.systems)) {
      throw new Error("Invalid plan format");
    }

    // Normalize weights
    const totalWeight = plan.systems.reduce(
      (sum, s) => sum + (s.weight || 0),
      0
    );
    if (totalWeight !== 100 && totalWeight > 0) {
      plan.systems = plan.systems.map((s) => ({
        ...s,
        weight: Math.round((s.weight / totalWeight) * 100),
      }));
    }

    res.json({ plan, source: "ai" });
  } catch (err) {
    console.error("Gemini regenerate-plan error:", err.message || err);
    if (is429(err)) {
      return res.status(429).json({
        error:
          "The AI assistant has reached its daily limit. You can still use the current plan!",
        rateLimited: true,
      });
    }
    res.status(500).json({ error: getErrorMessage(err) });
  }
});

// ══════════════════════════════════════════════════════════════════
//  ENDPOINT: Get trending / suggested goals
//  Returns cached goals sorted by hitCount (most popular first),
//  padded with static fallbacks when cache is sparse.
// ══════════════════════════════════════════════════════════════════
router.get("/trending", async (req, res) => {
  try {
    // Fetch top cached goals by hit count
    const cached = await GoalCache.find({})
      .sort({ hitCount: -1, createdAt: -1 })
      .limit(12)
      .lean();

    const trending = cached.map((c) => ({
      title: c.displayTitle || c.goalText,
      goalText: c.goalText,
      hitCount: c.hitCount,
      source: "cache",
    }));

    // Pad with static fallbacks if we have fewer than 6 trending items
    if (trending.length < 6) {
      const fallbacks = getAllFallbacks();
      const existingTitles = new Set(
        trending.map((t) => t.title.toLowerCase())
      );
      for (const fb of fallbacks) {
        if (trending.length >= 6) break;
        if (!existingTitles.has(fb.title.toLowerCase())) {
          trending.push({
            title: fb.title,
            goalText: fb.goalText,
            hitCount: 0,
            source: "fallback",
          });
        }
      }
    }

    res.json({ trending });
  } catch (err) {
    console.error("Trending fetch error:", err.message);
    // On error, return static fallbacks
    const fallbacks = getAllFallbacks().slice(0, 6).map((fb) => ({
      title: fb.title,
      goalText: fb.goalText,
      hitCount: 0,
      source: "fallback",
    }));
    res.json({ trending: fallbacks });
  }
});

// ══════════════════════════════════════════════════════════════════
//  BACKWARD COMPATIBILITY: Keep old endpoints as redirects
//  (In case any client code still calls them)
// ══════════════════════════════════════════════════════════════════
router.post("/ask-questions", auth, (req, res) => {
  // Redirect to the unified endpoint
  res.status(301).json({
    error: "This endpoint has been replaced. Use POST /api/gemini/generate-goal instead.",
    redirect: "/api/gemini/generate-goal",
  });
});

router.post("/generate-plan", auth, (req, res) => {
  res.status(301).json({
    error: "This endpoint has been replaced. Use POST /api/gemini/generate-goal instead.",
    redirect: "/api/gemini/generate-goal",
  });
});

module.exports = router;
