# Splatter Pools

Clanker pools on Base only. Brand mascot: blue splatter (`assets/logo-blue.png`).
Theme is white and blue only (EL, 26 Dec 2026): white background, royal
blue `#304bea` from the logo, dark-blue text, light-blue tints. No other
hues — even up/down and warning states use blue shades.

- Data: public Clanker API (`clanker.world/api/tokens`, Base chainId 8453,
  sorted by 24h volume, top 20) with liquidity, market cap, holders and
  24h change from Clanker's own market data.
- `api/pools.js` proxies Clanker server-side (its API sends no CORS
  headers) and caches 30s. Deploy the folder to Vercel (Framework Preset:
  Other) and the page loads live data from `/api/pools` automatically.
- `preview.html` is identical to `index.html`; without a backend it shows
  a clearly labelled snapshot of clanker.world top pools (26 Dec 2026).
  The snapshot rows and totals are pre-rendered directly in the HTML
  (26 Dec 2026 05:42 WIB), so data is visible even if JavaScript does
  not run in the preview panel; live fetches then replace it and time
  out after 5s. There is no "Loading…" placeholder anymore.
- Every pool row shows the token logo (embedded thumbnails for the
  snapshot top 20, live `img_url` for new entrants, initial-letter
  fallback). Data auto-updates every 1 minute (countdown pill in the
  toolbar, paused while the tab is hidden, manual Refresh resets the
  timer; a failed auto-update keeps the last live data).
- Pool labels follow Clanker's own version (`clanker_tax` = Clanker
  v5, `clanker_v4` = Clanker v4, `clanker_v3_1` = Clanker v3.1) in
  the table pill and the Add LP panel, with the underlying Uniswap
  v3/v4 pool shown as the sublabel. `/api/pools` passes `clankerType`
  through from the Clanker API `type` field.
- Search covers **all Clanker tokens on Base**, not just the top 20:
  typing a name, symbol or address (debounced) calls
  `/api/pools?q=…`, which proxies the Clanker API `q` parameter
  (max 100 chars; exact/prefix symbol matches first, then 24h volume)
  and returns `total` + up to 20 pools with the same logo / liquidity /
  market cap / holders / Trade / Add LP row. Clear returns to the top
  pools; the 1-minute auto-update refreshes the active search instead
  of the top list. In the static preview (no backend, Clanker sends no
  CORS) search can only filter the snapshot top 20 and the page says
  so honestly; full search works once deployed. Fixed 26 Dec 2026
  after EL reported token search did not work (it only filtered the
  top 20 shown).
- Features: search, sort (volume / liquidity / market cap / holders /
  24h change), copy token address, totals, connect wallet, and a
  local-preview crew saved on the device only.
- Connect wallet supports **all wallets** (EL, 26 Dec 2026): EIP-6963
  multi-wallet discovery (MetaMask, OKX, Coinbase Wallet, Rabby, Phantom,
  Trust, Bitget, Rainbow, Zerion, Brave, ...) plus legacy injected
  providers (`window.ethereum` / `.providers[]`, `window.okxwallet`,
  `window.phantom.ethereum`, ...), deduped by provider. Tapping Connect
  wallet (nav or hero) opens a picker listing every detected wallet with
  its icon; connecting uses that exact provider, switches/adds Base
  (8453), remembers the wallet for silent reconnect, and the connected
  view offers copy address, switch-to-Base and disconnect
  (`wallet_revokePermissions` where supported). No wallet detected shows
  install links + wallet-app-browser guidance. Non-custodial: connecting
  only reads the address. Note: WalletConnect QR for a phone wallet from
  a desktop browser is not wired (needs a WalletConnect project id);
  opening the site inside a wallet app browser covers mobile.
- Make a crew uses a custom overlay (not the native dialog element) with
  its own standalone script, so it works inside sandboxed preview
  panels; if storage is blocked there, the crew is kept in memory for
  the session and the message says so (fixed 26 Dec 2026).
- Trade buttons link to `clanker.world/clanker/<token>`. Every pool also
  has a **＋ Add LP** button. Since 27 Dec 2026 (EL) Add LP is fully
  integrated inside Splatter — no redirect to Uniswap for the main flow.
  The panel is wired into everything: the all-wallets picker (the exact
  chosen wallet signs), top pools + full Clanker search rows, crew range
  preference, live on-chain pool verification (v3 factory pool + slot0;
  v4 poolId recomputed and checked against Clanker's `pool_address`, then
  StateView slot0/liquidity), current price, range presets
  (±10/25/50%, full, custom min/max), either-side amount entry with the
  other side auto-quoted, balances + Max, slippage, pool-share estimate,
  exact-amount approvals only (v3 position manager; v4 ERC20→Permit2 then
  Permit2→PositionManager with 30-minute expiry), native-ETH handling
  (v3 auto-wrap + refund; v4 wrap shortfall first; native-currency pools
  send ETH + SWEEP), simulation (`eth_call`) before every signature,
  mint into the exact Clanker pool via the official Uniswap v3
  NonfungiblePositionManager `0x03a520b3…d34f1` / v4 PositionManager
  `0x7C5f5A4b…9bDc` on Base, receipt waiting, position NFT id parsed from
  logs, BaseScan link, and pool/balance refresh after success. A small
  "Open this pool in Uniswap instead" fallback link remains in the panel.
  Pool parameters come from the Clanker API type: v3/clanker/proxy = v3
  1% fee; clanker_v4 = v4 dynamic fee (8388608) with the V2 hook (the API
  still reports v1 hook addresses; V2 verified by recomputing poolIds);
  clanker_tax = v4 fee 0 with the tax hook, paired native ETH / USDC /
  other assets supported. Non-custodial; no funds move through Splatter.
  Managed liquidity ("crew") is preview only until audited contracts
  exist — the crew only presets the LP range.
- Our Token section (added 26 Dec 2026, EL): Splatter **$SPLAT**
  **Coming Soon** on Base with the blue mascot logo, nav "Token" link,
  hero "$SPLAT · Coming Soon" button, honest copy — not launched yet,
  no official contract address, beware imitations. Ticker $SPLAT
  chosen by EL 26 Dec 2026; wire the real CA here only after EL
  launches and confirms it.

- Professional polish (26 Dec 2026, EL): refined sticky header with text nav + primary
  Connect wallet, hero trust chips + mascot stat cards, stat cards with
  explanations, Market overview header with Live badge, panel toolbar,
  sticky table header with top-3 rank badges, Safety section
  (non-custodial / verify CA / fresh data), multi-column footer with
  Explore + Resources links and disclaimer, OG/theme meta. White + blue
  only throughout; all IDs, scripts and data logic unchanged.

- Top bar removed (26 Dec 2026, EL): the blue "Live Clanker data / Base · Chain 8453 / Non-custodial / Auto-refresh every 60s" bar was deleted from index.html + preview.html (markup + CSS) for a cleaner professional header.

- Official X (27 Dec 2026, EL): [@SplatterPools](https://x.com/SplatterPools) linked in the header nav (𝕏) and footer, plus `twitter:site` meta.
