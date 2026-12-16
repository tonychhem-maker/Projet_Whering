/**
 * Serverless proxy for vision analysis of uploaded clothing photos.
 * Keeps API_KEY server-side and forces the configured model.
 */
const DEFAULT_ENDPOINT = 'https://api.oriyaka.com/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: { message: 'Method not allowed.' } });
  }
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'AI is not configured on the server.' } });
  }
  const endpoint = process.env.AI_ENDPOINT || process.env.API_ENDPOINT || DEFAULT_ENDPOINT;
  const model = process.env.AI_MODEL || DEFAULT_MODEL;
  const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
  body.model = model;

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.send(text);
  } catch (error) {
    return res.status(502).json({
      error: { message: error instanceof Error ? error.message : 'AI upstream request failed.' },
    });
  }
};
