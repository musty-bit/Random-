var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-bQ9ZX1/functionsWorker-0.8582396026850441.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
function json(body, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": maxAge ? `public, max-age=${maxAge}` : "no-store"
    }
  });
}
__name(json, "json");
__name2(json, "json");
async function cachedJSON(context, key, ttl, produce) {
  const cache = caches.default;
  const cacheKey = new Request(`https://cache.signalpilot.internal/${key}`);
  const hit = await cache.match(cacheKey);
  if (hit)
    return hit.json();
  const value = await produce();
  const res = new Response(JSON.stringify(value), {
    headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` }
  });
  const put = cache.put(cacheKey, res);
  if (context && context.waitUntil)
    context.waitUntil(put);
  else
    await put;
  return value;
}
__name(cachedJSON, "cachedJSON");
__name2(cachedJSON, "cachedJSON");
async function getJSON(url, timeoutMs = 1e4, init = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal, headers: { accept: "application/json", ...init.headers || {} } });
    if (!res.ok)
      throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
__name(getJSON, "getJSON");
__name2(getJSON, "getJSON");
async function readJSON(request, maxBytes = 8e3) {
  const text = await request.text();
  if (text.length > maxBytes)
    throw new Error("Request too large");
  return JSON.parse(text || "{}");
}
__name(readJSON, "readJSON");
__name2(readJSON, "readJSON");
function sameSecret(a, b) {
  if (!a || !b || a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++)
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(sameSecret, "sameSecret");
__name2(sameSecret, "sameSecret");
function telegramReady(env) {
  return Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_BOT_USERNAME && env.ALERTS);
}
__name(telegramReady, "telegramReady");
__name2(telegramReady, "telegramReady");
var apiBase = /* @__PURE__ */ __name2((env) => String(env.TELEGRAM_API_BASE || "https://api.telegram.org").replace(/\/$/, ""), "apiBase");
async function tg(env, method, body) {
  const res = await fetch(`${apiBase(env)}/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
  }
  if (!data.ok) {
    const err = new Error(data.description || `Telegram HTTP ${res.status}`);
    err.code = data.error_code || res.status;
    throw err;
  }
  return data.result;
}
__name(tg, "tg");
__name2(tg, "tg");
function sendMessage(env, chatId, html) {
  return tg(env, "sendMessage", { chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } });
}
__name(sendMessage, "sendMessage");
__name2(sendMessage, "sendMessage");
async function webhookSecret(env) {
  const data = new TextEncoder().encode("signalpilot-webhook:" + env.TELEGRAM_BOT_TOKEN);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return [...hash].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}
__name(webhookSecret, "webhookSecret");
__name2(webhookSecret, "webhookSecret");
var esc = /* @__PURE__ */ __name2((s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), "esc");
function chunk(parts, sep = "\n\n", max = 3800) {
  const out = [];
  let cur = "";
  for (const p of parts) {
    if (cur && (cur + sep + p).length > max) {
      out.push(cur);
      cur = p;
    } else
      cur = cur ? cur + sep + p : p;
  }
  if (cur)
    out.push(cur);
  return out;
}
__name(chunk, "chunk");
__name2(chunk, "chunk");
function notReady(env) {
  return telegramReady(env) ? null : json({ error: "Telegram alerts aren't set up on this server yet." }, 503);
}
__name(notReady, "notReady");
__name2(notReady, "notReady");
function cronAuthorized(request, env) {
  if (!env.CRON_SECRET)
    return false;
  const header = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const key = new URL(request.url).searchParams.get("key") || "";
  return sameSecret(header, env.CRON_SECRET) || sameSecret(key, env.CRON_SECRET);
}
__name(cronAuthorized, "cronAuthorized");
__name2(cronAuthorized, "cronAuthorized");
var TA = (() => {
  function sma(values, period) {
    const out = new Array(values.length).fill(NaN);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= period)
        sum -= values[i - period];
      if (i >= period - 1)
        out[i] = sum / period;
    }
    return out;
  }
  __name(sma, "sma");
  __name2(sma, "sma");
  function ema(values, period) {
    const out = new Array(values.length).fill(NaN);
    if (values.length < period)
      return out;
    const k = 2 / (period + 1);
    let prev = 0;
    for (let i = 0; i < period; i++)
      prev += values[i];
    prev /= period;
    out[period - 1] = prev;
    for (let i = period; i < values.length; i++) {
      prev = values[i] * k + prev * (1 - k);
      out[i] = prev;
    }
    return out;
  }
  __name(ema, "ema");
  __name2(ema, "ema");
  function rsi(closes, period = 14) {
    const out = new Array(closes.length).fill(NaN);
    if (closes.length <= period)
      return out;
    let gain = 0, loss = 0;
    for (let i = 1; i <= period; i++) {
      const d = closes[i] - closes[i - 1];
      if (d >= 0)
        gain += d;
      else
        loss -= d;
    }
    gain /= period;
    loss /= period;
    out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    for (let i = period + 1; i < closes.length; i++) {
      const d = closes[i] - closes[i - 1];
      gain = (gain * (period - 1) + Math.max(d, 0)) / period;
      loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
      out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    }
    return out;
  }
  __name(rsi, "rsi");
  __name2(rsi, "rsi");
  function macd(closes, fast = 12, slow = 26, signal = 9) {
    const ef = ema(closes, fast), es = ema(closes, slow);
    const line = closes.map((_, i) => ef[i] - es[i]);
    const firstValid = line.findIndex((v) => !isNaN(v));
    const sig = new Array(closes.length).fill(NaN);
    if (firstValid >= 0) {
      const sub = ema(line.slice(firstValid), signal);
      sub.forEach((v, j) => sig[firstValid + j] = v);
    }
    const hist = line.map((v, i) => v - sig[i]);
    return { line, signal: sig, hist };
  }
  __name(macd, "macd");
  __name2(macd, "macd");
  function trueRange(c) {
    return c.map((k, i) => {
      if (i === 0)
        return k.h - k.l;
      const pc = c[i - 1].c;
      return Math.max(k.h - k.l, Math.abs(k.h - pc), Math.abs(k.l - pc));
    });
  }
  __name(trueRange, "trueRange");
  __name2(trueRange, "trueRange");
  function atr(candles, period = 14) {
    const tr = trueRange(candles);
    const out = new Array(candles.length).fill(NaN);
    if (candles.length <= period)
      return out;
    let prev = 0;
    for (let i = 1; i <= period; i++)
      prev += tr[i];
    prev /= period;
    out[period] = prev;
    for (let i = period + 1; i < candles.length; i++) {
      prev = (prev * (period - 1) + tr[i]) / period;
      out[i] = prev;
    }
    return out;
  }
  __name(atr, "atr");
  __name2(atr, "atr");
  function bollinger(closes, period = 20, mult = 2) {
    const mid = sma(closes, period);
    const upper = [], lower = [];
    for (let i = 0; i < closes.length; i++) {
      if (isNaN(mid[i])) {
        upper.push(NaN);
        lower.push(NaN);
        continue;
      }
      let s = 0;
      for (let j = i - period + 1; j <= i; j++)
        s += (closes[j] - mid[i]) ** 2;
      const sd = Math.sqrt(s / period);
      upper.push(mid[i] + mult * sd);
      lower.push(mid[i] - mult * sd);
    }
    return { mid, upper, lower };
  }
  __name(bollinger, "bollinger");
  __name2(bollinger, "bollinger");
  function adx(candles, period = 14) {
    const n = candles.length;
    const out = new Array(n).fill(NaN);
    if (n < period * 2 + 1)
      return out;
    const tr = trueRange(candles);
    const pdm = [0], mdm = [0];
    for (let i = 1; i < n; i++) {
      const up = candles[i].h - candles[i - 1].h;
      const down = candles[i - 1].l - candles[i].l;
      pdm.push(up > down && up > 0 ? up : 0);
      mdm.push(down > up && down > 0 ? down : 0);
    }
    let trS = 0, pS = 0, mS = 0;
    for (let i = 1; i <= period; i++) {
      trS += tr[i];
      pS += pdm[i];
      mS += mdm[i];
    }
    const dx = new Array(n).fill(NaN);
    for (let i = period; i < n; i++) {
      if (i > period) {
        trS = trS - trS / period + tr[i];
        pS = pS - pS / period + pdm[i];
        mS = mS - mS / period + mdm[i];
      }
      const pdi = 100 * pS / trS, mdi = 100 * mS / trS;
      dx[i] = pdi + mdi === 0 ? 0 : 100 * Math.abs(pdi - mdi) / (pdi + mdi);
    }
    let prev = 0;
    for (let i = period; i < period * 2; i++)
      prev += dx[i];
    prev /= period;
    out[period * 2 - 1] = prev;
    for (let i = period * 2; i < n; i++) {
      prev = (prev * (period - 1) + dx[i]) / period;
      out[i] = prev;
    }
    return out;
  }
  __name(adx, "adx");
  __name2(adx, "adx");
  function aggregate(candles, factor) {
    const out = [];
    const start = candles.length % factor;
    for (let i = start; i + factor <= candles.length; i += factor) {
      const slice = candles.slice(i, i + factor);
      out.push({
        t: slice[0].t,
        o: slice[0].o,
        h: Math.max(...slice.map((k) => k.h)),
        l: Math.min(...slice.map((k) => k.l)),
        c: slice[slice.length - 1].c,
        v: slice.reduce((s, k) => s + (k.v || 0), 0)
      });
    }
    return out;
  }
  __name(aggregate, "aggregate");
  __name2(aggregate, "aggregate");
  function last(arr) {
    for (let i = arr.length - 1; i >= 0; i--)
      if (!isNaN(arr[i]))
        return arr[i];
    return NaN;
  }
  __name(last, "last");
  __name2(last, "last");
  return { sma, ema, rsi, macd, atr, bollinger, adx, aggregate, last };
})();
var ASSETS = [
  // Forex  (pip = smallest "pip" unit; contract = units per 1.00 lot)
  { id: "EURUSD", name: "EUR/USD", market: "forex", base: "EUR", quote: "USD", pip: 1e-4, digits: 5, contract: 1e5, ref: 1.08 },
  { id: "GBPUSD", name: "GBP/USD", market: "forex", base: "GBP", quote: "USD", pip: 1e-4, digits: 5, contract: 1e5, ref: 1.27 },
  { id: "USDJPY", name: "USD/JPY", market: "forex", base: "USD", quote: "JPY", pip: 0.01, digits: 3, contract: 1e5, ref: 151.5 },
  { id: "USDCHF", name: "USD/CHF", market: "forex", base: "USD", quote: "CHF", pip: 1e-4, digits: 5, contract: 1e5, ref: 0.88 },
  { id: "AUDUSD", name: "AUD/USD", market: "forex", base: "AUD", quote: "USD", pip: 1e-4, digits: 5, contract: 1e5, ref: 0.66 },
  { id: "USDCAD", name: "USD/CAD", market: "forex", base: "USD", quote: "CAD", pip: 1e-4, digits: 5, contract: 1e5, ref: 1.37 },
  { id: "NZDUSD", name: "NZD/USD", market: "forex", base: "NZD", quote: "USD", pip: 1e-4, digits: 5, contract: 1e5, ref: 0.6 },
  { id: "EURGBP", name: "EUR/GBP", market: "forex", base: "EUR", quote: "GBP", pip: 1e-4, digits: 5, contract: 1e5, ref: 0.85 },
  { id: "EURJPY", name: "EUR/JPY", market: "forex", base: "EUR", quote: "JPY", pip: 0.01, digits: 3, contract: 1e5, ref: 163.5 },
  { id: "GBPJPY", name: "GBP/JPY", market: "forex", base: "GBP", quote: "JPY", pip: 0.01, digits: 3, contract: 1e5, ref: 192 },
  { id: "XAUUSD", name: "XAU/USD (Gold)", market: "forex", base: "XAU", quote: "USD", pip: 0.1, digits: 2, contract: 100, ref: 2650 },
  // Crypto (quoted in USDT ≈ USD)
  { id: "BTCUSDT", name: "Bitcoin", ticker: "BTC", market: "crypto", digits: 2, ref: 95e3 },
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
  { id: "QQQ", name: "Nasdaq 100 ETF", market: "stocks", digits: 2, ref: 510 }
];
var ASSET_BY_ID = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
var STYLES = {
  scalp: {
    label: "Scalping",
    tf: "5m",
    tfLabel: "5-minute",
    minutesPerBar: 5,
    htfFactor: 12,
    htfLabel: "1-hour",
    hold: "10 \u2013 60 minutes",
    expiryBars: 12
  },
  short: {
    label: "Short-term",
    tf: "1h",
    tfLabel: "1-hour",
    minutesPerBar: 60,
    htfFactor: 4,
    htfLabel: "4-hour",
    hold: "4 hours \u2013 3 days",
    expiryBars: 24
  },
  long: {
    label: "Long-term",
    tf: "1d",
    tfLabel: "daily",
    minutesPerBar: 1440,
    htfFactor: 5,
    htfLabel: "weekly",
    hold: "2 \u2013 8 weeks",
    expiryBars: 15
  }
};
var DataSource = (() => {
  const cache = /* @__PURE__ */ new Map();
  const CACHE_MS = { "5m": 6e4, "1h": 5 * 6e4, "1d": 30 * 6e4 };
  const tdQueue = [];
  const tdStamps = [];
  let tdRunning = false;
  function tdSchedule(fn) {
    return new Promise((resolve, reject) => {
      tdQueue.push({ fn, resolve, reject });
      if (!tdRunning)
        tdPump();
    });
  }
  __name(tdSchedule, "tdSchedule");
  __name2(tdSchedule, "tdSchedule");
  async function tdPump() {
    tdRunning = true;
    while (tdQueue.length) {
      const now = Date.now();
      while (tdStamps.length && now - tdStamps[0] > 61e3)
        tdStamps.shift();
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
  __name(tdPump, "tdPump");
  __name2(tdPump, "tdPump");
  async function fetchJSON(url, timeoutMs = 12e3) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok)
        throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }
  __name(fetchJSON, "fetchJSON");
  __name2(fetchJSON, "fetchJSON");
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
  __name(binance, "binance");
  __name2(binance, "binance");
  function tdSymbol(asset) {
    if (asset.market === "forex")
      return `${asset.base}/${asset.quote}`;
    return asset.id;
  }
  __name(tdSymbol, "tdSymbol");
  __name2(tdSymbol, "tdSymbol");
  async function twelveData2(asset, tf, key) {
    const interval = { "5m": "5min", "1h": "1h", "1d": "1day" }[tf];
    const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(tdSymbol(asset))}&interval=${interval}&outputsize=500&order=ASC&timezone=UTC&apikey=${encodeURIComponent(key)}`;
    const json2 = await tdSchedule(() => fetchJSON(url));
    if (json2.status === "error" || !json2.values)
      throw new Error(json2.message || "Twelve Data error");
    return json2.values.map((v) => ({
      // daily bars come as "2026-11-30", intraday as "2026-11-30 14:00:00" (UTC)
      t: Date.parse(v.datetime.length > 10 ? v.datetime.replace(" ", "T") + "Z" : v.datetime + "T00:00:00Z"),
      o: +v.open,
      h: +v.high,
      l: +v.low,
      c: +v.close,
      v: +(v.volume || 0)
    }));
  }
  __name(twelveData2, "twelveData2");
  __name2(twelveData2, "twelveData");
  function demo(asset, tf) {
    const bars = 500;
    const mins = { "5m": 5, "1h": 60, "1d": 1440 }[tf];
    const volPerBar = { forex: 9e-4, crypto: 6e-3, stocks: 45e-4 }[asset.market] * Math.sqrt(mins / 60);
    let seed = hash(asset.id + tf + Math.floor(Date.now() / (mins * 6e4 * 6)));
    const rnd = /* @__PURE__ */ __name2(() => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    }, "rnd");
    const gauss = /* @__PURE__ */ __name2(() => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd()), "gauss");
    let price = asset.ref * (1 + (rnd() - 0.5) * 0.08);
    let drift = 0;
    const out = [];
    const end = Math.floor(Date.now() / (mins * 6e4)) * mins * 6e4;
    for (let i = 0; i < bars; i++) {
      if (i % 40 === 0)
        drift = (rnd() - 0.5) * volPerBar * 0.6;
      const o = price;
      const c = o * (1 + drift + gauss() * volPerBar);
      const h = Math.max(o, c) * (1 + Math.abs(gauss()) * volPerBar * 0.5);
      const l = Math.min(o, c) * (1 - Math.abs(gauss()) * volPerBar * 0.5);
      out.push({ t: end - (bars - 1 - i) * mins * 6e4, o, h, l, c, v: 1e3 + rnd() * 1e3 });
      price = c;
    }
    return out;
  }
  __name(demo, "demo");
  __name2(demo, "demo");
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  __name(hash, "hash");
  __name2(hash, "hash");
  let server = null;
  let serverCheck = null;
  function detectServer() {
    if (server !== null)
      return Promise.resolve(server);
    if (!serverCheck) {
      serverCheck = fetchJSON("api/health", 5e3).then((j) => server = j && j.ok ? j : false).catch(() => server = false);
    }
    return serverCheck;
  }
  __name(detectServer, "detectServer");
  __name2(detectServer, "detectServer");
  async function fromServer(asset, tf) {
    const symbol = asset.market === "forex" ? `${asset.base}/${asset.quote}` : asset.id;
    const j = await fetchJSON(`api/candles?market=${asset.market}&symbol=${encodeURIComponent(symbol)}&tf=${tf}`);
    if (!Array.isArray(j.candles) || j.candles.length < 100)
      throw new Error(j.error || "Not enough price history");
    return { candles: j.candles, source: "live", provider: j.provider || "server" };
  }
  __name(fromServer, "fromServer");
  __name2(fromServer, "fromServer");
  async function candles(asset, tf, { apiKey, allowDemo = true } = {}) {
    const key = `${asset.id}|${tf}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS[tf])
      return hit;
    let result;
    const srv = await detectServer();
    if (srv && (asset.market === "crypto" || srv.liveForexStocks)) {
      try {
        result = await fromServer(asset, tf);
      } catch (e) {
      }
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
        result = { candles: await twelveData2(asset, tf, apiKey), source: "live", provider: "Twelve Data" };
      } else {
        throw new Error("No Twelve Data API key set (needed for forex & stocks)");
      }
    } catch (err) {
      if (!allowDemo)
        throw err;
      const why = asset.market === "crypto" ? `Couldn't reach Binance (${err.message})` : err.message;
      result = { candles: demo(asset, tf), source: "demo", provider: "Demo", note: why };
    }
    result.at = Date.now();
    cache.set(key, result);
    return result;
  }
  __name(candles, "candles");
  __name2(candles, "candles");
  let fx = {
    USD: 1,
    EUR: 0.93,
    GBP: 0.79,
    JPY: 151.5,
    CHF: 0.88,
    CAD: 1.37,
    AUD: 1.52,
    NZD: 1.67,
    AED: 3.6725,
    SAR: 3.75,
    KWD: 0.307,
    TRY: 34,
    INR: 84
  };
  let fxLive = false;
  async function loadFx() {
    try {
      const j = await fetchJSON("https://api.frankfurter.app/latest?from=USD", 8e3);
      fx = { ...fx, ...j.rates, USD: 1 };
      fxLive = true;
    } catch (e) {
    }
    return fx;
  }
  __name(loadFx, "loadFx");
  __name2(loadFx, "loadFx");
  function convert(amount, from, to) {
    if (from === to)
      return amount;
    if (from === "XAU")
      return amount;
    const usd = amount / (fx[from] || 1);
    return usd * (fx[to] || 1);
  }
  __name(convert, "convert");
  __name2(convert, "convert");
  let calendarCache = { at: 0, events: [] };
  async function calendar() {
    if (Date.now() - calendarCache.at < 30 * 6e4)
      return calendarCache.events;
    const srv = await detectServer();
    if (!srv || !srv.calendar)
      return [];
    try {
      const j = await fetchJSON("api/calendar", 8e3);
      calendarCache = { at: Date.now(), events: Array.isArray(j.events) ? j.events : [] };
    } catch (e) {
      calendarCache.at = Date.now() - 25 * 6e4;
    }
    return calendarCache.events;
  }
  __name(calendar, "calendar");
  __name2(calendar, "calendar");
  return {
    candles,
    loadFx,
    convert,
    calendar,
    detectServer,
    isFxLive: () => fxLive,
    serverInfo: () => server,
    liveForexStocks: () => Boolean(server && server.liveForexStocks)
  };
})();
var MODES = {
  safe: {
    label: "Extra Safe",
    riskPct: 0.5,
    // % of balance risked per trade
    minConfidence: 65,
    // below this -> WAIT
    slAtr: 2,
    // stop distance in ATRs (wider = fewer random stop-outs)
    tpR: [1, 1.6, 2.2],
    // take-profits as multiples of risk (R)
    needHtf: true,
    // higher timeframe must agree
    minAdx: 20,
    // must be a real trend
    maxVolPct: 85,
    // skip when volatility is in the top 15%
    maxLeverage: 5,
    split: [50, 30, 20]
    // % of position closed at TP1/TP2/TP3
  },
  balanced: {
    label: "Balanced",
    riskPct: 1,
    minConfidence: 52,
    slAtr: 1.5,
    tpR: [1.5, 2.5, 3.5],
    needHtf: false,
    minAdx: 15,
    maxVolPct: 95,
    maxLeverage: 20,
    split: [40, 30, 30]
  },
  risky: {
    label: "Risky",
    riskPct: 2.5,
    minConfidence: 38,
    slAtr: 1.1,
    tpR: [2, 3, 5],
    needHtf: false,
    minAdx: 0,
    maxVolPct: 100,
    maxLeverage: 100,
    split: [30, 30, 40]
  }
};
var Engine = (() => {
  function newsCurrencies(asset) {
    if (asset.market === "forex")
      return [asset.base, asset.quote].filter((c) => c !== "XAU");
    return ["USD"];
  }
  __name(newsCurrencies, "newsCurrencies");
  __name2(newsCurrencies, "newsCurrencies");
  const NEWS_WINDOW_H = { scalp: 2, short: 12, long: 48 };
  function analyze(asset, candles, styleKey, modeKey, opts = {}) {
    const style = STYLES[styleKey];
    const mode = MODES[modeKey];
    const closes = candles.map((k) => k.c);
    const n = candles.length;
    const price = closes[n - 1];
    const ema20 = TA.ema(closes, 20), ema50 = TA.ema(closes, 50), ema200 = TA.ema(closes, 200);
    const rsi = TA.rsi(closes, 14);
    const macd = TA.macd(closes);
    const atrArr = TA.atr(candles, 14);
    const bb = TA.bollinger(closes, 20, 2);
    const adxArr = TA.adx(candles, 14);
    const htf = TA.aggregate(candles, style.htfFactor);
    const htfCloses = htf.map((k) => k.c);
    const htfEma21 = TA.ema(htfCloses, 21);
    const htfEmaPrev = htfEma21[htfEma21.length - 3];
    const htfEmaNow = TA.last(htfEma21);
    const htfPrice = htfCloses[htfCloses.length - 1];
    let htfTrend = 0;
    if (!isNaN(htfEmaNow) && !isNaN(htfEmaPrev)) {
      if (htfPrice > htfEmaNow && htfEmaNow > htfEmaPrev)
        htfTrend = 1;
      else if (htfPrice < htfEmaNow && htfEmaNow < htfEmaPrev)
        htfTrend = -1;
    }
    const e20 = ema20[n - 1], e50 = ema50[n - 1], e200 = ema200[n - 1];
    const r = rsi[n - 1];
    const hist = macd.hist[n - 1], histPrev = macd.hist[n - 2];
    const atr = atrArr[n - 1];
    const adx = adxArr[n - 1];
    const bbU = bb.upper[n - 1], bbL = bb.lower[n - 1];
    const atrPctHist = [];
    for (let i = Math.max(15, n - 150); i < n; i++)
      atrPctHist.push(atrArr[i] / closes[i]);
    const curAtrPct = atr / price;
    const volPct = Math.round(100 * atrPctHist.filter((v) => v <= curAtrPct).length / atrPctHist.length);
    const look = candles.slice(n - 21, n - 1);
    const swingHigh = Math.max(...look.map((k) => k.h));
    const swingLow = Math.min(...look.map((k) => k.l));
    const factors = [];
    let score = 0;
    const add = /* @__PURE__ */ __name2((pts, text) => {
      score += pts;
      factors.push({ pts, text });
    }, "add");
    if (price > e20 && e20 > e50)
      add(20, `Uptrend on the ${style.tfLabel} chart: price is above the 20 & 50 EMAs and they are stacked bullishly.`);
    else if (price < e20 && e20 < e50)
      add(-20, `Downtrend on the ${style.tfLabel} chart: price is below the 20 & 50 EMAs and they are stacked bearishly.`);
    else if (price > e50)
      add(8, `Price holds above the 50 EMA, but the short-term trend is mixed.`);
    else if (price < e50)
      add(-8, `Price is below the 50 EMA, but the short-term trend is mixed.`);
    if (!isNaN(e200)) {
      if (price > e200)
        add(10, `Above the 200 EMA \u2013 the bigger picture favours buyers.`);
      else
        add(-10, `Below the 200 EMA \u2013 the bigger picture favours sellers.`);
    }
    if (htfTrend === 1)
      add(20, `The ${style.htfLabel} trend is up (price above a rising 21 EMA).`);
    else if (htfTrend === -1)
      add(-20, `The ${style.htfLabel} trend is down (price below a falling 21 EMA).`);
    else
      factors.push({ pts: 0, text: `The ${style.htfLabel} trend is flat / undecided.` });
    if (hist > 0 && hist > histPrev)
      add(15, `MACD momentum is positive and growing.`);
    else if (hist < 0 && hist < histPrev)
      add(-15, `MACD momentum is negative and accelerating down.`);
    else if (hist > 0)
      add(5, `MACD is positive but momentum is fading.`);
    else if (hist < 0)
      add(-5, `MACD is negative but selling momentum is fading.`);
    if (macd.hist[n - 2] <= 0 && hist > 0)
      add(8, `Fresh bullish MACD cross.`);
    if (macd.hist[n - 2] >= 0 && hist < 0)
      add(-8, `Fresh bearish MACD cross.`);
    if (r >= 75)
      add(-12, `RSI ${r.toFixed(0)} is overbought \u2013 buying here is chasing; a pullback is likely.`);
    else if (r <= 25)
      add(12, `RSI ${r.toFixed(0)} is oversold \u2013 selling here is chasing; a bounce is likely.`);
    else if (r > 55)
      add(10, `RSI ${r.toFixed(0)} shows healthy bullish momentum.`);
    else if (r < 45)
      add(-10, `RSI ${r.toFixed(0)} shows bearish momentum.`);
    else
      factors.push({ pts: 0, text: `RSI ${r.toFixed(0)} is neutral.` });
    if (price <= bbL * 1.001 && score > 0)
      add(8, `Price is at the lower Bollinger Band inside an uptrend \u2013 a discounted entry.`);
    if (price >= bbU * 0.999 && score < 0)
      add(-8, `Price is at the upper Bollinger Band inside a downtrend \u2013 a premium place to sell.`);
    if (price > swingHigh)
      add(10, `Breakout above the recent 20-bar high (${fmt(swingHigh, asset)}).`);
    if (price < swingLow)
      add(-10, `Breakdown below the recent 20-bar low (${fmt(swingLow, asset)}).`);
    if (!isNaN(adx)) {
      if (adx < 18) {
        score *= 0.7;
        factors.push({ pts: 0, text: `ADX ${adx.toFixed(0)}: weak trend / choppy market \u2013 signal strength reduced.` });
      } else if (adx > 25) {
        score *= 1.1;
        factors.push({ pts: 0, text: `ADX ${adx.toFixed(0)}: strong trend in play.` });
      }
    }
    score = Math.max(-100, Math.min(100, score));
    const confidence = Math.round(Math.abs(score));
    const dir = score > 0 ? 1 : -1;
    const blockers = [], shorts = [];
    const block = /* @__PURE__ */ __name2((short, text) => {
      shorts.push(short);
      blockers.push(text);
    }, "block");
    if (confidence < mode.minConfidence)
      block("Signal too weak", `Confidence ${confidence}% is below the ${mode.label} minimum of ${mode.minConfidence}%.`);
    if (mode.needHtf && htfTrend !== dir)
      block("Bigger trend disagrees", `${mode.label} mode needs the ${style.htfLabel} trend to agree \u2013 it doesn't right now.`);
    if (!isNaN(adx) && adx < mode.minAdx)
      block("Choppy market", `Trend strength (ADX ${adx.toFixed(0)}) is below ${mode.minAdx}; ${mode.label} mode avoids choppy markets.`);
    if (volPct > mode.maxVolPct)
      block("Too volatile", `Volatility is unusually high (top ${100 - volPct}% of recent bars) \u2013 too unpredictable for ${mode.label} mode.`);
    if (modeKey === "safe" && (dir === 1 && r > 70 || dir === -1 && r < 30))
      block("Waiting for a pullback", `RSI is stretched in the trade direction \u2013 waiting for a pullback.`);
    const now = opts.now || Date.now();
    const ccys = newsCurrencies(asset);
    const news = (opts.events || []).filter((e) => ccys.includes(e.currency) && e.t > now - 30 * 6e4 && e.t < now + NEWS_WINDOW_H[styleKey] * 36e5).sort((a, b) => a.t - b.t).map((e) => ({ ...e, when: e.t <= now ? "just released" : "in " + humanDuration((e.t - now) / 6e4).replace("~", "") }));
    if (news.length && modeKey === "safe") {
      block("Big news coming", `${news[0].currency} ${news[0].title} is ${news[0].when}. Extra Safe mode stays out around high-impact news \u2013 prices can jump past any stop loss.`);
    }
    const ctx = { price, atr, adx, rsi: r, volPct, htfTrend, e20, e50, e200, swingHigh, swingLow, score };
    const base = { asset, styleKey, modeKey, at: Date.now(), lastBarTime: candles[n - 1].t, confidence, factors, ctx, news };
    if (blockers.length) {
      return {
        ...base,
        action: "WAIT",
        leaning: score > 10 ? "BUY" : score < -10 ? "SELL" : null,
        blockers,
        reason: shorts[0]
      };
    }
    let entryType = "market";
    let entry = price;
    const extension = Math.abs(price - e20) / atr;
    if (modeKey !== "risky" && extension > 1.3) {
      entryType = "limit";
      entry = e20 + dir * 0.3 * atr;
    }
    let slDist = mode.slAtr * atr;
    const structDist = dir === 1 ? entry - swingLow + 0.25 * atr : swingHigh - entry + 0.25 * atr;
    if (structDist > slDist && structDist < 3 * atr)
      slDist = structDist;
    const sl = entry - dir * slDist;
    const tps = mode.tpR.map((R) => entry + dir * slDist * R);
    const barsToTp = Math.ceil(slDist * mode.tpR[1] / atr * 2);
    return {
      ...base,
      action: dir === 1 ? "BUY" : "SELL",
      dir,
      entryType,
      entry,
      sl,
      slDist,
      tps,
      rr: mode.tpR,
      expectedTime: humanDuration(barsToTp * style.minutesPerBar),
      expiry: humanDuration(style.expiryBars * style.minutesPerBar)
    };
  }
  __name(analyze, "analyze");
  __name2(analyze, "analyze");
  function size(signal, profile) {
    const mode = MODES[signal.modeKey];
    const { asset } = signal;
    const ccy = profile.currency || "USD";
    const riskPct = profile.riskOverride ? +profile.riskOverride : mode.riskPct;
    const accLev = Math.max(1, +profile.leverage || 1);
    const capLev = Math.min(accLev, mode.maxLeverage);
    const lev = asset.market === "crypto" ? capLev : accLev;
    const balance = +profile.balance || 0;
    let riskMoney = balance * riskPct / 100;
    const out = { ccy, riskPct, lev, warnings: [] };
    if (asset.market === "crypto" && accLev > mode.maxLeverage)
      out.warnings.push(`${mode.label} mode: use at most ${mode.maxLeverage}x leverage on this trade (your setting is ${accLev}x).`);
    if (asset.market === "forex") {
      const pips = signal.slDist / asset.pip;
      const pipValueQuote = asset.contract * asset.pip;
      const pipValue = DataSource.convert(pipValueQuote, asset.quote, ccy);
      let lots;
      if (profile.sizing === "fixed" && +profile.fixedAmount > 0) {
        const notionalAcc = +profile.fixedAmount * capLev;
        const lotNotionalAcc2 = DataSource.convert(asset.contract * signal.entry, asset.quote, ccy);
        lots = notionalAcc / lotNotionalAcc2;
      } else {
        lots = riskMoney / (pips * pipValue);
      }
      lots = Math.floor(lots * 100 + 1e-6) / 100;
      if (lots < 0.01) {
        out.warnings.push(`Your balance is too small for this stop at ${riskPct}% risk \u2013 even the minimum 0.01 lot risks more. Consider skipping or using a micro/cent account.`);
        lots = 0.01;
      }
      const lotNotionalAcc = DataSource.convert(asset.contract * signal.entry, asset.quote, ccy);
      out.lots = lots;
      out.units = Math.round(lots * asset.contract);
      out.pipValue = pipValue * lots;
      out.slPips = pips;
      out.slPoints = Math.round(pips * 10);
      out.tpPips = signal.tps.map((tp) => Math.abs(tp - signal.entry) / asset.pip);
      out.risk = pips * pipValue * lots;
      out.profits = out.tpPips.map((p) => p * pipValue * lots);
      out.notional = lotNotionalAcc * lots;
      out.margin = out.notional / lev;
      out.unitLabel = "lots";
    } else {
      const riskUsd = DataSource.convert(riskMoney, ccy, "USD");
      let units;
      if (profile.sizing === "fixed" && +profile.fixedAmount > 0) {
        units = DataSource.convert(+profile.fixedAmount, ccy, "USD") * capLev / signal.entry;
      } else {
        units = riskUsd / signal.slDist;
      }
      const maxUnits = DataSource.convert(balance, ccy, "USD") * lev / signal.entry;
      if (units > maxUnits) {
        units = maxUnits;
        out.warnings.push(`Position capped by your buying power (${lev}x leverage). Real risk is lower than ${riskPct}%.`);
      }
      if (asset.market === "stocks") {
        units = Math.floor(units);
        if (units < 1) {
          out.warnings.push(`At ${riskPct}% risk you can't afford a whole share; use fractional shares if your broker allows.`);
          units = Math.floor(DataSource.convert(riskMoney, ccy, "USD") / signal.slDist * 1e3) / 1e3;
        }
      } else {
        units = roundSig(units, 4);
      }
      const toAcc = /* @__PURE__ */ __name2((usd) => DataSource.convert(usd, "USD", ccy), "toAcc");
      out.units = units;
      out.risk = toAcc(units * signal.slDist);
      out.profits = signal.tps.map((tp) => toAcc(units * Math.abs(tp - signal.entry)));
      out.notional = toAcc(units * signal.entry);
      out.margin = out.notional / lev;
      out.slPct = signal.slDist / signal.entry * 100;
      out.tpPct = signal.tps.map((tp) => Math.abs(tp - signal.entry) / signal.entry * 100);
      out.unitLabel = asset.market === "stocks" ? "shares" : asset.ticker;
    }
    out.riskPctReal = balance ? out.risk / balance * 100 : 0;
    if (out.riskPctReal > mode.riskPct * 1.5 + 0.01) {
      out.warnings.push(`This size risks ${out.riskPctReal.toFixed(1)}% of your account \u2013 more than the ${mode.label} guideline of ${mode.riskPct}%.`);
    }
    if (out.margin > balance)
      out.warnings.push(`Required margin (${money(out.margin, ccy)}) is more than your balance.`);
    return out;
  }
  __name(size, "size");
  __name2(size, "size");
  function roundSig(x, sig) {
    if (x === 0)
      return 0;
    const d = Math.max(0, sig - Math.ceil(Math.log10(Math.abs(x))));
    const f = 10 ** d;
    return Math.floor(x * f) / f;
  }
  __name(roundSig, "roundSig");
  __name2(roundSig, "roundSig");
  function humanDuration(mins) {
    if (mins < 90)
      return `~${Math.max(5, Math.round(mins / 5) * 5)} min`;
    const h = mins / 60;
    if (h < 36)
      return `~${Math.round(h)} hours`;
    const d = h / 24;
    if (d < 14)
      return `~${Math.round(d)} days`;
    return `~${Math.round(d / 7)} weeks`;
  }
  __name(humanDuration, "humanDuration");
  __name2(humanDuration, "humanDuration");
  function simulate(t, future, expiryBars) {
    const m = MODES[t.modeKey];
    const risk = Math.abs(t.entry - t.sl);
    const R = /* @__PURE__ */ __name2((p) => (p - t.entry) * t.dir / risk, "R");
    let filled = t.entryType !== "limit";
    let fillAt = filled ? 0 : -1, hit = 0, stop = t.sl, realized = 0, remaining = 1;
    for (let i = 0; i < future.length; i++) {
      const k = future[i];
      if (!filled) {
        if (t.dir === 1 && k.l <= t.entry || t.dir === -1 && k.h >= t.entry) {
          filled = true;
          fillAt = i;
        } else if (i >= expiryBars)
          return { status: "expired", hit: 0, R: 0, exitIndex: i };
        else
          continue;
      }
      if (t.dir === 1 ? k.l <= stop : k.h >= stop) {
        realized += remaining * R(stop);
        return { status: hit ? "win" : "loss", hit, R: realized, exitIndex: i };
      }
      for (let j = hit; j < 3; j++) {
        if (!(t.dir === 1 ? k.h >= t.tps[j] : k.l <= t.tps[j]))
          break;
        const part = m.split[j] / 100;
        realized += part * m.tpR[j];
        remaining -= part;
        hit = j + 1;
        stop = j === 0 ? t.entry : t.tps[j - 1];
      }
      if (hit === 3)
        return { status: "win", hit, R: realized, exitIndex: i };
      if (i - fillAt >= expiryBars * 3) {
        realized += remaining * R(k.c);
        return { status: realized > 0 ? "win" : "loss", hit, R: realized, exitIndex: i, timedOut: true };
      }
    }
    return { status: filled ? "open" : "pending", hit, R: realized, exitIndex: future.length };
  }
  __name(simulate, "simulate");
  __name2(simulate, "simulate");
  function backtest(asset, candles, styleKey, modeKey, { warmup = 260, window = 600 } = {}) {
    const style = STYLES[styleKey];
    const trades = [];
    let i = warmup;
    while (i < candles.length - 1) {
      const sig = analyze(asset, candles.slice(Math.max(0, i + 1 - window), i + 1), styleKey, modeKey);
      if (sig.action === "WAIT") {
        i++;
        continue;
      }
      const res = simulate({ ...sig, modeKey }, candles.slice(i + 1), style.expiryBars);
      if (res.status === "open" || res.status === "pending")
        break;
      if (res.status !== "expired")
        trades.push({ t: candles[i].t, action: sig.action, confidence: sig.confidence, ...res });
      i += res.exitIndex + 2;
    }
    const wins = trades.filter((x) => x.R > 0).length;
    const totalR = trades.reduce((s, x) => s + x.R, 0);
    return {
      trades: trades.length,
      wins,
      losses: trades.length - wins,
      winRate: trades.length ? wins / trades.length : 0,
      totalR,
      avgR: trades.length ? totalR / trades.length : 0,
      from: candles[Math.min(warmup, candles.length - 1)].t,
      to: candles[candles.length - 1].t,
      list: trades
    };
  }
  __name(backtest, "backtest");
  __name2(backtest, "backtest");
  return { analyze, size, simulate, backtest };
})();
function fmt(price, asset) {
  if (price == null || isNaN(price))
    return "\u2013";
  return price.toLocaleString("en-US", { minimumFractionDigits: asset.digits, maximumFractionDigits: asset.digits, useGrouping: false });
}
__name(fmt, "fmt");
__name2(fmt, "fmt");
function money(v, ccy = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: v < 10 ? 2 : 0 }).format(v);
  } catch (e) {
    return `${v.toFixed(2)} ${ccy}`;
  }
}
__name(money, "money");
__name2(money, "money");
var PLATFORMS = {
  mt4: { name: "MetaTrader 4", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  mt5: { name: "MetaTrader 5", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  ctrader: { name: "cTrader", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  tradingview: { name: "TradingView (broker connected)", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  binance: { name: "Binance", markets: ["crypto"], shorts: "futures", oneTp: false },
  bybit: { name: "Bybit", markets: ["crypto"], shorts: "futures", oneTp: false },
  coinbase: { name: "Coinbase", markets: ["crypto"], shorts: false, oneTp: true },
  etoro: { name: "eToro", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  ibkr: { name: "Interactive Brokers", markets: ["stocks", "forex"], shorts: true, oneTp: true },
  robinhood: { name: "Robinhood", markets: ["stocks", "crypto"], shorts: false, oneTp: true },
  trading212: { name: "Trading 212", markets: ["stocks", "forex"], shorts: "cfd", oneTp: true },
  other: { name: "My broker / app", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true }
};
var Platforms = (() => {
  function forMarket(profile, market) {
    const list = (profile.platforms || []).filter((p) => PLATFORMS[p] && PLATFORMS[p].markets.includes(market));
    const native = { forex: ["mt4", "mt5", "ctrader"], crypto: ["binance", "bybit", "coinbase"], stocks: ["ibkr", "robinhood", "trading212"] }[market];
    return list.find((p) => native.includes(p)) || list[0] || "other";
  }
  __name(forMarket, "forMarket");
  __name2(forMarket, "forMarket");
  function qty(sz) {
    if (sz.unitLabel === "lots")
      return `${sz.lots.toFixed(2)} lots`;
    return `${sz.units} ${sz.unitLabel}`;
  }
  __name(qty, "qty");
  __name2(qty, "qty");
  function splitParts(sig, sz) {
    const split = MODES[sig.modeKey].split;
    if (sz.unitLabel === "lots") {
      let parts2 = split.map((p) => Math.floor(sz.lots * p / 100 * 100) / 100);
      const used = parts2.reduce((a, b) => a + b, 0);
      parts2[0] = Math.round((parts2[0] + (sz.lots - used)) * 100) / 100;
      if (parts2.some((p) => p < 0.01))
        return null;
      return parts2.map((p) => `${p.toFixed(2)} lots`);
    }
    const isShares = sz.unitLabel === "shares" && Number.isInteger(sz.units);
    let parts = split.map((p) => isShares ? Math.floor(sz.units * p / 100) : +(sz.units * p / 100).toPrecision(4));
    if (isShares) {
      parts[0] += sz.units - parts.reduce((a, b) => a + b, 0);
      if (parts.some((p) => p < 1))
        return null;
    }
    return parts.map((p) => `${p} ${sz.unitLabel}`);
  }
  __name(splitParts, "splitParts");
  __name2(splitParts, "splitParts");
  function steps(sig, sz, profile) {
    const pid = forMarket(profile, sig.asset.market);
    const P = PLATFORMS[pid];
    const a = sig.asset;
    const buy = sig.dir === 1;
    const side = buy ? "BUY" : "SELL";
    const f = /* @__PURE__ */ __name2((p) => `<b>${fmt(p, a)}</b>`, "f");
    const limit = sig.entryType === "limit";
    const parts = splitParts(sig, sz);
    const split = MODES[sig.modeKey].split;
    const s = [];
    const notes = [];
    const symbol = a.market === "crypto" ? `${a.ticker}/USDT` : a.market === "forex" ? a.name.replace(" (Gold)", "") : a.id;
    const tpPlan = /* @__PURE__ */ __name2(() => {
      if (!parts)
        return `Set Take Profit at TP2 ${f(sig.tps[1])} (position too small to split).`;
      return `Split into ${parts.length} orders so each can have its own target: ` + parts.map((p, i) => `<b>${p}</b> \u2192 TP${i + 1} ${f(sig.tps[i])}`).join(", ") + ".";
    }, "tpPlan");
    if (!P.shorts && !buy) {
      return {
        platform: P.name,
        blocked: true,
        steps: [`${P.name} doesn't let you short-sell ${a.market === "crypto" ? "crypto" : "stocks"} on a normal account. <b>Skip this signal</b> (or, if you already hold ${symbol}, it's a signal to take profit / reduce your position).`],
        notes
      };
    }
    switch (pid) {
      case "mt4":
      case "mt5": {
        s.push(`Open ${P.name}, find <b>${symbol}</b> in Market Watch (Ctrl+M), right-click \u2192 <b>New Order</b> (F9).`);
        if (limit)
          s.push(`Type: <b>Pending Order</b> \u2192 <b>${side} Limit</b> at ${f(sig.entry)}. Expiry: ${sig.expiry} (cancel if not filled).`);
        else
          s.push(`Type: <b>Market Execution</b>.`);
        s.push(`Volume: <b>${qty(sz)}</b>.`);
        s.push(`Stop Loss: ${f(sig.sl)}${sz.slPips ? ` (${sz.slPips.toFixed(1)} pips = ${sz.slPoints} points)` : ""}.`);
        s.push(`Take Profit: ${f(sig.tps[0])}. ${P.oneTp ? tpPlan() : ""}`);
        s.push(`Click <b>${limit ? "Place" : side + " by Market"}</b>.`);
        if (a.market !== "forex")
          notes.push(`For CFDs on ${a.market}, 1.00 lot usually = 1 ${a.market === "crypto" ? a.ticker : "share"}, but check your broker's contract size (right-click symbol \u2192 Specification).`);
        break;
      }
      case "ctrader": {
        s.push(`Open cTrader, select <b>${symbol}</b>, click <b>New Order</b> (F9).`);
        s.push(limit ? `Choose <b>Limit</b> order, ${side} at ${f(sig.entry)}.` : `Choose <b>Market</b> order.`);
        s.push(`Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Tick Stop Loss: ${f(sig.sl)}${sz.slPips ? ` (${sz.slPips.toFixed(1)} pips)` : ""}. Tick Take Profit: ${f(sig.tps[0])}.`);
        s.push(tpPlan());
        s.push(`Click <b>${side}</b>.`);
        break;
      }
      case "tradingview": {
        s.push(`Open the <b>${symbol}</b> chart with your broker connected (Trading Panel).`);
        s.push(`Click <b>${side}</b>, choose <b>${limit ? "Limit" : "Market"}</b>${limit ? ` at ${f(sig.entry)}` : ""}.`);
        s.push(`Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Enable <b>Take Profit</b> \u2192 price ${f(sig.tps[0])} and <b>Stop Loss</b> \u2192 price ${f(sig.sl)}.`);
        s.push(tpPlan());
        s.push(`Tip: drag the TP/SL lines on the chart to match the levels shown above.`);
        break;
      }
      case "binance":
      case "bybit": {
        const name = P.name;
        if (buy && +profile.leverage <= 1) {
          s.push(`${name} \u2192 <b>Trade \u2192 Spot</b> \u2192 <b>${symbol}</b>.`);
          s.push(`${limit ? `<b>Limit</b> buy at ${f(sig.entry)}` : `<b>Market</b> buy`}, Amount: <b>${qty(sz)}</b> (\u2248 ${money(sz.notional, sz.ccy)}).`);
          s.push(`Once filled, place an <b>OCO</b> sell order for the same amount: Take-profit (limit) price ${f(sig.tps[0])}, Stop price ${f(sig.sl)}, Stop-limit price ${f(sig.sl * 0.998)}.`);
          if (parts)
            s.push(`To use all 3 targets, make 3 OCO orders: ${parts.map((p, i) => `<b>${p}</b> \u2192 TP${i + 1} ${f(sig.tps[i])}`).join(", ")}, all with the same stop ${f(sig.sl)}.`);
        } else {
          const lev = sz.lev;
          s.push(`${name} \u2192 <b>Derivatives \u2192 USDT-M Perpetual</b> \u2192 <b>${a.ticker}USDT</b>.`);
          s.push(`Set margin mode <b>Isolated</b> and leverage <b>${lev}x</b>.`);
          s.push(`${limit ? `<b>Limit</b> at ${f(sig.entry)}` : `<b>Market</b>`}, Size: <b>${qty(sz)}</b> (margin \u2248 ${money(sz.margin, sz.ccy)}).`);
          s.push(`Tick <b>TP/SL</b>: Take Profit ${f(sig.tps[0])}, Stop Loss ${f(sig.sl)} (trigger: Mark price).`);
          s.push(`Click <b>${buy ? "Buy / Long" : "Sell / Short"}</b>.`);
          if (parts)
            s.push(`After entry, add partial take-profits in Positions \u2192 TP/SL \u2192 Partial: ${parts.map((p, i) => `<b>${p}</b> at ${f(sig.tps[i])}`).join(", ")}.`);
          notes.push(`Make sure your liquidation price is beyond the stop-loss ${fmt(sig.sl, a)}. If not, lower the leverage.`);
        }
        break;
      }
      case "coinbase": {
        s.push(`Coinbase \u2192 <b>Advanced</b> trade \u2192 <b>${symbol.replace("USDT", "USD")}</b>.`);
        s.push(`${limit ? `<b>Limit</b> buy at ${f(sig.entry)}` : `<b>Market</b> buy`} for <b>${qty(sz)}</b> (\u2248 ${money(sz.notional, sz.ccy)}).`);
        s.push(`After it fills, place a <b>Stop-limit</b> sell: stop ${f(sig.sl)}, limit ${f(sig.sl * 0.997)}.`);
        s.push(`Watch for TP1 ${f(sig.tps[0])} \u2013 when hit, sell ${split[0]}% and raise your stop to the entry price (Coinbase lets you hold only one sell order per coin amount).`);
        break;
      }
      case "etoro": {
        s.push(`eToro \u2192 search <b>${a.market === "crypto" ? a.ticker : symbol.replace("/", "")}</b> \u2192 <b>Trade</b>.`);
        s.push(`Choose <b>${buy ? "Buy" : "Sell"}</b>${limit ? `, switch to <b>Order</b> and set rate ${f(sig.entry)}` : ""}.`);
        const eLev = Math.min(sz.lev, MODES[sig.modeKey].maxLeverage);
        s.push(`Amount: <b>${money(sz.notional / eLev, sz.ccy)}</b>${eLev > 1 ? ` with leverage <b>x${eLev}</b>` : ""} (= ${qty(sz)}).`);
        s.push(`Stop Loss \u2192 switch to <b>Rate</b> \u2192 ${f(sig.sl)}. Take Profit \u2192 <b>Rate</b> \u2192 ${f(sig.tps[1])}.`);
        s.push(`Click <b>Open Trade</b>. When TP1 ${f(sig.tps[0])} is reached, close part of the position and move the stop to entry.`);
        break;
      }
      case "ibkr": {
        s.push(`In TWS / IBKR Mobile, open <b>${symbol}</b> and click <b>${buy ? "Buy" : "Sell"}</b>.`);
        s.push(`Quantity: <b>${qty(sz)}</b>, Order type: <b>${limit ? "LMT " + fmt(sig.entry, a) : "MKT"}</b>.`);
        s.push(`Attach a <b>Bracket</b> order: Profit Taker ${f(sig.tps[1])}, Stop Loss ${f(sig.sl)}.`);
        s.push(`Transmit. For scaling out, create separate brackets per part: ${parts ? parts.map((p, i) => `${p} \u2192 ${fmt(sig.tps[i], a)}`).join(", ") : "position too small to split"}.`);
        break;
      }
      case "robinhood": {
        s.push(`Robinhood \u2192 search <b>${a.market === "crypto" ? a.ticker : a.id}</b> \u2192 <b>Trade \u2192 Buy</b>.`);
        s.push(`${limit ? `<b>Limit order</b> at ${f(sig.entry)}` : `<b>Market order</b>`}, ${a.market === "stocks" ? "Shares" : "Amount"}: <b>${qty(sz)}</b>.`);
        s.push(`After it fills: <b>Sell \u2192 Stop Loss order</b> at ${f(sig.sl)} (Good till canceled).`);
        s.push(`Robinhood allows one open sell order per shares held, so watch TP1 ${f(sig.tps[0])}: when hit, cancel the stop, sell ${split[0]}%, and re-place the stop at your entry price.`);
        break;
      }
      case "trading212": {
        if (!buy)
          notes.push(`Short selling needs a Trading 212 <b>CFD</b> account (not Invest/ISA).`);
        s.push(`Trading 212 \u2192 <b>${symbol}</b> \u2192 <b>${buy ? "Buy" : "Sell"}</b>.`);
        s.push(`${limit ? `<b>Limit order</b> at ${f(sig.entry)}` : `<b>Market order</b>`}, Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Add Stop Loss ${f(sig.sl)} and Take Profit ${f(sig.tps[1])} (CFD) \u2013 or on Invest, place a Stop order at ${f(sig.sl)} after the buy fills.`);
        break;
      }
      default: {
        s.push(`Open <b>${symbol}</b> in your trading app.`);
        s.push(`Place a <b>${side}</b> ${limit ? `limit order at ${f(sig.entry)}` : "market order"} for <b>${qty(sz)}</b>.`);
        s.push(`Stop Loss: ${f(sig.sl)}. Take Profit: ${f(sig.tps[0])} / ${f(sig.tps[1])} / ${f(sig.tps[2])}.`);
        s.push(tpPlan());
      }
    }
    return { platform: P.name, steps: s, notes };
  }
  __name(steps, "steps");
  __name2(steps, "steps");
  function management(sig) {
    const m = MODES[sig.modeKey];
    const a = sig.asset;
    const out = [
      `At TP1 (${fmt(sig.tps[0], a)}) close ${m.split[0]}% and move your stop-loss to entry (${fmt(sig.entry, a)}) \u2013 the trade is then risk-free.`,
      `At TP2 (${fmt(sig.tps[1], a)}) close another ${m.split[1]}% and move the stop to TP1.`,
      `Let the last ${m.split[2]}% run to TP3 (${fmt(sig.tps[2], a)}).`,
      `Expected time to TP2: ${sig.expectedTime}. Planned holding: ${STYLES[sig.styleKey].hold}.`
    ];
    if (sig.entryType === "limit")
      out.unshift(`Limit entry: if price doesn't come back to ${fmt(sig.entry, a)} within ${sig.expiry}, cancel the order \u2013 the setup is gone.`);
    if (sig.styleKey === "scalp")
      out.push(`Scalps: if neither TP1 nor SL is hit within ${sig.expiry}, close manually. Avoid holding through big news.`);
    if (sig.modeKey === "safe")
      out.push(`Extra Safe: never move the stop-loss further away. If you feel unsure, don't trade \u2013 there will be another signal.`);
    return out;
  }
  __name(management, "management");
  __name2(management, "management");
  return { forMarket, steps, management };
})();
var TTL = { "5m": 60, "1h": 300, "1d": 1800 };
var TD_INTERVAL = { "5m": "5min", "1h": "1h", "1d": "1day" };
var VALID = {
  crypto: /^[A-Z0-9]{2,12}USDT$/,
  forex: /^[A-Z]{3}\/[A-Z]{3}$/,
  stocks: /^[A-Z]{1,6}(\.[A-Z]{1,2})?$/
};
function symbolFor(asset) {
  return asset.market === "forex" ? `${asset.base}/${asset.quote}` : asset.id;
}
__name(symbolFor, "symbolFor");
__name2(symbolFor, "symbolFor");
function getCandles(context, market, symbol, tf) {
  return cachedJSON(context, `candles/${market}/${symbol}/${tf}`, TTL[tf], () => market === "crypto" ? crypto2(symbol, tf, context.env.TWELVE_DATA_KEY) : twelveData(symbol, tf, context.env.TWELVE_DATA_KEY));
}
__name(getCandles, "getCandles");
__name2(getCandles, "getCandles");
async function crypto2(symbol, tf, key) {
  const path = `/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=500`;
  for (const host of ["https://api.binance.com", "https://data-api.binance.vision"]) {
    try {
      const rows = await getJSON(host + path);
      return { provider: "Binance", candles: rows.map((r) => ({ t: r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] })) };
    } catch (e) {
    }
  }
  if (key)
    return twelveData(symbol.replace(/USDT$/, "/USD"), tf, key);
  throw new Error("Crypto prices unavailable");
}
__name(crypto2, "crypto2");
__name2(crypto2, "crypto");
async function twelveData(symbol, tf, key) {
  if (!key)
    throw new Error("Live forex & stock prices are not enabled on this server");
  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${TD_INTERVAL[tf]}&outputsize=500&order=ASC&timezone=UTC&apikey=${encodeURIComponent(key)}`;
  const j = await getJSON(url);
  if (j.status === "error" || !Array.isArray(j.values))
    throw new Error(j.message || "Twelve Data error");
  return {
    provider: "Twelve Data",
    candles: j.values.map((v) => ({
      t: Date.parse(v.datetime.length > 10 ? v.datetime.replace(" ", "T") + "Z" : v.datetime + "T00:00:00Z"),
      o: +v.open,
      h: +v.high,
      l: +v.low,
      c: +v.close,
      v: +(v.volume || 0)
    }))
  };
}
__name(twelveData, "twelveData");
__name2(twelveData, "twelveData");
var SOURCE = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
function getCalendar(context) {
  return cachedJSON(context, "calendar/thisweek", 3600, async () => {
    const rows = await getJSON(SOURCE);
    const events = rows.filter((r) => r.impact === "High").map((r) => ({ t: Date.parse(r.date), currency: r.country, title: r.title, impact: r.impact })).filter((e) => Number.isFinite(e.t));
    return { events, source: "Forex Factory" };
  });
}
__name(getCalendar, "getCalendar");
__name2(getCalendar, "getCalendar");
var ID_RE = /^[a-f0-9]{32}$/;
var PENDING_TTL = 3600;
var TWELVE_DATA_PER_RUN = 7;
var getSub = /* @__PURE__ */ __name2((env, id) => env.ALERTS.get(`sub:${id}`, "json"), "getSub");
function putSub(env, sub) {
  return env.ALERTS.put(`sub:${sub.id}`, JSON.stringify(sub), sub.chatId ? {} : { expirationTtl: PENDING_TTL });
}
__name(putSub, "putSub");
__name2(putSub, "putSub");
async function deleteSub(env, sub) {
  await env.ALERTS.delete(`sub:${sub.id}`);
  if (sub.chatId) {
    const mapped = await env.ALERTS.get(`chat:${sub.chatId}`);
    if (mapped === sub.id)
      await env.ALERTS.delete(`chat:${sub.chatId}`);
  }
}
__name(deleteSub, "deleteSub");
__name2(deleteSub, "deleteSub");
async function subForChat(env, chatId) {
  const id = await env.ALERTS.get(`chat:${chatId}`);
  return id ? getSub(env, id) : null;
}
__name(subForChat, "subForChat");
__name2(subForChat, "subForChat");
function cleanSettings(raw, appUrl) {
  const mode = MODES[raw && raw.mode] ? raw.mode : "balanced";
  const favourites = (Array.isArray(raw && raw.favourites) ? raw.favourites : []).filter((f) => f && ASSET_BY_ID[f.id] && STYLES[f.style]).slice(0, 30).map((f) => ({ id: f.id, style: f.style }));
  const p = raw && raw.profile || {};
  const num = /* @__PURE__ */ __name2((v, max) => Math.min(max, Math.max(0, +v || 0)), "num");
  const profile = {
    balance: num(p.balance, 1e10),
    currency: /^[A-Z]{3}$/.test(p.currency) ? p.currency : "USD",
    leverage: Math.max(1, num(p.leverage, 1e3)),
    sizing: p.sizing === "fixed" ? "fixed" : "risk",
    fixedAmount: num(p.fixedAmount, 1e10),
    platforms: (Array.isArray(p.platforms) ? p.platforms : []).filter((x) => PLATFORMS[x]).slice(0, 12)
  };
  return { mode, favourites, profile, appUrl };
}
__name(cleanSettings, "cleanSettings");
__name2(cleanSettings, "cleanSettings");
var label = /* @__PURE__ */ __name2((f) => `${ASSET_BY_ID[f.id].name} (${STYLES[f.style].label})`, "label");
function describeWatchlist(settings) {
  if (!settings.favourites.length)
    return "You have no favourite markets yet. Add some in the app.";
  return `Watching ${settings.favourites.length} market${settings.favourites.length === 1 ? "" : "s"} in <b>${MODES[settings.mode].label}</b> mode:
` + settings.favourites.map((f) => `\u2022 ${esc(label(f))}`).join("\n");
}
__name(describeWatchlist, "describeWatchlist");
__name2(describeWatchlist, "describeWatchlist");
function signalLink(settings, a, styleKey) {
  return settings.appUrl && settings.appUrl.startsWith("https://") ? `
<a href="${esc(`${settings.appUrl}#signal=${a.id}:${styleKey}`)}">Open in SignalPilot \u2192</a>` : "";
}
__name(signalLink, "signalLink");
__name2(signalLink, "signalLink");
function formatSignal(sig, settings) {
  const a = sig.asset;
  const style = STYLES[sig.styleKey];
  const sz = Engine.size(sig, settings.profile);
  const ccy = settings.profile.currency;
  const isFx = a.market === "forex";
  const dist = /* @__PURE__ */ __name2((p) => isFx ? `${(Math.abs(p - sig.entry) / a.pip).toFixed(1)} pips` : `${(Math.abs(p - sig.entry) / sig.entry * 100).toFixed(2)}%`, "dist");
  const pid = Platforms.forMarket(settings.profile, a.market);
  const platform = PLATFORMS[pid];
  const size = sz.unitLabel === "lots" ? `${sz.lots.toFixed(2)} lots` : `${sz.units} ${sz.unitLabel}`;
  const lines = [
    `${sig.action === "BUY" ? "\u{1F7E2}" : "\u{1F534}"} <b>${sig.action} ${esc(a.name)}</b> \xB7 ${style.label} \xB7 ${MODES[sig.modeKey].label}`,
    sig.entryType === "limit" ? `Entry: <b>limit order at ${fmt(sig.entry, a)}</b> (cancel if not filled in ${sig.expiry.replace("~", "")})` : `Entry: <b>${fmt(sig.entry, a)}</b> (market price now)`,
    `Stop loss: <b>${fmt(sig.sl, a)}</b> (${dist(sig.sl)} \xB7 \u2212${esc(money(sz.risk, ccy))})`,
    `Targets: <b>${sig.tps.map((t) => fmt(t, a)).join("</b> \u2192 <b>")}</b>`,
    `Size: <b>${esc(size)}</b>${pid !== "other" ? ` on ${esc(platform.name)}` : ""}`,
    `Hold: ${style.hold} \xB7 Confidence ${sig.confidence}%`
  ];
  if (sig.dir === -1 && !platform.shorts)
    lines.push(`\u2139\uFE0F ${esc(platform.name)} can't short this. Skip it, or take profit if you already hold it.`);
  if (sig.news && sig.news.length)
    lines.push(`\u26A0\uFE0F News: ${esc(sig.news[0].currency)} ${esc(sig.news[0].title)} ${esc(sig.news[0].when)}`);
  if (sz.warnings.length)
    lines.push(`\u26A0\uFE0F ${esc(sz.warnings[0])}`);
  return lines.join("\n") + signalLink(settings, a, sig.styleKey);
}
__name(formatSignal, "formatSignal");
__name2(formatSignal, "formatSignal");
function formatCancelled(sig, prev) {
  return `\u26AA\uFE0F <b>${esc(sig.asset.name)}</b> (${STYLES[sig.styleKey].label}): the ${prev} signal is no longer valid (${esc((sig.reason || "conditions changed").toLowerCase())}). If you haven't entered yet, skip it.`;
}
__name(formatCancelled, "formatCancelled");
__name2(formatCancelled, "formatCancelled");
async function runAlerts(context) {
  const { env } = context;
  const report = { subscribers: 0, markets: 0, fetched: 0, skipped: 0, messages: 0, errors: [] };
  const subs = [];
  let cursor;
  do {
    const page2 = await env.ALERTS.list({ prefix: "sub:", cursor });
    for (const k of page2.keys) {
      const s = await env.ALERTS.get(k.name, "json");
      if (s && s.chatId && s.settings && s.settings.favourites.length)
        subs.push(s);
    }
    cursor = page2.list_complete ? null : page2.cursor;
  } while (cursor);
  report.subscribers = subs.length;
  if (!subs.length)
    return report;
  const combos = /* @__PURE__ */ new Map();
  for (const s of subs)
    for (const f of s.settings.favourites)
      combos.set(`${f.id}|${f.style}`, f);
  report.markets = combos.size;
  const list = [...combos.values()];
  const viaTwelveData = list.filter((f) => ASSET_BY_ID[f.id].market !== "crypto");
  let allowed = new Set(list.filter((f) => ASSET_BY_ID[f.id].market === "crypto"));
  if (env.TWELVE_DATA_KEY && viaTwelveData.length) {
    const start = Math.floor(Date.now() / 3e5) * TWELVE_DATA_PER_RUN % viaTwelveData.length;
    for (let i = 0; i < Math.min(TWELVE_DATA_PER_RUN, viaTwelveData.length); i++)
      allowed.add(viaTwelveData[(start + i) % viaTwelveData.length]);
  }
  const data = /* @__PURE__ */ new Map();
  await Promise.all(list.map(async (f) => {
    if (!allowed.has(f)) {
      report.skipped++;
      return;
    }
    const a = ASSET_BY_ID[f.id];
    try {
      const d = await getCandles(context, a.market, symbolFor(a), STYLES[f.style].tf);
      if (Array.isArray(d.candles) && d.candles.length >= 100) {
        data.set(`${f.id}|${f.style}`, d.candles);
        report.fetched++;
      }
    } catch (e) {
      report.errors.push(`${a.name}: ${e.message}`);
    }
  }));
  let events = [];
  try {
    events = (await getCalendar(context)).events;
  } catch (e) {
  }
  try {
    await DataSource.loadFx();
  } catch (e) {
  }
  const sigs = /* @__PURE__ */ new Map();
  const signalFor = /* @__PURE__ */ __name2((f, mode) => {
    const key = `${f.id}|${f.style}|${mode}`;
    if (!sigs.has(key)) {
      const candles = data.get(`${f.id}|${f.style}`);
      sigs.set(key, candles ? Engine.analyze(ASSET_BY_ID[f.id], candles, f.style, mode, { events }) : null);
    }
    return sigs.get(key);
  }, "signalFor");
  for (const sub of subs) {
    const { settings } = sub;
    const last = { ...sub.last || {} };
    const parts = [];
    let changed = false;
    for (const f of settings.favourites) {
      const sig = signalFor(f, settings.mode);
      if (!sig)
        continue;
      const key = `${f.id}|${f.style}|${settings.mode}`;
      const prev = last[key];
      if (prev === sig.action)
        continue;
      last[key] = sig.action;
      changed = true;
      if (sig.action !== "WAIT")
        parts.push(formatSignal(sig, settings));
      else if (prev === "BUY" || prev === "SELL")
        parts.push(formatCancelled(sig, prev));
    }
    const keep = new Set(settings.favourites.map((f) => `${f.id}|${f.style}|${settings.mode}`));
    for (const k of Object.keys(last))
      if (!keep.has(k)) {
        delete last[k];
        changed = true;
      }
    try {
      for (const text of chunk(parts, "\n\n\u2015\u2015\u2015\u2015\u2015\u2015\n\n")) {
        await sendMessage(env, sub.chatId, text);
        report.messages++;
      }
      if (changed)
        await putSub(env, { ...sub, last, checked: Date.now() });
    } catch (e) {
      if (e.code === 403)
        await deleteSub(env, sub);
      else
        report.errors.push(`send to ${sub.id.slice(0, 6)}\u2026: ${e.message}`);
    }
  }
  return report;
}
__name(runAlerts, "runAlerts");
__name2(runAlerts, "runAlerts");
async function handle(context) {
  const blocked = notReady(context.env);
  if (blocked)
    return blocked;
  if (!cronAuthorized(context.request, context.env))
    return json({ error: "Unauthorized" }, 401);
  const started = Date.now();
  const report = await runAlerts(context);
  return json({ ok: true, ms: Date.now() - started, ...report });
}
__name(handle, "handle");
__name2(handle, "handle");
var onRequestGet = handle;
var onRequestPost = handle;
async function onRequestGet2({ env, request }) {
  const blocked = notReady(env);
  if (blocked)
    return blocked;
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!ID_RE.test(id))
    return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, id);
  return json({ exists: Boolean(sub), connected: Boolean(sub && sub.chatId) });
}
__name(onRequestGet2, "onRequestGet2");
__name2(onRequestGet2, "onRequestGet");
async function onRequestPost2(context) {
  const { env, request } = context;
  const blocked = notReady(env);
  if (blocked)
    return blocked;
  let body;
  try {
    body = await readJSON(request);
  } catch (e) {
    return json({ error: "Bad request" }, 400);
  }
  if (!ID_RE.test(body.id || ""))
    return json({ error: "Bad id" }, 400);
  const appUrl = new URL(request.url).origin + "/";
  const existing = await getSub(env, body.id);
  const sub = {
    id: body.id,
    chatId: existing ? existing.chatId : null,
    settings: cleanSettings(body.settings, appUrl),
    last: existing ? existing.last || {} : {},
    created: existing ? existing.created : Date.now(),
    updated: Date.now()
  };
  await putSub(env, sub);
  const bot = String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "");
  return json({ ok: true, connected: Boolean(sub.chatId), link: `https://t.me/${bot}?start=${sub.id}` });
}
__name(onRequestPost2, "onRequestPost2");
__name2(onRequestPost2, "onRequestPost");
async function onRequestPost3({ env, request }) {
  const blocked = notReady(env);
  if (blocked)
    return blocked;
  let body;
  try {
    body = await readJSON(request);
  } catch (e) {
    return json({ error: "Bad request" }, 400);
  }
  if (!ID_RE.test(body.id || ""))
    return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, body.id);
  if (!sub || !sub.chatId)
    return json({ error: "Not connected" }, 404);
  if (sub.lastTest && Date.now() - sub.lastTest < 3e4)
    return json({ error: "Please wait a few seconds" }, 429);
  try {
    await sendMessage(env, sub.chatId, `\u2705 <b>Test alert from SignalPilot</b>
Alerts are working.

${describeWatchlist(sub.settings)}`);
  } catch (e) {
    return json({ error: e.message }, 502);
  }
  await putSub(env, { ...sub, lastTest: Date.now() });
  return json({ ok: true });
}
__name(onRequestPost3, "onRequestPost3");
__name2(onRequestPost3, "onRequestPost");
async function onRequestPost4({ env, request }) {
  const blocked = notReady(env);
  if (blocked)
    return blocked;
  let body;
  try {
    body = await readJSON(request);
  } catch (e) {
    return json({ error: "Bad request" }, 400);
  }
  if (!ID_RE.test(body.id || ""))
    return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, body.id);
  if (sub) {
    await deleteSub(env, sub);
    if (sub.chatId)
      await sendMessage(env, sub.chatId, "\u{1F515} Alerts turned off from the app. Connect again any time in Profile \u2192 Telegram alerts.").catch(() => {
      });
  }
  return json({ ok: true });
}
__name(onRequestPost4, "onRequestPost4");
__name2(onRequestPost4, "onRequestPost");
function page(title, body, ok) {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><body style="font:16px/1.6 system-ui,sans-serif;background:#0a0f1c;color:#e8edf6;max-width:560px;margin:40px auto;padding:0 20px">
<h1 style="font-size:1.4rem">${ok ? "\u2705" : "\u26A0\uFE0F"} ${title}</h1>${body}</body>`, { status: ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8" } });
}
__name(page, "page");
__name2(page, "page");
async function onRequestGet3({ env, request }) {
  if (!telegramReady(env)) {
    return page("Telegram isn't configured yet", `<p>Add these in Cloudflare \u2192 your Pages project \u2192 Settings, then redeploy:</p><ul>
      <li>Secret <code>TELEGRAM_BOT_TOKEN</code></li><li>Variable <code>TELEGRAM_BOT_USERNAME</code></li>
      <li>KV namespace binding <code>ALERTS</code></li><li>Secret <code>CRON_SECRET</code></li></ul>`, false);
  }
  if (!cronAuthorized(request, env))
    return page("Wrong or missing key", "<p>Open this page as <code>/api/telegram/setup?key=YOUR_CRON_SECRET</code>.</p>", false);
  const origin = new URL(request.url).origin;
  try {
    const me = await tg(env, "getMe", {});
    await tg(env, "setWebhook", {
      url: `${origin}/api/telegram/webhook`,
      secret_token: await webhookSecret(env),
      allowed_updates: ["message"],
      drop_pending_updates: true
    });
    await tg(env, "setMyCommands", { commands: [
      { command: "status", description: "What I'm watching for you" },
      { command: "stop", description: "Turn alerts off" },
      { command: "help", description: "How it works" }
    ] });
    await tg(env, "setMyDescription", { description: "SignalPilot sends you trade alerts for your favourite forex, crypto and stock markets: entry, stop loss, targets and size. Information only, not financial advice." }).catch(() => {
    });
    const mismatch = me.username.toLowerCase() !== String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "").toLowerCase();
    return page("Telegram bot is connected", `<p>Bot <b>@${esc(me.username)}</b> now receives messages at <code>${esc(origin)}/api/telegram/webhook</code>.</p>
      ${mismatch ? `<p style="color:#f2b340">Note: TELEGRAM_BOT_USERNAME is set to "${esc(env.TELEGRAM_BOT_USERNAME)}" but the bot is @${esc(me.username)}. Fix the variable so the app opens the right bot.</p>` : ""}
      <p>Next: open the app \u2192 Profile \u2192 <b>Connect Telegram</b>.</p>`, true);
  } catch (e) {
    return page("Telegram setup failed", `<p>${esc(e.message)}</p><p>Check that TELEGRAM_BOT_TOKEN is the exact token from @BotFather.</p>`, false);
  }
}
__name(onRequestGet3, "onRequestGet3");
__name2(onRequestGet3, "onRequestGet");
var HELP = `I send you SignalPilot trade alerts for your favourite markets.

To connect: open SignalPilot \u2192 <b>Profile \u2192 Telegram alerts \u2192 Connect Telegram</b>.

/status \u2013 what I'm watching for you
/stop \u2013 turn alerts off
/help \u2013 this message

\u2139\uFE0F Alerts are information, not financial advice. You decide and you place every trade.`;
async function onRequestPost5({ env, request }) {
  if (!telegramReady(env))
    return json({ ok: false }, 503);
  const secret = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!sameSecret(secret, await webhookSecret(env)))
    return json({ ok: false }, 401);
  let update;
  try {
    update = await request.json();
  } catch (e) {
    return json({ ok: true });
  }
  const msg = update && update.message;
  if (!msg || !msg.chat || typeof msg.text !== "string")
    return json({ ok: true });
  const chatId = msg.chat.id;
  const reply = /* @__PURE__ */ __name2((html) => sendMessage(env, chatId, html).catch(() => {
  }), "reply");
  if (msg.chat.type !== "private") {
    await reply("Please message me directly (not in a group) to get your alerts.");
    return json({ ok: true });
  }
  const [rawCmd, arg = ""] = msg.text.trim().split(/\s+/, 2);
  const cmd = rawCmd.split("@")[0].toLowerCase();
  if (cmd === "/start" && ID_RE.test(arg)) {
    const sub = await getSub(env, arg);
    if (!sub) {
      await reply("This link has expired. In SignalPilot open <b>Profile \u2192 Telegram alerts</b> and tap <b>Connect Telegram</b> again.");
      return json({ ok: true });
    }
    const old = await subForChat(env, chatId);
    if (old && old.id !== sub.id)
      await deleteSub(env, old);
    await putSub(env, { ...sub, chatId, last: {}, linked: Date.now() });
    await env.ALERTS.put(`chat:${chatId}`, sub.id);
    const name = msg.from && msg.from.first_name ? `, ${esc(msg.from.first_name)}` : "";
    await reply(`\u2705 <b>Connected${name}!</b>

${describeWatchlist(sub.settings)}

I'll message you when one of these gets a new BUY or SELL signal, with entry, stop loss, targets and size. Your current signals arrive within a few minutes.

\u2139\uFE0F Information only, not financial advice. You decide and you place every trade.`);
  } else if (cmd === "/status") {
    const sub = await subForChat(env, chatId);
    if (!sub)
      await reply("You're not connected yet.\n\n" + HELP);
    else {
      const now = Object.entries(sub.last || {}).filter(([, v]) => v === "BUY" || v === "SELL");
      await reply(`${describeWatchlist(sub.settings)}

${now.length ? "Active signals: " + now.map(([k, v]) => `${esc(k.split("|")[0])} ${v}`).join(", ") : "No active BUY/SELL signals right now."}`);
    }
  } else if (cmd === "/stop") {
    const sub = await subForChat(env, chatId);
    if (sub)
      await deleteSub(env, sub);
    await reply("\u{1F515} Alerts are off. To turn them back on, open SignalPilot \u2192 Profile \u2192 Telegram alerts.");
  } else {
    await reply(HELP);
  }
  return json({ ok: true });
}
__name(onRequestPost5, "onRequestPost5");
__name2(onRequestPost5, "onRequestPost");
async function onRequestGet4(context) {
  try {
    return json(await getCalendar(context), 200, 3600);
  } catch (err) {
    return json({ events: [], error: String(err.message || err) }, 502);
  }
}
__name(onRequestGet4, "onRequestGet4");
__name2(onRequestGet4, "onRequestGet");
async function onRequestGet5(context) {
  const url = new URL(context.request.url);
  const market = url.searchParams.get("market");
  const symbol = (url.searchParams.get("symbol") || "").toUpperCase();
  const tf = url.searchParams.get("tf");
  if (!VALID[market] || !VALID[market].test(symbol) || !TTL[tf])
    return json({ error: "Bad request" }, 400);
  try {
    return json(await getCandles(context, market, symbol, tf), 200, TTL[tf]);
  } catch (err) {
    return json({ error: String(err.message || err) }, 502);
  }
}
__name(onRequestGet5, "onRequestGet5");
__name2(onRequestGet5, "onRequestGet");
function onRequestGet6({ env }) {
  return json({
    ok: true,
    version: 2,
    liveForexStocks: Boolean(env.TWELVE_DATA_KEY),
    calendar: true,
    telegram: telegramReady(env),
    telegramBot: telegramReady(env) ? String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "") : null
  });
}
__name(onRequestGet6, "onRequestGet6");
__name2(onRequestGet6, "onRequestGet");
var routes = [
  {
    routePath: "/api/alerts/run",
    mountPath: "/api/alerts",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/alerts/run",
    mountPath: "/api/alerts",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/alerts/status",
    mountPath: "/api/alerts",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/alerts/subscribe",
    mountPath: "/api/alerts",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/alerts/test",
    mountPath: "/api/alerts",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/alerts/unsubscribe",
    mountPath: "/api/alerts",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/telegram/setup",
    mountPath: "/api/telegram",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/telegram/webhook",
    mountPath: "/api/telegram",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/calendar",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/candles",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/health",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult) {
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: mountMatchResult.path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: () => {
            isFailOpen = true;
          }
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = /* @__PURE__ */ __name(class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
}, "__Facade_ScheduledController__");
__name2(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../../tmp/claude-0/-home-user-Random-/489e7c84-3a45-55dc-83a9-9aeb045fd870/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../../tmp/claude-0/-home-user-Random-/489e7c84-3a45-55dc-83a9-9aeb045fd870/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-u5r217/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../../tmp/claude-0/-home-user-Random-/489e7c84-3a45-55dc-83a9-9aeb045fd870/scratchpad/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-u5r217/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__2, "__Facade_ScheduledController__");
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.8582396026850441.js.map
