// Telegram alert subscriptions and the signal checker that runs every few minutes.
//
// KV layout (binding ALERTS):
//   sub:<id>     -> { id, chatId, settings, last, created, updated }   (<id> is a random secret made by the app)
//   chat:<chatId> -> <id>
import { ASSET_BY_ID, STYLES, MODES, Engine, Platforms, PLATFORMS, DataSource, fmt, money } from "./core.js";
import { getCandles, symbolFor } from "./prices.js";
import { getCalendar } from "./calendar.js";
import { sendMessage, esc, chunk } from "./telegram.js";

export const ID_RE = /^[a-f0-9]{32}$/;
const PENDING_TTL = 3600;          // unlinked subscriptions expire after an hour
const TWELVE_DATA_PER_RUN = 7;     // free plan allows 8 requests a minute

// ---------- storage ----------
export const getSub = (env, id) => env.ALERTS.get(`sub:${id}`, "json");
export function putSub(env, sub) {
  return env.ALERTS.put(`sub:${sub.id}`, JSON.stringify(sub), sub.chatId ? {} : { expirationTtl: PENDING_TTL });
}
export async function deleteSub(env, sub) {
  await env.ALERTS.delete(`sub:${sub.id}`);
  if (sub.chatId) {
    const mapped = await env.ALERTS.get(`chat:${sub.chatId}`);
    if (mapped === sub.id) await env.ALERTS.delete(`chat:${sub.chatId}`);
  }
}
export async function subForChat(env, chatId) {
  const id = await env.ALERTS.get(`chat:${chatId}`);
  return id ? getSub(env, id) : null;
}

// Only keep settings the checker needs, and validate them.
export function cleanSettings(raw, appUrl) {
  const mode = MODES[raw && raw.mode] ? raw.mode : "balanced";
  const favourites = (Array.isArray(raw && raw.favourites) ? raw.favourites : [])
    .filter((f) => f && ASSET_BY_ID[f.id] && STYLES[f.style])
    .slice(0, 30)
    .map((f) => ({ id: f.id, style: f.style }));
  const p = (raw && raw.profile) || {};
  const num = (v, max) => Math.min(max, Math.max(0, +v || 0));
  const profile = {
    balance: num(p.balance, 1e10),
    currency: /^[A-Z]{3}$/.test(p.currency) ? p.currency : "USD",
    leverage: Math.max(1, num(p.leverage, 1000)),
    sizing: ["fixed", "wallet"].includes(p.sizing) ? p.sizing : "risk",
    riskAmount: num(p.riskAmount, 1e10),
    fixedAmount: num(p.fixedAmount, 1e10),
    platforms: (Array.isArray(p.platforms) ? p.platforms : []).filter((x) => PLATFORMS[x]).slice(0, 12),
  };
  return { mode, favourites, profile, appUrl };
}

// ---------- message text ----------
const label = (f) => `${ASSET_BY_ID[f.id].name} (${STYLES[f.style].label})`;

export function describeWatchlist(settings) {
  if (!settings.favourites.length) return "You have no favourite markets yet. Add some in the app.";
  return `Watching ${settings.favourites.length} market${settings.favourites.length === 1 ? "" : "s"} in <b>${MODES[settings.mode].label}</b> mode:\n` +
    settings.favourites.map((f) => `• ${esc(label(f))}`).join("\n");
}

function signalLink(settings, a, styleKey) {
  return settings.appUrl && settings.appUrl.startsWith("https://")
    ? `\n<a href="${esc(`${settings.appUrl}#signal=${a.id}:${styleKey}`)}">Open in SignalPilot →</a>` : "";
}

export function formatSignal(sig, settings) {
  const a = sig.asset;
  const style = STYLES[sig.styleKey];
  const sz = Engine.size(sig, settings.profile);
  const ccy = settings.profile.currency;
  const isFx = a.market === "forex";
  const dist = (p) => (isFx ? `${(Math.abs(p - sig.entry) / a.pip).toFixed(1)} pips` : `${((Math.abs(p - sig.entry) / sig.entry) * 100).toFixed(2)}%`);
  const pid = Platforms.forMarket(settings.profile, a.market);
  const platform = PLATFORMS[pid];
  const size = sz.unitLabel === "lots" ? `${sz.lots.toFixed(2)} lots` : `${sz.units} ${sz.unitLabel}`;
  const lines = [
    `${sig.action === "BUY" ? "🟢" : "🔴"} <b>${sig.action} ${esc(a.name)}</b> · ${style.label} · ${MODES[sig.modeKey].label}`,
    sig.entryType === "limit"
      ? `Entry: <b>limit order at ${fmt(sig.entry, a)}</b> (cancel if not filled in ${sig.expiry.replace("~", "")})`
      : `Entry: <b>${fmt(sig.entry, a)}</b> (market price now)`,
    `Stop loss: <b>${fmt(sig.sl, a)}</b> (${dist(sig.sl)} · −${esc(money(sz.risk, ccy))})`,
    `Targets: <b>${sig.tps.map((t) => fmt(t, a)).join("</b> → <b>")}</b>`,
    `Size: <b>${esc(size)}</b>${pid !== "other" ? ` on ${esc(platform.name)}` : ""}`,
    `Hold: ${style.hold} · Confidence ${sig.confidence}%`,
  ];
  if (sig.dir === -1 && !platform.shorts) lines.push(`ℹ️ ${esc(platform.name)} can't short this. Skip it, or take profit if you already hold it.`);
  if (sig.news && sig.news.length) lines.push(`⚠️ News: ${esc(sig.news[0].currency)} ${esc(sig.news[0].title)} ${esc(sig.news[0].when)}`);
  if (sz.warnings.length) lines.push(`⚠️ ${esc(sz.warnings[0])}`);
  return lines.join("\n") + signalLink(settings, a, sig.styleKey);
}

function formatCancelled(sig, prev) {
  return `⚪️ <b>${esc(sig.asset.name)}</b> (${STYLES[sig.styleKey].label}): the ${prev} signal is no longer valid (${esc((sig.reason || "conditions changed").toLowerCase())}). If you haven't entered yet, skip it.`;
}

// ---------- the checker ----------
export async function runAlerts(context) {
  const { env } = context;
  const report = { subscribers: 0, markets: 0, fetched: 0, skipped: 0, messages: 0, errors: [] };

  // 1. Connected subscribers
  const subs = [];
  let cursor;
  do {
    const page = await env.ALERTS.list({ prefix: "sub:", cursor });
    for (const k of page.keys) {
      const s = await env.ALERTS.get(k.name, "json");
      if (s && s.chatId && s.settings && s.settings.favourites.length) subs.push(s);
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  report.subscribers = subs.length;
  if (!subs.length) return report;

  // 2. Prices for every (market, style) anyone watches
  const combos = new Map();
  for (const s of subs) for (const f of s.settings.favourites) combos.set(`${f.id}|${f.style}`, f);
  report.markets = combos.size;
  const list = [...combos.values()];
  const viaTwelveData = list.filter((f) => ASSET_BY_ID[f.id].market !== "crypto");
  // Spread Twelve Data requests over runs so the free plan's per-minute limit isn't hit.
  let allowed = new Set(list.filter((f) => ASSET_BY_ID[f.id].market === "crypto"));
  if (env.TWELVE_DATA_KEY && viaTwelveData.length) {
    const start = (Math.floor(Date.now() / 300e3) * TWELVE_DATA_PER_RUN) % viaTwelveData.length;
    for (let i = 0; i < Math.min(TWELVE_DATA_PER_RUN, viaTwelveData.length); i++) allowed.add(viaTwelveData[(start + i) % viaTwelveData.length]);
  }
  const data = new Map();
  await Promise.all(list.map(async (f) => {
    if (!allowed.has(f)) { report.skipped++; return; }
    const a = ASSET_BY_ID[f.id];
    try {
      const d = await getCandles(context, a.market, symbolFor(a), STYLES[f.style].tf);
      if (Array.isArray(d.candles) && d.candles.length >= 100) { data.set(`${f.id}|${f.style}`, d.candles); report.fetched++; }
    } catch (e) {
      report.errors.push(`${a.name}: ${e.message}`);
    }
  }));

  // 3. News + exchange rates (best effort)
  let events = [];
  try { events = (await getCalendar(context)).events; } catch (e) { /* no calendar this run */ }
  try { await DataSource.loadFx(); } catch (e) { /* approximate rates */ }

  // 4. Analyse once per (market, style, mode), then notify each subscriber about changes
  const sigs = new Map();
  const signalFor = (f, mode) => {
    const key = `${f.id}|${f.style}|${mode}`;
    if (!sigs.has(key)) {
      const candles = data.get(`${f.id}|${f.style}`);
      sigs.set(key, candles ? Engine.analyze(ASSET_BY_ID[f.id], candles, f.style, mode, { events }) : null);
    }
    return sigs.get(key);
  };

  for (const sub of subs) {
    const { settings } = sub;
    const last = { ...(sub.last || {}) };
    const parts = [];
    let changed = false;
    for (const f of settings.favourites) {
      const sig = signalFor(f, settings.mode);
      if (!sig) continue;
      const key = `${f.id}|${f.style}|${settings.mode}`;
      const prev = last[key];
      if (prev === sig.action) continue;
      last[key] = sig.action;
      changed = true;
      if (sig.action !== "WAIT") parts.push(formatSignal(sig, settings));
      else if (prev === "BUY" || prev === "SELL") parts.push(formatCancelled(sig, prev));
    }
    // forget markets that were removed from favourites
    const keep = new Set(settings.favourites.map((f) => `${f.id}|${f.style}|${settings.mode}`));
    for (const k of Object.keys(last)) if (!keep.has(k)) { delete last[k]; changed = true; }

    try {
      for (const text of chunk(parts, "\n\n――――――\n\n")) { await sendMessage(env, sub.chatId, text); report.messages++; }
      if (changed) await putSub(env, { ...sub, last, checked: Date.now() });
    } catch (e) {
      if (e.code === 403) await deleteSub(env, sub); // user blocked the bot: stop sending
      else report.errors.push(`send to ${sub.id.slice(0, 6)}…: ${e.message}`);
    }
  }
  return report;
}
