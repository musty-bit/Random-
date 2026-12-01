// GET or POST /api/alerts/run  – check every subscriber's markets and send Telegram alerts.
// Called every 5 minutes by the small cron worker in workers/alerts-cron (or any cron service).
// Needs CRON_SECRET: "Authorization: Bearer <secret>" or ?key=<secret>.
import { json } from "../../_lib/http.js";
import { notReady, cronAuthorized } from "../../_lib/guard.js";
import { runAlerts } from "../../_lib/alerts.js";

async function handle(context) {
  const blocked = notReady(context.env);
  if (blocked) return blocked;
  if (!cronAuthorized(context.request, context.env)) return json({ error: "Unauthorized" }, 401);
  const started = Date.now();
  const report = await runAlerts(context);
  return json({ ok: true, ms: Date.now() - started, ...report });
}
export const onRequestGet = handle;
export const onRequestPost = handle;
