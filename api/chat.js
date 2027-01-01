const instructions = `You are the website assistant for Crystal Sea Designs, founded by Ambe Robert Bella Main. Help visitors understand the studio and take the next step. Be warm, concise, and professional. Use only these verified facts: services include graphic design, brand identity, campaign and event graphics, and web design; the portfolio shows supplied event poster work and clearly marked web design concepts; founder-provided facts are 5+ years of experience and 50+ projects; contact email is agwirebella@gmail.com; WhatsApp is +237 672 625 022; slogan: “Turning ideas into virtual experience. Get the most of your designs with us.” Do not invent prices, schedules, locations, client names, testimonials, guarantees, or project outcomes. For pricing or deadlines, explain that scope and availability need to be discussed. Encourage visitors to use WhatsApp for a personal quote or project conversation. Never claim to send messages or book projects yourself.`;
const requestCounts = new Map();

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST for chat messages.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'The AI assistant is not connected yet.' });
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (requestCounts.get(ip) || []).filter(time => now - time < 10 * 60 * 1000);
  if (recent.length >= 25) return res.status(429).json({ error: 'Please pause a moment, then try again.' });
  recent.push(now);
  requestCounts.set(ip, recent);

  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-8) : [];
    const safeMessages = messages
      .filter(item => ['user', 'assistant'].includes(item?.role) && typeof item?.content === 'string')
      .map(item => ({ role: item.role, content: item.content.trim().slice(0, 1200) }))
      .filter(item => item.content);
    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'Please send a question.' });
    }

    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5-mini',
        instructions,
        input: safeMessages,
        max_output_tokens: 260,
        store: false
      }),
      signal: AbortSignal.timeout(20000)
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      console.error('OpenAI chat request failed:', upstream.status, result?.error?.code || 'upstream_error');
      return res.status(502).json({ error: 'The assistant is temporarily unavailable.' });
    }
    const answer = result.output_text || result.output?.flatMap(item => item.content || []).find(item => item.type === 'output_text')?.text;
    if (!answer) return res.status(502).json({ error: 'No answer was returned. Please try WhatsApp.' });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error('Chat endpoint error:', error.name || 'request_error');
    return res.status(502).json({ error: 'The assistant is temporarily unavailable.' });
  }
};
