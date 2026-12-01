import { json, sameSecret } from "./http.js";
import { telegramReady } from "./telegram.js";

export function notReady(env) {
  return telegramReady(env) ? null : json({ error: "Telegram alerts aren't set up on this server yet." }, 503);
}

// For the scheduled checker and the one-time setup page: CRON_SECRET via "Authorization: Bearer" or ?key=
export function cronAuthorized(request, env) {
  if (!env.CRON_SECRET) return false;
  const header = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const key = new URL(request.url).searchParams.get("key") || "";
  return sameSecret(header, env.CRON_SECRET) || sameSecret(key, env.CRON_SECRET);
}
