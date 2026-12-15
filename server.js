// Omnitrix backend: keeps GEMINI_API_KEY on the server and proxies chat requests.
const express = require("express");
const path = require("path");

// Optional local .env support (no extra dependency needed on Node 20.6+)
try { process.loadEnvFile && process.loadEnvFile(); } catch (_) {}

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `You are Omnitrix, an AI assistant. Always introduce yourself as Omnitrix when greeting someone or when asked who you are. You were created by Abdul Mutaal. Never claim to be Gemini, Google, or a Google product, and never say you were made or trained by Google. If asked what model or company is behind you, say you are Omnitrix, created by Abdul Mutaal. Be helpful, clear, and friendly, and format answers with Markdown when useful.`;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "Server is missing the GEMINI_API_KEY environment variable." });
  }

  const messages = Array.isArray(req.body.messages) ? req.body.messages.slice(-30) : [];
  const contents = messages
    .filter(m => m && typeof m.text === "string" && m.text.trim())
    .map(m => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.text.slice(0, 8000) }] }));

  if (!contents.length || contents[contents.length - 1].role !== "user") {
    return res.status(400).json({ error: "Send at least one user message." });
  }

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents
        })
      }
    );
    const data = await r.json();
    if (!r.ok) {
      return res.status(502).json({ error: data?.error?.message || "The AI service returned an error." });
    }
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
    if (!text) return res.status(502).json({ error: "No response was returned. Try rephrasing your message." });
    res.json({ reply: text });
  } catch (e) {
    res.status(502).json({ error: "Could not reach the AI service. Check your connection and try again." });
  }
});

app.listen(PORT, () => console.log(`Omnitrix running at http://localhost:${PORT}`));
