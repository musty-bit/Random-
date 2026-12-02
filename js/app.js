// SignalPilot – UI and app state.
(() => {
  const STORE = "signalpilot.v1";
  const DEFAULT = {
    onboarded: false,
    mode: "balanced",
    profile: {
      name: "", markets: ["forex", "crypto", "stocks"], platforms: [], currency: "USD", balance: 1000,
      leverage: 1, sizing: "risk", fixedAmount: 0, styles: ["short"], experience: "beginner", apiKey: "",
    },
    favourites: [],
    cardStyle: {},
    history: [],
    last: {},
    notify: false,
    telegram: null, // { id, connected, synced }
  };

  let state = load();
  const results = new Map(); // "id|style" -> { sig, data }
  let marketFilter = "all";
  let refreshTimer = null;
  let detailKey = null;
  let detailOverride = {};
  let detailPlatform = null;
  let newsEvents = []; // high-impact economic events (from the server, if hosted with one)

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STAR = `<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`;
  const CHEV = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>`;

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const s = JSON.parse(raw);
        return { ...DEFAULT, ...s, profile: { ...DEFAULT.profile, ...(s.profile || {}) } };
      }
    } catch (e) { /* storage unavailable */ }
    return structuredClone(DEFAULT);
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
    queueTelegramSync();
  }

  const MARKET_NAME = { forex: "Forex", crypto: "Crypto", stocks: "Stocks" };
  const sizeText = (sz) => (sz.unitLabel === "lots" ? `${sz.lots.toFixed(2)} lots` : `${sz.units} ${sz.unitLabel}`);
  const logo = (a, cls = "") => `<img class="logo ${cls}" src="assets/logos/${a.id}.svg" alt="" loading="lazy" width="36" height="36">`;
  const actionWord = (sig) => (sig.action === "BUY" ? "Buy" : sig.action === "SELL" ? "Sell" : "Wait");

  // ------------------------------------------------------------------
  // Market context (sessions, open/closed)
  // ------------------------------------------------------------------
  function tzNow(tz) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23" })
      .formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return { h: +get("hour") + +get("minute") / 60, wd: get("weekday") };
  }
  function context() {
    const ny = tzNow("America/New_York"), ldn = tzNow("Europe/London"), tky = tzNow("Asia/Tokyo"), syd = tzNow("Australia/Sydney");
    const weekend = ny.wd === "Sat" || (ny.wd === "Sun" && ny.h < 17) || (ny.wd === "Fri" && ny.h >= 17);
    const inS = (t, a, b) => !weekend && t.h >= a && t.h < b;
    const sessions = [];
    if (inS(syd, 7, 16)) sessions.push("Sydney");
    if (inS(tky, 9, 18)) sessions.push("Tokyo");
    if (inS(ldn, 8, 17)) sessions.push("London");
    if (inS(ny, 8, 17)) sessions.push("New York");
    const stocksOpen = !["Sat", "Sun"].includes(ny.wd) && ny.h >= 9.5 && ny.h < 16;
    const overlap = sessions.includes("London") && sessions.includes("New York");
    return { forexOpen: !weekend, sessions, overlap, stocksOpen, cryptoWeekend: ["Sat", "Sun"].includes(ny.wd) };
  }
  function contextAdvice(market, styleKey) {
    const c = context();
    if (market === "forex") {
      if (!c.forexOpen) return "Forex is closed for the weekend. These levels use Friday's close, so check again when it reopens on Sunday evening (New York time).";
      if (styleKey === "scalp" && !c.sessions.includes("London") && !c.sessions.includes("New York"))
        return `Only the ${c.sessions.join(" & ") || "quiet"} session is open, so spreads are wider and moves smaller. Scalping works best during London and New York hours.`;
      if (c.overlap) return "London and New York are both open. This is the busiest, most liquid time of the day.";
      return `Open now: ${c.sessions.join(", ") || "no major session"}.`;
    }
    if (market === "stocks") {
      if (!c.stocksOpen) return "The US stock market is closed (it's open 9:30–16:00 New York time). You can place a limit order for the open.";
      return "The US market is open. Avoid entering in the first 15 minutes after the open, when prices jump around the most.";
    }
    if (c.cryptoWeekend) return "Crypto trades all weekend, but with fewer traders, so sudden spikes are more likely. Keep sizes small.";
    return "Crypto trades 24/7. The biggest moves usually happen while US markets are open.";
  }
  function contextLine() {
    const c = context();
    const bits = [];
    if (state.profile.markets.includes("forex")) bits.push(c.forexOpen ? `${c.sessions.length ? c.sessions.join(" + ") : "Forex"} session open` : "Forex closed");
    if (state.profile.markets.includes("stocks")) bits.push(c.stocksOpen ? "US stocks open" : "US stocks closed");
    return bits.join(" · ");
  }

  // ------------------------------------------------------------------
  // Tabs / mode
  // ------------------------------------------------------------------
  const TAB_ORDER = ["signals", "desk", "markets", "history", "profile"];
  let currentTab = "signals";
  function switchTab(t, opts = {}) {
    const from = TAB_ORDER.indexOf(currentTab), to = TAB_ORDER.indexOf(t);
    document.querySelector("main").dataset.dir = to >= from ? "fwd" : "back";
    currentTab = t;
    $$(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
    $$(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + t));
    moveNavIndicator();
    if (t === "signals") staggerCards();
    if (t === "desk") Desk.show(opts.id, opts.style);
    if (t === "history") { renderBacktestCard(); renderHistory(); }
    if (t === "profile") { renderTelegramCard(); renderProfile(); }
    if (t === "markets") renderMarkets();
    window.scrollTo(0, 0);
  }
  // Cards rise in one after another when the Signals page is entered.
  function staggerCards() {
    const list = $("#signalList");
    list.classList.remove("enter"); void list.offsetWidth; list.classList.add("enter");
    clearTimeout(staggerCards.t);
    staggerCards.t = setTimeout(() => list.classList.remove("enter"), 900);
  }
  // A pill that slides under the selected tab.
  function moveNavIndicator() {
    const ind = $(".nav-ind"), btn = $(".nav button.active");
    if (!ind || !btn || !btn.offsetWidth) return;
    ind.style.width = btn.offsetWidth + "px";
    ind.style.height = btn.offsetHeight + "px";
    ind.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    requestAnimationFrame(() => ind.classList.add("ready"));
  }
  // Same idea for segmented controls (Safe/Balanced/Risky, styles, filters).
  function slideSeg(seg) {
    if (!seg) return;
    let ind = seg.querySelector(":scope > .seg-ind");
    if (!ind) { ind = document.createElement("span"); ind.className = "seg-ind"; ind.setAttribute("aria-hidden", "true"); seg.prepend(ind); seg.classList.add("slide"); }
    const on = seg.querySelector("button.on");
    if (!on || !on.offsetWidth) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = on.offsetWidth + "px";
    ind.style.height = on.offsetHeight + "px";
    ind.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    seg.dataset.on = on.dataset.mode || on.dataset.style || on.dataset.f || on.dataset.t || on.dataset.dstyle || "";
    requestAnimationFrame(() => ind.classList.add("ready"));
  }
  function renderMode() {
    $$(".mode-switch button").forEach((b) => {
      b.classList.toggle("on", b.dataset.mode === state.mode);
      b.setAttribute("aria-checked", b.dataset.mode === state.mode);
    });
    slideSeg($(".mode-switch"));
  }
  function setMode(m) {
    if (m === state.mode) return;
    state.mode = m; save(); renderMode();
    reanalyzeAll();
    Desk.refresh();
    const d = { safe: "Fewer signals, only the strongest setups.", balanced: "A mix of safety and opportunity.", risky: "More signals, bigger targets, more losses." }[m];
    toast(`<b>${MODES[m].label}</b>: ${MODES[m].riskPct}% risk per trade. ${d}`);
  }

  // ------------------------------------------------------------------
  // Signals
  // ------------------------------------------------------------------
  function styleFor(id) {
    const s = state.cardStyle[id];
    if (s && STYLES[s]) return s;
    return state.profile.styles[0] || "short";
  }
  const resultFor = (id) => results.get(`${id}|${styleFor(id)}`);

  // ------------------------------------------------------------------
  // Risk wallet: "this week I'm OK losing $X", split into chips.
  // Every trade is sized so that being stopped out costs exactly one chip.
  // ------------------------------------------------------------------
  function weekKey(d = new Date()) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // back to Monday
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }
  const walletOn = () => state.profile.sizing === "wallet" && state.wallet && +state.wallet.weekly > 0;
  function wallet() {
    if (!state.wallet) state.wallet = { weekly: 0, chips: 5, week: weekKey(), trades: [] };
    const w = state.wallet;
    if (!Array.isArray(w.trades)) w.trades = [];
    w.chips = Math.max(1, Math.min(20, Math.round(+w.chips || 5)));
    const wk = weekKey();
    if (w.week !== wk) {
      // New week: lost chips come back. Trades still running stay on the wallet.
      w.week = wk;
      w.trades = w.trades.filter((t) => t.status === "open" || t.status === "pending").map((t) => ({ ...t, week: wk }));
    }
    return w;
  }
  function walletStats() {
    const w = wallet();
    const chipValue = w.weekly / w.chips;
    const mine = w.trades.filter((t) => t.week === w.week);
    const lost = mine.filter((t) => t.status === "lost").length;
    const atRisk = w.trades.filter((t) => t.status === "open" || t.status === "pending").length;
    const left = Math.max(0, w.chips - lost - atRisk);
    const net = mine.reduce((sum, t) => sum + (t.status === "lost" ? -t.chipValue : t.status === "won" ? (t.R || 0) * t.chipValue : 0), 0);
    return { w, chipValue, lost, atRisk, left, net, list: w.trades };
  }
  const sizingProfile = (extra) => ({ ...state.profile, ...(walletOn() ? { riskAmount: wallet().weekly / wallet().chips } : {}), ...(extra || {}) });
  const sameTrade = (t, sig) => t.assetId === sig.asset.id && t.dir === sig.dir && Math.abs(t.entry - sig.entry) / sig.entry < 1e-6;
  function walletHas(sig) { return walletOn() && wallet().trades.some((t) => (t.status === "open" || t.status === "pending") && sameTrade(t, sig)); }

  function takeTrade(sig, lastBarTime) {
    if (!walletOn()) return false;
    const st = walletStats();
    if (walletHas(sig)) { toast("This trade is already on your wallet."); return false; }
    if (st.left <= 0) { toast("<b>No chips left this week.</b><br>Your wallet refills on Monday. Sitting out is part of the plan."); return false; }
    const lbt = lastBarTime != null ? lastBarTime : sig.lastBarTime;
    st.w.trades.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      assetId: sig.asset.id, styleKey: sig.styleKey, modeKey: sig.modeKey, action: sig.action, dir: sig.dir,
      entryType: sig.entryType, entry: sig.entry, sl: sig.sl, tps: sig.tps, lastBarTime: lbt,
      auto: typeof lbt === "number", at: Date.now(), status: sig.entryType === "limit" ? "pending" : "open",
      hit: 0, R: 0, chipValue: st.chipValue, week: st.w.week, source: sig.source || "bot",
    });
    save();
    toast(`<b>1 chip on ${esc(sig.asset.name)}.</b><br>${st.left - 1} chip${st.left - 1 === 1 ? "" : "s"} left this week.`, sig.action);
    renderWallet();
    return true;
  }
  function markTrade(id, status) {
    const t = wallet().trades.find((x) => x.id === id);
    if (!t) return;
    t.status = status; // "lost" (chip gone) or "closed" (chip back)
    t.manual = true;
    save(); renderWallet();
  }
  // Follow wallet trades on the same candles the bot uses.
  function evaluateWallet(asset, styleKey, candles) {
    if (!state.wallet || !state.wallet.trades) return;
    let changed = false;
    for (const t of state.wallet.trades) {
      if (t.assetId !== asset.id || t.styleKey !== styleKey || !t.auto) continue;
      if (t.status !== "open" && t.status !== "pending") continue;
      if (!candles.length || candles[0].t > t.lastBarTime) continue;
      const after = candles.filter((k) => k.t > t.lastBarTime);
      if (!after.length) continue;
      const res = Engine.simulate(t, after, STYLES[styleKey].expiryBars);
      const status = res.status === "loss" ? "lost" : res.status === "win" ? "won" : res.status === "expired" ? "expired" : res.status;
      if (status !== t.status || res.hit !== t.hit) { t.status = status; t.hit = res.hit; t.R = res.R; changed = true; }
    }
    if (changed) { save(); renderWallet(); }
  }

  function renderWallet() {
    const box = $("#walletBox");
    if (!box) return;
    if (!walletOn()) {
      if (state.walletPromoHidden || !state.favourites.length) { box.innerHTML = ""; return; }
      box.innerHTML = `<div class="wallet promo">
        <div class="w-top"><div><div class="w-title">Try the risk wallet</div>
          <div class="small muted">Pick how much you're OK losing this week. Every trade is sized to one chip, and the app stops you when they're gone.</div></div>
          <button class="text-btn" data-w-hide aria-label="Hide">✕</button></div>
        <div class="w-form">
          <label class="field">Weekly budget (${esc(state.profile.currency)})<input type="number" id="wWeekly" min="1" step="any" inputmode="decimal" value="${Math.max(5, Math.round((+state.profile.balance || 1000) * 0.025))}"></label>
          <label class="field">Chips<select id="wChips">${[3, 4, 5, 8, 10].map((n) => `<option${n === 5 ? " selected" : ""}>${n}</option>`).join("")}</select></label>
          <button class="btn" type="button" data-w-start>Start my wallet</button>
        </div></div>`;
      $("[data-w-hide]", box).onclick = () => { state.walletPromoHidden = true; save(); renderWallet(); };
      $("[data-w-start]", box).onclick = () => {
        const weekly = +$("#wWeekly").value;
        if (!(weekly > 0)) { $("#wWeekly").focus(); return; }
        state.wallet = { weekly, chips: +$("#wChips").value, week: weekKey(), trades: [] };
        state.profile.sizing = "wallet";
        save(); renderWallet(); renderSignals(); Desk.refresh();
        toast(`<b>Wallet started.</b><br>${state.wallet.chips} chips of ${money(weekly / state.wallet.chips, state.profile.currency)} this week.`);
      };
      return;
    }
    const st = walletStats();
    const ccy = state.profile.currency;
    const coins = [];
    for (let i = 0; i < st.w.chips; i++) coins.push(i < st.left ? "free" : i < st.left + st.atRisk ? "risk" : "lost");
    const open = box.querySelector(".w-list") && !box.querySelector(".w-list").hidden;
    const rows = st.list.map((t) => {
      const a = ASSET_BY_ID[t.assetId];
      const label = { open: "Running", pending: "Waiting to fill", won: t.hit ? `Hit target ${t.hit} · chip back` : "Closed in profit · chip back", lost: "Stopped out · chip used", expired: "Never filled · chip back", closed: "Closed · chip back" }[t.status] || t.status;
      const cls = { open: "open", pending: "open", won: "win", lost: "loss" }[t.status] || "expired";
      const live = t.status === "open" || t.status === "pending";
      return `<div class="w-row">${logo(a, "sm")}
        <span class="grow"><b>${esc(a.name)}</b> <span class="tag ${t.action}">${t.action}</span>
          <span class="small muted" style="display:block">${new Date(t.at).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} · at ${fmt(t.entry, a)} · ${money(t.chipValue, ccy)} at risk</span></span>
        <span class="end"><span class="status ${cls} small">${label}</span>
          ${live ? `<span class="w-acts"><button class="text-btn small" data-w-mark="${t.id}" data-s="lost">Stopped out</button><button class="text-btn small" data-w-mark="${t.id}" data-s="closed">Closed</button></span>` : ""}</span></div>`;
    }).join("");
    box.innerHTML = `<div class="wallet${st.left === 0 ? " empty-w" : ""}">
      <div class="w-top">
        <div><div class="w-title">Risk wallet</div><div class="small muted">This week · refills Monday</div></div>
        <div class="w-left"><b>${st.left}</b> of ${st.w.chips} chips left</div>
      </div>
      <div class="coins" role="img" aria-label="${st.left} chips free, ${st.atRisk} on trades, ${st.lost} lost">${coins.map((c, i) => `<i class="coin ${c}" style="--i:${i}"><span>${money(st.chipValue, ccy).replace(/\.00$/, "")}</span></i>`).join("")}</div>
      ${st.left === 0 ? `<p class="w-done">You're done for the week. Your wallet refills on Monday.</p>` : ""}
      <div class="w-foot small">
        <span>Each chip = <b>${money(st.chipValue, ccy)}</b> max loss</span>
        <span>${st.atRisk} on trades · ${st.lost} lost${st.net ? ` · net ≈ <b class="${st.net >= 0 ? "good" : "bad"}">${st.net >= 0 ? "+" : "−"}${money(Math.abs(st.net), ccy)}</b>` : ""}</span>
        ${st.list.length ? `<button class="text-btn small" data-w-more>${open ? "Hide trades" : `Trades (${st.list.length})`}</button>` : ""}
      </div>
      <div class="w-list"${open ? "" : " hidden"}>${rows}</div>
    </div>`;
    const more = $("[data-w-more]", box);
    if (more) more.onclick = () => { const l = $(".w-list", box); l.hidden = !l.hidden; more.textContent = l.hidden ? `Trades (${st.list.length})` : "Hide trades"; };
    box.querySelectorAll("[data-w-mark]").forEach((b) => (b.onclick = () => markTrade(b.dataset.wMark, b.dataset.s)));
  }

  // ------------------------------------------------------------------
  // Ghost trades (computed in the background, cached per candle set)
  // ------------------------------------------------------------------
  const ghostCache = new Map();
  const ghostKey = (a, styleKey, modeKey, dir, candles) => `${a.id}|${styleKey}|${modeKey}|${dir}|${candles.length}|${candles[candles.length - 1].t}`;
  function ghostsFor(a, candles, styleKey, modeKey, dir, { compute = true } = {}) {
    if (!candles || candles.length < 230 || !dir) return null;
    const k = ghostKey(a, styleKey, modeKey, dir, candles);
    if (!ghostCache.has(k) && compute) {
      if (ghostCache.size > 80) ghostCache.clear();
      ghostCache.set(k, Engine.ghosts(a, candles, styleKey, modeKey, dir));
    }
    return ghostCache.get(k) || null;
  }
  const dotsHTML = (g) => g.list.map((x) => `<i class="gd ${!x.done ? "run" : x.status === "expired" ? "exp" : x.hit >= 1 || x.R > 0 ? "win" : "loss"}"></i>`).join("");
  function cardGhostHTML(sig, data) {
    const g = ghostsFor(sig.asset, data.candles, sig.styleKey, sig.modeKey, sig.dir, { compute: false });
    if (!g) return `<span class="small muted gh-wait">Checking past setups…</span>`;
    if (g.total < 3) return `<span class="small muted">Few past setups to compare</span>`;
    return `<span class="gdots sm">${dotsHTML(g)}</span><span class="small"><b>${g.reached}/${g.total}</b> <span class="muted">past setups hit target</span></span>`;
  }
  let ghostQueue = null;
  function fillCardGhosts() {
    clearTimeout(ghostQueue);
    const todo = state.favourites.map(resultFor).filter((r) => r && r.sig.action !== "WAIT" &&
      !ghostsFor(r.sig.asset, r.data.candles, r.sig.styleKey, r.sig.modeKey, r.sig.dir, { compute: false }));
    if (!todo.length) return;
    ghostQueue = setTimeout(() => {
      const r = todo[0];
      ghostsFor(r.sig.asset, r.data.candles, r.sig.styleKey, r.sig.modeKey, r.sig.dir);
      const el = document.querySelector(`[data-gh="${r.sig.asset.id}"]`);
      if (el) el.innerHTML = cardGhostHTML(r.sig, r.data);
      fillCardGhosts();
    }, 40);
  }

  async function analyzeOne(id, styleKey) {
    const asset = ASSET_BY_ID[id];
    const data = await DataSource.candles(asset, STYLES[styleKey].tf, { apiKey: state.profile.apiKey });
    const sig = Engine.analyze(asset, data.candles, styleKey, state.mode, { events: newsEvents });
    const r = { sig, data };
    results.set(`${id}|${styleKey}`, r);
    evaluateHistory(asset, styleKey, data.candles);
    evaluateWallet(asset, styleKey, data.candles);
    if (state.favourites.includes(id)) track(sig, data);
    return r;
  }

  function reanalyzeAll() {
    for (const [k, r] of results) {
      results.set(k, { sig: Engine.analyze(r.sig.asset, r.data.candles, r.sig.styleKey, state.mode, { events: newsEvents }), data: r.data });
    }
    renderSignals();
    if (detailKey) renderDetail();
  }

  let refreshing = false;
  async function refreshAll() {
    if (refreshing) return;
    refreshing = true;
    $("#refreshBtn").classList.add("spin");
    renderSignals();
    newsEvents = await DataSource.calendar().catch(() => newsEvents);
    if (currentTab === "desk") Desk.refresh();
    const extra = state.wallet && state.wallet.trades ? state.wallet.trades
      .filter((t) => (t.status === "open" || t.status === "pending") && t.auto && !(state.favourites.includes(t.assetId) && styleFor(t.assetId) === t.styleKey))
      .map((t) => [t.assetId, t.styleKey]) : [];
    await Promise.all([
      ...state.favourites.map((id) => analyzeOne(id, styleFor(id)).then(renderSignals).catch((e) => console.warn(id, e))),
      ...extra.map(([id, st]) => analyzeOne(id, st).catch(() => {})),
    ]);
    refreshing = false;
    $("#refreshBtn").classList.remove("spin");
    renderSignals();
    scheduleRefresh();
  }
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    const usesScalp = state.favourites.some((id) => styleFor(id) === "scalp");
    refreshTimer = setTimeout(refreshAll, usesScalp ? 60e3 : 5 * 60e3);
  }

  function tradeCard(id) {
    const { sig, data } = resultFor(id);
    const a = sig.asset;
    const sz = Engine.size(sig, sizingProfile());
    const color = sig.action === "BUY" ? "var(--buy)" : "var(--sell)";
    return `<button class="sig-card ${sig.action}" data-open="${id}">
      <div class="sig-head">
        <div class="sig-id">${logo(a, "lg")}<div><div class="sig-name">${esc(a.name)}</div>
        <div class="sig-meta">${MARKET_NAME[a.market]} · ${STYLES[sig.styleKey].label}${sig.news && sig.news.length ? ` · <span style="color:var(--wait)">news ${esc(sig.news[0].when)}</span>` : ""}</div></div></div>
        <span class="tag ${sig.action}">${sig.action}</span>
      </div>
      <div class="sig-levels">
        <div><div class="k">${sig.entryType === "limit" ? "Limit at" : "Entry"}</div><div class="v entry">${fmt(sig.entry, a)}</div></div>
        <div><div class="k">Stop loss</div><div class="v stop">${fmt(sig.sl, a)}</div></div>
        <div><div class="k">Target</div><div class="v target">${fmt(sig.tps[0], a)}</div></div>
      </div>
      <div class="card-ghosts" data-gh="${id}">${cardGhostHTML(sig, data)}</div>
      <div class="sig-foot">
        <span><b>${sizeText(sz)}</b> · ${sz.wallet ? `1 chip${walletHas(sig) ? " · taken" : ""}` : `risk ${money(sz.risk, sz.ccy)}`}</span>
        <span class="meter"><i><span style="width:${sig.confidence}%;background:${color}"></span></i>${sig.confidence}%</span>
      </div>
    </button>`;
  }

  function watchRow(id) {
    const a = ASSET_BY_ID[id];
    const r = resultFor(id);
    const sub = !r ? "Analysing…" : `${r.sig.leaning ? `Leaning ${r.sig.leaning.toLowerCase()} · ` : ""}${r.sig.reason}`;
    return `<button class="row" data-open="${id}">
      ${logo(a)}
      <span class="grow"><span class="title">${esc(a.name)}</span><span class="sub" style="display:block">${esc(sub)}</span></span>
      <span class="end num">${r ? fmt(r.sig.ctx.price, a) : ""}</span>
      <span class="chev">${CHEV}</span>
    </button>`;
  }

  function renderSignals() {
    const list = $("#signalList");
    renderWallet();
    const h = new Date().getHours();
    const hello = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    $("#greeting").textContent = state.profile.name ? `${hello}, ${state.profile.name}` : "Your signals";

    if (!state.favourites.length) {
      $("#signalsSub").textContent = contextLine();
      $("#notice").innerHTML = "";
      list.innerHTML = `<div class="empty"><h3>No markets yet</h3>Pick the markets you trade and the bot will watch them for you.<br><button class="btn" data-goto="markets">Choose markets</button></div>`;
      $("[data-goto]", list).onclick = () => switchTab("markets");
      return;
    }

    const loaded = state.favourites.filter((id) => resultFor(id));
    const trades = loaded.filter((id) => resultFor(id).sig.action !== "WAIT")
      .sort((x, y) => resultFor(y).sig.confidence - resultFor(x).sig.confidence);
    const watching = state.favourites.filter((id) => !trades.includes(id));

    const n = trades.length;
    $("#signalsSub").textContent = (loaded.length ? `${n} trade${n === 1 ? "" : "s"} ready` : "Checking your markets…") +
      (contextLine() ? ` · ${contextLine()}` : "");

    // demo notice
    const demoMarkets = new Set(loaded.filter((id) => resultFor(id).data.source === "demo").map((id) => ASSET_BY_ID[id].market));
    if (demoMarkets.size) {
      const names = [...demoMarkets].map((m) => MARKET_NAME[m].toLowerCase());
      const what = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
      const fixable = [...demoMarkets].some((m) => m !== "crypto") && !state.profile.apiKey;
      $("#notice").innerHTML = `<div class="notice"><span>Prices for ${what} are <b>demo data</b>, not the real market. Don't trade from them.</span>${fixable ? `<button data-key>Get live prices</button>` : ""}</div>`;
      const k = $("[data-key]");
      if (k) k.onclick = () => { switchTab("profile"); setTimeout(() => $("#pf-apiKey")?.focus(), 60); };
    } else $("#notice").innerHTML = "";

    let html = "";
    if (tgAvailable() && !(state.telegram && state.telegram.connected) && !state.tgPromoHidden) {
      html += `<div class="notice tg"><span>Get these signals on <b>Telegram</b>, even when the app is closed.</span><span style="display:flex;gap:14px"><button data-tg-go>Connect</button><button data-tg-hide style="color:var(--muted);text-decoration:none">✕</button></span></div>`;
    }
    if (!loaded.length) {
      html = `<div class="cards">${state.favourites.slice(0, 3).map(() => `<div class="skeleton"></div>`).join("")}</div>`;
    } else {
      html += `<div class="section-title">Ready to trade · ${n}</div>`;
      html += n
        ? `<div class="cards">${trades.map(tradeCard).join("")}</div>`
        : `<div class="empty"><h3>Nothing worth trading right now</h3>None of your markets has a strong enough setup in <b>${MODES[state.mode].label}</b> mode. Waiting is fine. You'll get an alert when that changes.</div>`;
      if (watching.length) {
        html += `<div class="section-title">Watching · ${watching.length}</div><div class="list">${watching.map(watchRow).join("")}</div>`;
      }
    }
    list.innerHTML = html;
    fillCardGhosts();
    const go = $("[data-tg-go]", list), hide = $("[data-tg-hide]", list);
    if (go) go.onclick = () => switchTab("profile");
    if (hide) hide.onclick = () => { state.tgPromoHidden = true; save(); renderSignals(); };
  }

  // ------------------------------------------------------------------
  // Signal tracking, notifications, history
  // ------------------------------------------------------------------
  function track(sig, data) {
    const key = `${sig.asset.id}|${sig.styleKey}|${sig.modeKey}`;
    const prev = state.last[key];
    if (sig.action === "WAIT") { if (prev !== "WAIT") { state.last[key] = "WAIT"; save(); } return; }
    if (prev === sig.action) return;
    state.last[key] = sig.action;
    state.history.unshift({
      id: Date.now() + Math.random().toString(36).slice(2, 6),
      assetId: sig.asset.id, styleKey: sig.styleKey, modeKey: sig.modeKey, action: sig.action, dir: sig.dir,
      entryType: sig.entryType, entry: sig.entry, sl: sig.sl, tps: sig.tps, confidence: sig.confidence,
      at: Date.now(), lastBarTime: sig.lastBarTime, status: sig.entryType === "limit" ? "pending" : "open", hit: 0,
      demo: data.source === "demo",
    });
    state.history = state.history.slice(0, 300);
    save();
    if (prev !== undefined) notify(sig); // don't alert on the very first analysis
  }

  function notify(sig) {
    const a = sig.asset;
    const text = `${sig.action} ${a.name} at ${fmt(sig.entry, a)} · stop ${fmt(sig.sl, a)} · target ${fmt(sig.tps[0], a)}`;
    toast(`<b>New signal</b><br>${esc(text)}`, sig.action, () => openDetail(a.id, sig.styleKey));
    if (state.notify && "Notification" in window && Notification.permission === "granted") {
      try { new Notification(`SignalPilot: ${sig.action} ${a.name}`, { body: text }); } catch (e) { /* ignore */ }
    }
  }

  function evaluateHistory(asset, styleKey, candles) {
    let changed = false;
    const expiryBars = STYLES[styleKey].expiryBars;
    for (const h of state.history) {
      if (h.assetId !== asset.id || h.styleKey !== styleKey) continue;
      if (!["open", "pending"].includes(h.status)) continue;
      // Only judge with candles that start right after the signal (older ones may have scrolled out of the data).
      const after = candles.filter((k) => k.t > h.lastBarTime);
      if (!after.length || candles[0].t > h.lastBarTime) continue;
      const res = Engine.simulate(h, after, expiryBars);
      if (res.status !== h.status || res.hit !== h.hit) {
        h.status = res.status; h.hit = res.hit; h.R = res.R; h.timedOut = !!res.timedOut;
        changed = true;
      }
    }
    if (changed) save();
  }

  function renderHistory() {
    const H = state.history;
    const closed = H.filter((h) => h.status === "win" || h.status === "loss");
    const wins = closed.filter((h) => h.status === "win").length;
    const running = H.filter((h) => h.status === "open" || h.status === "pending").length;
    $("#historyStats").innerHTML = `
      <div class="stat"><small>Signals</small><b>${H.length}</b></div>
      <div class="stat"><small>Win rate</small><b>${closed.length ? Math.round((wins / closed.length) * 100) + "%" : "–"}</b></div>
      <div class="stat"><small>Running</small><b>${running}</b></div>`;
    if (!H.length) {
      $("#historyList").innerHTML = `<div class="empty"><h3>No signals yet</h3>Every BUY or SELL on your favourites will be saved here and checked against what the price did next.</div>`;
      return;
    }
    const label = (h) => ({
      open: h.hit ? `Running · target ${h.hit} hit` : "Running", pending: "Waiting to fill", expired: "Never filled",
      loss: h.timedOut ? "Closed at a loss" : "Stopped out", win: h.hit ? `Hit target ${h.hit}` : "Closed in profit",
    }[h.status]);
    const cls = { open: "open", pending: "open", expired: "expired", loss: "loss", win: "win" };
    $("#historyList").innerHTML = `<div class="list">${H.map((h) => {
      const a = ASSET_BY_ID[h.assetId];
      const d = new Date(h.at);
      return `<div class="row">
        ${logo(a)}
        <span class="grow"><span class="title">${esc(a.name)}</span> <span class="tag ${h.action}" style="margin-left:6px">${h.action}</span>
          <span class="sub" style="display:block">${d.toLocaleDateString([], { day: "numeric", month: "short" })} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${STYLES[h.styleKey].label} · at ${fmt(h.entry, a)}${h.demo ? " · demo" : ""}</span></span>
        <span class="end status ${cls[h.status]}">${label(h)}</span>
      </div>`;
    }).join("")}</div>`;
  }

  // ------------------------------------------------------------------
  // Detail view
  // ------------------------------------------------------------------
  async function openDetail(id, styleKey) {
    detailKey = { id, styleKey: styleKey || styleFor(id) };
    detailOverride = {};
    detailPlatform = null;
    clearTimeout(closeDetail.t);
    $("#detail").classList.remove("closing");
    $("#detail").hidden = false;
    $("#detail").scrollTop = 0;
    document.body.style.overflow = "hidden";
    setDetailHeader();
    if (!results.has(`${id}|${detailKey.styleKey}`)) {
      $("#detailBody").innerHTML = `<div class="skeleton"></div><div class="skeleton" style="height:280px"></div>`;
      try { await analyzeOne(id, detailKey.styleKey); } catch (e) { $("#detailBody").innerHTML = `<p>Couldn't load prices: ${esc(e.message)}</p>`; return; }
    }
    renderDetail();
  }
  function closeDetail() {
    if (!detailKey) return;
    const el = $("#detail");
    detailKey = null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("closing");
    closeDetail.t = setTimeout(() => {
      el.hidden = true;
      el.classList.remove("closing");
      document.body.style.overflow = "";
    }, reduce ? 0 : 220);
    renderSignals();
  }
  function setDetailHeader() {
    const a = ASSET_BY_ID[detailKey.id];
    const style = STYLES[detailKey.styleKey];
    $("#detailTitle").innerHTML = `<div class="sig-id">${logo(a, "sm")}<div><b>${esc(a.name)}</b><span>${MARKET_NAME[a.market]} · ${style.tfLabel} chart</span></div></div>`;
    $("#detailFav").classList.toggle("on", state.favourites.includes(a.id));
  }

  function renderDetail() {
    const { id, styleKey } = detailKey;
    const r = results.get(`${id}|${styleKey}`);
    if (!r) return;
    setDetailHeader();
    const { sig, data } = r;
    const a = sig.asset;
    const style = STYLES[styleKey];
    const mode = MODES[sig.modeKey];
    const profile = sizingProfile(detailOverride);
    const trade = sig.action !== "WAIT";
    const isFx = a.market === "forex";

    let html = `<div class="seg" id="dStyleSeg">${Object.entries(STYLES).map(([k, s]) =>
      `<button class="${k === styleKey ? "on" : ""}" data-dstyle="${k}">${s.label}</button>`).join("")}</div>`;

    // ---- Hero ----
    if (trade) {
      const title = sig.entryType === "limit" ? `${actionWord(sig)} at ${fmt(sig.entry, a)}` : `${actionWord(sig)} now`;
      html += `<div class="hero ${sig.action}">
        <div class="action">${title}</div>
        <div class="lead">${style.label} trade · hold ${style.hold}</div>
        ${sig.entryType === "limit" ? `<p class="small muted" style="margin-top:8px">Price has moved too far too fast. Place a limit order and let it come back to you. Don't chase it.</p>` : ""}
        <div class="facts">
          <span>Confidence<b>${sig.confidence}%</b></span>
          <span>Reward : risk<b>${sig.rr[1]} : 1</b></span>
          <span>Time to target<b>${sig.expectedTime}</b></span>
        </div>
      </div>`;
    } else {
      html += `<div class="hero WAIT">
        <div class="action">Wait</div>
        <div class="lead">${esc(sig.reason)}${sig.leaning ? ` · leaning ${sig.leaning.toLowerCase()}` : ""}</div>
        <ul>${sig.blockers.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <p class="small muted" style="margin-top:10px">No trade is better than a bad trade. ${state.favourites.includes(id) ? "You'll get an alert when this changes." : "Star this market to get an alert when it changes."}</p>
      </div>`;
    }
    if (sig.news && sig.news.length && !(sig.reason === "Big news coming")) {
      html += `<div class="notice" style="margin:0"><span><b>High-impact news:</b> ${sig.news.slice(0, 2).map((n) => `${esc(n.currency)} ${esc(n.title)} ${esc(n.when)}`).join(" · ")}. Prices can jump past a stop loss around big news. Consider waiting until it's out, or trading smaller.</span></div>`;
    }
    if (data.source === "demo") html += `<div class="notice" style="margin:0"><span>These are <b>demo prices</b>, not the real market. Don't trade from this signal.</span></div>`;

    // ---- Levels ----
    let sz;
    if (trade) {
      sz = Engine.size(sig, profile);
      const dist = (p) => isFx ? `${(Math.abs(p - sig.entry) / a.pip).toFixed(1)} pips` : `${((Math.abs(p - sig.entry) / sig.entry) * 100).toFixed(2)}%`;
      const row = (color, name, sub, price, pl, plColor) => `<div class="lv">
        <span class="bar" style="background:${color}"></span>
        <span class="name">${name}<small>${sub}</small></span>
        <span class="price">${fmt(price, a)}</span>
        <span class="pl" style="color:${plColor || "var(--muted)"}">${pl}</span></div>`;
      html += `<div class="card"><h3>Levels</h3><div class="levels">
        ${row("var(--entry)", sig.entryType === "limit" ? "Entry (limit order)" : "Entry", sig.entryType === "limit" ? `cancel if not filled in ${sig.expiry}` : "market price", sig.entry, "")}
        ${row("var(--sell)", "Stop loss", dist(sig.sl), sig.sl, `−${money(sz.risk, sz.ccy)}`, "var(--sell)")}
        ${sig.tps.map((tp, i) => row("var(--buy)", `Target ${i + 1}`, `${dist(tp)} · close ${mode.split[i]}%`, tp, `+${money((sz.profits[i] * mode.split[i]) / 100, sz.ccy)}`, "var(--buy)")).join("")}
      </div></div>`;
    }

    const gh = trade ? ghostsFor(a, data.candles, styleKey, sig.modeKey, sig.dir, { compute: false }) : null;
    if (trade && !gh && data.candles.length >= 230) {
      const key = `${id}|${styleKey}`;
      setTimeout(() => {
        ghostsFor(a, data.candles, styleKey, sig.modeKey, sig.dir);
        if (detailKey && `${detailKey.id}|${detailKey.styleKey}` === key) {
          const y = $("#detail").scrollTop; renderDetail(); $("#detail").scrollTop = y;
        }
      }, 60);
    }
    html += `<div class="chart-wrap"><div class="cbox"><svg id="dChart" class="pchart" role="img" aria-label="Price chart"></svg><p class="cread" id="dRead"></p></div>
      <button class="desk-link" type="button" data-to-desk><span><b>Open in Desk</b><span class="small muted">Indicators, your own plan, ask Claude</span></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></div>`;
    if (trade) {
      html += gh ? Chart.ghostCard(gh, sig, { demo: data.source === "demo", riskMoney: riskPerTrade(sig.modeKey), money: (v) => money(v, state.profile.currency) })
        : data.candles.length >= 230 ? `<div class="card ghost-card"><h3 class="ghost-h">${Chart.GHOST_ICON}Ghost trades</h3><p class="small muted">Replaying past setups…</p></div>` : "";
    }

    if (trade) {
      // ---- Order size ----
      const sub = isFx ? `${sz.units.toLocaleString()} ${a.base === "XAU" ? "oz" : "units"} · ${money(sz.pipValue, sz.ccy)} per pip` : `worth ${money(sz.notional, sz.ccy)}`;
      html += `<div class="card"><h3>Your order</h3>
        <div class="size-big">${sizeText(sz)}</div>
        <div class="muted small">${sub}</div>
        <div class="kv">
          <div><small>${sz.wallet ? "Max loss · 1 chip" : "Max loss"}</small><b style="color:var(--sell)">−${money(sz.risk, sz.ccy)}</b></div>
          <div><small>Of account</small><b>${sz.riskPctReal.toFixed(1)}%</b></div>
          <div><small>Margin</small><b>${money(sz.margin, sz.ccy)}</b></div>
        </div>
        ${sz.warnings.map((w) => `<div class="warn">${esc(w)}</div>`).join("")}
        ${takeButtonHTML(sig)}
      </div>`;

      // ---- Steps ----
      const plan = Platforms.steps(sig, sz, { ...profile, platforms: detailPlatform ? [detailPlatform] : profile.platforms });
      const currentPid = detailPlatform || Platforms.forMarket(profile, a.market);
      const compatible = Object.entries(PLATFORMS).filter(([, p]) => p.markets.includes(a.market));
      html += `<div class="card"><h3>How to place it</h3>
        <select class="select" data-dplatform aria-label="Platform">${compatible.map(([pid, p]) => `<option value="${pid}" ${pid === currentPid ? "selected" : ""}>On ${p.name}</option>`).join("")}</select>
        <ol class="steps">${plan.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
        ${plan.notes.map((n) => `<p class="note">${n}</p>`).join("")}
      </div>`;

      // ---- Accordions ----
      html += `<details class="acc"><summary>Managing the trade</summary><div class="acc-body"><ul>${Platforms.management(sig).map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div></details>`;
    }

    html += `<details class="acc" data-bt><summary>Past results on this chart</summary><div class="acc-body" id="btBody">Working…</div></details>`;
    html += `<details class="acc"><summary>Why the bot says this</summary><div class="acc-body">
      ${sig.factors.map((f) => {
        const c = f.pts > 0 ? "pos" : f.pts < 0 ? "neg" : "zero";
        return `<div class="factor"><span class="pt ${c}">${f.pts > 0 ? "+" : ""}${f.pts || "·"}</span><span>${esc(f.text)}</span></div>`;
      }).join("")}
      <p class="small" style="margin-top:10px;color:var(--faint)">Score ${sig.ctx.score.toFixed(0)} on a scale from −100 (strong sell) to +100 (strong buy).</p>
    </div></details>`;

    if (trade) {
      html += `<details class="acc" data-adjust><summary>Change the size</summary><div class="acc-body">
        <div class="fields">
          <label class="field">Account balance (${esc(profile.currency)})<input type="number" min="0" step="any" data-ov="balance" value="${+profile.balance}"></label>
          <label class="field">Leverage<input type="number" min="1" step="1" data-ov="leverage" value="${+profile.leverage || 1}"></label>
          <label class="field">Sizing method<select data-ov="sizing">
            <option value="risk" ${profile.sizing !== "fixed" ? "selected" : ""}>By risk % (recommended)</option>
            <option value="fixed" ${profile.sizing === "fixed" ? "selected" : ""}>Fixed amount per trade</option></select></label>
          ${profile.sizing === "fixed"
            ? `<label class="field">Amount to put in (${esc(profile.currency)})<input type="number" min="0" step="any" data-ov="fixedAmount" value="${+profile.fixedAmount || ""}"></label>`
            : `<label class="field">Risk per trade (%)<input type="number" min="0.1" max="10" step="0.1" data-ov="riskOverride" value="${profile.riskOverride || mode.riskPct}"></label>`}
        </div>
        <p class="small" style="margin-top:10px">These changes only apply to this trade. To change your defaults, go to Profile.</p>
      </div></details>`;
    }

    html += `<details class="acc"><summary>Market notes</summary><div class="acc-body">
      <p>${esc(contextAdvice(a.market, styleKey))}</p>
      <p style="margin-top:8px">The bot reads charts only. It doesn't see news, earnings or central-bank decisions, so check an economic calendar before you trade.</p>
      ${state.profile.experience === "beginner" ? `<ul style="margin-top:10px">
        <li><b>Stop loss</b>: the price where your trade closes automatically to limit your loss.</li>
        <li><b>Target (take profit)</b>: the price where you lock in profit. Closing in parts at targets 1, 2 and 3 locks in some profit early.</li>
        <li><b>Pip</b>: the 4th decimal on most forex pairs (2nd on JPY pairs). MetaTrader shows 10 <b>points</b> per pip.</li>
        <li><b>Lot</b>: forex trade size. 1.00 = standard, 0.10 = mini, 0.01 = micro.</li>
        <li><b>Limit order</b>: only fills at your price or better.</li></ul>` : ""}
    </div></details>`;

    $("#detailBody").innerHTML = html;
    slideSeg($("#dStyleSeg"));
    const drawD = () => { const c = $("#dChart"); if (c) Chart.render(c, { candles: data.candles, asset: a, sig, settings: state.chart, readout: $("#dRead"), ghosts: gh }); };
    const tk = $("[data-take]");
    if (tk) tk.onclick = () => { if (takeTrade(sig)) { const y = $("#detail").scrollTop; renderDetail(); $("#detail").scrollTop = y; } };
    requestAnimationFrame(drawD);
    Chart.watch($("#dChart"), drawD);
    $("[data-to-desk]").onclick = () => { const k = { ...detailKey }; closeDetail(); switchTab("desk", { id: k.id, style: k.styleKey }); };

    // events
    $$("[data-dstyle]").forEach((b) => (b.onclick = async () => {
      detailKey.styleKey = b.dataset.dstyle;
      if (state.favourites.includes(id)) { state.cardStyle[id] = b.dataset.dstyle; save(); }
      if (!results.has(`${id}|${detailKey.styleKey}`)) {
        $("#detailBody").style.opacity = 0.5;
        try { await analyzeOne(id, detailKey.styleKey); } finally { $("#detailBody").style.opacity = 1; }
      }
      renderDetail();
    }));
    $$("[data-ov]").forEach((inp) => (inp.onchange = () => {
      detailOverride[inp.dataset.ov] = inp.tagName === "SELECT" ? inp.value : +inp.value;
      const y = $("#detail").scrollTop;
      renderDetail();
      $("[data-adjust]").open = true;
      $("#detail").scrollTop = y;
    }));
    const bt = $("[data-bt]");
    if (bt) bt.ontoggle = () => {
      if (!bt.open || bt.dataset.done) return;
      bt.dataset.done = "1";
      setTimeout(() => {
        const res = Engine.backtest(a, data.candles, styleKey, sig.modeKey);
        $("#btBody").innerHTML = backtestHTML(res, a, styleKey, sig.modeKey, data);
      }, 30);
    };
    const pSel = $("[data-dplatform]");
    if (pSel) pSel.onchange = () => { detailPlatform = pSel.value; const y = $("#detail").scrollTop; renderDetail(); $("#detail").scrollTop = y; };
  }

  // ------------------------------------------------------------------
  // Backtests ("how would the bot have done on past prices?")
  // ------------------------------------------------------------------
  const fmtR = (r) => (Math.abs(r) < 0.05 ? "0.0R" : `${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(1)}R`);
  const rColor = (r) => (r >= 0.05 ? "var(--buy)" : r <= -0.05 ? "var(--sell)" : "var(--muted)");
  const riskPerTrade = (modeKey) => (walletOn() ? wallet().weekly / wallet().chips : (+state.profile.balance * MODES[modeKey].riskPct) / 100);
  function takeButtonHTML(sig) {
    if (!walletOn()) return "";
    const st = walletStats();
    if (walletHas(sig)) return `<div class="take-row"><span class="taken">On your wallet · 1 chip at risk</span></div>`;
    if (st.left <= 0) return `<div class="take-row"><button class="btn" type="button" disabled>No chips left this week</button><span class="small muted">Your wallet refills on Monday.</span></div>`;
    return `<div class="take-row"><button class="btn" type="button" data-take>Take this trade · use 1 chip</button>
      <span class="small muted">Tap after you've placed it, so the wallet can follow it. ${st.left} of ${st.w.chips} chips left.</span></div>`;
  }
  const shortDate = (t) => {
    const d = new Date(t);
    return d.toLocaleDateString([], d.getFullYear() === new Date().getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  };

  function backtestHTML(res, a, styleKey, modeKey, data) {
    if (data.source === "demo") {
      return `<p>This chart is using <b>demo prices</b>, so a test on it means nothing. It works once live prices are on.</p>`;
    }
    if (!res.trades) {
      return `<p>No ${MODES[modeKey].label} signals between ${shortDate(res.from)} and ${shortDate(res.to)} on the ${STYLES[styleKey].tfLabel} chart. Try another mode or style.</p>`;
    }
    const money1 = riskPerTrade(modeKey);
    const last = res.list.slice(-5).reverse();
    return `<p>The bot replayed ${esc(a.name)} on the ${STYLES[styleKey].tfLabel} chart from <b>${shortDate(res.from)}</b> to <b>${shortDate(res.to)}</b> in ${MODES[modeKey].label} mode, following its own plan:</p>
      <div class="kv" style="margin-top:12px">
        <div><small>Trades</small><b>${res.trades}</b></div>
        <div><small>Winners</small><b>${Math.round(res.winRate * 100)}%</b></div>
        <div><small>Result</small><b style="color:${rColor(res.totalR)}">${fmtR(res.totalR)}</b></div>
      </div>
      <p style="margin-top:12px">At your current risk (${money(money1, state.profile.currency)} per trade) that's about <b style="color:${rColor(res.totalR)}">${res.totalR >= 0 ? "+" : "−"}${money(Math.abs(res.totalR * money1), state.profile.currency)}</b>.</p>
      <ul style="margin-top:10px">${last.map((t) => `<li>${shortDate(t.t)} · ${t.action} · <span style="color:${rColor(t.R)}">${fmtR(t.R)}</span>${t.hit ? ` (target ${t.hit})` : t.timedOut ? " (closed at time limit)" : " (stop loss)"}</li>`).join("")}</ul>
      <p class="small" style="margin-top:10px;color:var(--faint)">"R" is what you risk on one trade: +2R means twice your risk. This is a small sample, it ignores spreads and fees, and past results don't guarantee future ones.</p>`;
  }

  async function runBacktestAll() {
    const out = $("#btOut");
    const btn = $("#runBt");
    btn.disabled = true;
    btn.textContent = "Testing…";
    let totalR = 0, trades = 0, wins = 0, demoCount = 0;
    const rows = [];
    out.innerHTML = `<div class="list" style="margin-top:14px" id="btList"></div><div id="btTotal"></div>`;
    for (const id of state.favourites) {
      const a = ASSET_BY_ID[id];
      const st = styleFor(id);
      let data;
      try { data = await DataSource.candles(a, STYLES[st].tf, { apiKey: state.profile.apiKey }); } catch (e) { continue; }
      await new Promise((r) => setTimeout(r, 0));
      const res = Engine.backtest(a, data.candles, st, state.mode);
      const demo = data.source === "demo";
      if (demo) demoCount++;
      else { totalR += res.totalR; trades += res.trades; wins += res.wins; }
      rows.push(`<div class="row">${logo(a)}
        <span class="grow"><span class="title">${esc(a.name)}</span>
          <span class="sub" style="display:block">${demo ? "demo prices · ignore" : `${res.trades} trade${res.trades === 1 ? "" : "s"} · ${res.trades ? Math.round(res.winRate * 100) : 0}% winners · ${STYLES[st].label}`}</span></span>
        <span class="end num" style="color:${demo ? "var(--faint)" : rColor(res.totalR)};font-weight:650">${res.trades ? fmtR(res.totalR) : "–"}</span></div>`);
      $("#btList").innerHTML = rows.join("");
    }
    const m = riskPerTrade(state.mode);
    $("#btTotal").innerHTML = trades
      ? `<div class="kv" style="margin-top:14px">
          <div><small>Trades</small><b>${trades}</b></div>
          <div><small>Winners</small><b>${Math.round((wins / trades) * 100)}%</b></div>
          <div><small>Result</small><b style="color:${rColor(totalR)}">${fmtR(totalR)} ≈ ${totalR >= 0 ? "+" : "−"}${money(Math.abs(totalR * m), state.profile.currency)}</b></div>
        </div>`
      : `<p class="small muted" style="margin-top:12px">${demoCount ? "All your markets are on demo prices, so there's nothing real to test yet. This works once live prices are on." : "No signals in this period."}</p>`;
    btn.disabled = false;
    btn.textContent = "Run again";
  }

  function renderBacktestCard() {
    $("#backtestBox").innerHTML = `<div class="card" style="margin-bottom:20px">
      <h3>Test the bot on past prices</h3>
      <p class="small muted" style="margin:-6px 0 14px">Replays the bot on the recent price history of your favourite markets in <b>${MODES[state.mode].label}</b> mode, as if it had been running then. Uses your risk of ${money(riskPerTrade(state.mode), state.profile.currency)} per trade.</p>
      <button class="btn" id="runBt"${state.favourites.length ? "" : " disabled"}>Run test</button>
      <div id="btOut"></div>
    </div>`;
    $("#runBt").onclick = runBacktestAll;
  }

  // ------------------------------------------------------------------
  // Markets
  // ------------------------------------------------------------------
  function toggleFav(id) {
    const i = state.favourites.indexOf(id);
    if (i >= 0) state.favourites.splice(i, 1);
    else {
      state.favourites.push(id);
      analyzeOne(id, styleFor(id)).then(renderSignals).catch(() => {});
    }
    save();
    renderSignals();
    renderMarkets();
  }

  function renderMarkets() {
    const q = ($("#marketSearch").value || "").toLowerCase().trim();
    const groups = ["forex", "crypto", "stocks"].filter((m) => marketFilter === "all" || m === marketFilter);
    let html = "";
    for (const m of groups) {
      const list = ASSETS.filter((a) => a.market === m && (!q || a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)));
      if (!list.length) continue;
      html += `<div class="section-title">${MARKET_NAME[m]}</div><div class="list">${list.map((a) => {
        const fav = state.favourites.includes(a.id);
        return `<div class="row clickable" data-analyze="${a.id}" style="cursor:pointer">
          ${logo(a)}
          <span class="grow"><span class="title">${esc(a.name)}</span><span class="sub" style="display:block">${a.market === "crypto" ? a.ticker + " / USDT" : a.market === "forex" ? "Currency pair" : a.id}</span></span>
          <button class="star-btn ${fav ? "on" : ""}" data-fav="${a.id}" aria-label="${fav ? "Remove from" : "Add to"} favourites">${STAR}</button>
        </div>`;
      }).join("")}</div>`;
    }
    $("#marketList").innerHTML = html || `<div class="empty">No markets match “${esc(q)}”.</div>`;
  }

  // ------------------------------------------------------------------
  // Profile
  // ------------------------------------------------------------------
  const CURRENCIES = ["USD", "EUR", "GBP", "AED", "SAR", "KWD", "CAD", "AUD", "CHF", "JPY", "TRY", "INR"];
  const LEVERAGES = [1, 2, 5, 10, 20, 30, 50, 100, 200, 500];

  function renderProfile() {
    const p = state.profile;
    const check = (name, value, label, on) => `<label class="check"><input type="checkbox" name="${name}" value="${value}" ${on ? "checked" : ""}><span>${label}</span></label>`;
    $("#profileForm").innerHTML = `
      <div class="form-card"><h3>Account</h3><p>Used to work out how big each trade should be.</p>
        <div class="fields">
          <label class="field">Balance<input type="number" name="balance" min="0" step="any" value="${+p.balance}"></label>
          <label class="field">Currency<select name="currency">${CURRENCIES.map((c) => `<option ${p.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
          <label class="field">Leverage<select name="leverage">${LEVERAGES.map((l) => `<option value="${l}" ${+p.leverage === l ? "selected" : ""}>${l === 1 ? "None" : "1:" + l}</option>`).join("")}</select></label>
          <label class="field">Sizing<select name="sizing">
            <option value="wallet" ${p.sizing === "wallet" ? "selected" : ""}>Risk wallet</option>
            <option value="risk" ${p.sizing === "risk" || !p.sizing ? "selected" : ""}>Automatic (% per trade)</option>
            <option value="fixed" ${p.sizing === "fixed" ? "selected" : ""}>Fixed amount</option></select></label>
        </div>
        <div class="fields">
          <label class="field">Weekly budget (risk wallet)<input type="number" name="walletWeekly" min="0" step="any" value="${state.wallet && state.wallet.weekly ? +state.wallet.weekly : ""}" placeholder="e.g. 50"></label>
          <label class="field">Chips per week<select name="walletChips">${[3, 4, 5, 8, 10].map((n) => `<option ${(state.wallet ? +state.wallet.chips : 5) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        </div>
        <div class="fields"><label class="field">Amount per trade (if sizing is fixed)<input type="number" name="fixedAmount" min="0" step="any" value="${+p.fixedAmount || ""}" placeholder="e.g. 100"></label></div>
      </div>
      <div class="form-card"><h3>What you trade</h3><p>Markets and how long you like to hold a trade.</p>
        <div class="checks">${["forex", "crypto", "stocks"].map((m) => check("markets", m, MARKET_NAME[m], p.markets.includes(m))).join("")}</div>
        <div class="checks" style="margin-top:12px">${Object.entries(STYLES).map(([k, s]) => check("styles", k, `${s.label} · ${s.hold}`, p.styles.includes(k))).join("")}</div>
      </div>
      <div class="form-card"><h3>Your platforms</h3><p>Instructions are written for these apps.</p>
        <div class="checks">${Object.entries(PLATFORMS).map(([k, pl]) => check("platforms", k, pl.name, p.platforms.includes(k))).join("")}</div>
      </div>
      <div class="form-card"><h3>Live prices</h3><p>${DataSource.liveForexStocks()
        ? "Live forex, stock and crypto prices are provided by this site. You don't need a key."
        : `Crypto prices are already live. For live forex and stock prices, get a free key from <a href="https://twelvedata.com/register" target="_blank" rel="noopener">twelvedata.com</a> and paste it here. It's only stored in this browser.`}</p>
        <label class="field">Twelve Data API key<input id="pf-apiKey" name="apiKey" type="password" autocomplete="off" value="${esc(p.apiKey)}" placeholder="Paste your key"></label>
      </div>
      <div class="form-card"><h3>About you</h3><p>Beginners get extra explanations.</p>
        <div class="fields">
          <label class="field">Name<input name="name" value="${esc(p.name)}" placeholder="Optional"></label>
          <label class="field">Experience<select name="experience">${["beginner", "intermediate", "advanced"].map((e) => `<option ${p.experience === e ? "selected" : ""} value="${e}">${e[0].toUpperCase() + e.slice(1)}</option>`).join("")}</select></label>
        </div>
        <div class="checks" style="margin-top:14px">${check("notify", "1", "Notify me about new signals", state.notify)}</div>
      </div>
      <div class="form-actions">
        <span><button type="button" class="text-btn" id="redoOnboarding">Redo setup questions</button><button type="button" class="text-btn" id="resetAll">Reset everything</button></span>
        <button type="submit" class="btn">Save</button>
      </div>`;
    $("#redoOnboarding").onclick = startOnboarding;
    $("#resetAll").onclick = () => {
      if (!confirm("Delete your profile, favourites and history from this browser?")) return;
      try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
      location.reload();
    };
  }

  function saveProfile(e) {
    e.preventDefault();
    const fd = new FormData($("#profileForm"));
    const p = state.profile;
    const oldKey = p.apiKey;
    p.name = (fd.get("name") || "").trim().slice(0, 40);
    p.experience = fd.get("experience");
    p.balance = Math.max(0, +fd.get("balance") || 0);
    p.currency = fd.get("currency");
    p.leverage = +fd.get("leverage") || 1;
    p.sizing = fd.get("sizing");
    p.fixedAmount = +fd.get("fixedAmount") || 0;
    const wWeekly = +fd.get("walletWeekly") || 0;
    if (p.sizing === "wallet" || wWeekly > 0) {
      const w = wallet();
      w.weekly = wWeekly || w.weekly;
      w.chips = +fd.get("walletChips") || 5;
      if (p.sizing === "wallet" && !(w.weekly > 0)) p.sizing = "risk";
    }
    p.markets = fd.getAll("markets");
    p.styles = fd.getAll("styles");
    if (!p.styles.length) p.styles = ["short"];
    p.platforms = fd.getAll("platforms");
    p.apiKey = (fd.get("apiKey") || "").trim();
    const wantNotify = fd.get("notify") === "1";
    if (wantNotify && "Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission().then((perm) => { state.notify = perm === "granted"; save(); });
    }
    state.notify = wantNotify;
    save();
    toast("Saved");
    Desk.refresh();
    if (oldKey !== p.apiKey) { results.clear(); refreshAll(); } else reanalyzeAll();
  }

  // ------------------------------------------------------------------
  // Telegram alerts (needs the site's server with the bot set up)
  // ------------------------------------------------------------------
  const tgAvailable = () => { const s = DataSource.serverInfo(); return Boolean(s && s.telegram && s.telegramBot); };
  let tgPoll = null;
  let tgSyncTimer = null;

  function telegramSettings() {
    const p = state.profile;
    return {
      mode: state.mode,
      favourites: state.favourites.map((id) => ({ id, style: styleFor(id) })),
      profile: { balance: p.balance, currency: p.currency, leverage: p.leverage, sizing: p.sizing, fixedAmount: p.fixedAmount, platforms: p.platforms,
        riskAmount: walletOn() ? wallet().weekly / wallet().chips : 0 },
    };
  }

  async function postJSON(url, body) {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
    return j;
  }

  // Keep the server's copy of favourites/mode/sizing up to date (only when they actually change).
  function queueTelegramSync() {
    if (!state.telegram || !state.telegram.connected) return;
    clearTimeout(tgSyncTimer);
    tgSyncTimer = setTimeout(async () => {
      if (!tgAvailable()) return;
      const settings = telegramSettings();
      const snap = JSON.stringify(settings);
      if (snap === state.telegram.synced) return;
      try {
        await postJSON("api/alerts/subscribe", { id: state.telegram.id, settings });
        state.telegram.synced = snap;
        try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
      } catch (e) { /* try again on the next change */ }
    }, 1500);
  }

  function newId() {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  async function connectTelegram() {
    const btn = $("#tgConnect");
    if (btn) { btn.disabled = true; btn.textContent = "Preparing…"; }
    const id = (state.telegram && !state.telegram.connected && state.telegram.id) || newId();
    try {
      const settings = telegramSettings();
      const j = await postJSON("api/alerts/subscribe", { id, settings });
      state.telegram = { id, connected: false, link: j.link, synced: JSON.stringify(settings) };
      save();
      renderTelegramCard();
      pollTelegram();
    } catch (e) {
      toast(`Couldn't start the connection: ${esc(e.message)}`);
      renderTelegramCard();
    }
  }

  function pollTelegram() {
    clearInterval(tgPoll);
    const started = Date.now();
    tgPoll = setInterval(checkTelegram, 3000);
    async function checkTelegram() {
      if (!state.telegram || state.telegram.connected || Date.now() - started > 15 * 60e3) return clearInterval(tgPoll);
      try {
        const j = await (await fetch(`api/alerts/status?id=${state.telegram.id}`)).json();
        if (j.connected) {
          clearInterval(tgPoll);
          state.telegram.connected = true;
          save();
          renderTelegramCard();
          renderSignals();
          toast("<b>Telegram connected</b><br>You'll get a message when one of your markets has a new signal.");
        } else if (!j.exists) {
          clearInterval(tgPoll); // link expired
          state.telegram = null; save(); renderTelegramCard();
        }
      } catch (e) { /* keep trying */ }
    }
  }

  async function testTelegram() {
    try { await postJSON("api/alerts/test", { id: state.telegram.id }); toast("Test message sent. Check Telegram."); }
    catch (e) {
      if (/Not connected/.test(e.message)) { state.telegram = null; save(); renderTelegramCard(); toast("Telegram was disconnected. Connect again."); }
      else toast(esc(e.message));
    }
  }

  async function disconnectTelegram() {
    if (!confirm("Turn off Telegram alerts?")) return;
    const id = state.telegram && state.telegram.id;
    state.telegram = null;
    save();
    renderTelegramCard();
    renderSignals();
    if (id) postJSON("api/alerts/unsubscribe", { id }).catch(() => {});
  }

  const TG_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#29a9eb"/><path d="M5.4 11.8l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5c.2-.2 0-.3-.4-.1l-6.9 4.3-3-.9c-.6-.2-.6-.6.1-.9z" fill="#fff"/></svg>`;

  function renderTelegramCard() {
    const box = $("#tgCard");
    if (!box) return;
    const t = state.telegram;
    const intro = "Get a Telegram message with the entry, stop loss, targets and size whenever one of your markets gets a new signal, even when the app is closed.";
    let body;
    if (!tgAvailable()) {
      body = `<p>${intro}</p><p class="small" style="margin-top:10px;color:var(--faint)">Available once this app is online with its Telegram bot set up.</p>
        <button class="btn secondary" disabled style="margin-top:12px">Connect Telegram</button>`;
    } else if (t && t.connected) {
      body = `<p><b style="color:var(--buy)">Connected.</b> You'll get alerts for your ${state.favourites.length} favourite market${state.favourites.length === 1 ? "" : "s"} in ${MODES[state.mode].label} mode. They follow your favourites and settings automatically.</p>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><button class="btn secondary" id="tgTest" type="button">Send test message</button><button class="text-btn" id="tgOff" type="button">Turn off</button></div>`;
    } else if (t && t.link) {
      body = `<p><b>Almost done.</b> Open Telegram and tap <b>Start</b> in the chat with the bot. This page updates by itself.</p>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center"><a class="btn" href="${esc(t.link)}" target="_blank" rel="noopener" style="text-decoration:none">Open Telegram</a><button class="text-btn" id="tgCancel" type="button">Cancel</button></div>`;
    } else {
      body = `<p>${intro}</p><button class="btn" id="tgConnect" type="button" style="margin-top:14px">Connect Telegram</button>`;
    }
    box.innerHTML = `<div class="form-card" style="margin-bottom:14px;max-width:640px"><h3 style="display:flex;align-items:center;gap:10px">${TG_ICON} Telegram alerts</h3>${body}</div>`;
    const on = (sel, fn) => { const el = $(sel, box); if (el) el.onclick = fn; };
    on("#tgConnect", connectTelegram);
    on("#tgTest", testTelegram);
    on("#tgOff", disconnectTelegram);
    on("#tgCancel", () => { clearInterval(tgPoll); state.telegram = null; save(); renderTelegramCard(); });
    if (t && t.link && !t.connected) pollTelegram();
  }

  // ------------------------------------------------------------------
  // Onboarding chat
  // ------------------------------------------------------------------
  const ob = { answers: {}, i: 0 };
  const OB_STEPS = [
    {
      key: "accept",
      ask: () => `Hi, I'm <b>SignalPilot</b>. I watch forex, crypto and stock charts and tell you <b>when to buy or sell, where to set your stop loss and take profit, how much to put in, and how long to hold</b>.<br><br>One important thing: <b>I only give information. You make the final decision and place every trade yourself.</b> My signals aren't financial advice, and some of them will lose.<br><br><span class="small muted">By continuing you agree to the <a href="legal.html#terms" target="_blank">Terms</a>, <a href="legal.html#risk" target="_blank">Risk warning</a> and <a href="legal.html#privacy" target="_blank">Privacy policy</a>.</span>`,
      type: "single", options: () => [{ v: "yes", l: "I understand, let's start" }],
      echo: () => "I understand",
    },
    {
      key: "name", ask: () => "What should I call you?", type: "text", placeholder: "Your name (optional)", skippable: true,
      echo: (v) => v || "Skip",
    },
    {
      key: "markets",
      ask: (a) => `Nice to meet you${a.name ? ", " + esc(a.name) : ""}! What do you trade? Pick all that apply.`,
      type: "multi",
      options: () => [{ v: "forex", l: "Forex & gold" }, { v: "crypto", l: "Crypto" }, { v: "stocks", l: "Stocks" }],
      echo: (v) => v.map((m) => MARKET_NAME[m]).join(", "),
    },
    {
      key: "platforms",
      ask: () => "Which app do you use to place your trades? I'll write the instructions for that app.",
      type: "multi",
      options: (a) => Object.entries(PLATFORMS).filter(([, p]) => p.markets.some((m) => (a.markets || []).includes(m)))
        .map(([k, p]) => ({ v: k, l: p.name })),
      echo: (v) => v.map((k) => PLATFORMS[k].name).join(", "),
    },
    {
      key: "currency", ask: () => "What currency is your trading account in?", type: "single",
      options: () => CURRENCIES.map((c) => ({ v: c, l: c })), echo: (v) => v,
    },
    {
      key: "balance", ask: (a) => `How much is in your trading account (${a.currency})? I'll use it to size your trades so a loss stays small.`,
      type: "number", placeholder: "e.g. 1000", echo: (v, a) => money(+v, a.currency),
    },
    {
      key: "leverage",
      ask: (a) => {
        const p = a.platforms || [];
        const hint = p.some((x) => ["mt4", "mt5", "ctrader"].includes(x)) ? " MetaTrader and cTrader brokers usually show it as 1:30, 1:100 or 1:500." :
          p.some((x) => ["binance", "bybit"].includes(x)) ? " If you only use Spot, choose None." : "";
        return `Do you trade with leverage?${hint}`;
      },
      type: "single",
      options: () => LEVERAGES.map((l) => ({ v: l, l: l === 1 ? "None" : "1:" + l })),
      echo: (v) => (+v === 1 ? "No leverage" : "1:" + v),
    },
    {
      key: "sizing", ask: () => "How should I work out the size of each trade?", type: "single",
      options: () => [
        { v: "wallet", l: "A weekly budget (easiest)", d: "Tell me how much you're OK losing in a week. I split it into chips, size every trade to one chip, and stop you when they're gone." },
        { v: "risk", l: "A small % per trade", d: "I size each trade so that if it loses, you only lose a small % of your account." },
        { v: "fixed", l: "I'll choose an amount per trade", d: "You tell me how much to put in, e.g. $100, and I'll convert it to lots or units and show what you could lose." },
      ],
      echo: (v) => ({ wallet: "A weekly budget", risk: "A % per trade", fixed: "I'll choose an amount" }[v]),
    },
    {
      key: "walletWeekly", when: (a) => a.sizing === "wallet",
      ask: (a) => `How much are you OK losing in one week (${a.currency})? Pick an amount that wouldn't hurt. I'll split it into 5 chips.`,
      type: "number", placeholder: "e.g. 50", echo: (v, a) => `${money(+v, a.currency)} a week`,
    },
    {
      key: "fixedAmount", when: (a) => a.sizing === "fixed",
      ask: (a) => `How much do you want to put into each trade (${a.currency})?`,
      type: "number", placeholder: "e.g. 100", echo: (v, a) => money(+v, a.currency),
    },
    {
      key: "styles", ask: () => "How long do you like to keep a trade open?", type: "multi",
      options: () => [
        { v: "scalp", l: "Scalping", d: "Minutes. Quick trades on the 5-minute chart." },
        { v: "short", l: "Short-term", d: "Hours to a few days, on the 1-hour chart." },
        { v: "long", l: "Long-term", d: "Weeks. Bigger moves on the daily chart." },
      ],
      echo: (v) => v.map((s) => STYLES[s].label).join(", "),
    },
    {
      key: "mode", ask: () => "How careful should I be? You can change this any time at the top of the screen.", type: "single",
      options: () => Object.entries(MODES).map(([k, m]) => ({
        v: k, l: m.label,
        d: { safe: `Only the strongest setups. Risks ${m.riskPct}% per trade. Fewer signals.`,
          balanced: `A mix of safety and opportunity. Risks ${m.riskPct}% per trade.`,
          risky: `More signals and bigger targets. Risks ${m.riskPct}% per trade. Expect more losing trades.` }[k],
      })),
      echo: (v) => MODES[v].label,
    },
    {
      key: "experience", ask: () => "How much trading experience do you have?", type: "single",
      options: () => [{ v: "beginner", l: "Beginner" }, { v: "intermediate", l: "Intermediate" }, { v: "advanced", l: "Advanced" }],
      echo: (v) => v[0].toUpperCase() + v.slice(1),
    },
    {
      key: "favourites", ask: () => "Last step: pick a few markets for me to watch. You can add more later.", type: "multi",
      options: (a) => ASSETS.filter((x) => (a.markets || []).includes(x.market))
        .map((x) => ({ v: x.id, l: x.market === "crypto" ? x.name : x.name.replace(" (Gold)", " Gold") })),
      echo: (v) => v.map((id) => ASSET_BY_ID[id].name).join(", "),
    },
  ];

  function startOnboarding() {
    ob.answers = { currency: state.profile.currency };
    ob.i = 0;
    $("#chatLog").innerHTML = "";
    $("#onboarding").hidden = false;
    nextStep();
  }

  function botSay(html) {
    return new Promise((resolve) => {
      const log = $("#chatLog");
      const t = document.createElement("div");
      t.className = "msg bot";
      t.innerHTML = `<span class="typing"><i></i><i></i><i></i></span>`;
      log.appendChild(t);
      log.scrollTop = log.scrollHeight;
      setTimeout(() => { t.innerHTML = html; log.scrollTop = log.scrollHeight; resolve(); }, 450);
    });
  }
  function meSay(text) {
    const m = document.createElement("div");
    m.className = "msg me";
    m.textContent = text;
    $("#chatLog").appendChild(m);
    $("#chatLog").scrollTop = $("#chatLog").scrollHeight;
  }

  async function nextStep() {
    while (ob.i < OB_STEPS.length && OB_STEPS[ob.i].when && !OB_STEPS[ob.i].when(ob.answers)) ob.i++;
    $("#obProgress").style.width = `${(ob.i / OB_STEPS.length) * 100}%`;
    if (ob.i >= OB_STEPS.length) return finishOnboarding();
    const step = OB_STEPS[ob.i];
    $("#chatInput").innerHTML = "";
    await botSay(step.ask(ob.answers));
    renderInput(step);
    $("#chatLog").scrollTop = $("#chatLog").scrollHeight;
  }

  function answer(step, value) {
    ob.answers[step.key] = value;
    meSay(step.echo(value, ob.answers));
    ob.i++;
    nextStep();
  }

  function renderInput(step) {
    const box = $("#chatInput");
    const opts = step.options ? step.options(ob.answers) : [];
    if (step.type === "text" || step.type === "number") {
      box.innerHTML = `<div class="row-input"><input type="${step.type}" ${step.type === "number" ? 'min="0" step="any" inputmode="decimal"' : ""} placeholder="${esc(step.placeholder || "")}">
        <button class="btn">Send</button></div>${step.skippable ? '<button class="text-btn small" data-skip>Skip</button>' : ""}`;
      const inp = $("input", box);
      const send = () => {
        const v = inp.value.trim();
        if (step.type === "number" && !(+v > 0)) { inp.focus(); inp.style.borderColor = "var(--sell)"; return; }
        if (!v && !step.skippable) return;
        answer(step, step.type === "number" ? +v : v.slice(0, 40));
      };
      $(".btn", box).onclick = send;
      inp.onkeydown = (e) => { if (e.key === "Enter") send(); };
      const sk = $("[data-skip]", box); if (sk) sk.onclick = () => answer(step, "");
      inp.focus();
      return;
    }
    const detailed = opts.some((o) => o.d);
    const optHTML = opts.map((o) => detailed
      ? `<button class="option" data-v="${esc(o.v)}"><b>${esc(o.l)}</b><small>${esc(o.d)}</small></button>`
      : `<button class="choice" data-v="${esc(o.v)}">${esc(o.l)}</button>`).join("");
    box.innerHTML = `<div class="${detailed ? "options" : "choices"}">${optHTML}</div>` +
      (step.type === "multi" ? `<button class="btn block" data-done disabled>Continue</button>` : "");
    const picked = new Set();
    $$("[data-v]", box).forEach((b) => (b.onclick = () => {
      const v = opts.find((o) => String(o.v) === b.dataset.v).v;
      if (step.type === "single") return answer(step, v);
      if (picked.has(v)) picked.delete(v); else picked.add(v);
      b.classList.toggle("on", picked.has(v));
      const done = $("[data-done]", box);
      done.disabled = picked.size === 0;
      done.textContent = picked.size ? `Continue (${picked.size})` : "Continue";
    }));
    const done = $("[data-done]", box);
    if (done) done.onclick = () => answer(step, [...picked]);
  }

  async function finishOnboarding() {
    const a = ob.answers;
    const p = state.profile;
    p.name = a.name || "";
    p.markets = a.markets;
    p.platforms = a.platforms;
    p.currency = a.currency;
    p.balance = a.balance;
    p.leverage = +a.leverage;
    p.sizing = a.sizing;
    p.fixedAmount = a.fixedAmount || 0;
    if (a.sizing === "wallet") state.wallet = { weekly: +a.walletWeekly, chips: 5, week: weekKey(), trades: [] };
    p.styles = a.styles;
    p.experience = a.experience;
    state.mode = a.mode;
    state.favourites = a.favourites;
    state.onboarded = true;
    save();

    const m = MODES[a.mode];
    const riskMoney = (a.balance * m.riskPct) / 100;
    const tips = [];
    if (a.markets.includes("forex")) tips.push(`Forex trades are sized in <b>lots</b>, with distances in pips and points.`);
    if (a.markets.includes("crypto") && +a.leverage <= 1) tips.push(`For crypto on Spot, a SELL signal means "take profit or stay out". You can't short on Spot.`);
    if (a.experience === "beginner" && a.mode === "risky") tips.push(`As a beginner, start with <b>Safe</b> or <b>Balanced</b>. Risky mode loses more often.`);
    if (a.markets.some((x) => x !== "crypto")) tips.push(`Forex and stocks use demo prices until you add a free price key in Profile.`);

    await botSay(`You're all set${p.name ? ", " + esc(p.name) : ""}.
      <ul>
        <li>${a.sizing === "wallet" ? `<b>Risk wallet</b>: ${money(+a.walletWeekly, a.currency)} a week, as 5 chips of <b>${money(a.walletWeekly / 5, a.currency)}</b>. Each trade risks one chip, and I'll tell you when they're gone.` : `<b>${m.label}</b> mode: ${a.sizing === "risk" ? `each losing trade costs at most about <b>${money(riskMoney, a.currency)}</b>` : `${money(a.fixedAmount, a.currency)} per trade`}.`}</li>
        <li>Instructions written for <b>${esc(a.platforms.map((k) => PLATFORMS[k].name).join(", "))}</b>.</li>
        ${tips.map((t) => `<li>${t}</li>`).join("")}
      </ul>`);
    $("#obProgress").style.width = "100%";
    $("#chatInput").innerHTML = `<button class="btn block">Show my signals</button>`;
    $("#chatInput .btn").onclick = () => {
      $("#onboarding").hidden = true;
      results.clear();
      renderMode(); renderMarkets();
      switchTab("signals");
      refreshAll();
    };
  }

  // ------------------------------------------------------------------
  // Toasts
  // ------------------------------------------------------------------
  function toast(html, kind = "", onClick) {
    const t = document.createElement("div");
    t.className = `toast ${kind}`;
    t.innerHTML = html;
    t.onclick = () => { if (onClick) onClick(); t.remove(); };
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), onClick ? 12000 : 3500);
  }

  // ------------------------------------------------------------------
  // Wire up
  // ------------------------------------------------------------------
  function bind() {
    $$(".nav button").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));
    $$(".mode-switch button").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
    $("#refreshBtn").onclick = () => { results.clear(); refreshAll(); };
    $("#signalList").addEventListener("click", (e) => {
      const card = e.target.closest("[data-open]");
      if (card) openDetail(card.dataset.open);
    });
    $("#marketList").addEventListener("click", (e) => {
      const f = e.target.closest("[data-fav]");
      if (f) { e.stopPropagation(); return toggleFav(f.dataset.fav); }
      const an = e.target.closest("[data-analyze]");
      if (an) openDetail(an.dataset.analyze);
    });
    $("#marketSearch").oninput = renderMarkets;
    $$("#marketFilter button").forEach((c) => (c.onclick = () => {
      marketFilter = c.dataset.f;
      $$("#marketFilter button").forEach((x) => x.classList.toggle("on", x === c));
      slideSeg($("#marketFilter"));
      renderMarkets();
    }));
    $("#detail").addEventListener("click", (e) => { if (e.target.id === "detail" || e.target.closest("[data-close]")) closeDetail(); });
    $("#detailFav").onclick = () => { toggleFav(detailKey.id); setDetailHeader(); };
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#detail").hidden) closeDetail(); });
    $("#profileForm").addEventListener("submit", saveProfile);
    $("#clearHistory").onclick = () => { if (confirm("Clear all signal history?")) { state.history = []; save(); renderHistory(); } };
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { moveNavIndicator(); $$(".seg.slide").forEach(slideSeg); }, 80);
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && state.onboarded) refreshAll(); });
  }

  function openFromHash() {
    const m = /^#(signal|desk)=([A-Z0-9]+):(scalp|short|long)$/.exec(location.hash);
    if (!m || !ASSET_BY_ID[m[2]] || !state.onboarded) return;
    history.replaceState(null, "", location.pathname + location.search);
    if (m[1] === "desk") switchTab("desk", { id: m[2], style: m[3] });
    else openDetail(m[2], m[3]);
  }

  function init() {
    bind();
    Desk.init({
      state: () => state, save, esc, logo, toast, styleFor,
      events: () => newsEvents, openDetail, slideSeg,
      sizingProfile, ghostsFor, walletOn, walletHas, takeTrade, takeButtonHTML, riskPerTrade,
    });
    requestAnimationFrame(() => { moveNavIndicator(); slideSeg($("#marketFilter")); renderMode(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { moveNavIndicator(); renderMode(); });
    window.addEventListener("hashchange", openFromHash);
    DataSource.detectServer().then(() => {
      renderSignals();
      if ($("#tab-profile").classList.contains("active")) renderTelegramCard();
      if (state.telegram && state.telegram.connected) queueTelegramSync();
    });
    renderMode();
    renderMarkets();
    renderSignals();
    DataSource.loadFx().then(() => { if (results.size) reanalyzeAll(); });
    if (!state.onboarded) startOnboarding();
    else { refreshAll(); openFromHash(); }
  }

  init();

  // Installable app + offline shell (only works over https or localhost)
  if ("serviceWorker" in navigator && /^(https:|http:\/\/localhost)/.test(location.href)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
