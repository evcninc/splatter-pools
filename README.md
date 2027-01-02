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
- Our Token section (added 26 Dec 2026, EL): Splatter Pools **$SPLAT**
  **IS LIVE** on Base via Clanker (launched 2 Jan 2027) with the blue
  mascot logo, nav "Token" link, hero "Splatter Pools $SPLAT · IS LIVE" button,
  official contract address `0x6Aa2Ad6f4d030a3eb934998D1914ea132D59CcCc`
  (pair ETH, tax 2% buy / 2% sell), Copy CA + Trade on Clanker exact
  CA, beware imitations — only trust this CA.

- Professional polish (26 Dec 2026, EL): refined sticky header with text nav + primary
  Connect wallet, hero trust chips + mascot stat cards, stat cards with
  explanations, Market overview header with Live badge, panel toolbar,
  sticky table header with top-3 rank badges, Safety section
  (non-custodial / verify CA / fresh data), multi-column footer with
  Explore + Resources links and disclaimer, OG/theme meta. White + blue
  only throughout; all IDs, scripts and data logic unchanged.

- Top bar removed (26 Dec 2026, EL): the blue "Live Clanker data / Base · Chain 8453 / Non-custodial / Auto-refresh every 60s" bar was deleted from index.html + preview.html (markup + CSS) for a cleaner professional header.

- Official X (27 Dec 2026, EL): [@SplatterPools](https://x.com/SplatterPools) linked in the header nav (𝕏) and footer, plus `twitter:site` meta.

- My Positions (27 Dec 2026, EL): nav + section after the pool table
  showing the connected wallet's LP position NFTs live from Base, so a
  position added through Splatter is visibly marked
  **● Minted on Splatter** (mint record kept on this device; the NFT
  itself stays in the user's wallet). Uniswap v3 positions are
  discovered via ERC721Enumerable (`balanceOf` +
  `tokenOfOwnerByIndex`) on the official v3 PositionManager; v4
  positions (PositionManager is not enumerable) come from Splatter
  mint records, imported NFT ids, and a bounded recent Transfer-log
  scan to the wallet (240k blocks, 10k chunks), with manual import by
  NFT id for older v4 positions. Every candidate is verified with
  `ownerOf` before display. Cards show pair/logo, Clanker version when
  the pool matches Clanker data (otherwise Uniswap v3/v4), NFT id,
  in/out/full-range status with a range bar, current price, current
  token amounts, uncollected fees (v3 read-only `collect` simulation;
  v4 StateView fee-growth differential), price range, share of active
  pool liquidity, Add LP again + Trade on Clanker for matched Clanker
  pools, and a BaseScan NFT link. Summary counts, honest
  connect/empty/partial-scan/error states (last good data kept on
  refresh failure), auto-load on wallet connect/account change,
  refresh after a Splatter mint, and 60s auto-refresh while visible.

- Per-menu pages (27 Dec 2026, EL): every menu is its own page instead
  of one long scroll — Home (hero + totals + the Clanker Pools table,
  merged into one page), My Positions, Token, and How it works (with
  the Safety section). Hash routing
  (`#home`, `#positions`, `#token`, `#how`; legacy `#pools` opens Home
  scrolled to the pool table) so pages can be
  bookmarked and survive refresh; the active menu is highlighted and
  the page title follows the menu. Header, Connect wallet, Make a
  crew, the Add LP panel and footer stay global, and pool/position
  data keep auto-refreshing in the background on every page. On
  mobile the menu becomes a swipeable row under the header (it was
  previously hidden below 860px).

- Real price chart in My Positions (27 Dec 2026, EL): every position
  card shows the exact pool's real OHLCV candles (1H / 24H / 7D) with
  volume bars, the user's LP range drawn as a band, and the current
  on-chain price as a dashed line, so in-range vs out-of-range is
  visible at a glance. Data comes from GeckoTerminal's public on-chain
  API for the position's pool (v3 pool address or v4 poolId),
  denominated paired-per-primary to match the LP range labels, via
  the cached `/api/chart` proxy (`api/chart.js`, edge cache 120s);
  the static preview reads GeckoTerminal directly. Charts load lazily
  as cards scroll into view, hover/touch reads out OHLC, and a pool
  without chart data says so honestly — no example lines.
