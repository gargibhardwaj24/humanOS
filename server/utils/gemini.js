/**
 * Shared Gemini AI utility — single source of truth for all AI calls.
 * Used by routes/gemini.js and routes/tasks.js
 */
const { GoogleGenAI } = require("@google/genai");

// Primary AI instance (for goal planning, etc.)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Secondary AI instance (for daily task generation — uses dedicated key if available)
const taskAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_DAILY_TASK_API_KEY || process.env.GEMINI_API_KEY,
});

// Models to try in order (fallback on quota errors)
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

/**
 * Call Gemini with automatic model fallback on quota/404 errors.
 * @param {string} prompt - The prompt to send
 * @param {object} [options] - Options
 * @param {boolean} [options.useTaskKey=false] - Use the dedicated task API key
 * @returns {Promise<string>} The trimmed response text
 */
async function callGemini(prompt, { useTaskKey = false } = {}) {
  const client = useTaskKey ? taskAi : ai;
  let lastError;

  for (const modelName of MODELS) {
    try {
      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
      });
      return response.text.trim();
    } catch (err) {
      lastError = err;
      const msg = err.message || "";
      const is429 =
        err.status === 429 ||
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED");
      if (is429) {
        console.log(`Model ${modelName} hit quota limit, trying next...`);
        continue;
      }
      const isModelError =
        err.status === 404 ||
        msg.includes("not found") ||
        msg.includes("is not supported");
      if (isModelError) {
        console.log(`Model ${modelName} not available, trying next...`);
        continue;
      }
      throw err; // non-quota/model error, stop immediately
    }
  }
  throw lastError;
}

/**
 * Get a user-friendly error message from a Gemini error.
 */
function getErrorMessage(err) {
  const msg = err.message || "";
  if (
    err.status === 429 ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED")
  ) {
    return "API quota exceeded. Please wait a minute and try again, or check your billing at ai.google.dev.";
  }
  if (msg.includes("API_KEY") || msg.includes("API key")) {
    return "Invalid Gemini API key. Please check your GEMINI_API_KEY in .env.";
  }
  if (
    err.status === 404 ||
    msg.includes("not found") ||
    msg.includes("not supported")
  ) {
    return "The AI model is currently unavailable. Please try again in a moment.";
  }
  return "Failed to generate. Please try again.";
}

module.exports = { callGemini, getErrorMessage };
