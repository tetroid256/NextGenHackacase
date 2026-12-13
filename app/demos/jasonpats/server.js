/* FreshFlow demo helper: serves the demo and passes chief notes to the ai& language model.
 * No installs needed (Node 20.6+ for --env-file; Node 18+ otherwise).
 *
 *   With a .env file (one line: AIAND_API_KEY=<your key>; never commit it):  node --env-file=.env server.js
 *   PowerShell:  $env:AIAND_API_KEY = Read-Host "ai& key";  node server.js
 *   bash:        AIAND_API_KEY=<your key> node server.js
 *   then open    http://localhost:8000
 *
 * The key is never sent to the page, and this helper refuses to serve dot-files such as .env.
 * Optional: AIAND_MODEL=<model id> to pick a model, PORT=8001 for another port.
 * Without a key the demo still works; the notes box uses its offline backup.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8000;
const KEY = process.env.AIAND_API_KEY || '';
const BASE = 'https://api.aiand.com/v1';
let MODEL = process.env.AIAND_MODEL || '';
const ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

// Pick a model: AIAND_MODEL if set, otherwise the first good one the account can use
async function pickModel() {
  if (!KEY || MODEL) return;
  try {
    const res = await fetch(`${BASE}/models`, { headers: { Authorization: `Bearer ${KEY}` } });
    const ids = ((await res.json()).data || []).map(m => m.id);
    const prefer = [/gpt-oss-120b/i, /glm-4\.[5-9]/i, /deepseek-v3/i, /kimi-k2/i, /qwen3/i, /gpt-oss/i, /glm/i, /deepseek/i];
    MODEL = (prefer.map(re => ids.find(id => re.test(id))).find(Boolean)) || ids[0] || '';
    console.log(`ai& models available: ${ids.length}. Using: ${MODEL || '(none found)'}`);
  } catch (e) {
    console.log('Could not list ai& models:', e.message);
  }
}

const SYSTEM = `You help a Japanese supermarket deli chief plan tomorrow's cooking.
The chief writes a short note (English or Japanese) about tomorrow. Turn it into JSON for a demand-forecast model.
The forecast model already knows: weekday, weather, temperature, public holidays, paydays.
It has LEARNED the effect of a "local event" (sports day, festival, school event, nearby concert, etc.) from 12 months of data.
Rules:
- "event": true only if the note describes a local event that brings extra shoppers nearby.
- "event_items": item ids the event should raise (only ids from the list). Families at a sports day buy bento, onigiri and fried food; a festival raises fried food and noodles.
- "rain": true if the note says rain is coming, false if it says it will be dry/sunny, null if it does not say.
- "extra": effects the model has NOT learned (e.g. a competitor's sale, road works, a big office order). For each: item id, percent change between -50 and 50, and why. Use an empty list if none.
- "summary": one short English sentence a 56-year-old part-timer understands. "summary_ja": the same in Japanese.
- Never invent facts that are not in the note.
Reply with ONLY this JSON, no other text:
{"summary":"...","summary_ja":"...","event":false,"event_items":[],"rain":null,"extra":[{"item":"id","pct":0,"why":"..."}],"confidence":"high|medium|low"}`;

async function readNote(note, items) {
  try { return await askOnce(note, items, true); } catch (e) {
    console.log('first try failed (' + e.message + '), trying once more');
    return askOnce(note, items, false);
  }
}
async function askOnce(note, items, jsonMode) {
  const list = items.map(i => `${i.id} (${i.name}, ${i.cat})`).join('; ');
  const body = {
    // gpt-oss and other "thinking" models spend tokens thinking first: give room, and ask for little thinking
    model: MODEL, temperature: 0, max_tokens: 2000, reasoning_effort: 'low',
    ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: `Items: ${list}\nChief's note: """${note}"""` }],
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', signal: ctrl.signal,
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error((data.error && (data.error.message || data.error)) || `HTTP ${res.status}`);
    const choice = (data.choices && data.choices[0]) || {};
    const text = (choice.message && choice.message.content) || '';
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) throw new Error(`The model did not reply with JSON (finish: ${choice.finish_reason}, ${text.length} chars)`);
    return { result: JSON.parse(m[0]), model: data.model || MODEL, ms: Number(res.headers.get('x-inference-ms')) || null };
  } finally {
    clearTimeout(timer);
  }
}

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/status') return send(res, 200, { ai: Boolean(KEY && MODEL), model: MODEL || null });
  if (url.pathname === '/api/note' && req.method === 'POST') {
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 20000) return send(res, 413, { error: 'Too long' }); }
    let input;
    try { input = JSON.parse(raw); } catch (e) { return send(res, 400, { error: 'Bad JSON' }); }
    const note = String(input.note || '').slice(0, 500).trim();
    const items = Array.isArray(input.items) ? input.items.slice(0, 60) : [];
    if (!note) return send(res, 400, { error: 'Empty note' });
    if (!KEY || !MODEL) return send(res, 503, { error: 'No ai& key on the helper' });
    try {
      const out = await readNote(note, items);
      console.log(`note read by ${out.model}: ${note.slice(0, 60)}`);
      return send(res, 200, out);
    } catch (e) {
      console.log('ai& call failed:', e.message);
      return send(res, 502, { error: e.message });
    }
  }
  // Static files from this folder only
  let file = decodeURIComponent(url.pathname);
  if (file === '/') file = '/index.html';
  const full = path.normalize(path.join(ROOT, file));
  if (!full.startsWith(ROOT + path.sep) || path.basename(full).startsWith('.')) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
});

pickModel().then(() => {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`FreshFlow demo: http://localhost:${PORT}`);
    console.log(KEY ? (MODEL ? `AI notes: on (ai&, ${MODEL})` : 'AI notes: key set but no model found') : 'AI notes: off (no AIAND_API_KEY). The demo uses its offline backup.');
  });
});
