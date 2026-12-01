// GET /api/alerts/status?id=...  – is this subscription linked to a Telegram chat yet?
import { json } from "../../_lib/http.js";
import { notReady } from "../../_lib/guard.js";
import { ID_RE, getSub } from "../../_lib/alerts.js";

export async function onRequestGet({ env, request }) {
  const blocked = notReady(env);
  if (blocked) return blocked;
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!ID_RE.test(id)) return json({ error: "Bad id" }, 400);
  const sub = await getSub(env, id);
  return json({ exists: Boolean(sub), connected: Boolean(sub && sub.chatId) });
}
