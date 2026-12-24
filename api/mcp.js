// POST /api/mcp: a small, stateless MCP server (Streamable HTTP, JSON responses) so AI agents
// can learn what Data-box records and send a custom capture request on a person's behalf.
'use strict';
const D = require('../lib/databox');

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const SERVER = { name: 'databox-mira-labs', title: 'Data-box by MI-RA Lab', version: '1.0.0' };
const INSTRUCTIONS = 'Data-box by MI-RA Lab captures real data, builds physics-true simulations, generates and annotates synthetic data, manages datasets and trains models, to order, for robotics and Physical AI first, and for AI video generation, animation and research. Each capture class and format has a status (sample, on_request, coming_soon): do not tell people files exist for anything not marked sample. Use the read tools to answer questions. Call submit_capture_request only after the person has seen the details you will send and agreed to share their name and email with MI-RA Lab. Prices are quoted per request.';

const props = {
  name: { type: 'string', description: 'Full name of the person requesting the capture.' },
  email: { type: 'string', description: 'Email address MI-RA Lab should reply to.' },
  organisation: { type: 'string', description: 'Company, studio or lab, if any.' },
  use: { type: 'string', enum: D.OPTIONS.use, description: 'What the data is for.' },
  motions: { type: 'string', description: 'The motions, actions or tasks to capture, in plain words. For example: 40 dance moves, two performers sparring, walking on stairs.' },
  performers: { type: 'string', enum: D.OPTIONS.performers, description: 'How many performers act at once.' },
  styles: { type: 'string', description: 'For AI video generation: the characters or looks the motion will drive, such as anime, Pixar-like 3D or photoreal.' },
  deliverables: { type: 'array', items: { type: 'string', enum: D.OPTIONS.deliverables }, description: 'What should be handed over.' },
  streams: { type: 'array', items: { type: 'string', enum: D.STREAMS.map(s => s.id) }, description: 'Ids of the robot-ready task types wanted, from list_data_streams.' },
  volume: { type: 'string', description: 'Rough size, such as number of clips or minutes.' },
  needed_by: { type: 'string', description: 'When the data is needed.' },
  notes: { type: 'string', description: 'Anything else MI-RA Lab should know.' },
};

const TOOLS = [
  { name: 'get_databox_overview', title: 'About Data-box', description: 'What Data-box by MI-RA Lab is, its eight capture classes and supported formats with their status, its capture rooms and equipment, how custom orders work, and the contact email.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'list_data_streams', title: 'List the eight robot-ready task types', description: 'The eight robot-ready task types Data-box records to order for Physical AI, with what each captures, the signals recorded and who it is built for.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'get_request_options', title: 'Capture request options', description: 'The fields and allowed values for a custom capture request.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'submit_capture_request', title: 'Send a custom capture request', description: 'Sends a made-to-order motion capture request to the MI-RA Lab team, who reply by email with questions and a quote. Only call this after the person has confirmed the details and agreed to share their name and email with MI-RA Lab.', inputSchema: { type: 'object', properties: props, required: ['name', 'email', 'motions'] }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true } },
];

const text = (t, isError) => ({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t, null, 2) }], ...(isError ? { isError: true } : {}) });

async function callTool(name, args) {
  if (name === 'get_databox_overview') return text({ ...D.STUDIO, capture_classes: D.CAPTURE_CLASSES, formats: D.FORMATS, robot_ready_task_types: D.STREAMS.map(s => s.name), how_to_order: 'Describe the motions or tasks, the performers, the styles the motion will drive and the deliverables. Send it with submit_capture_request, the form on the website, or by email.' });
  if (name === 'list_data_streams') return text(D.STREAMS);
  if (name === 'get_request_options') return text({ required: ['name', 'email', 'motions'], fields: props });
  if (name === 'submit_capture_request') {
    const v = D.validateRequest({ ...(args || {}), source: 'MCP agent' });
    if (!v.ok) return text('The request was not sent: ' + v.errors.join('; ') + '.', true);
    let f;
    try { f = await D.forwardRequest(v.request); } catch { f = { forwarded: false, reason: 'webhook_unreachable' }; }
    if (f.forwarded) return text(`Sent to MI-RA Lab. They will reply to ${v.request.email} by email.`);
    return text(`The request could not be sent automatically just now. Please email it to ${D.CONTACT_EMAILS.join(' and ')} instead. Subject: ${D.subjectFor(v.request)}\n\n${D.formatRequest(v.request)}`, true);
  }
  return null;
}

async function handle(msg) {
  const { id, method, params } = msg || {};
  const reply = result => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return fail(-32600, 'Invalid request');
  if (id === undefined) return null; // a notification: nothing to send back
  switch (method) {
    case 'initialize': {
      const asked = params && params.protocolVersion;
      return reply({ protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS });
    }
    case 'ping': return reply({});
    case 'tools/list': return reply({ tools: TOOLS });
    case 'tools/call': {
      const r = await callTool(params && params.name, params && params.arguments);
      return r ? reply(r) : fail(-32602, 'Unknown tool: ' + (params && params.name));
    }
    default: return fail(-32601, 'Method not found: ' + method);
  }
}

module.exports = async (req, res) => {
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', 'content-type, mcp-protocol-version, mcp-session-id, accept');
  res.setHeader('access-control-allow-methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') { res.setHeader('allow', 'POST, OPTIONS'); return res.status(405).json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Use POST with JSON-RPC. This server does not open an event stream.' } }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); } }
  const batch = Array.isArray(body);
  const out = (await Promise.all((batch ? body : [body]).map(handle))).filter(Boolean);
  if (!out.length) return res.status(202).end();
  res.setHeader('content-type', 'application/json');
  return res.status(200).send(JSON.stringify(batch ? out : out[0]));
};
module.exports.handle = handle;
