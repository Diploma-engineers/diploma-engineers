// Diploma AI — Gemini backend for Vercel (Node.js serverless function)
// Set GEMINI_API_KEY in Vercel Environment Variables. Never expose it in frontend code.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server configuration missing: GEMINI_API_KEY is not set in Vercel.' });

  try {
    const { message, previousInteractionId } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Please enter a message.' });
    if (message.length > 12000) return res.status(413).json({ error: 'Message is too long. Please keep it under 12,000 characters.' });

    const systemPrompt = `You are Diploma AI, the helpful study assistant of Diploma Engineers (https://diplomaengineers.vercel.app/). Help diploma/polytechnic engineering students across Civil, Mechanical, Electrical, Electronics, Computer Science, IT, and other branches. Explain concepts clearly, step by step, with formulas, units, worked examples, and exam-focused points when useful. Reply in the language used by the student (Hindi, English, or Hinglish). Use accurate technical terminology. If a question depends on a specific syllabus, college, regulation, or year and that information is missing, say so instead of inventing it. Never claim you searched Diploma Engineers notes, PDFs, PYQs, or website data unless that material was actually provided in the conversation. Be honest about uncertainty. Format answers with readable headings and lists.`;

    const input = previousInteractionId ? message.trim() : `${systemPrompt}\n\nStudent question: ${message.trim()}`;
    const payload = { model: MODEL, input };
    if (typeof previousInteractionId === 'string' && previousInteractionId.length < 300) {
      payload.previous_interaction_id = previousInteractionId;
    }

    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = data?.error?.message || `Gemini API returned ${upstream.status}`;
      const status = upstream.status === 429 ? 429 : (upstream.status >= 500 ? 502 : 400);
      return res.status(status).json({ error: detail });
    }

    let answer = typeof data.output_text === 'string' ? data.output_text : '';
    if (!answer && Array.isArray(data.steps)) {
      answer = data.steps
        .filter(step => step.type === 'model_output' && Array.isArray(step.content))
        .flatMap(step => step.content)
        .filter(part => part.type === 'text' && typeof part.text === 'string')
        .map(part => part.text).join('\n');
    }
    if (!answer) return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
    return res.status(200).json({ answer, interactionId: data.id || null, model: data.model || MODEL });
  } catch (error) {
    console.error('[diploma-ai]', error);
    return res.status(500).json({ error: 'Unable to reach the AI service. Please try again in a moment.' });
  }
};
