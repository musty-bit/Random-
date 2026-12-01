// Candles from Binance (crypto) and Twelve Data (forex, gold, stocks), cached at the edge.
import { cachedJSON, getJSON } from "./http.js";

export const TTL = { "5m": 60, "1h": 300, "1d": 1800 };
const TD_INTERVAL = { "5m": "5min", "1h": "1h", "1d": "1day" };
export const VALID = {
  crypto: /^[A-Z0-9]{2,12}USDT$/,
  forex: /^[A-Z]{3}\/[A-Z]{3}$/,
  stocks: /^[A-Z]{1,6}(\.[A-Z]{1,2})?$/,
};

// Symbol format used by the API for an app asset.
export function symbolFor(asset) {
  return asset.market === "forex" ? `${asset.base}/${asset.quote}` : asset.id;
}

export function getCandles(context, market, symbol, tf) {
  return cachedJSON(context, `candles/${market}/${symbol}/${tf}`, TTL[tf], () =>
    market === "crypto" ? crypto(symbol, tf, context.env.TWELVE_DATA_KEY) : twelveData(symbol, tf, context.env.TWELVE_DATA_KEY));
}

async function crypto(symbol, tf, key) {
  const path = `/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=500`;
  // Binance blocks some regions (e.g. the US): try the main API, then the public data mirror, then Twelve Data.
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
      t: Date.parse(v.datetime.length > 10 ? v.datetime.replace(" ", "T") + "Z" : v.datetime + "T00:00:00Z"),
      o: +v.open, h: +v.high, l: +v.low, c: +v.close, v: +(v.volume || 0),
    })),
  };
}
