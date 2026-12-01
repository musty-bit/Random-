// GET /api/health – tells the app which server features are switched on.
import { json } from "./_shared.js";

export function onRequestGet({ env }) {
  return json({ ok: true, liveForexStocks: Boolean(env.TWELVE_DATA_KEY), calendar: true, version: 1 });
}
