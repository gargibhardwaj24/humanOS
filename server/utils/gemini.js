/**
 * Shared AI utility — single source of truth for all AI calls.
 * Used by routes/gemini.js and routes/tasks.js.
 *
 * Supports multiple providers via API-key prefix detection, so you can mix
 * fallback keys from different services. Keys are tried in order and we only
 * give up (letting callers drop to their own template fallback) once EVERY
 * key + model combination has failed:
 *   - "gsk_..."    → Groq       (OpenAI-compatible chat completions)
 *   - "sk-or-..."  → OpenRouter (OpenAI-compatible chat completions)
 *   - everything else (e.g. "AIza...") → Google Gemini
 */
const { GoogleGenAI } = require("@google/genai");

// Models to try in order per provider (fallback on quota/model errors).
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

// OpenAI-compatible providers: same request/response shape, different endpoint,
// key prefix, and model ids. Add more here as needed.
const OPENAI_COMPAT_PROVIDERS = {
  groq: {
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
  },
  openrouter: {
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    // Free models are flaky (frequent 429/503) — list several so we can fall
    // through to whichever is healthy right now.
    models: [
      "z-ai/glm-4.5-air:free",
      "meta-llama/llama-3.3-70b-instruct:free",
      "qwen/qwen3-next-80b-a3b-instruct:free",
      "openai/gpt-oss-120b:free",
    ],
  },
};

// Daily-task-generation fallback keys, tried in order (after the Gemini keys)
// when earlier keys hit their quota. Only used for task generation. Each may
// belong to any supported provider (detected by prefix); empty ones are ignored.
const TASK_FALLBACK_KEY_ENV = [
  "GROQ_TASK_GENERATION_1",
  "GROQ_TASK_GENERATION_2",
  "OPENROUTER_TASK_GENERATION_1",
  "OPENROUTER_TASK_GENERATION_2",
];

function providerForKey(apiKey) {
  if (apiKey.startsWith("gsk_")) return "groq";
  if (apiKey.startsWith("sk-or-")) return "openrouter";
  return "gemini";
}

function modelsForProvider(provider) {
  if (provider === "gemini") return GEMINI_MODELS;
  return OPENAI_COMPAT_PROVIDERS[provider].models;
}

// Cache one Gemini client per API key so we don't recreate them on every call.
const geminiClientCache = new Map();
function getGeminiClient(apiKey) {
  if (!geminiClientCache.has(apiKey)) {
    geminiClientCache.set(apiKey, new GoogleGenAI({ apiKey }));
  }
  return geminiClientCache.get(apiKey);
}

/**
 * Build the ordered, de-duplicated list of API keys to try.
 * For task generation we lead with the dedicated task key, then the primary
 * key, then the cross-provider task fallback pool (Groq/OpenRouter). Other AI
 * calls (e.g. goal planning) use only the two Gemini keys.
 */
function collectKeys(useTaskKey) {
  if (useTaskKey) {
    const fallbacks = TASK_FALLBACK_KEY_ENV.map((name) => process.env[name]);
    return [...new Set(
      [
        process.env.GEMINI_DAILY_TASK_API_KEY,
        process.env.GEMINI_API_KEY,
        ...fallbacks,
      ].filter(Boolean)
    )];
  }
  return [...new Set(
    [process.env.GEMINI_API_KEY, process.env.GEMINI_DAILY_TASK_API_KEY].filter(Boolean)
  )];
}

// Classify a provider error so we know whether to try the next model on the
// same key ("quota"/"model"), skip the whole key ("auth"), or give up ("other").
function classifyError(err) {
  const msg = (err.message || "").toLowerCase();
  if (
    err.status === 429 ||
    err.status === 500 ||
    err.status === 502 ||
    err.status === 503 ||
    err.status === 529 ||
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit") ||
    msg.includes("rate_limit") ||
    msg.includes("quota") ||
    msg.includes("no healthy upstream") ||
    msg.includes("overloaded")
  ) return "quota"; // includes transient 5xx — behavior is the same: try next
  if (
    err.status === 401 ||
    err.status === 403 ||
    msg.includes("api_key") ||
    msg.includes("api key") ||
    msg.includes("permission_denied") ||
    msg.includes("invalid_api_key") ||
    msg.includes("unauthorized")
  ) return "auth";
  if (
    err.status === 404 ||
    msg.includes("not found") ||
    msg.includes("not supported") ||
    msg.includes("does not exist") ||
    msg.includes("decommissioned") ||
    msg.includes("model_not_found")
  ) return "model";
  return "other";
}

// Run a single (provider, key, model) attempt. Returns trimmed text or throws.
async function runModel(provider, apiKey, model, prompt) {
  const compat = OPENAI_COMPAT_PROVIDERS[provider];
  if (compat) {
    const res = await fetch(compat.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      const err = new Error(`${provider} ${res.status}: ${body.slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || "";
    return text.trim();
  }

  // Default: Google Gemini
  const client = getGeminiClient(apiKey);
  const response = await client.models.generateContent({ model, contents: prompt });
  return response.text.trim();
}

/**
 * Call an AI model, rotating across every configured API key (across providers)
 * and every model on quota/model errors. Only gives up once all combinations
 * fail. Function name kept as `callGemini` for backwards compatibility.
 * @param {string} prompt - The prompt to send
 * @param {object} [options] - Options
 * @param {boolean} [options.useTaskKey=false] - Lead with the dedicated task API key
 * @returns {Promise<string>} The trimmed response text
 */
async function callGemini(prompt, { useTaskKey = false } = {}) {
  const keys = collectKeys(useTaskKey);
  if (keys.length === 0) {
    throw new Error("No AI API key configured");
  }

  let lastError;

  for (let k = 0; k < keys.length; k++) {
    const apiKey = keys[k];
    const provider = providerForKey(apiKey);
    const models = modelsForProvider(provider);

    for (const model of models) {
      try {
        return await runModel(provider, apiKey, model, prompt);
      } catch (err) {
        lastError = err;
        const cls = classifyError(err);

        if (cls === "quota" || cls === "model") {
          console.log(`Key #${k + 1} (${provider}) model ${model} ${cls} error, trying next...`);
          continue; // next model on this key, then next key
        }
        if (cls === "auth") {
          console.log(`Key #${k + 1} (${provider}) auth/key error, moving to next key...`);
          break; // this key is bad for every model — skip to the next key
        }
        throw err; // genuinely unexpected error, stop immediately
      }
    }
  }
  throw lastError;
}

/**
 * Get a user-friendly error message from a Gemini error.
 * Never leaks server config (env var names, billing pages, etc) — the real
 * cause goes to the server logs via console.error in the route handler.
 */
function getErrorMessage(err) {
  const msg = err.message || "";
  if (
    err.status === 429 ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED")
  ) {
    return "The AI assistant is busy right now. Please try again in a minute.";
  }
  if (msg.includes("API_KEY") || msg.includes("API key")) {
    return "The AI assistant is temporarily unavailable. Please try again later.";
  }
  if (
    err.status === 404 ||
    msg.includes("not found") ||
    msg.includes("not supported")
  ) {
    return "The AI assistant is temporarily unavailable. Please try again later.";
  }
  return "Something went wrong. Please try again.";
}

module.exports = { callGemini, getErrorMessage };
