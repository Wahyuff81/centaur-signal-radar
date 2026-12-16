// Signal Radar — Centaur Builder Challenge entry by @wahyuffeth
// Zero-dependency Node server. Proxies Centaur REST v2 so the API key
// never reaches the browser or the repo. Set CENTAUR_API_KEY in env.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const PORT = process.env.PORT || 4173;
const KEY = process.env.CENTAUR_API_KEY || '';
const BASE = 'https://api.centaur.io/v2';

// Allowlisted Centaur reads the dashboard uses.
const ROUTES = {
  '/api/trending': '/signals/trending',
  '/api/smart-money': '/signals/smart-money',
  '/api/crowd-fade': '/signals/crowd-fade',
  '/api/early': '/signals/early-opportunities',
  '/api/events': '/events?limit=20',
  '/api/feed': '/feed?limit=10',
};

// Clearly-labelled sample payloads so the UI can be reviewed before a key
// is configured. The UI shows a DEMO badge whenever these are served.
const DEMO = {
  '/api/trending': { demo: true, data: [
    { asset: 'BTC', direction: 'long', traders: 42, score: 87, note: 'Most-tracked traders leaning long' },
    { asset: 'ETH', direction: 'long', traders: 31, score: 74, note: 'Steady accumulation chatter' },
    { asset: 'SOL', direction: 'short', traders: 18, score: 63, note: 'Crowd fading the bounce' },
  ]},
  '/api/smart-money': { demo: true, data: [
    { asset: 'BTC', smart: 'long', crowd: 'mixed', score: 81 },
    { asset: 'HYPE', smart: 'long', crowd: 'short', score: 69 },
  ]},
  '/api/crowd-fade': { demo: true, data: [
    { asset: 'SOL', crowd: 'long', fade: 'short', score: 66 },
    { asset: 'DOGE', crowd: 'long', fade: 'short', score: 58 },
  ]},
  '/api/early': { demo: true, data: [
    { asset: 'TAO', direction: 'long', traders: 6, score: 71, note: 'Few specialists, early' },
  ]},
  '/api/events': { demo: true, data: [
    { trader: 'Serenity', asset: 'BTC', action: 'opened long', time: 'demo' },
    { trader: 'Peter Brandt', asset: 'GOLD', action: 'opened long', time: 'demo' },
  ]},
  '/api/feed': { demo: true, data: [] },
};

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

async function centaur(path) {
  const r = await fetch(BASE + path, { headers: { 'x-api-key': KEY, accept: 'application/json' } });
  const body = await r.text();
  return { status: r.status, body };
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') return res.end(JSON.stringify({ ok: true, live: !!KEY }));
  if (ROUTES[url.pathname]) {
    res.setHeader('content-type', 'application/json');
    if (!KEY) return res.end(JSON.stringify(DEMO[url.pathname]));
    try {
      const { status, body } = await centaur(ROUTES[url.pathname]);
      res.statusCode = status;
      return res.end(body);
    } catch (e) {
      res.statusCode = 502;
      return res.end(JSON.stringify({ error: 'centaur_unreachable', detail: String(e) }));
    }
  }
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  try {
    const data = await readFile(join(ROOT, file));
    res.setHeader('content-type', MIME[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.statusCode = 404; res.end('not found'); }
}).listen(PORT, () => console.log(`Signal Radar http://localhost:${PORT} live=${!!KEY}`));
