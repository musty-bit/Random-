// POST /api/alerts/subscribe  { id, settings }  – create or update a Telegram alert subscription.
// The app makes <id> (a random secret) and opens t.me/<bot>?start=<id> to link the chat.
import { json, readJSON } from "../../_lib/http.js";
import { notReady } from "../../_lib/guard.js";
import { ID_RE, getSub, putSub, cleanSettings } from "../../_lib/alerts.js";

export async function onRequestPost(context) {
  const { env, request } = context;
  const blocked = notReady(env);
  if (blocked) return blocked;
  let body;
  try { body = await readJSON(request); } catch (e) { return json({ error: "Bad request" }, 400); }
  if (!ID_RE.test(body.id || "")) return json({ error: "Bad id" }, 400);

  const appUrl = new URL(request.url).origin + "/";
  const existing = await getSub(env, body.id);
  const sub = {
    id: body.id,
    chatId: existing ? existing.chatId : null,
    settings: cleanSettings(body.settings, appUrl),
    last: existing ? existing.last || {} : {},
    created: existing ? existing.created : Date.now(),
    updated: Date.now(),
  };
  await putSub(env, sub);
  const bot = String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "");
  return json({ ok: true, connected: Boolean(sub.chatId), link: `https://t.me/${bot}?start=${sub.id}` });
}
