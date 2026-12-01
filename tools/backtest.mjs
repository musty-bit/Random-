#!/usr/bin/env node
// Replays the SignalPilot rules over months of real past prices and prints how they did.
//
//   node tools/backtest.mjs                         # crypto, short-term, all modes, ~4 months
//   node tools/backtest.mjs --style long --bars 1500
//   node tools/backtest.mjs --symbols EURUSD,XAUUSD,AAPL   (needs TWELVE_DATA_KEY=... in the environment)
//   node tools/backtest.mjs --demo                  # synthetic prices, just to check it runs
//
// Uses exactly the same code as the app (js/indicators.js, js/data.js, js/engine.js).
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a, i, all) =>
  a.startsWith("--") ? [a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true] : null).filter(Boolean));

const ctx = vm.createContext({ console, Intl, Date, Math, fetch, AbortController, setTimeout, clearTimeout });
for (const f of ["indicators", "data", "engine"]) {
  vm.runInContext(fs.readFileSync(path.join(root, "js", f + ".js"), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), ctx);
}
const { ASSETS, ASSET_BY_ID, STYLES, MODES, Engine, DataSource } = ctx;

const style = args.style || "short";
if (!STYLES[style]) throw new Error(`--style must be one of ${Object.keys(STYLES).join(", ")}`);
const tf = STYLES[style].tf;
const bars = +(args.bars || { scalp: 6000, short: 3000, long: 1500 }[style]);
const modes = args.mode && args.mode !== "all" ? [args.mode] : Object.keys(MODES);
const symbols = (args.symbols ? args.symbols.split(",") : ASSETS.filter((a) => a.market === "crypto").map((a) => a.id)).map((s) => s.trim().toUpperCase());
const tdKey = process.env.TWELVE_DATA_KEY;

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).host}`);
  return r.json();
}

async function binance(asset) {
  let out = [], end;
  while (out.length < bars) {
    const limit = Math.min(1000, bars - out.length);
    const url = `https://data-api.binance.vision/api/v3/klines?symbol=${asset.id}&interval=${tf}&limit=${limit}` + (end ? `&endTime=${end}` : "");
    const rows = await getJSON(url);
    if (!rows.length) break;
    out = rows.map((r) => ({ t: r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] })).concat(out);
    end = rows[0][0] - 1;
    if (rows.length < limit) break;
  }
  return out;
}

async function twelveData(asset) {
  if (!tdKey) throw new Error("set TWELVE_DATA_KEY to test forex/stocks");
  const symbol = asset.market === "forex" ? `${asset.base}/${asset.quote}` : asset.id;
  const interval = { "5m": "5min", "1h": "1h", "1d": "1day" }[tf];
  const j = await getJSON(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${interval}` +
    `&outputsize=${Math.min(bars, 5000)}&order=ASC&timezone=UTC&apikey=${tdKey}`);
  if (!j.values) throw new Error(j.message || "Twelve Data error");
  return j.values.map((v) => ({
    t: Date.parse(v.datetime.length > 10 ? v.datetime.replace(" ", "T") + "Z" : v.datetime + "T00:00:00Z"),
    o: +v.open, h: +v.high, l: +v.low, c: +v.close, v: +(v.volume || 0),
  }));
}

const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
console.log(`\nSignalPilot backtest · ${STYLES[style].label} (${tf} candles) · up to ${bars} candles per market${args.demo ? " · DEMO PRICES" : ""}\n`);
console.log(pad("Market", 16) + modes.map((m) => lpad(MODES[m].label, 26)).join(""));
console.log(pad("", 16) + modes.map(() => lpad("trades  win%  result", 26)).join(""));

const totals = Object.fromEntries(modes.map((m) => [m, { n: 0, w: 0, R: 0 }]));
for (const id of symbols) {
  const asset = ASSET_BY_ID[id];
  if (!asset) { console.log(pad(id, 16) + "unknown symbol"); continue; }
  let candles;
  try {
    candles = args.demo ? (await DataSource.candles(asset, tf, { allowDemo: true })).candles
      : asset.market === "crypto" ? await binance(asset) : await twelveData(asset);
  } catch (e) { console.log(pad(asset.name, 16) + "skipped: " + e.message); continue; }
  const cells = modes.map((m) => {
    const r = Engine.backtest(asset, candles, style, m);
    Object.assign(totals[m], { n: totals[m].n + r.trades, w: totals[m].w + r.wins, R: totals[m].R + r.totalR });
    return lpad(`${lpad(r.trades, 6)}  ${lpad(r.trades ? Math.round(r.winRate * 100) + "%" : "-", 4)}  ${lpad((r.totalR >= 0 ? "+" : "") + r.totalR.toFixed(1) + "R", 7)}`, 26);
  });
  const span = `${new Date(candles[0].t).toISOString().slice(0, 10)} → ${new Date(candles[candles.length - 1].t).toISOString().slice(0, 10)}`;
  console.log(pad(asset.name, 16) + cells.join("") + "   " + span);
}
console.log(pad("TOTAL", 16) + modes.map((m) => {
  const t = totals[m];
  return lpad(`${lpad(t.n, 6)}  ${lpad(t.n ? Math.round((t.w / t.n) * 100) + "%" : "-", 4)}  ${lpad((t.R >= 0 ? "+" : "") + t.R.toFixed(1) + "R", 7)}`, 26);
}).join(""));
console.log(`\n"R" = the amount risked on one trade (+10R with $20 risk per trade = +$200).`);
console.log("Ignores spreads, fees and slippage. Past results don't guarantee future ones.\n");
