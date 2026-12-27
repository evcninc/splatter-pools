// GET /api/pools — Splatter Pools data, Clanker only (Base).
// Proxies the public Clanker API (clanker.world) server-side because it
// sends no CORS headers, so browsers cannot call it cross-origin directly.
// Without ?q it returns the top Clanker pools on Base by real 24h volume;
// with ?q=<name|symbol|address> it searches ALL Clanker tokens on Base
// (Clanker API `q` parameter, max 100 chars), not just the top pools.
// Returns liquidity,
// market cap and holders from Clanker's own market data, plus the exact
// Uniswap pool parameters (version, paired token, fee, tick spacing, hook)
// plus Clanker's pool_address (v3 pool contract / v4 poolId), so the page's
// integrated Add LP panel can verify and mint into that exact pool on Base
// without redirecting to Uniswap. Read-only.

// Clanker v4 pools actually run the V2 hooks; the API's extensions still
// report the v1 hook addresses. Verified by recomputing poolIds:
// keccak256(PoolKey{paired, token, dynamicFee, 200, hookV2}) == pool_address.
const HOOK_V2 = {
  '0xdd5eeaff7bd481ad55db083062b13a3cdf0a68cc': '0xb429d62f8f3bFFb98CdB9569533eA23bF0Ba28CC',
  '0x34a45c6b61876d739400bd71228cbcbd4f53e8cc': '0xd60D6B218116cFd801E28F78d011a203D2b068Cc',
};
const WETH = '0x4200000000000000000000000000000000000006';

function lpFor(t) {
  const ext = t.extensions || {};
  const paired = (t.pool_config && t.pool_config.pairedToken) || WETH;
  if (t.type === 'clanker_tax') {
    // Uniswap v4, pool fee 0 (the tax hook takes the trading tax), tick 200.
    return { version: 'v4', paired, feeAmount: 0, tickSpacing: 200, isDynamic: false, hook: (ext.tax || {}).hook || null };
  }
  if (t.type === 'clanker_v4') {
    // Uniswap v4 dynamic-fee pool (fee flag 0x800000), tick 200, Clanker hook.
    const h = (ext.fees || {}).hook_address || null;
    return { version: 'v4', paired, feeAmount: 8388608, tickSpacing: 200, isDynamic: true, hook: HOOK_V2[(h || '').toLowerCase()] || h };
  }
  // clanker / clanker_v3 / clanker_v3_1 / proxy: Uniswap v3, 1% fee tier.
  return { version: 'v3', paired, feeAmount: 10000, tickSpacing: 200, isDynamic: false, hook: null };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  let q = '';
  try {
    q = String((req.query && req.query.q) ||
      new URL(req.url, 'http://localhost').searchParams.get('q') || '')
      .trim().slice(0, 100);
  } catch (e) { q = ''; }
  try {
    const params = new URLSearchParams({
      sortBy: 'volume-h24', sort: 'desc', limit: '20',
      chainId: '8453', includeMarket: 'true',
    });
    if (q) params.set('q', q);
    const r = await fetch(
      'https://www.clanker.world/api/tokens?' + params.toString(),
      { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(10000) }
    );
    if (!r.ok) throw new Error('clanker ' + r.status);
    const j = await r.json();
    const pools = (j.data || []).map(t => {
      const m = (t.related && t.related.market) || {};
      return {
        name: t.name || '', symbol: t.symbol || '', token: t.contract_address,
        pair: t.pair || 'ETH', img: t.img_url || null, lp: lpFor(t), clankerType: t.type || null,
        poolAddress: t.pool_address || null,
        liq: m.liquidityUsd != null ? Number(m.liquidityUsd) : null,
        vol: m.volume24h != null ? Number(m.volume24h) : null,
        mcap: m.marketCap != null ? Number(m.marketCap) : null,
        holders: m.holders != null ? Number(m.holders) : null,
        chg: m.priceChangePercent24h != null ? Number(m.priceChangePercent24h) : null,
      };
    }).filter(p => p.token);
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      source: 'clanker.world', chainId: 8453, query: q || null,
      total: typeof j.total === 'number' ? j.total : pools.length, pools,
    });
  } catch (e) {
    return res.status(502).json({ source: 'clanker.world', query: q || null, total: 0, pools: [], error: 'Clanker data temporarily unavailable.' });
  }
}
