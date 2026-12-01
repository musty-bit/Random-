// POST /api/alerts/test { id }  – send a test message to the linked chat.
import { json, readJSON } from "../../_lib/http.js";
import { notReady } from "../../_lib/guard.js";
import { ID_RE, getSub, putSub, describeWatchlist } from "../../_lib/alerts.js";
import { sendMessage } from "../../_lib/telegram.js";

export async function onRequestPost({ env, request }) {
  const blocked = notReady(env);
  if (blocked) return blocked;
  let body;
  try { body = await readJSON(request); } catch (e) { return json({ error: "Bad request" }, 400); }
  if (!ID_RE.test(body.id || "")) return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, body.id);
  if (!sub || !sub.chatId) return json({ error: "Not connected" }, 404);
  if (sub.lastTest && Date.now() - sub.lastTest < 30e3) return json({ error: "Please wait a few seconds" }, 429);
  try {
    await sendMessage(env, sub.chatId, `✅ <b>Test alert from SignalPilot</b>\nAlerts are working.\n\n${describeWatchlist(sub.settings)}`);
  } catch (e) {
    return json({ error: e.message }, 502);
  }
  await putSub(env, { ...sub, lastTest: Date.now() });
  return json({ ok: true });
}
