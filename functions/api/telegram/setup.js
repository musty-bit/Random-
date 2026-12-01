// GET /api/telegram/setup?key=<CRON_SECRET>  – one-time setup: points the bot at this site.
// Open it in a browser after adding the Telegram settings in Cloudflare.
import { cronAuthorized } from "../../_lib/guard.js";
import { telegramReady, tg, webhookSecret, esc } from "../../_lib/telegram.js";

function page(title, body, ok) {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><body style="font:16px/1.6 system-ui,sans-serif;background:#0a0f1c;color:#e8edf6;max-width:560px;margin:40px auto;padding:0 20px">
<h1 style="font-size:1.4rem">${ok ? "✅" : "⚠️"} ${title}</h1>${body}</body>`, { status: ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function onRequestGet({ env, request }) {
  if (!telegramReady(env)) {
    return page("Telegram isn't configured yet", `<p>Add these in Cloudflare → your Pages project → Settings, then redeploy:</p><ul>
      <li>Secret <code>TELEGRAM_BOT_TOKEN</code></li><li>Variable <code>TELEGRAM_BOT_USERNAME</code></li>
      <li>KV namespace binding <code>ALERTS</code></li><li>Secret <code>CRON_SECRET</code></li></ul>`, false);
  }
  if (!cronAuthorized(request, env)) return page("Wrong or missing key", "<p>Open this page as <code>/api/telegram/setup?key=YOUR_CRON_SECRET</code>.</p>", false);
  const origin = new URL(request.url).origin;
  try {
    const me = await tg(env, "getMe", {});
    await tg(env, "setWebhook", {
      url: `${origin}/api/telegram/webhook`,
      secret_token: await webhookSecret(env),
      allowed_updates: ["message"],
      drop_pending_updates: true,
    });
    await tg(env, "setMyCommands", { commands: [
      { command: "status", description: "What I'm watching for you" },
      { command: "stop", description: "Turn alerts off" },
      { command: "help", description: "How it works" },
    ] });
    await tg(env, "setMyDescription", { description: "SignalPilot sends you trade alerts for your favourite forex, crypto and stock markets: entry, stop loss, targets and size. Information only, not financial advice." }).catch(() => {});
    const mismatch = me.username.toLowerCase() !== String(env.TELEGRAM_BOT_USERNAME).replace(/^@/, "").toLowerCase();
    return page("Telegram bot is connected", `<p>Bot <b>@${esc(me.username)}</b> now receives messages at <code>${esc(origin)}/api/telegram/webhook</code>.</p>
      ${mismatch ? `<p style="color:#f2b340">Note: TELEGRAM_BOT_USERNAME is set to "${esc(env.TELEGRAM_BOT_USERNAME)}" but the bot is @${esc(me.username)}. Fix the variable so the app opens the right bot.</p>` : ""}
      <p>Next: open the app → Profile → <b>Connect Telegram</b>.</p>`, true);
  } catch (e) {
    return page("Telegram setup failed", `<p>${esc(e.message)}</p><p>Check that TELEGRAM_BOT_TOKEN is the exact token from @BotFather.</p>`, false);
  }
}
