// POST /api/telegram/webhook  – messages people send to the bot.
//   /start <id>  link this chat to the app (the app opens t.me/<bot>?start=<id>)
//   /status      what the bot is watching for you
//   /stop        turn alerts off
import { json, sameSecret } from "../../_lib/http.js";
import { telegramReady, webhookSecret, sendMessage, esc } from "../../_lib/telegram.js";
import { ID_RE, getSub, putSub, deleteSub, subForChat, describeWatchlist } from "../../_lib/alerts.js";

const HELP = `I send you SignalPilot trade alerts for your favourite markets.

To connect: open SignalPilot → <b>Profile → Telegram alerts → Connect Telegram</b>.

/status – what I'm watching for you
/stop – turn alerts off
/help – this message

ℹ️ Alerts are information, not financial advice. You decide and you place every trade.`;

export async function onRequestPost({ env, request }) {
  if (!telegramReady(env)) return json({ ok: false }, 503);
  const secret = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!sameSecret(secret, await webhookSecret(env))) return json({ ok: false }, 401);

  let update;
  try { update = await request.json(); } catch (e) { return json({ ok: true }); }
  const msg = update && update.message;
  if (!msg || !msg.chat || typeof msg.text !== "string") return json({ ok: true });
  const chatId = msg.chat.id;
  const reply = (html) => sendMessage(env, chatId, html).catch(() => {});

  if (msg.chat.type !== "private") {
    await reply("Please message me directly (not in a group) to get your alerts.");
    return json({ ok: true });
  }

  const [rawCmd, arg = ""] = msg.text.trim().split(/\s+/, 2);
  const cmd = rawCmd.split("@")[0].toLowerCase();

  if (cmd === "/start" && ID_RE.test(arg)) {
    const sub = await getSub(env, arg);
    if (!sub) {
      await reply("This link has expired. In SignalPilot open <b>Profile → Telegram alerts</b> and tap <b>Connect Telegram</b> again.");
      return json({ ok: true });
    }
    // One subscription per chat: replace an older one.
    const old = await subForChat(env, chatId);
    if (old && old.id !== sub.id) await deleteSub(env, old);
    await putSub(env, { ...sub, chatId, last: {}, linked: Date.now() });
    await env.ALERTS.put(`chat:${chatId}`, sub.id);
    const name = msg.from && msg.from.first_name ? `, ${esc(msg.from.first_name)}` : "";
    await reply(`✅ <b>Connected${name}!</b>\n\n${describeWatchlist(sub.settings)}\n\nI'll message you when one of these gets a new BUY or SELL signal, with entry, stop loss, targets and size. Your current signals arrive within a few minutes.\n\nℹ️ Information only, not financial advice. You decide and you place every trade.`);
  } else if (cmd === "/status") {
    const sub = await subForChat(env, chatId);
    if (!sub) await reply("You're not connected yet.\n\n" + HELP);
    else {
      const now = Object.entries(sub.last || {}).filter(([, v]) => v === "BUY" || v === "SELL");
      await reply(`${describeWatchlist(sub.settings)}\n\n${now.length ? "Active signals: " + now.map(([k, v]) => `${esc(k.split("|")[0])} ${v}`).join(", ") : "No active BUY/SELL signals right now."}`);
    }
  } else if (cmd === "/stop") {
    const sub = await subForChat(env, chatId);
    if (sub) await deleteSub(env, sub);
    await reply("🔕 Alerts are off. To turn them back on, open SignalPilot → Profile → Telegram alerts.");
  } else {
    await reply(HELP);
  }
  return json({ ok: true });
}
