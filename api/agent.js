// Boardview Lab — ponte para a IA (Vercel AI Gateway).
// Usa o token OIDC do próprio Vercel (sem chave) ou a variável AI_GATEWAY_API_KEY, se existir.
const MODEL = process.env.BVL_MODEL || 'anthropic/claude-haiku-5.5';

module.exports = async (req, res) => {
  if (req.method === 'GET') { res.status(200).json({ ok: true, model: MODEL }); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'método' }); return; }

  // só aceita chamadas vindas do próprio site
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const from = req.headers.origin || req.headers.referer || '';
  if (from && !from.includes(host)) { res.status(403).json({ error: 'origem não permitida' }); return; }

  const token = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  if (!token) { res.status(500).json({ error: 'sem credencial do AI Gateway' }); return; }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const messages = Array.isArray(b.messages) ? b.messages.slice(-60) : [];
  if (!messages.length) { res.status(400).json({ error: 'sem mensagens' }); return; }

  const body = { model: MODEL, messages, max_tokens: 3000 };
  if (Array.isArray(b.tools) && b.tools.length) body.tools = b.tools.slice(0, 30);

  try {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
    const t = await r.text();
    res.status(r.status).setHeader('content-type', 'application/json');
    res.send(t);
  } catch (e) {
    res.status(502).json({ error: String(e && e.message || e) });
  }
};
