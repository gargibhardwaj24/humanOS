require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_DAILY_TASK_API_KEY || process.env.GEMINI_API_KEY });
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
      if (err.status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        console.log(`Model ${modelName} hit quota limit, trying next...`);
        continue;
      }
      if (err.status === 404 || msg.includes("not found") || msg.includes("is not supported")) {
        console.log(`Model ${modelName} not available, trying next...`);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function runTest() {
  const intentTitle = "Become a Cloud Engineer";
  const intentDescription = "Master AWS and Infrastructure as Code";
  const systemDescriptions = [
    "- Cloud Fundamentals (Weight: 30%)",
    "- Terraform & IaC (Weight: 40%)",
    "- Networking Basics (Weight: 30%)"
  ].join("\n");
  
  const recentProgressText = [
    "- [Cloud Fundamentals] Watched AWS IAM video (completed)",
    "- [Terraform & IaC] Wrote first main.tf (skipped)"
  ].join("\n");

  const dailyCount = 4;

  const prompt = `You are an intelligent, daily progressive task generator for a productivity app.
The user is working towards this specific goal: "${intentTitle}"
Goal Context: ${intentDescription}

The goal is currently broken down into these active action systems/categories:
${systemDescriptions}

Here is the user's recent task history (from the last 48 hours):
${recentProgressText}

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
    "category": "practice|learn|build|apply|reflect|mixed",
    "effort": "light|medium|deep",
    "estimatedMinutes": 30,
    "systemName": "Exact System Name"
  }
]`;

  console.log("Calling Gemini with the new prompt and API key...");
  try {
    const text = await callGemini(prompt);
    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }
    const tasks = JSON.parse(jsonStr);
    console.log("\\nSUCCESS! Gemini generated these tasks based on progress:");
    console.log(JSON.stringify(tasks, null, 2));
  } catch (err) {
    console.error("\\nFAILED!", err.message);
  }
}

runTest();
