// Shared Centaur proxy for Vercel serverless functions.
// Key stays in CENTAUR_API_KEY env, never reaches browser/repo.
export const ROUTES = {
  trending: '/signals/trending',
  'smart-money': '/signals/smart-money',
  'crowd-fade': '/signals/crowd-fade',
  early: '/signals/early-opportunities',
  events: '/events?limit=20',
  feed: '/feed?limit=10',
};
export const DEMO = {
  trending: { demo: true, data: [
    { asset: 'BTC', direction: 'long', traders: 42, score: 87, note: 'Most-tracked traders leaning long' },
    { asset: 'ETH', direction: 'long', traders: 31, score: 74, note: 'Steady accumulation chatter' },
    { asset: 'SOL', direction: 'short', traders: 18, score: 63, note: 'Crowd fading the bounce' } ] },
  'smart-money': { demo: true, data: [
    { asset: 'BTC', smart: 'long', crowd: 'mixed', score: 81 },
    { asset: 'HYPE', smart: 'long', crowd: 'short', score: 69 } ] },
  'crowd-fade': { demo: true, data: [
    { asset: 'SOL', crowd: 'long', fade: 'short', score: 66 },
    { asset: 'DOGE', crowd: 'long', fade: 'short', score: 58 } ] },
  early: { demo: true, data: [
    { asset: 'TAO', direction: 'long', traders: 6, score: 71, note: 'Few specialists, early' } ] },
  events: { demo: true, data: [
    { trader: 'Serenity', asset: 'BTC', action: 'opened long', time: 'demo' },
    { trader: 'Peter Brandt', asset: 'GOLD', action: 'opened long', time: 'demo' } ] },
  feed: { demo: true, data: [] },
};
export async function handle(route, res) {
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 's-maxage=30, stale-while-revalidate=60');
  const key = process.env.CENTAUR_API_KEY || '';
  if (!ROUTES[route]) return res.status(404).json({ error: 'unknown_route' });
  if (!key) return res.status(200).json(DEMO[route]);
  try {
    const r = await fetch('https://api.centaur.io/v2' + ROUTES[route],
      { headers: { 'x-api-key': key, accept: 'application/json' } });
    const body = await r.text();
    return res.status(r.status).send(body);
  } catch (e) {
    return res.status(502).json({ error: 'centaur_unreachable' });
  }
}
