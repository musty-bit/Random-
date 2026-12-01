// GET /api/candles?market=forex|crypto|stocks&symbol=...&tf=5m|1h|1d
// Returns { candles: [{t,o,h,l,c,v}], provider }.
// The Twelve Data key lives in the TWELVE_DATA_KEY secret and is never sent to browsers.
import { json, cached, getJSON } from "./_shared.js";

const TTL = { "5m": 60, "1h": 300, "1d": 1800 };
const TD_INTERVAL = { "5m": "5min", "1h": "1h", "1d": "1day" };
const VALID = {
  crypto: /^[A-Z0-9]{2,12}USDT$/,
  forex: /^[A-Z]{3}\/[A-Z]{3}$/,
  stocks: /^[A-Z]{1,6}(\.[A-Z]{1,2})?$/,
};

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const market = url.searchParams.get("market");
  const symbol = (url.searchParams.get("symbol") || "").toUpperCase();
  const tf = url.searchParams.get("tf");
  if (!VALID[market] || !VALID[market].test(symbol) || !TTL[tf]) return json({ error: "Bad request" }, 400);

  return cached(context, `candles/${market}/${symbol}/${tf}`, TTL[tf], async () => {
    try {
      const out = market === "crypto"
        ? await crypto(symbol, tf, context.env.TWELVE_DATA_KEY)
        : await twelveData(symbol, tf, context.env.TWELVE_DATA_KEY);
      return json(out, 200, TTL[tf]);
    } catch (err) {
      return json({ error: String(err.message || err) }, 502);
    }
  });
}

async function crypto(symbol, tf, key) {
  const path = `/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=500`;
  // Binance blocks some regions (e.g. the US). Try the main API, then the public data mirror, then Twelve Data.
  for (const host of ["https://api.binance.com", "https://data-api.binance.vision"]) {
    try {
      const rows = await getJSON(host + path);
      return { provider: "Binance", candles: rows.map((r) => ({ t: r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] })) };
    } catch (e) { /* try next */ }
  }
  if (key) return twelveData(symbol.replace(/USDT$/, "/USD"), tf, key);
  throw new Error("Crypto prices unavailable");
}

async function twelveData(symbol, tf, key) {
  if (!key) throw new Error("Live forex & stock prices are not enabled on this server");
  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${TD_INTERVAL[tf]}` +
    `&outputsize=500&order=ASC&timezone=UTC&apikey=${encodeURIComponent(key)}`;
  const j = await getJSON(url);
  if (j.status === "error" || !Array.isArray(j.values)) throw new Error(j.message || "Twelve Data error");
  return {
    provider: "Twelve Data",
    candles: j.values.map((v) => ({
      t: Date.parse(v.datetime.replace(" ", "T") + (v.datetime.length > 10 ? "Z" : "T00:00:00Z")),
      o: +v.open, h: +v.high, l: +v.low, c: +v.close, v: +(v.volume || 0),
    })),
  };
}
