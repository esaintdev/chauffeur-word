
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_API_URL = process.env.GEMINI_API_URL || "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

async function geminiChatCompletion({ messages, max_tokens = 2000, temperature = 0.2 }) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set in environment variables");
  }

  const contents = messages.map(msg => ({
    role: msg.role === 'system' ? 'user' : msg.role,
    parts: [{ text: msg.content }]
  }));

  const combinedContent = messages.map(msg => msg.content).join('\n\n');

  const payload = {
    contents: [{
      parts: [{ text: combinedContent }]
    }],
    generationConfig: {
      maxOutputTokens: max_tokens,
      temperature: temperature
    }
  };

  const res = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini request failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  const content = data?.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data);
  return content;
}

module.exports = { geminiChatCompletion };
