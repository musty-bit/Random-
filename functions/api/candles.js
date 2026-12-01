// GET /api/candles?market=forex|crypto|stocks&symbol=...&tf=5m|1h|1d
// Returns { candles: [{t,o,h,l,c,v}], provider }. The Twelve Data key stays on the server.
import { json } from "../_lib/http.js";
import { getCandles, TTL, VALID } from "../_lib/prices.js";

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const market = url.searchParams.get("market");
  const symbol = (url.searchParams.get("symbol") || "").toUpperCase();
  const tf = url.searchParams.get("tf");
  if (!VALID[market] || !VALID[market].test(symbol) || !TTL[tf]) return json({ error: "Bad request" }, 400);
  try {
    return json(await getCandles(context, market, symbol, tf), 200, TTL[tf]);
  } catch (err) {
    return json({ error: String(err.message || err) }, 502);
  }
}
