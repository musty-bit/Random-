// Telegram Bot API helpers.

export function telegramReady(env) {
  return Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_BOT_USERNAME && env.ALERTS);
}

const apiBase = (env) => String(env.TELEGRAM_API_BASE || "https://api.telegram.org").replace(/\/$/, "");

export async function tg(env, method, body) {
  const res = await fetch(`${apiBase(env)}/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* not JSON */ }
  if (!data.ok) {
    const err = new Error(data.description || `Telegram HTTP ${res.status}`);
    err.code = data.error_code || res.status;
    throw err;
  }
  return data.result;
}

export function sendMessage(env, chatId, html) {
  return tg(env, "sendMessage", { chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } });
}

// Telegram signs webhook calls with this secret, derived from the bot token so there's one less thing to set up.
export async function webhookSecret(env) {
  const data = new TextEncoder().encode("signalpilot-webhook:" + env.TELEGRAM_BOT_TOKEN);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return [...hash].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Telegram's limit is 4096 characters per message.
export function chunk(parts, sep = "\n\n", max = 3800) {
  const out = [];
  let cur = "";
  for (const p of parts) {
    if (cur && (cur + sep + p).length > max) { out.push(cur); cur = p; } else cur = cur ? cur + sep + p : p;
  }
  if (cur) out.push(cur);
  return out;
}
