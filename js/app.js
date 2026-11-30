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
  };

  let state = load();
  const results = new Map(); // "id|style" -> { sig, data }
  let marketFilter = "all";
  let refreshTimer = null;
  let detailKey = null;
  let detailOverride = {};
  let detailPlatform = null;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
  }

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
    const cryptoWeekend = ["Sat", "Sun"].includes(ny.wd);
    return { forexOpen: !weekend, sessions, overlap, stocksOpen, cryptoWeekend, nyWd: ny.wd };
  }
  function contextAdvice(market, styleKey) {
    const c = context();
    if (market === "forex") {
      if (!c.forexOpen) return "Forex is closed for the weekend. Signals use Friday's close – re-check when it opens Sunday evening (NY time).";
      if (styleKey === "scalp" && !c.overlap && !c.sessions.includes("London") && !c.sessions.includes("New York"))
        return `Only the ${c.sessions.join(" & ") || "quiet"} session is open – spreads are wider and moves smaller. Scalping works best in the London / New York sessions.`;
      if (c.overlap) return "London & New York overlap – the most liquid time of the day. Good for scalping and short-term entries.";
      return `Active session: ${c.sessions.join(", ") || "none"}.`;
    }
    if (market === "stocks") {
      if (!c.stocksOpen) return "US stock market is closed now (opens 9:30 New York time). Place a limit order for the open, or wait for the new data.";
      return "US market is open (9:30–16:00 New York time). Avoid entering in the first 15 minutes – it's the most erratic part of the day.";
    }
    if (c.cryptoWeekend) return "Crypto trades 24/7, but weekend liquidity is thinner – expect sudden spikes. Keep sizes small.";
    return "Crypto trades 24/7. The biggest moves usually come when US markets are open.";
  }

  function renderContext() {
    const c = context();
    const pills = [];
    pills.push(`<span class="pill"><span class="dot ${c.forexOpen ? "live" : ""}"></span>Forex ${c.forexOpen ? "open" : "closed"}${c.sessions.length ? " · " + c.sessions.join(" + ") : ""}</span>`);
    pills.push(`<span class="pill"><span class="dot ${c.stocksOpen ? "live" : ""}"></span>US stocks ${c.stocksOpen ? "open" : "closed"}</span>`);
    pills.push(`<span class="pill"><span class="dot live"></span>Crypto 24/7${c.cryptoWeekend ? " (weekend)" : ""}</span>`);
    pills.push(`<span class="pill">Mode: <b>${MODES[state.mode].label}</b> · risk ${MODES[state.mode].riskPct}% / trade</span>`);
    $("#contextBar").innerHTML = pills.join("");
  }

  function renderDataStatus() {
    const hasKey = !!state.profile.apiKey;
    const items = [`<span class="pill"><span class="dot live"></span>Crypto: live (Binance)</span>`];
    if (hasKey) items.push(`<span class="pill"><span class="dot live"></span>Forex & stocks: live (Twelve Data)</span>`);
    else items.push(`<span class="pill"><span class="dot demo"></span>Forex & stocks: DEMO data · <button class="linkish" data-goto-key>add free API key</button></span>`);
    const demoNow = [...results.values()].some((r) => r.data.source === "demo" && r.sig.asset.market === "crypto");
    if (demoNow) items[0] = `<span class="pill"><span class="dot demo"></span>Crypto: Binance unreachable – DEMO data</span>`;
    $("#dataStatus").innerHTML = items.join("");
    const btn = $("[data-goto-key]");
    if (btn) btn.onclick = () => { switchTab("profile"); setTimeout(() => $("#pf-apiKey")?.focus(), 50); };
  }

  // ------------------------------------------------------------------
  // Tabs / mode
  // ------------------------------------------------------------------
  function switchTab(t) {
    $$(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
    $$(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + t));
    if (t === "history") renderHistory();
    if (t === "profile") renderProfile();
    if (t === "markets") renderMarkets();
  }
  function renderMode() {
    $$(".mode-switch button").forEach((b) => {
      b.classList.toggle("on", b.dataset.mode === state.mode);
      b.setAttribute("aria-checked", b.dataset.mode === state.mode);
    });
  }
  function setMode(m) {
    state.mode = m; save(); renderMode(); renderContext();
    reanalyzeAll();
    toast(`${MODES[m].label} mode: risk ${MODES[m].riskPct}% per trade, min confidence ${MODES[m].minConfidence}%.`);
  }

  // ------------------------------------------------------------------
  // Signals
  // ------------------------------------------------------------------
  function styleFor(id) {
    const s = state.cardStyle[id];
    if (s && STYLES[s]) return s;
    return state.profile.styles[0] || "short";
  }

  async function analyzeOne(id, styleKey) {
    const asset = ASSET_BY_ID[id];
    const data = await DataSource.candles(asset, STYLES[styleKey].tf, { apiKey: state.profile.apiKey });
    const sig = Engine.analyze(asset, data.candles, styleKey, state.mode);
    const r = { sig, data };
    results.set(`${id}|${styleKey}`, r);
    evaluateHistory(asset, styleKey, data.candles);
    if (state.favourites.includes(id)) track(sig, data);
    return r;
  }

  function reanalyzeAll() {
    for (const [k, r] of results) {
      const sig = Engine.analyze(r.sig.asset, r.data.candles, r.sig.styleKey, state.mode);
      results.set(k, { sig, data: r.data });
    }
    renderSignals();
    if (detailKey) renderDetail();
  }

  let refreshing = false;
  async function refreshAll() {
    if (refreshing) return;
    refreshing = true;
    $("#refreshBtn").disabled = true;
    $("#refreshBtn").textContent = "↻ Updating…";
    renderSignals(true);
    const jobs = state.favourites.map((id) => analyzeOne(id, styleFor(id)).then(() => renderSignals()).catch((e) => console.warn(id, e)));
    await Promise.all(jobs);
    refreshing = false;
    $("#refreshBtn").disabled = false;
    $("#refreshBtn").textContent = "↻ Refresh";
    renderSignals();
    renderDataStatus();
    renderContext();
    scheduleRefresh();
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    const usesScalp = state.favourites.some((id) => styleFor(id) === "scalp");
    refreshTimer = setTimeout(refreshAll, usesScalp ? 60e3 : 5 * 60e3);
  }

  function cardHTML(id) {
    const asset = ASSET_BY_ID[id];
    const styleKey = styleFor(id);
    const r = results.get(`${id}|${styleKey}`);
    const styleChips = Object.entries(STYLES).map(([k, s]) =>
      `<button class="chip ${k === styleKey ? "on" : ""}" data-style="${k}" data-id="${id}">${s.label}</button>`).join("");
    const head = (badge, cls) => `
      <div class="card-top">
        <div><div class="asset-name">${esc(asset.name)}${r && r.data.source === "demo" ? '<span class="demo-tag">DEMO</span>' : ""}</div>
        <div class="asset-sub">${marketLabel(asset.market)} · ${STYLES[styleKey].tfLabel} chart</div></div>
        <span class="badge ${cls}">${badge}</span>
      </div>
      <div class="style-chips">${styleChips}</div>`;
    if (!r) return `<div class="card" data-open="${id}">${head("…", "LOADING")}<div class="wait-text">Analysing ${esc(asset.name)}…</div></div>`;
    const { sig } = r;
    const confColor = sig.action === "WAIT" ? "var(--wait)" : sig.action === "BUY" ? "var(--buy)" : "var(--sell)";
    const conf = `<div class="conf">Confidence <div class="conf-bar"><span style="width:${sig.confidence}%;background:${confColor}"></span></div> ${sig.confidence}%</div>`;
    if (sig.action === "WAIT") {
      return `<div class="card" data-open="${id}">${head("WAIT", "WAIT")}${conf}
        <div class="wait-text">${sig.leaning ? `Leaning <b>${sig.leaning}</b>, but ` : ""}${esc(sig.blockers[0])}</div>
        <div class="card-foot"><span>Price ${fmt(sig.ctx.price, asset)}</span><span>Tap for full analysis →</span></div></div>`;
    }
    const sz = Engine.size(sig, state.profile);
    return `<div class="card" data-open="${id}">${head(sig.action === "BUY" ? "▲ BUY" : "▼ SELL", sig.action)}${conf}
      <div class="levels">
        <div class="lvl en"><div class="k">${sig.entryType === "limit" ? "Limit entry" : "Entry"}</div><div class="v">${fmt(sig.entry, asset)}</div></div>
        <div class="lvl sl"><div class="k">Stop loss</div><div class="v">${fmt(sig.sl, asset)}</div></div>
        <div class="lvl tp"><div class="k">TP1 / TP2</div><div class="v">${fmt(sig.tps[0], asset)}</div></div>
      </div>
      <div class="card-foot">
        <span>Size <b>${sizeText(sz)}</b> · risk ${money(sz.risk, sz.ccy)}</span>
        <span>Hold ${STYLES[styleKey].hold}</span>
      </div></div>`;
  }

  function sizeText(sz) {
    return sz.unitLabel === "lots" ? `${sz.lots.toFixed(2)} lots` : `${sz.units} ${sz.unitLabel}`;
  }
  function marketLabel(m) { return { forex: "💱 Forex", crypto: "🪙 Crypto", stocks: "📈 Stocks" }[m]; }

  function renderSignals() {
    const list = $("#signalList");
    const name = state.profile.name ? `, ${esc(state.profile.name)}` : "";
    $("#greeting").innerHTML = `Your signals${name}`;
    if (!state.favourites.length) {
      list.innerHTML = `<div class="empty">You have no favourite markets yet.<br>Pick the markets you trade and the bot will watch them for you.<br><button class="btn" data-goto="markets">⭐ Choose markets</button></div>`;
      $("[data-goto]", list).onclick = () => switchTab("markets");
      return;
    }
    // Actionable signals first, then by confidence
    const order = [...state.favourites].sort((a, b) => {
      const ra = results.get(`${a}|${styleFor(a)}`), rb = results.get(`${b}|${styleFor(b)}`);
      const sa = ra ? (ra.sig.action === "WAIT" ? 0 : 100) + ra.sig.confidence : -1;
      const sb = rb ? (rb.sig.action === "WAIT" ? 0 : 100) + rb.sig.confidence : -1;
      return sb - sa;
    });
    list.innerHTML = order.map(cardHTML).join("");
    const active = order.filter((id) => results.get(`${id}|${styleFor(id)}`)?.sig.action !== "WAIT" && results.has(`${id}|${styleFor(id)}`)).length;
    $("#signalsSub").textContent = `${active} active signal${active === 1 ? "" : "s"} across ${state.favourites.length} favourite${state.favourites.length === 1 ? "" : "s"} · sized for ${money(+state.profile.balance, state.profile.currency)}`;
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
    if (prev !== undefined) notify(sig); // don't spam on the very first analysis
  }

  function notify(sig) {
    const a = sig.asset;
    const text = `${sig.action} ${a.name} @ ${fmt(sig.entry, a)} · SL ${fmt(sig.sl, a)} · TP ${fmt(sig.tps[0], a)} (${STYLES[sig.styleKey].label})`;
    toast(`<b>New signal:</b> ${esc(text)}`, sig.action, () => openDetail(a.id, sig.styleKey));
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
      const after = candles.filter((k) => k.t > h.lastBarTime);
      if (!after.length) continue;
      let status = h.status, hit = h.hit || 0, filledAt = status === "open" ? 0 : -1;
      for (let i = 0; i < after.length; i++) {
        const k = after[i];
        if (status === "pending") {
          if ((h.dir === 1 && k.l <= h.entry) || (h.dir === -1 && k.h >= h.entry)) { status = "open"; filledAt = i; }
          else if (i >= expiryBars) { status = "expired"; break; }
          else continue;
        }
        const slHit = h.dir === 1 ? k.l <= h.sl : k.h >= h.sl;
        if (slHit && hit === 0) { status = "loss"; break; }
        for (let t = 2; t >= 0; t--) {
          if ((h.dir === 1 && k.h >= h.tps[t]) || (h.dir === -1 && k.l <= h.tps[t])) { hit = Math.max(hit, t + 1); break; }
        }
        if (hit === 3) { status = "win"; break; }
        // after TP1 the stop sits at entry; a return to entry closes the rest
        if (hit >= 1 && ((h.dir === 1 && k.l <= h.entry) || (h.dir === -1 && k.h >= h.entry))) { status = "win"; break; }
        if (i - Math.max(0, filledAt) > expiryBars * 3) { status = hit ? "win" : "expired"; break; }
      }
      if (status !== h.status || hit !== h.hit) { h.status = status; h.hit = hit; changed = true; }
    }
    if (changed) save();
  }

  function renderHistory() {
    const H = state.history;
    const closed = H.filter((h) => h.status === "win" || h.status === "loss");
    const wins = closed.filter((h) => h.status === "win").length;
    const real = H.filter((h) => !h.demo).length;
    $("#historyStats").innerHTML = `
      <div class="stat"><div class="muted small">Signals</div><div class="v">${H.length}</div></div>
      <div class="stat"><div class="muted small">Hit a target</div><div class="v" style="color:var(--buy)">${wins}</div></div>
      <div class="stat"><div class="muted small">Stopped out</div><div class="v" style="color:var(--sell)">${closed.length - wins}</div></div>
      <div class="stat"><div class="muted small">Win rate (closed)</div><div class="v">${closed.length ? Math.round((wins / closed.length) * 100) + "%" : "–"}</div></div>
      <div class="stat"><div class="muted small">On live data</div><div class="v">${real}</div></div>`;
    if (!H.length) { $("#historyList").innerHTML = `<div class="empty">No signals yet. When the bot gives a BUY or SELL on one of your favourites it will be logged here and checked against what price did next.</div>`; return; }
    const label = (h) => ({
      open: "● Running", pending: "◌ Waiting for fill", expired: "Expired", loss: "✕ Stop loss",
      win: `✓ TP${h.hit} hit`,
    }[h.status]);
    $("#historyList").innerHTML = H.map((h) => {
      const a = ASSET_BY_ID[h.assetId];
      const cls = { open: "open", pending: "open", expired: "expired", loss: "loss", win: "win" }[h.status];
      return `<div class="hrow">
        <div><b>${esc(a.name)}</b>${h.demo ? '<span class="demo-tag">DEMO</span>' : ""}<div class="muted small">${new Date(h.at).toLocaleString()}</div></div>
        <div><span class="badge ${h.action}">${h.action}</span></div>
        <div class="hide-sm mono">${fmt(h.entry, a)}<div class="muted small">entry</div></div>
        <div class="hide-sm mono">${fmt(h.sl, a)}<div class="muted small">SL</div></div>
        <div class="muted small">${STYLES[h.styleKey].label}<br>${MODES[h.modeKey].label}</div>
        <div class="status ${cls}">${label(h)}</div></div>`;
    }).join("");
  }

  // ------------------------------------------------------------------
  // Detail view
  // ------------------------------------------------------------------
  async function openDetail(id, styleKey) {
    detailKey = { id, styleKey: styleKey || styleFor(id) };
    detailOverride = {};
    detailPlatform = null;
    $("#detail").hidden = false;
    document.body.style.overflow = "hidden";
    if (!results.has(`${id}|${detailKey.styleKey}`)) {
      $("#detailBody").innerHTML = `<p class="muted">Analysing ${esc(ASSET_BY_ID[id].name)}…</p>`;
      try { await analyzeOne(id, detailKey.styleKey); } catch (e) { $("#detailBody").innerHTML = `<p>Could not load data: ${esc(e.message)}</p>`; return; }
    }
    renderDetail();
  }
  function closeDetail() {
    $("#detail").hidden = true;
    document.body.style.overflow = "";
    detailKey = null;
    renderSignals();
  }

  function renderDetail() {
    const { id, styleKey } = detailKey;
    const r = results.get(`${id}|${styleKey}`);
    if (!r) return;
    const { sig, data } = r;
    const a = sig.asset;
    const style = STYLES[styleKey];
    const profile = { ...state.profile, ...detailOverride };
    const fav = state.favourites.includes(id);
    const styleChips = Object.entries(STYLES).map(([k, s]) =>
      `<button class="chip ${k === styleKey ? "on" : ""}" data-dstyle="${k}">${s.label}</button>`).join("");
    const srcTag = data.source === "demo"
      ? `<span class="demo-tag">DEMO DATA – not real prices</span>`
      : `<span class="pill small"><span class="dot live"></span>Live · ${data.provider}</span>`;

    let html = `
      <div class="d-head">
        <span class="big">${esc(a.name)}</span>
        <span class="badge ${sig.action}">${sig.action === "BUY" ? "▲ BUY" : sig.action === "SELL" ? "▼ SELL" : "WAIT"}</span>
        ${srcTag}
        <button class="chip ${fav ? "on" : ""}" data-dfav>${fav ? "★ Favourite" : "☆ Add to favourites"}</button>
      </div>
      <div class="muted small" style="margin-top:4px">${marketLabel(a.market)} · ${style.tfLabel} chart, confirmed on the ${style.htfLabel} · ${MODES[sig.modeKey].label} mode · updated ${new Date(data.at).toLocaleTimeString()}</div>
      <div class="style-chips">${styleChips}</div>`;

    if (sig.action === "WAIT") {
      html += `<div class="verdict WAIT"><b>No trade right now.</b> ${sig.leaning ? `The market is leaning <b>${sig.leaning}</b> (confidence ${sig.confidence}%), but:` : "There's no clear edge:"}
        <ul>${sig.blockers.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="small muted">Waiting is a position too. The bot will notify you when conditions line up${state.mode !== "risky" ? " – or switch to a riskier mode to see more aggressive setups" : ""}.</div></div>`;
    } else {
      const verb = sig.action === "BUY" ? "Buy" : "Sell";
      html += `<div class="verdict ${sig.action}">
        <b>${verb} ${esc(a.name)} ${sig.entryType === "limit" ? `with a limit order at ${fmt(sig.entry, a)}` : `now at ~${fmt(sig.entry, a)}`}.</b>
        Stop loss <b>${fmt(sig.sl, a)}</b>, take profit <b>${fmt(sig.tps[0], a)}</b> → <b>${fmt(sig.tps[1], a)}</b> → <b>${fmt(sig.tps[2], a)}</b>.
        This is a <b>${style.label.toLowerCase()}</b> trade: plan to hold <b>${style.hold}</b>. Confidence <b>${sig.confidence}%</b>.
        ${sig.entryType === "limit" ? `<div class="small" style="margin-top:6px">Price has run ${sig.dir === 1 ? "up" : "down"} too far from its average, so the bot suggests waiting for a pullback instead of chasing.</div>` : ""}
      </div>`;
    }

    html += `<div class="chart-wrap"><canvas id="dChart"></canvas></div>`;

    if (sig.action !== "WAIT") {
      const sz = Engine.size(sig, profile);
      const isFx = a.market === "forex";
      const dist = (p) => isFx
        ? `${(Math.abs(p - sig.entry) / a.pip).toFixed(1)} pips<div class="muted small">${Math.round((Math.abs(p - sig.entry) / a.pip) * 10)} pts</div>`
        : `${((Math.abs(p - sig.entry) / sig.entry) * 100).toFixed(2)}%`;
      const split = MODES[sig.modeKey].split;
      const rows = [
        `<tr class="en"><td>${sig.entryType === "limit" ? "Limit entry" : "Entry"}</td><td>${fmt(sig.entry, a)}</td><td>–</td><td>–</td></tr>`,
        `<tr class="sl"><td>Stop loss</td><td>${fmt(sig.sl, a)}</td><td>${dist(sig.sl)}</td><td style="color:var(--sell)">−${money(sz.risk, sz.ccy)}</td></tr>`,
        ...sig.tps.map((tp, i) => `<tr class="tp"><td>TP${i + 1} <span class="muted small">(${sig.rr[i]}R · close ${split[i]}%)</span></td><td>${fmt(tp, a)}</td><td>${dist(tp)}</td><td style="color:var(--buy)">+${money((sz.profits[i] * split[i]) / 100, sz.ccy)}</td></tr>`),
      ];
      const totalProfit = sz.profits.reduce((s, p, i) => s + (p * split[i]) / 100, 0);
      const plan = Platforms.steps(sig, sz, { ...profile, platforms: detailPlatform ? [detailPlatform] : profile.platforms });
      const compatible = Object.entries(PLATFORMS).filter(([, p]) => p.markets.includes(a.market));
      const currentPid = detailPlatform || Platforms.forMarket(profile, a.market);

      html += `<div class="d-grid">
        <div class="box">
          <h3>🎯 Where to buy / sell</h3>
          <table class="lv-table"><tr><th>Level</th><th>Price</th><th>Distance</th><th>P/L</th></tr>${rows.join("")}</table>
          <div class="small muted" style="margin-top:8px">If every target is hit with the partial closes: <b style="color:var(--buy)">+${money(totalProfit, sz.ccy)}</b>. If the stop is hit first: <b style="color:var(--sell)">−${money(sz.risk, sz.ccy)}</b>.</div>
        </div>
        <div class="box">
          <h3>💰 How much to put in</h3>
          <div style="font-size:1.25rem;font-weight:750" class="mono">${sizeText(sz)}</div>
          <div class="small muted">${isFx ? `= ${sz.units.toLocaleString()} ${a.base === "XAU" ? "oz" : "units"} · ${money(sz.pipValue, sz.ccy)} per pip` : `≈ ${money(sz.notional, sz.ccy)} position value`}</div>
          <ul class="small" style="margin-top:8px">
            <li>Risk if stopped out: <b>${money(sz.risk, sz.ccy)}</b> (${sz.riskPctReal.toFixed(2)}% of ${money(+profile.balance, sz.ccy)})</li>
            <li>Margin needed: <b>${money(sz.margin, sz.ccy)}</b> at ${sz.lev}x leverage</li>
            <li>Position value: ${money(sz.notional, sz.ccy)}</li>
          </ul>
          ${sz.warnings.map((w) => `<div class="warn">⚠️ ${esc(w)}</div>`).join("")}
          <details style="margin-top:8px"><summary class="small">Adjust size (risk %, fixed amount, balance)</summary>
            <div class="calc" style="margin-top:10px">
              <label>Account balance (${esc(profile.currency)})<input type="number" min="0" step="any" data-ov="balance" value="${+profile.balance}"></label>
              <label>Sizing method<select data-ov="sizing">
                <option value="risk" ${profile.sizing !== "fixed" ? "selected" : ""}>By risk % (recommended)</option>
                <option value="fixed" ${profile.sizing === "fixed" ? "selected" : ""}>Fixed amount I put in</option></select></label>
              ${profile.sizing === "fixed"
                ? `<label>Amount to put in (${esc(profile.currency)})<input type="number" min="0" step="any" data-ov="fixedAmount" value="${+profile.fixedAmount || ""}"></label>`
                : `<label>Risk per trade %<input type="number" min="0.1" max="10" step="0.1" data-ov="riskOverride" value="${profile.riskOverride || MODES[sig.modeKey].riskPct}"></label>`}
              <label>Leverage<input type="number" min="1" step="1" data-ov="leverage" value="${+profile.leverage || 1}"></label>
            </div>
          </details>
        </div>
      </div>
      <div class="d-grid">
        <div class="box">
          <h3>🧭 How to execute on
            <select data-dplatform style="margin-left:4px;padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg)">
              ${compatible.map(([pid, p]) => `<option value="${pid}" ${pid === currentPid ? "selected" : ""}>${p.name}</option>`).join("")}
            </select></h3>
          <ol class="steps">${plan.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
          ${plan.notes.map((n) => `<div class="warn">ℹ️ ${n}</div>`).join("")}
        </div>
        <div class="box">
          <h3>⏱️ Managing the trade</h3>
          <ul>${Platforms.management(sig).map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
        </div>
      </div>`;
    }

    html += `<div class="d-grid">
      <div class="box">
        <h3>🔎 Why – the bot's research</h3>
        ${sig.factors.map((f) => {
          const cls = f.pts > 0 ? "pos" : f.pts < 0 ? "neg" : "zero";
          return `<div class="factor"><span class="pts ${cls}">${f.pts > 0 ? "+" : ""}${f.pts || "·"}</span><span>${esc(f.text)}</span></div>`;
        }).join("")}
        <div class="small muted" style="margin-top:8px">Score ${sig.ctx.score.toFixed(0)} (−100 strong sell … +100 strong buy). ATR ${fmt(sig.ctx.atr, a)} · RSI ${sig.ctx.rsi.toFixed(0)} · ADX ${isNaN(sig.ctx.adx) ? "–" : sig.ctx.adx.toFixed(0)} · volatility percentile ${sig.ctx.volPct}.</div>
      </div>
      <div class="box">
        <h3>🌍 Market context</h3>
        <p style="margin:0">${esc(contextAdvice(a.market, styleKey))}</p>
        ${data.source === "demo" ? `<div class="warn">These are <b>demo prices</b>, not the real market. ${esc(data.note || "")}. ${a.market !== "crypto" ? "Add a free Twelve Data API key in Profile for live forex & stock prices." : ""} Do not trade from demo signals.</div>` : ""}
        <p class="small muted">Not covered by the bot: news, earnings, central bank decisions. Check an economic calendar before trading – high-impact news can blow through any stop.</p>
        ${state.profile.experience === "beginner" ? `<details><summary class="small">📘 Beginner glossary</summary><ul class="small">
          <li><b>Stop loss (SL)</b>: the price where your trade closes automatically to cap the loss.</li>
          <li><b>Take profit (TP)</b>: the price where you lock in profit. TP1/2/3 = closing in parts.</li>
          <li><b>Pip</b>: the 4th decimal in most forex pairs (2nd for JPY pairs). <b>Points</b> = 1/10 pip on MetaTrader.</li>
          <li><b>Lot</b>: forex trade size. 1.00 = 100,000 units, 0.10 = mini, 0.01 = micro.</li>
          <li><b>R</b>: your risk. 2R = a profit of twice what you risked.</li>
          <li><b>Limit order</b>: an order that only fills at your price or better.</li></ul></details>` : ""}
      </div>
    </div>
    <p class="small muted" style="margin-top:14px">⚠️ Educational technical analysis, not financial advice. The bot informs – you decide and execute. Past behaviour of indicators does not guarantee future results.</p>`;

    $("#detailBody").innerHTML = html;
    requestAnimationFrame(() => { const c = $("#dChart"); if (c) Chart.draw(c, data.candles, sig); });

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
    const favBtn = $("[data-dfav]");
    if (favBtn) favBtn.onclick = () => { toggleFav(id); renderDetail(); };
    $$("[data-ov]").forEach((inp) => (inp.onchange = () => {
      const k = inp.dataset.ov;
      detailOverride[k] = inp.tagName === "SELECT" ? inp.value : +inp.value;
      renderDetail();
      const d = $("#detailBody details"); if (d) d.open = true;
    }));
    const pSel = $("[data-dplatform]");
    if (pSel) pSel.onchange = () => { detailPlatform = pSel.value; renderDetail(); };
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
    const q = ($("#marketSearch").value || "").toLowerCase();
    const list = ASSETS.filter((a) => (marketFilter === "all" || a.market === marketFilter) &&
      (a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)));
    $("#marketList").innerHTML = list.map((a) => {
      const fav = state.favourites.includes(a.id);
      return `<div class="mrow">
        <button class="star ${fav ? "on" : ""}" data-fav="${a.id}" aria-label="favourite">⭐</button>
        <div class="info"><b>${esc(a.name)}</b><div class="muted small">${marketLabel(a.market)} · ${a.market === "crypto" ? a.ticker + "/USDT" : a.id}</div></div>
        <button class="btn ghost" data-analyze="${a.id}">Analyse</button></div>`;
    }).join("");
  }

  // ------------------------------------------------------------------
  // Profile
  // ------------------------------------------------------------------
  const CURRENCIES = ["USD", "EUR", "GBP", "AED", "SAR", "KWD", "CAD", "AUD", "CHF", "JPY", "TRY", "INR"];
  const LEVERAGES = [1, 2, 5, 10, 20, 30, 50, 100, 200, 500];

  function renderProfile() {
    const p = state.profile;
    const cb = (name, value, label, checked) => `<label style="flex-direction:row;align-items:center;gap:8px;color:var(--text);font-size:0.9rem"><input type="checkbox" name="${name}" value="${value}" ${checked ? "checked" : ""}> ${label}</label>`;
    $("#profileForm").innerHTML = `
      <fieldset><legend>You</legend>
        <label>Name<input name="name" value="${esc(p.name)}" placeholder="optional"></label>
        <label style="margin-top:8px">Experience<select name="experience">
          ${["beginner", "intermediate", "advanced"].map((e) => `<option ${p.experience === e ? "selected" : ""} value="${e}">${e[0].toUpperCase() + e.slice(1)}</option>`).join("")}</select></label>
      </fieldset>
      <fieldset><legend>Account</legend>
        <label>Balance<input type="number" name="balance" min="0" step="any" value="${+p.balance}"></label>
        <label style="margin-top:8px">Account currency<select name="currency">${CURRENCIES.map((c) => `<option ${p.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label style="margin-top:8px">Leverage<select name="leverage">${LEVERAGES.map((l) => `<option value="${l}" ${+p.leverage === l ? "selected" : ""}>${l === 1 ? "None (1:1 / spot)" : "1:" + l}</option>`).join("")}</select></label>
      </fieldset>
      <fieldset><legend>Position sizing</legend>
        <label>Method<select name="sizing">
          <option value="risk" ${p.sizing !== "fixed" ? "selected" : ""}>Bot calculates from risk % (recommended)</option>
          <option value="fixed" ${p.sizing === "fixed" ? "selected" : ""}>I put a fixed amount per trade</option></select></label>
        <label style="margin-top:8px">Fixed amount per trade (${esc(p.currency)})<input type="number" name="fixedAmount" min="0" step="any" value="${+p.fixedAmount || ""}" placeholder="only for fixed method"></label>
      </fieldset>
      <fieldset><legend>Markets I trade</legend>
        ${cb("markets", "forex", "💱 Forex & gold", p.markets.includes("forex"))}
        ${cb("markets", "crypto", "🪙 Crypto", p.markets.includes("crypto"))}
        ${cb("markets", "stocks", "📈 Stocks & ETFs", p.markets.includes("stocks"))}
      </fieldset>
      <fieldset><legend>Trading styles</legend>
        ${Object.entries(STYLES).map(([k, s]) => cb("styles", k, `${s.label} <span class="muted small">(${s.hold})</span>`, p.styles.includes(k))).join("")}
      </fieldset>
      <fieldset><legend>Platforms I use</legend>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">${Object.entries(PLATFORMS).map(([k, pl]) => cb("platforms", k, pl.name, p.platforms.includes(k))).join("")}</div>
      </fieldset>
      <fieldset class="full"><legend>Live forex & stock prices</legend>
        <label>Twelve Data API key (free)<input id="pf-apiKey" name="apiKey" type="password" autocomplete="off" value="${esc(p.apiKey)}" placeholder="paste your key"></label>
        <p class="small muted" style="margin:6px 0 0">Crypto prices are live from Binance with no key. For live forex and stock prices, create a free key at <a href="https://twelvedata.com/register" target="_blank" rel="noopener" style="color:var(--accent)">twelvedata.com</a> (800 requests/day). The key stays in this browser only. Without it, forex & stocks run on clearly-marked <b>demo data</b>.</p>
      </fieldset>
      <fieldset class="full"><legend>Alerts</legend>
        ${cb("notify", "1", "Browser notification when a favourite gets a new BUY / SELL signal (keep this tab open)", state.notify)}
      </fieldset>
      <div class="full row-end">
        <button type="button" class="btn ghost" id="resetAll">Reset everything</button>
        <button type="submit" class="btn">Save profile</button>
      </div>`;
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
    toast("Profile saved ✓");
    renderDataStatus();
    if (oldKey !== p.apiKey) { results.clear(); refreshAll(); } else reanalyzeAll();
  }

  // ------------------------------------------------------------------
  // Onboarding chat
  // ------------------------------------------------------------------
  const ob = { answers: {}, i: 0 };
  const OB_STEPS = [
    {
      key: "accept",
      ask: () => `Hi, I'm <b>SignalPilot</b> 👋 I scan forex, crypto and stock charts and tell you <b>when to buy or sell, where to put your stop loss and take profit, how much to put in, and how long to hold</b>.<br><br>One important thing first: <b>I only inform – you make the final decision and you place every trade yourself.</b> My signals are technical analysis, not financial advice, and some of them will lose.`,
      type: "single", options: () => [{ v: "yes", l: "I understand – let's set up ✅" }],
      echo: () => "I understand. Let's go!",
    },
    {
      key: "name", ask: () => "Great! What should I call you?", type: "text", placeholder: "Your name (optional)", skippable: true,
      echo: (v) => v || "Skip",
    },
    {
      key: "markets",
      ask: (a) => `Nice to meet you${a.name ? ", " + esc(a.name) : ""}! Which markets do you trade? <span class="muted small">(pick all that apply)</span>`,
      type: "multi",
      options: () => [{ v: "forex", l: "💱 Forex & gold" }, { v: "crypto", l: "🪙 Crypto" }, { v: "stocks", l: "📈 Stocks" }],
      echo: (v) => v.map((m) => ({ forex: "Forex", crypto: "Crypto", stocks: "Stocks" }[m])).join(", "),
    },
    {
      key: "platforms",
      ask: () => "Which app or platform do you use to place your trades? I'll write the instructions for exactly that platform.",
      type: "multi",
      options: (a) => Object.entries(PLATFORMS).filter(([, p]) => p.markets.some((m) => (a.markets || []).includes(m)))
        .map(([k, p]) => ({ v: k, l: p.name })),
      echo: (v) => v.map((k) => PLATFORMS[k].name).join(", "),
    },
    {
      key: "currency", ask: () => "What currency is your trading account in?", type: "single",
      options: () => CURRENCIES.map((c) => ({ v: c, l: c })), chips: true, echo: (v) => v,
    },
    {
      key: "balance", ask: (a) => `How much is in your trading account (in ${a.currency})? I use this to work out your lot size / amount so a losing trade stays small.`,
      type: "number", placeholder: "e.g. 1000", echo: (v, a) => money(+v, a.currency),
    },
    {
      key: "leverage",
      ask: (a) => {
        const p = a.platforms || [];
        const hint = p.some((x) => ["mt4", "mt5", "ctrader"].includes(x)) ? " MetaTrader / cTrader brokers usually show it as 1:30, 1:100, 1:500." :
          p.some((x) => ["binance", "bybit"].includes(x)) ? " On Binance/Bybit, pick None if you only use Spot." : "";
        return `Do you trade with leverage?${hint}`;
      },
      type: "single", chips: true,
      options: () => LEVERAGES.map((l) => ({ v: l, l: l === 1 ? "No leverage" : "1:" + l })),
      echo: (v) => (+v === 1 ? "No leverage" : "1:" + v),
    },
    {
      key: "sizing", ask: () => "How do you want me to size your trades?", type: "single",
      options: () => [
        { v: "risk", l: "You calculate it for me (recommended)", d: "I size each trade so a stop-out only loses a small % of your account, based on your risk mode." },
        { v: "fixed", l: "I'll tell you how much I put in per trade", d: "You give a fixed amount (e.g. $100 per trade) and I tell you what that means in lots / units and how much you could lose." },
      ],
      echo: (v) => (v === "risk" ? "Calculate it for me" : "I'll set a fixed amount"),
    },
    {
      key: "fixedAmount", when: (a) => a.sizing === "fixed",
      ask: (a) => `How much do you want to put into each trade (in ${a.currency})?${+a.leverage > 1 ? " This is your margin – I'll apply your leverage on top." : ""}`,
      type: "number", placeholder: "e.g. 100", echo: (v, a) => money(+v, a.currency),
    },
    {
      key: "styles", ask: () => "How long do you like to stay in a trade?", type: "multi",
      options: () => [
        { v: "scalp", l: "⚡ Scalping", d: "Minutes. Many small, fast trades on the 5-minute chart." },
        { v: "short", l: "📆 Short-term", d: "Hours to a few days. Day & swing trades on the 1-hour chart." },
        { v: "long", l: "🏔️ Long-term", d: "Weeks. Bigger moves on the daily chart, fewer trades." },
      ],
      echo: (v) => v.map((s) => STYLES[s].label).join(", "),
    },
    {
      key: "mode", ask: () => "Last big one: how careful should I be? You can switch this any time at the top.", type: "single",
      options: () => Object.entries(MODES).map(([k, m]) => ({
        v: k, l: { safe: "🛡️ ", balanced: "⚖️ ", risky: "🔥 " }[k] + m.label,
        d: { safe: `Only the strongest setups with the bigger trend on your side. Risks ${m.riskPct}% per trade, wider stops, quicker profits. Fewer signals.`,
          balanced: `A mix of safety and opportunity. Risks ${m.riskPct}% per trade with targets at 1.5R–3.5R.`,
          risky: `More signals, tighter stops, bigger targets. Risks ${m.riskPct}% per trade. Expect more losing trades.` }[k],
      })),
      echo: (v) => MODES[v].label,
    },
    {
      key: "experience", ask: () => "How experienced are you with trading?", type: "single",
      options: () => [{ v: "beginner", l: "🌱 Beginner" }, { v: "intermediate", l: "📊 Intermediate" }, { v: "advanced", l: "🎯 Advanced" }],
      chips: true, echo: (v) => v[0].toUpperCase() + v.slice(1),
    },
    {
      key: "favourites", ask: () => "Finally, pick a few markets to watch. You can add more any time from the ⭐ Markets tab.", type: "multi",
      options: (a) => ASSETS.filter((x) => (a.markets || []).includes(x.market))
        .map((x) => ({ v: x.id, l: x.market === "crypto" ? `${x.ticker} · ${x.name}` : x.name })),
      chips: true, echo: (v) => v.map((id) => ASSET_BY_ID[id].name).join(", "),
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
      box.innerHTML = `<div class="row"><input type="${step.type}" ${step.type === "number" ? 'min="0" step="any" inputmode="decimal"' : ""} placeholder="${esc(step.placeholder || "")}">
        <button class="btn">Send</button></div>${step.skippable ? '<button class="linkish small" data-skip>Skip</button>' : ""}`;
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
    const compact = step.chips || opts.every((o) => !o.d);
    const optHTML = opts.map((o) => compact
      ? `<button class="chip" data-v="${esc(o.v)}">${esc(o.l)}</button>`
      : `<button class="opt" data-v="${esc(o.v)}"><b>${esc(o.l)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ""}</button>`).join("");
    box.innerHTML = `<div class="${compact ? "chips" : "opts"}" style="${compact ? "max-height:240px;overflow-y:auto" : ""}">${optHTML}</div>` +
      (step.type === "multi" ? `<button class="btn" data-done disabled>Continue</button>` : "");
    const picked = new Set();
    $$("[data-v]", box).forEach((b) => (b.onclick = () => {
      const raw = b.dataset.v;
      const v = opts.find((o) => String(o.v) === raw).v;
      if (step.type === "single") return answer(step, v);
      if (picked.has(v)) picked.delete(v); else picked.add(v);
      b.classList.toggle("on", picked.has(v));
      $("[data-done]", box).disabled = picked.size === 0;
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
    p.styles = a.styles;
    p.experience = a.experience;
    state.mode = a.mode;
    state.favourites = a.favourites;
    state.onboarded = true;
    save();

    const m = MODES[a.mode];
    const riskMoney = (a.balance * m.riskPct) / 100;
    const platformNames = a.platforms.map((k) => PLATFORMS[k].name).join(" and ");
    const tips = [];
    if (a.markets.includes("forex")) tips.push(`Forex trades will be sized in <b>lots</b> with stop loss / take profit in <b>pips and points</b>.`);
    if (a.markets.includes("crypto")) tips.push(+a.leverage > 1 ? `Crypto shorts & longs will use futures with leverage capped at <b>${Math.min(a.leverage, m.maxLeverage)}x</b> in ${m.label} mode.` : `Crypto signals will be spot buys – I'll tell you when a SELL is really "take profit / stay out".`);
    if (a.markets.includes("stocks")) tips.push(`Stock trades will be sized in <b>shares</b>.`);
    if (a.styles.includes("scalp")) tips.push(`You scalp, so I refresh every minute. Keep this tab open.`);
    if (+a.balance < 200 && a.sizing === "risk") tips.push(`With a small account, some trades won't fit even the minimum size safely. I'll warn you when that happens.`);
    if (a.experience === "beginner" && a.mode === "risky") tips.push(`As a beginner, try <b>Balanced</b> or <b>Extra Safe</b> first. Risky mode loses more often.`);
    if (a.markets.some((x) => x !== "crypto")) tips.push(`Forex & stocks run on <b>demo prices</b> until you add a free Twelve Data API key in Profile. Crypto is live right away.`);

    await botSay(`All set${p.name ? ", " + esc(p.name) : ""}! Here's how I'll work for you:
      <ul>
        <li>Trading on <b>${esc(platformNames)}</b> with ${money(a.balance, a.currency)}${+a.leverage > 1 ? ` at 1:${a.leverage}` : ""}.</li>
        <li><b>${m.label}</b> mode: ${a.sizing === "risk" ? `max loss per trade ≈ <b>${money(riskMoney, a.currency)}</b> (${m.riskPct}%)` : `you put in ${money(a.fixedAmount, a.currency)} per trade – I'll show what that risks`}.</li>
        <li>Styles: ${a.styles.map((s) => STYLES[s].label).join(", ")}.</li>
        ${tips.map((t) => `<li>${t}</li>`).join("")}
      </ul>
      Remember: I tell you what I see and why, <b>you decide</b> and place the trades.`);
    $("#obProgress").style.width = "100%";
    $("#chatInput").innerHTML = `<button class="btn">Show my signals →</button>`;
    $("#chatInput .btn").onclick = () => {
      $("#onboarding").hidden = true;
      results.clear();
      renderMode(); renderContext(); renderDataStatus(); renderMarkets();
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
    if (onClick) t.onclick = () => { onClick(); t.remove(); };
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), onClick ? 12000 : 4000);
  }

  // ------------------------------------------------------------------
  // Wire up
  // ------------------------------------------------------------------
  function bind() {
    $$(".tabs button").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));
    $$(".mode-switch button").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
    $("#refreshBtn").onclick = () => { results.clear(); refreshAll(); };
    $("#signalList").addEventListener("click", async (e) => {
      const st = e.target.closest("[data-style]");
      if (st) {
        e.stopPropagation();
        state.cardStyle[st.dataset.id] = st.dataset.style; save();
        renderSignals();
        await analyzeOne(st.dataset.id, st.dataset.style).catch(() => {});
        renderSignals();
        return;
      }
      const card = e.target.closest("[data-open]");
      if (card) openDetail(card.dataset.open);
    });
    $("#marketList").addEventListener("click", (e) => {
      const f = e.target.closest("[data-fav]");
      if (f) return toggleFav(f.dataset.fav);
      const an = e.target.closest("[data-analyze]");
      if (an) openDetail(an.dataset.analyze);
    });
    $("#marketSearch").oninput = renderMarkets;
    $$("#marketFilter .chip").forEach((c) => (c.onclick = () => {
      marketFilter = c.dataset.f;
      $$("#marketFilter .chip").forEach((x) => x.classList.toggle("on", x === c));
      renderMarkets();
    }));
    $("#detail").addEventListener("click", (e) => { if (e.target.id === "detail" || e.target.closest("[data-close]")) closeDetail(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#detail").hidden) closeDetail(); });
    $("#profileForm").addEventListener("submit", saveProfile);
    $("#redoOnboarding").onclick = startOnboarding;
    $("#clearHistory").onclick = () => { if (confirm("Clear all signal history?")) { state.history = []; save(); renderHistory(); } };
    window.addEventListener("resize", () => {
      if (!detailKey) return;
      const r = results.get(`${detailKey.id}|${detailKey.styleKey}`);
      const c = $("#dChart");
      if (r && c) Chart.draw(c, r.data.candles, r.sig);
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && state.onboarded) refreshAll(); });
  }

  async function init() {
    bind();
    renderMode();
    renderContext();
    renderDataStatus();
    renderMarkets();
    renderSignals();
    DataSource.loadFx().then(() => { if (results.size) reanalyzeAll(); });
    if (!state.onboarded) startOnboarding();
    else refreshAll();
    setInterval(renderContext, 60e3);
  }

  init();
})();
