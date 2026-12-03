// Thin Groq client. NEVER throws: returns null on any failure so callers fall back to offline logic.
const axios = require('axios');

const URL = 'https://api.groq.com/openai/v1/chat/completions';

function parseJson(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/```json|```/gi, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch { return null; }
  }
}

async function chatJSON(messages, { temperature = 0.3, maxTokens = 1200 } = {}) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  try {
    const { data } = await axios.post(
      URL,
      {
        model: process.env.INTERVIEW_MODEL || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      },
      { headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, timeout: 30000 }
    );
    return parseJson(data.choices?.[0]?.message?.content);
  } catch {
    return null;
  }
}

module.exports = { chatJSON, parseJson, llm: { chatJSON } };
