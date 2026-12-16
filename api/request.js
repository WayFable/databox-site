// POST /api/request: the order form on the site sends its fields here as JSON.
'use strict';
const { validateRequest, forwardRequest, mailtoFor } = require('../lib/databox');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return res.status(405).json({ ok: false, error: 'POST only' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  if (body && body.website) return res.status(200).json({ ok: true }); // honeypot field filled in: a bot
  const v = validateRequest({ ...body, source: 'website form' });
  if (!v.ok) return res.status(400).json({ ok: false, errors: v.errors });
  try {
    const f = await forwardRequest(v.request);
    if (f.forwarded) return res.status(200).json({ ok: true });
    return res.status(503).json({ ok: false, reason: f.reason, mailto: mailtoFor(v.request) });
  } catch (e) {
    return res.status(502).json({ ok: false, reason: 'webhook_unreachable', mailto: mailtoFor(v.request) });
  }
};
