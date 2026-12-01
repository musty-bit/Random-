// POST /api/alerts/unsubscribe { id }  – turn Telegram alerts off from the app.
import { json, readJSON } from "../../_lib/http.js";
import { notReady } from "../../_lib/guard.js";
import { ID_RE, getSub, deleteSub } from "../../_lib/alerts.js";
import { sendMessage } from "../../_lib/telegram.js";

export async function onRequestPost({ env, request }) {
  const blocked = notReady(env);
  if (blocked) return blocked;
  let body;
  try { body = await readJSON(request); } catch (e) { return json({ error: "Bad request" }, 400); }
  if (!ID_RE.test(body.id || "")) return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, body.id);
  if (sub) {
    await deleteSub(env, sub);
    if (sub.chatId) await sendMessage(env, sub.chatId, "🔕 Alerts turned off from the app. Connect again any time in Profile → Telegram alerts.").catch(() => {});
  }
  return json({ ok: true });
}
