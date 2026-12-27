// GET /api/chart — real OHLCV candles for one Base pool (My Positions).
// Proxies GeckoTerminal's public on-chain API server-side and caches at the
// edge, so many position cards do not burn the free-tier rate limit.
// Query: ?pool=<v3 pool address | v4 poolId>&token=<primary token address>
//        &range=1H|24H|7D
// Prices are denominated in the paired token (currency=token, token=primary),
// matching the LP range labels on the page (paired per primary). Read-only.

const RANGES = {
  '1H': { timeframe: 'minute', aggregate: '1', limit: '60' },
  '24H': { timeframe: 'minute', aggregate: '15', limit: '96' },
  '7D': { timeframe: 'hour', aggregate: '4', limit: '42' },
};

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  let pool = '', token = '', range = '24H';
  try {
    const q = req.query || {};
    const sp = new URL(req.url, 'http://localhost').searchParams;
    pool = String(q.pool || sp.get('pool') || '').trim().toLowerCase();
    token = String(q.token || sp.get('token') || '').trim().toLowerCase();
    range = String(q.range || sp.get('range') || '24H').trim().toUpperCase();
  } catch (e) { /* fall through to validation */ }
  if (!/^0x[0-9a-f]{40}([0-9a-f]{24})?$/.test(pool) ||
      !/^0x[0-9a-f]{40}$/.test(token) || !RANGES[range]) {
    return res.status(400).json({ error: 'pool, token and range=1H|24H|7D are required.' });
  }
  const cfg = RANGES[range];
  const params = new URLSearchParams({
    aggregate: cfg.aggregate,
    limit: cfg.limit,
    currency: 'token',
    token,
    include_empty_intervals: 'true',
  });
  try {
    const r = await fetch(
      'https://api.geckoterminal.com/api/v2/networks/base/pools/' + pool +
        '/ohlcv/' + cfg.timeframe + '?' + params.toString(),
      {
        headers: { accept: 'application/json;version=20230302' },
        signal: AbortSignal.timeout(10000),
      }
    );
    if (r.status === 404) {
      return res.status(404).json({ error: 'Chart data unavailable for this pool.' });
    }
    if (!r.ok) throw new Error('geckoterminal ' + r.status);
    const j = await r.json();
    const list = (j.data && j.data.attributes && j.data.attributes.ohlcv_list) || [];
    const candles = list
      .filter(c => Array.isArray(c) && c.length >= 6 &&
        Number(c[0]) > 0 && Number(c[4]) > 0)
      .map(c => ({
        t: Number(c[0]), o: Number(c[1]), h: Number(c[2]),
        l: Number(c[3]), c: Number(c[4]), v: Number(c[5]) || 0,
      }))
      .sort((a, b) => a.t - b.t);
    if (!candles.length) {
      return res.status(404).json({ error: 'Chart data unavailable for this pool.' });
    }
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, s-maxage=120, stale-while-revalidate=300');
    return res.status(200).json({
      source: 'GeckoTerminal', chainId: 8453, pool, token, range,
      base: (j.meta && j.meta.base) || null,
      quote: (j.meta && j.meta.quote) || null,
      candles,
    });
  } catch (e) {
    return res.status(502).json({ error: 'Chart data temporarily unavailable.' });
  }
}
