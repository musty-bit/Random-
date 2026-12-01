// Market catalog + price data sources.
//  - Crypto: Binance public API (no key needed)
//  - Forex & Stocks: Twelve Data (free API key, entered by the user in Profile)
//  - Fallback: DEMO candles (synthetic, clearly labelled, never presented as real)

const ASSETS = [
  // Forex  (pip = smallest "pip" unit; contract = units per 1.00 lot)
  { id: "EURUSD", name: "EUR/USD", market: "forex", base: "EUR", quote: "USD", pip: 0.0001, digits: 5, contract: 100000, ref: 1.08 },
  { id: "GBPUSD", name: "GBP/USD", market: "forex", base: "GBP", quote: "USD", pip: 0.0001, digits: 5, contract: 100000, ref: 1.27 },
  { id: "USDJPY", name: "USD/JPY", market: "forex", base: "USD", quote: "JPY", pip: 0.01, digits: 3, contract: 100000, ref: 151.5 },
  { id: "USDCHF", name: "USD/CHF", market: "forex", base: "USD", quote: "CHF", pip: 0.0001, digits: 5, contract: 100000, ref: 0.88 },
  { id: "AUDUSD", name: "AUD/USD", market: "forex", base: "AUD", quote: "USD", pip: 0.0001, digits: 5, contract: 100000, ref: 0.66 },
  { id: "USDCAD", name: "USD/CAD", market: "forex", base: "USD", quote: "CAD", pip: 0.0001, digits: 5, contract: 100000, ref: 1.37 },
  { id: "NZDUSD", name: "NZD/USD", market: "forex", base: "NZD", quote: "USD", pip: 0.0001, digits: 5, contract: 100000, ref: 0.60 },
  { id: "EURGBP", name: "EUR/GBP", market: "forex", base: "EUR", quote: "GBP", pip: 0.0001, digits: 5, contract: 100000, ref: 0.85 },
  { id: "EURJPY", name: "EUR/JPY", market: "forex", base: "EUR", quote: "JPY", pip: 0.01, digits: 3, contract: 100000, ref: 163.5 },
  { id: "GBPJPY", name: "GBP/JPY", market: "forex", base: "GBP", quote: "JPY", pip: 0.01, digits: 3, contract: 100000, ref: 192.0 },
  { id: "XAUUSD", name: "XAU/USD (Gold)", market: "forex", base: "XAU", quote: "USD", pip: 0.1, digits: 2, contract: 100, ref: 2650 },

  // Crypto (quoted in USDT ≈ USD)
  { id: "BTCUSDT", name: "Bitcoin", ticker: "BTC", market: "crypto", digits: 2, ref: 95000 },
  { id: "ETHUSDT", name: "Ethereum", ticker: "ETH", market: "crypto", digits: 2, ref: 3400 },
  { id: "SOLUSDT", name: "Solana", ticker: "SOL", market: "crypto", digits: 3, ref: 210 },
  { id: "BNBUSDT", name: "BNB", ticker: "BNB", market: "crypto", digits: 2, ref: 640 },
  { id: "XRPUSDT", name: "XRP", ticker: "XRP", market: "crypto", digits: 4, ref: 1.4 },
  { id: "ADAUSDT", name: "Cardano", ticker: "ADA", market: "crypto", digits: 4, ref: 0.9 },
  { id: "DOGEUSDT", name: "Dogecoin", ticker: "DOGE", market: "crypto", digits: 5, ref: 0.38 },
  { id: "AVAXUSDT", name: "Avalanche", ticker: "AVAX", market: "crypto", digits: 3, ref: 42 },
  { id: "LINKUSDT", name: "Chainlink", ticker: "LINK", market: "crypto", digits: 3, ref: 18 },
  { id: "DOTUSDT", name: "Polkadot", ticker: "DOT", market: "crypto", digits: 3, ref: 8 },

  // Stocks / ETFs (USD)
  { id: "AAPL", name: "Apple", market: "stocks", digits: 2, ref: 230 },
  { id: "MSFT", name: "Microsoft", market: "stocks", digits: 2, ref: 420 },
  { id: "NVDA", name: "NVIDIA", market: "stocks", digits: 2, ref: 140 },
  { id: "TSLA", name: "Tesla", market: "stocks", digits: 2, ref: 340 },
  { id: "AMZN", name: "Amazon", market: "stocks", digits: 2, ref: 205 },
  { id: "GOOGL", name: "Alphabet", market: "stocks", digits: 2, ref: 170 },
  { id: "META", name: "Meta", market: "stocks", digits: 2, ref: 580 },
  { id: "AMD", name: "AMD", market: "stocks", digits: 2, ref: 140 },
  { id: "NFLX", name: "Netflix", market: "stocks", digits: 2, ref: 880 },
  { id: "SPY", name: "S&P 500 ETF", market: "stocks", digits: 2, ref: 600 },
  { id: "QQQ", name: "Nasdaq 100 ETF", market: "stocks", digits: 2, ref: 510 },
];

const ASSET_BY_ID = Object.fromEntries(ASSETS.map((a) => [a.id, a]));

// Each trading style analyses one base timeframe + a higher timeframe made
// by merging `htfFactor` base candles.
const STYLES = {
  scalp: {
    label: "Scalping", tf: "5m", tfLabel: "5-minute", minutesPerBar: 5, htfFactor: 12, htfLabel: "1-hour",
    hold: "10 – 60 minutes", expiryBars: 12,
  },
  short: {
    label: "Short-term", tf: "1h", tfLabel: "1-hour", minutesPerBar: 60, htfFactor: 4, htfLabel: "4-hour",
    hold: "4 hours – 3 days", expiryBars: 24,
  },
  long: {
    label: "Long-term", tf: "1d", tfLabel: "daily", minutesPerBar: 1440, htfFactor: 5, htfLabel: "weekly",
    hold: "2 – 8 weeks", expiryBars: 15,
  },
};

const DataSource = (() => {
  const cache = new Map(); // key -> { at, candles, source }
  const CACHE_MS = { "5m": 60e3, "1h": 5 * 60e3, "1d": 30 * 60e3 };

  // ---- Twelve Data rate limiter (free plan: 8 requests / minute) ----
  const tdQueue = [];
  const tdStamps = [];
  let tdRunning = false;
  function tdSchedule(fn) {
    return new Promise((resolve, reject) => {
      tdQueue.push({ fn, resolve, reject });
      if (!tdRunning) tdPump();
    });
  }
  async function tdPump() {
    tdRunning = true;
    while (tdQueue.length) {
      const now = Date.now();
      while (tdStamps.length && now - tdStamps[0] > 61e3) tdStamps.shift();
      if (tdStamps.length >= 8) {
        await new Promise((r) => setTimeout(r, 61e3 - (now - tdStamps[0]) + 50));
        continue;
      }
      tdStamps.push(Date.now());
      const job = tdQueue.shift();
      job.fn().then(job.resolve, job.reject);
    }
    tdRunning = false;
  }

  async function fetchJSON(url, timeoutMs = 12000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function binance(asset, tf) {
    const path = `/api/v3/klines?symbol=${asset.id}&interval=${tf}&limit=500`;
    let rows;
    try {
      rows = await fetchJSON("https://api.binance.com" + path);
    } catch (e) {
      rows = await fetchJSON("https://data-api.binance.vision" + path);
    }
    return rows.map((r) => ({ t: r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] }));
  }

  function tdSymbol(asset) {
    if (asset.market === "forex") return `${asset.base}/${asset.quote}`;
    return asset.id;
  }

  async function twelveData(asset, tf, key) {
    const interval = { "5m": "5min", "1h": "1h", "1d": "1day" }[tf];
    const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(tdSymbol(asset))}` +
      `&interval=${interval}&outputsize=500&order=ASC&timezone=UTC&apikey=${encodeURIComponent(key)}`;
    const json = await tdSchedule(() => fetchJSON(url));
    if (json.status === "error" || !json.values) throw new Error(json.message || "Twelve Data error");
    return json.values.map((v) => ({
      // daily bars come as "2026-11-30", intraday as "2026-11-30 14:00:00" (UTC)
      t: Date.parse(v.datetime.length > 10 ? v.datetime.replace(" ", "T") + "Z" : v.datetime + "T00:00:00Z"),
      o: +v.open, h: +v.high, l: +v.low, c: +v.close, v: +(v.volume || 0),
    }));
  }

  // Deterministic synthetic candles so the app is usable offline / without a key.
  function demo(asset, tf) {
    const bars = 500;
    const mins = { "5m": 5, "1h": 60, "1d": 1440 }[tf];
    const volPerBar = { forex: 0.0009, crypto: 0.006, stocks: 0.0045 }[asset.market] * Math.sqrt(mins / 60);
    // Seed changes every few hours so demo signals evolve over the day.
    let seed = hash(asset.id + tf + Math.floor(Date.now() / (mins * 60e3 * 6)));
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
    let price = asset.ref * (1 + (rnd() - 0.5) * 0.08);
    let drift = 0;
    const out = [];
    const end = Math.floor(Date.now() / (mins * 60e3)) * mins * 60e3;
    for (let i = 0; i < bars; i++) {
      if (i % 40 === 0) drift = (rnd() - 0.5) * volPerBar * 0.6; // regime changes
      const o = price;
      const c = o * (1 + drift + gauss() * volPerBar);
      const h = Math.max(o, c) * (1 + Math.abs(gauss()) * volPerBar * 0.5);
      const l = Math.min(o, c) * (1 - Math.abs(gauss()) * volPerBar * 0.5);
      out.push({ t: end - (bars - 1 - i) * mins * 60e3, o, h, l, c, v: 1000 + rnd() * 1000 });
      price = c;
    }
    return out;
  }

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // ---- Optional SignalPilot server (Cloudflare Pages Functions in /functions/api) ----
  // When the site is hosted with its /api, prices come from there: one shared, cached
  // price feed for every user, with the API key kept on the server.
  let server = null; // null = not checked yet, false = no server, object = /api/health reply
  let serverCheck = null;
  function detectServer() {
    if (server !== null) return Promise.resolve(server);
    if (!serverCheck) {
      serverCheck = fetchJSON("api/health", 5000)
        .then((j) => (server = j && j.ok ? j : false))
        .catch(() => (server = false));
    }
    return serverCheck;
  }

  async function fromServer(asset, tf) {
    const symbol = asset.market === "forex" ? `${asset.base}/${asset.quote}` : asset.id;
    const j = await fetchJSON(`api/candles?market=${asset.market}&symbol=${encodeURIComponent(symbol)}&tf=${tf}`);
    if (!Array.isArray(j.candles) || j.candles.length < 100) throw new Error(j.error || "Not enough price history");
    return { candles: j.candles, source: "live", provider: j.provider || "server" };
  }

  // Returns { candles, source: "live" | "demo", provider, note }
  async function candles(asset, tf, { apiKey, allowDemo = true } = {}) {
    const key = `${asset.id}|${tf}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS[tf]) return hit;
    let result;
    const srv = await detectServer();
    if (srv && (asset.market === "crypto" || srv.liveForexStocks)) {
      try { result = await fromServer(asset, tf); } catch (e) { /* fall back to direct sources below */ }
    }
    if (result) {
      result.at = Date.now();
      cache.set(key, result);
      return result;
    }
    try {
      if (asset.market === "crypto") {
        result = { candles: await binance(asset, tf), source: "live", provider: "Binance" };
      } else if (apiKey) {
        result = { candles: await twelveData(asset, tf, apiKey), source: "live", provider: "Twelve Data" };
      } else {
        throw new Error("No Twelve Data API key set (needed for forex & stocks)");
      }
    } catch (err) {
      if (!allowDemo) throw err;
      const why = asset.market === "crypto" ? `Couldn't reach Binance (${err.message})` : err.message;
      result = { candles: demo(asset, tf), source: "demo", provider: "Demo", note: why };
    }
    result.at = Date.now();
    cache.set(key, result);
    return result;
  }

  // ---- FX conversion rates (units of currency per 1 USD) ----
  let fx = {
    USD: 1, EUR: 0.93, GBP: 0.79, JPY: 151.5, CHF: 0.88, CAD: 1.37, AUD: 1.52, NZD: 1.67,
    AED: 3.6725, SAR: 3.75, KWD: 0.307, TRY: 34, INR: 84,
  };
  let fxLive = false;
  async function loadFx() {
    try {
      const j = await fetchJSON("https://api.frankfurter.app/latest?from=USD", 8000);
      fx = { ...fx, ...j.rates, USD: 1 };
      fxLive = true;
    } catch (e) { /* keep approximate defaults */ }
    return fx;
  }
  // Convert `amount` of currency `from` into currency `to`.
  function convert(amount, from, to) {
    if (from === to) return amount;
    if (from === "XAU") return amount; // never used as a money currency
    const usd = amount / (fx[from] || 1);
    return usd * (fx[to] || 1);
  }

  // ---- High-impact economic events (needs the server) ----
  let calendarCache = { at: 0, events: [] };
  async function calendar() {
    if (Date.now() - calendarCache.at < 30 * 60e3) return calendarCache.events;
    const srv = await detectServer();
    if (!srv || !srv.calendar) return [];
    try {
      const j = await fetchJSON("api/calendar", 8000);
      calendarCache = { at: Date.now(), events: Array.isArray(j.events) ? j.events : [] };
    } catch (e) {
      calendarCache.at = Date.now() - 25 * 60e3; // retry in ~5 minutes
    }
    return calendarCache.events;
  }

  return {
    candles, loadFx, convert, calendar, detectServer,
    isFxLive: () => fxLive,
    serverInfo: () => server,
    liveForexStocks: () => Boolean(server && server.liveForexStocks),
  };
})();
