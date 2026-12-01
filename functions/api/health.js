// GET /api/health – tells the app which server features are switched on.
import { json } from "../_lib/http.js";
import { telegramReady } from "../_lib/telegram.js";

export function onRequestGet({ env }) {
  return json({
    ok: true,
    version: 2,
    liveForexStocks: Boolean(env.TWELVE_DATA_KEY),
    calendar: true,
    telegram: telegramReady(env),
    telegramBot: telegramReady(env) ? String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "") : null,
  });
}
