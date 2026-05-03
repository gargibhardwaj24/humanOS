const express = require("express");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");
const auth = require("../middleware/auth");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Models to try in order (fallback on quota errors)
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

async function callGemini(prompt) {
  let lastError;
  for (const modelName of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
      });
      return response.text.trim();
    } catch (err) {
      lastError = err;
      const msg = err.message || "";
      const is429 = err.status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
      if (is429) {
        console.log(`Model ${modelName} hit quota limit, trying next...`);
        continue; // try next model
      }
      // For model-not-found errors, try next model
      const isModelError = err.status === 404 || msg.includes("not found") || msg.includes("is not supported");
      if (isModelError) {
        console.log(`Model ${modelName} not available, trying next...`);
        continue;
      }
      throw err; // non-quota/model error, stop immediately
    }
  }
  throw lastError;
}

function getErrorMessage(err) {
  const msg = err.message || "";
  if (err.status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return "API quota exceeded. Please wait a minute and try again, or check your billing at ai.google.dev.";
  }
  if (msg.includes("API_KEY") || msg.includes("API key")) {
    return "Invalid Gemini API key. Please check your GEMINI_API_KEY in .env.";
  }
  if (err.status === 404 || msg.includes("not found") || msg.includes("not supported")) {
    return "The AI model is currently unavailable. Please try again in a moment.";
  }
  return "Failed to generate. Please try again.";
}

// ── Endpoint 1: Generate profiling questions based on a user's goal ──
router.post("/ask-questions", auth, async (req, res) => {
  try {
    const { goal } = req.body;
    if (!goal || !goal.trim()) {
      return res.status(400).json({ error: "Goal is required" });
    }

    const prompt = `You are an intelligent goal-planning assistant inside a productivity app called humanOS.

A user just told you their high-level goal: "${goal.trim()}"

Your job is to ask 3-5 concise, high-signal profiling questions so you can later build a deeply personalized execution plan. Do NOT ask generic or obvious questions. Tailor them to the specific goal.

Focus your questions on:
1. Current skill/experience level relative to this goal (beginner/intermediate/advanced)
2. Background context (student, working professional, field of study, current role, etc.)
3. Available time per week they can dedicate
4. Learning/working style preferences (practical vs theoretical, structured vs flexible, solo vs collaborative)
5. Any hard deadlines, constraints, or specific sub-goals

Rules:
- Ask exactly 3-5 questions, no more
- Keep each question to 1-2 sentences max
- Make questions feel conversational and friendly, not like a survey
- For each question, suggest an appropriate input type

Return ONLY a valid JSON array with this exact structure, no markdown fences, no extra text:
[
  {
    "id": "q1",
    "question": "Your question here?",
    "type": "select" | "text" | "number",
    "options": ["option1", "option2", "option3"] // only for type "select"
    "placeholder": "hint text" // only for type "text" or "number"
  }
]`;

    const text = await callGemini(prompt);

    // Extract JSON from the response (handle markdown code fences)
    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const questions = JSON.parse(jsonStr);

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Invalid questions format");
    }

    res.json({ questions });
  } catch (err) {
    console.error("Gemini ask-questions error:", err.message || err);
    res.status(500).json({ error: getErrorMessage(err) });
  }
});

// ── Endpoint 2: Generate a full personalized plan ──
router.post("/generate-plan", auth, async (req, res) => {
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

Here is their profile based on your earlier questions:

${answersText}

Now generate a deeply personalized, structured execution plan. Do NOT use generic templates. Adapt everything to this specific person's context, skill level, and constraints.

Your plan must include:

1. **Goal Breakdown (Systems)**: Identify 4-6 key components/areas required to achieve the goal. Each "system" is a domain of action (e.g., for "become a DevOps engineer": Linux Fundamentals, Cloud Platforms, CI/CD Pipelines, Networking, Projects & Portfolio, Interview Prep).

2. **System Weights (%)**: Assign a percentage weight to each system (must total 100%). Weight should reflect the user's current level — e.g., if they're already strong in one area, weight it lower.

3. **Actionable Task Templates**: For each system, define 4-6 clear, repeatable daily/weekly actions. NOT vague milestones — real habits like "Practice Terraform labs for 30 min", "Solve 2 networking troubleshooting scenarios", "Build and deploy 1 mini-project per week". Include estimated time in minutes and recurrence (daily/weekly/biweekly).

4. **Effort Targets**: For each system, suggest approximate hours per week.

5. **Beginner Explanations**: If the user's skill level is beginner or they're unfamiliar with the domain, include a simple 1-2 sentence explanation of what each system is and why it matters.

6. **Starter Focus**: Mark which 2-3 systems should be prioritized in the first 1-2 weeks. These should be foundational systems that build confidence and momentum.

7. **Adaptive Philosophy**: Include a brief note about how the plan should be executed dynamically (no rigid schedules, adjust based on daily energy and progress).

Assign each system a thematic color from this palette: #4aa02c, #2d7a4f, #5c8a1a, #7ab648, #a4cc49, #8ea73e, #3d5a0f, #e07460, #5c6bc0, #ab47bc, #e67e22, #2e86c1, #27ae60, #8e44ad

Assign each system an icon name from this list: target, code, book-open, cloud, server, terminal, git-branch, shield, users, mic, folder-code, file-text, hammer, brain, rocket, search, repeat, layout, pen-tool, check-circle, dumbbell, apple, moon, clipboard-list, message-circle

Return ONLY a valid JSON object with this exact structure, no markdown fences, no extra text:
{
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
}`;

    const text = await callGemini(prompt);

    // Extract JSON from the response
    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const plan = JSON.parse(jsonStr);

    if (!plan.title || !plan.systems || !Array.isArray(plan.systems)) {
      throw new Error("Invalid plan format");
    }

    // Normalize weights to ensure they sum to 100
    const totalWeight = plan.systems.reduce((sum, s) => sum + (s.weight || 0), 0);
    if (totalWeight !== 100 && totalWeight > 0) {
      plan.systems = plan.systems.map((s) => ({
        ...s,
        weight: Math.round((s.weight / totalWeight) * 100),
      }));
    }

    res.json({ plan });
  } catch (err) {
    console.error("Gemini generate-plan error:", err.message || err);
    res.status(500).json({ error: getErrorMessage(err) });
  }
});

module.exports = router;
