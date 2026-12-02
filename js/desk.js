// The Desk: work on one market at a time. Chart with indicators, the bot's call,
// Claude's read of your chart (when opened inside Claude), your own plan, your own
// candles, and a ticket you can follow on your platform.
const Desk = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DATA_KEY = "signalpilot.deskdata";
  let api = null;
  let cur = { id: null, style: "short" };
  let data = null;      // { candles, source, provider, cols }
  let botSig = null;    // the bot's own analysis of the current data
  let plan = null;      // what the ticket shows (a signal-shaped object)
  let platformPick = null;
  let sample = null, canImg = false, askReady = false, img = null, ctl = null;
  let custom = {};
  let loading = 0;

  // ---------------------------------------------------------------- storage
  function loadCustom() {
    try {
      const o = JSON.parse(localStorage.getItem(DATA_KEY) || "{}");
      for (const k of Object.keys(o)) if (!ASSET_BY_ID[k] || !Array.isArray(o[k].rows)) delete o[k];
      return o;
    } catch (e) { return {}; }
  }
  function saveCustom() {
    try {
      const o = {};
      for (const k of Object.keys(custom)) o[k] = { rows: custom[k].rows.slice(-600), cols: custom[k].cols };
      localStorage.setItem(DATA_KEY, JSON.stringify(o));
    } catch (e) { /* storage full or blocked */ }
  }

  // ---------------------------------------------------------------- CSV
  const okName = (n) => typeof n === "string" && n.length > 0 && n.length <= 40 && !/^(__proto__|constructor|prototype)$/.test(n);
  function parseCSV(txt) {
    const lines = String(txt).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) throw new Error("Paste at least two rows of candles.");
    const sep = [",", ";", "\t"].map((c) => [c, lines[0].split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const sp = (l) => l.split(sep).map((x) => x.trim().replace(/^"|"$/g, ""));
    let raw = sp(lines[0]).map((h) => h.replace(/[<>]/g, "").slice(0, 40));
    let head = raw.map((h) => h.toLowerCase());
    const hasHead = head.includes("open") || head.includes("close");
    if (!hasHead) raw = head = raw.length >= 5 ? ["time", "open", "high", "low", "close", "volume"] : ["open", "high", "low", "close"];
    const fi = (n) => head.indexOf(n);
    const io = fi("open"), ih = fi("high"), il = fi("low"), ic = fi("close");
    const iv = head.findIndex((h) => /^(volume|vol|tickvol|tick volume|real volume)$/.test(h));
    const id = head.findIndex((h) => /^(date|datetime|timestamp)$/.test(h));
    const it = fi("time");
    if ([io, ih, il, ic].some((i) => i < 0)) throw new Error("Couldn't find open, high, low and close columns.");
    const used = new Set([io, ih, il, ic, iv, id, it]);
    const extra = raw.map((h, i) => [h, i]).filter(([h, i]) => !used.has(i) && okName(h));
    const rows = [];
    (hasHead ? lines.slice(1) : lines).forEach((l) => {
      const c = sp(l);
      const o = +c[io], h = +c[ih], lw = +c[il], cl = +c[ic];
      if (![o, h, lw, cl].every((v) => Number.isFinite(v) && v > 0)) return;
      const x = {};
      extra.forEach(([n, i]) => { const v = parseFloat(c[i]); if (Number.isFinite(v)) x[n] = v; });
      const tRaw = [id >= 0 ? c[id] : "", it >= 0 ? c[it] : ""].filter(Boolean).join(" ").slice(0, 30);
      const tNum = /^\d{9,13}$/.test(tRaw) ? +tRaw * (tRaw.length > 11 ? 1 : 1000) : null;
      rows.push({ t: tNum ?? tRaw, o, h: Math.max(h, o, cl), l: Math.min(lw, o, cl), c: cl, v: iv >= 0 ? +c[iv] || 0 : 0, x });
    });
    if (rows.length < 2) throw new Error("No readable candle rows found.");
    if (Date.parse(rows[0].t) > Date.parse(rows[rows.length - 1].t) || (typeof rows[0].t === "number" && rows[0].t > rows[rows.length - 1].t)) rows.reverse();
    const r = rows.slice(-1500);
    return { rows: r, cols: extra.map((e) => e[0]).filter((n) => r.filter((x) => x.x[n] != null).length >= r.length * 0.3) };
  }

  // ---------------------------------------------------------------- helpers
  const st = () => api.state();
  const esc = (s) => api.esc(s);
  const asset = () => ASSET_BY_ID[cur.id];
  const chartSettings = () => (st().chart = Chart.settings(st().chart));
  const profile = () => (api.sizingProfile ? api.sizingProfile() : st().profile);
  const unitWord = (a) => (a.market === "forex" ? "lots" : a.market === "stocks" ? "shares" : "coins");
  const sizeText = (sz) => (sz.unitLabel === "lots" ? `${sz.lots.toFixed(2)} lots` : `${sz.units} ${sz.unitLabel}`);
  const distText = (a, from, to) => (a.market === "forex" ? `${(Math.abs(to - from) / a.pip).toFixed(1)} pips` : `${((Math.abs(to - from) / from) * 100).toFixed(2)}%`);

  function syncSeg(el) { if (api.slideSeg) api.slideSeg(el); }

  // ---------------------------------------------------------------- data
  async function load() {
    const a = asset();
    const my = ++loading;
    const c = custom[a.id];
    if (c && c.rows.length >= 2) {
      data = { candles: c.rows, cols: c.cols || [], source: "yours", provider: "your data" };
    } else {
      $("#dkChartBox").classList.add("busy");
      try {
        const d = await DataSource.candles(a, STYLES[cur.style].tf, { apiKey: profile().apiKey });
        if (my !== loading) return;
        data = { ...d, cols: [] };
      } catch (e) {
        data = null;
      }
      $("#dkChartBox").classList.remove("busy");
    }
    analyse();
  }

  function analyse() {
    const a = asset();
    botSig = data && data.candles.length >= 120
      ? Engine.analyze(a, data.candles, cur.style, st().mode, { events: api.events() })
      : null;
    if (!plan || plan.source === "bot" || plan.asset.id !== a.id || plan.styleKey !== cur.style) {
      plan = botSig ? { ...botSig, source: "bot" } : null;
    } else if (plan.source === "manual" && data) {
      plan = Engine.plan(a, data.candles, cur.style, st().mode, plan.dir, plan.entry); // mode or data changed
    }
    render();
  }

  // ---------------------------------------------------------------- public
  function show(id, style) {
    const saved = st().desk || {};
    const nextId = id && ASSET_BY_ID[id] ? id
      : cur.id || (ASSET_BY_ID[saved.id] ? saved.id : null) || st().favourites[0] || "EURUSD";
    const nextStyle = style && STYLES[style] ? style
      : id && id !== cur.id ? api.styleFor(nextId)
      : cur.id ? cur.style
      : STYLES[saved.style] ? saved.style : api.styleFor(nextId);
    if (nextId !== cur.id || nextStyle !== cur.style) {
      plan = null;
      clearImg();
      const pr = $("#dkPrice");
      if (pr && nextId !== cur.id) pr.value = "";
    }
    cur = { id: nextId, style: nextStyle };
    st().desk = { ...cur };
    api.save();
    renderHead();
    load();
  }
  // Mode switched, news arrived, or profile saved: recompute without reloading prices.
  function refresh() { if (cur.id && data) analyse(); }

  // ---------------------------------------------------------------- render
  function renderHead() {
    const a = asset();
    $("#dkLogo").src = `assets/logos/${a.id}.svg`;
    $("#dkTitle").textContent = a.name;
    const favs = st().favourites;
    const list = favs.includes(a.id) ? favs : [a.id, ...favs];
    $("#dkFavs").innerHTML = list.map((id) => {
      const x = ASSET_BY_ID[id];
      return `<button class="fav-chip${id === a.id ? " on" : ""}" data-id="${id}" aria-pressed="${id === a.id}"><img src="assets/logos/${id}.svg" alt="" width="22" height="22">${esc(x.market === "crypto" ? x.ticker : x.name.replace(" (Gold)", ""))}</button>`;
    }).join("");
    const sel = $("#dkMarket");
    if (!sel.options.length) {
      sel.innerHTML = ["forex", "crypto", "stocks"].map((m) => `<optgroup label="${{ forex: "Forex & gold", crypto: "Crypto", stocks: "Stocks" }[m]}">` +
        ASSETS.filter((x) => x.market === m).map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join("") + "</optgroup>").join("");
    }
    sel.value = a.id;
    $("#dkStyle").innerHTML = Object.entries(STYLES).map(([k, s]) => `<button class="${k === cur.style ? "on" : ""}" data-style="${k}">${s.label}</button>`).join("");
    syncSeg($("#dkStyle"));
    const fav = $(`#dkFavs .fav-chip.on`);
    if (fav) fav.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function render() {
    const a = asset();
    renderHead();
    const srcTxt = !data ? "No prices yet" : data.source === "yours" ? "Your candles" : data.source === "demo" ? "Demo prices" : `Live · ${data.provider}`;
    $("#dkSub").innerHTML = `${{ forex: "Forex", crypto: "Crypto", stocks: "Stocks" }[a.market]} · ${STYLES[cur.style].tfLabel} chart · <span class="src ${data ? data.source : ""}">${esc(srcTxt)}</span>`;
    renderChartControls();
    drawChart();
    renderIndicators();
    renderBot();
    const last = data && data.candles.length ? data.candles[data.candles.length - 1].c : null;
    $("#dkPrice").placeholder = last ? `${fmt(last, a)} (last price)` : "Type the price";
    renderTicket();
  }

  function drawChart() {
    const svg = $("#dkChart");
    const empty = $("#dkEmpty");
    if (!data || data.candles.length < 2) {
      $("#dkGhost").innerHTML = "";
      svg.innerHTML = "";
      svg.style.height = "280px";
      empty.hidden = false;
      empty.textContent = "No candles yet. Open “Load your candles” below, or try again when you're online.";
      $("#dkSrc").textContent = "";
      return;
    }
    empty.hidden = true;
    const a = asset();
    const showG = chartSettings().ghosts !== false;
    $("#dkGhostBtn").setAttribute("aria-pressed", String(showG));
    const tradePlan = plan && plan.action !== "WAIT" && plan.dir;
    let gh = null;
    if (tradePlan && data.candles.length >= 230) {
      gh = api.ghostsFor(a, data.candles, cur.style, st().mode, plan.dir, { compute: false });
      if (!gh) {
        const key = `${a.id}|${cur.style}|${st().mode}|${plan.dir}`;
        clearTimeout(drawChart.t);
        drawChart.t = setTimeout(() => {
          if (!plan || `${asset().id}|${cur.style}|${st().mode}|${plan.dir}` !== key) return;
          api.ghostsFor(a, data.candles, cur.style, st().mode, plan.dir);
          drawChart();
        }, 60);
      }
    }
    Chart.render(svg, { candles: data.candles, asset: a, sig: plan, settings: chartSettings(), cols: data.cols, readout: $("#dkRead"), ghosts: showG ? gh : null });
    $("#dkGhost").innerHTML = !tradePlan ? "" : gh
      ? Chart.ghostCard(gh, { ...plan, asset: a, styleKey: cur.style, modeKey: st().mode }, { demo: data.source === "demo", riskMoney: api.riskPerTrade(st().mode), money: (v) => money(v, st().profile.currency) })
      : data.candles.length >= 230 ? `<div class="card ghost-card"><h3 class="ghost-h">${Chart.GHOST_ICON}Ghost trades</h3><p class="small muted">Replaying past setups…</p></div>` : "";
    $("#dkSrc").textContent = data.source === "yours"
      ? `${data.candles.length} candles from your data${data.cols.length ? `, with ${data.cols.length} column${data.cols.length > 1 ? "s" : ""} of your own indicators` : ""}.`
      : data.source === "demo" ? "Demo prices – not the real market. Add live prices in Profile, or load your own candles below." : `Live prices from ${data.provider}.`;
  }

  function renderChartControls() {
    const S = chartSettings();
    $$("#dkType button").forEach((b) => b.classList.toggle("on", b.dataset.t === S.type));
    syncSeg($("#dkType"));
    $("#dkUp").value = Chart.okc(S.up, Chart.DEFAULTS.up);
    $("#dkDn").value = Chart.okc(S.dn, Chart.DEFAULTS.dn);
    $("#dkLn").value = Chart.okc(S.ln, Chart.DEFAULTS.ln);
    const candle = S.type !== "line";
    $("#dkSwUp").hidden = !candle; $("#dkSwDn").hidden = !candle; $("#dkSwLn").hidden = candle;
  }

  function renderIndicators() {
    const S = chartSettings();
    const cols = data ? data.cols : [];
    $("#dkIndList").innerHTML = S.inds.map((d, k) => {
      const I = Chart.IND[d.t];
      return `<div class="ind"><b>${esc(I.n)}</b>${I.per ? `<label class="sw">Period <input type="number" min="2" max="500" value="${+d.p}" data-k="${k}" data-f="p"></label>` : ""}
        <input type="color" value="${Chart.okc(d.c, "#94a3b8")}" data-k="${k}" data-f="c" aria-label="${esc(I.n)} colour">
        <button class="x" type="button" data-del="${k}" aria-label="Remove ${esc(I.n)}">×</button></div>`;
    }).join("") || `<p class="small muted">No indicators on the chart.</p>`;
    $("#dkOwnList").innerHTML = cols.length ? `<p class="small" style="margin:14px 0 4px;color:var(--text)"><b>From your data</b></p>` + cols.map((n, k) => {
      const o = S.own[n] || {};
      return `<div class="ind"><label class="own"><input type="checkbox" data-own="${esc(n)}"${o.on !== false ? " checked" : ""}> ${esc(n)}</label>
        <input type="color" value="${Chart.okc(o.c, Chart.PAL[(k + 2) % Chart.PAL.length])}" data-ownc="${esc(n)}" aria-label="${esc(n)} colour"></div>`;
    }).join("") : "";
    const on = S.inds.length + cols.filter((n) => (S.own[n] || {}).on !== false).length;
    $("#dkIndPane summary").textContent = "Indicators" + (on ? ` · ${on} on` : "");
  }

  function renderBot() {
    const box = $("#dkBot");
    const a = asset();
    if (!data) { box.innerHTML = `<p class="small muted">Loading prices…</p>`; return; }
    if (!botSig) {
      box.innerHTML = `<p class="small muted">The bot needs at least 120 candles to read ${esc(a.name)}. You can still plan it yourself below.</p>`;
      return;
    }
    const s = botSig;
    const on = plan && plan.source === "bot";
    box.innerHTML = `<div class="bot-row">
        <span class="tag ${s.action}">${s.action}</span>
        <span class="grow"><b>${s.action === "WAIT" ? esc(s.reason) : `${s.action === "BUY" ? "Buy" : "Sell"} at ${fmt(s.entry, a)}`}</b>
        <span class="small muted" style="display:block">Confidence ${s.confidence}% · ${MODES[s.modeKey].label} mode${s.leaning ? ` · leaning ${s.leaning.toLowerCase()}` : ""}</span></span>
      </div>
      ${on ? `<p class="small muted" style="margin-top:8px">Showing in the ticket.</p>` : `<button class="btn secondary sm" id="dkUseBot" type="button" style="margin-top:10px">Show the bot's ticket</button>`}`;
    const b = $("#dkUseBot");
    if (b) b.onclick = () => { plan = { ...botSig, source: "bot" }; render(); pop(); };
  }

  // ---------------------------------------------------------------- Ask Claude
  function renderAsk() {
    const box = $("#dkAskBody");
    if (!sample) {
      box.innerHTML = `<p class="small muted">${askReady ? "Claude's chart reading works when SignalPilot is opened inside Claude. Everything else on the Desk works here." : "Connecting…"}</p>`;
      return;
    }
    box.innerHTML = `${canImg ? `<label class="drop" id="dkDrop"><input id="dkImg" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Chart screenshot">
        <img id="dkImgPrev" alt="Your chart screenshot" hidden><span id="dkImgTxt"><b>Add a chart screenshot</b><small>Optional. Keep the price scale in view.</small></span></label>
        <button type="button" class="text-btn small" id="dkImgClear" hidden>Remove screenshot</button>` : ""}
      <label class="field"><span>What you see or know <span class="muted">(optional)</span></span><textarea id="dkNotes" rows="2" placeholder="e.g. bounced off 1.0810 twice, US jobs data at 14:30"></textarea></label>
      <div class="btn-row"><button class="btn go" id="dkAskBtn" type="button">Ask Claude for a signal</button><button class="btn secondary" id="dkStop" type="button" hidden>Stop</button></div>
      <p class="small ask-msg" id="dkAskMsg" role="status"></p>`;
    if (canImg) {
      $("#dkImg").onchange = (e) => {
        const f = e.target.files[0];
        if (f && !/^image\//.test(f.type)) { askMsg("That file isn't an image. Pick a screenshot or photo."); return; }
        img = f || null; askMsg(""); showImg();
      };
      $("#dkImgClear").onclick = clearImg;
    }
    $("#dkAskBtn").onclick = ask;
    $("#dkStop").onclick = () => ctl && ctl.abort();
  }
  let imgUrl = "";
  function showImg() {
    const prev = $("#dkImgPrev");
    if (!prev) return;
    if (imgUrl) URL.revokeObjectURL(imgUrl);
    imgUrl = img ? URL.createObjectURL(img) : "";
    prev.hidden = !img;
    if (img) prev.src = imgUrl; else prev.removeAttribute("src");
    $("#dkDrop").classList.toggle("has", !!img);
    $("#dkImgClear").hidden = !img;
    $("#dkImgTxt").innerHTML = img ? "<b>Screenshot ready</b><small>Tap to swap it.</small>" : "<b>Add a chart screenshot</b><small>Optional. Keep the price scale in view.</small>";
  }
  function clearImg() { img = null; const i = $("#dkImg"); if (i) i.value = ""; showImg(); }
  const askMsg = (t) => { const m = $("#dkAskMsg"); if (m) m.textContent = t; };

  function prompt(notes, price) {
    const a = asset(), p = profile(), M = MODES[st().mode], S = STYLES[cur.style];
    const plats = (p.platforms || []).map((k) => PLATFORMS[k] && PLATFORMS[k].name).filter(Boolean).join(", ") || "not given";
    const real = data && data.source !== "demo";
    const rows = real ? data.candles.slice(-40) : [];
    const read = botSig && real ? `The app's own technical read: score ${botSig.ctx.score.toFixed(0)} (-100 strong sell to +100 strong buy), RSI ${botSig.ctx.rsi.toFixed(0)}, ADX ${Number.isFinite(botSig.ctx.adx) ? botSig.ctx.adx.toFixed(0) : "n/a"}, ATR ${fmt(botSig.ctx.atr, a)}, ${S.htfLabel} trend ${botSig.ctx.htfTrend > 0 ? "up" : botSig.ctx.htfTrend < 0 ? "down" : "flat"}.` : "";
    const news = (api.events() || []).filter((e) => e.t > Date.now() - 3600e3 && e.t < Date.now() + 48 * 3600e3).slice(0, 6)
      .map((e) => `${e.currency} ${e.title} at ${new Date(e.t).toISOString().slice(0, 16).replace("T", " ")} UTC`).join("; ");
    return `You are a careful trading analyst inside a signals app. You have NO live market data: use only what is below${img ? " and the attached chart screenshot (read the last price, recent swing high and low, trend and key levels from it)" : ""}. Never promise profit. If the setup is not clear, answer no_trade.
Trader: platforms ${plats}; experience ${p.experience}; account ${p.balance} ${p.currency}; leverage 1:${p.leverage}.
Market: ${a.name} (${a.market}). ${price > 0 ? `Current price typed by the trader: ${price}.` : rows.length ? `Current price: ${rows[rows.length - 1].c}.` : "Current price: read it from the screenshot (the last price on the right-hand scale)."}
${rows.length ? `Recent ${S.tfLabel} candles (oldest first, O/H/L/C):\n` + rows.map((x) => `${fmt(x.o, a)}/${fmt(x.h, a)}/${fmt(x.l, a)}/${fmt(x.c, a)}`).join("\n") : "No candle data is available; the app's prices are a demo."}
${read}
${news ? "High-impact news this week: " + news + "." : ""}
Trader notes: ${notes || "none"}
Style: ${S.label} on the ${S.tfLabel} chart; typical hold ${S.hold}.
Mode: ${M.label}. ${st().mode === "safe" ? "Only trade a clean, obvious setup with the trend; stop beyond structure; first target at least 1x the risk. Prefer no_trade when in doubt." : st().mode === "balanced" ? "Trade reasonable setups; first target at least 1.5x the risk." : "Momentum and counter-trend setups allowed; tighter stop; first target at least 2x the risk."}
Decide long, short or no_trade. Entry is the current price (market) or a nearby limit price.
Reply with ONLY this JSON:
{"price":0,"decision":"long|short|no_trade","order":"market|limit","entry":0,"sl":0,"tp1":0,"tp2":0,"confidence":"low|medium|high","hold":"how long to hold, short","reasons":["3 to 5 short plain-English reasons"],"invalidation":"what would prove the idea wrong","watch":"for no_trade: what would make it a trade"}`;
  }

  const sstr = (v) => (typeof v === "string" ? v.slice(0, 300) : "");
  const sarr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6).map((x) => x.slice(0, 240)) : []);

  async function ask() {
    const a = asset();
    const typed = +$("#dkPrice").value;
    const notes = ($("#dkNotes").value || "").trim().slice(0, 800);
    const realData = data && data.source !== "demo";
    if (!(typed > 0) && !img && !realData) {
      askMsg(canImg ? "These are demo prices, so add a chart screenshot or type the current price first." : "These are demo prices, so type the current price first.");
      $("#dkPrice").focus();
      return;
    }
    const btn = $("#dkAskBtn"), stop = $("#dkStop");
    btn.disabled = true; btn.textContent = `Claude is reading ${a.name}…`; stop.hidden = false;
    $("#dkAsk").classList.add("thinking");
    askMsg("This can take up to a minute.");
    ctl = new AbortController();
    try {
      const j = await sample.json(prompt(notes, typed), { modelTier: "complex", signal: ctl.signal, ...(img && canImg ? { images: [img] } : {}) });
      const ref = typed > 0 ? typed : +j.price > 0 ? +j.price : realData ? data.candles[data.candles.length - 1].c : +j.entry;
      if (!(ref > 0)) throw { code: "invalid_json" };
      const d = String(j.decision || "").toLowerCase();
      const extra = { reasons: sarr(j.reasons), invalidation: sstr(j.invalidation), confidenceText: sstr(j.confidence), hold: sstr(j.hold), price: ref };
      if (!/long|short/.test(d) || d.includes("no")) {
        plan = { asset: a, styleKey: cur.style, modeKey: st().mode, action: "WAIT", source: "claude", reasons: extra.reasons, watch: sstr(j.watch), confidenceText: extra.confidenceText };
      } else {
        let entry = +j.entry;
        let order = j.order === "limit" ? "limit" : "market";
        if (!(entry > 0) || Math.abs(entry - ref) / ref > 0.1) { entry = ref; order = "market"; }
        const candles = data && data.candles.length > 20 ? data.candles : null;
        plan = Engine.fromLevels(a, candles, cur.style, st().mode, { dir: d.includes("long") ? 1 : -1, entry, sl: +j.sl, tp1: +j.tp1, tp2: +j.tp2, order, extra });
      }
      askMsg("");
      render(); pop();
    } catch (e) {
      const code = e && e.code;
      if (code === "cancelled") askMsg("Stopped.");
      else if (code === "not_granted" || code === "sampling_disabled" || code === "capability_disabled") { sample = null; askReady = true; renderAsk(); }
      else if (code === "rate_limited") askMsg("Too many requests right now. Wait a minute, then try again.");
      else if (code === "image_rejected") askMsg("That image couldn't be used. Try a PNG or JPG screenshot.");
      else askMsg("Claude's answer couldn't be read. Try again, or plan it yourself below.");
    } finally {
      const b = $("#dkAskBtn");
      if (b) { b.disabled = false; b.textContent = "Ask Claude for a signal"; }
      const s2 = $("#dkStop"); if (s2) s2.hidden = true;
      $("#dkAsk").classList.remove("thinking");
      ctl = null;
    }
  }

  // ---------------------------------------------------------------- your own plan
  function planYourself(dir) {
    const a = asset();
    if (!data || data.candles.length < 20) { api.toast("Load some candles first, so the bot can size the stop."); return; }
    const typed = +$("#dkPrice").value;
    plan = Engine.plan(a, data.candles, cur.style, st().mode, dir, typed > 0 ? typed : null);
    render(); pop();
  }

  // ---------------------------------------------------------------- ticket
  function ladder(p, a) {
    const lv = [...p.tps.map((v, i) => [`TP${i + 1}`, v, "tp"]).reverse(), [p.entryType === "limit" ? "Limit" : "Entry", p.entry, "en"], ["Stop", p.sl, "sl"]];
    const now = p.ctx && p.ctx.price;
    if (now > 0 && Math.abs(now - p.entry) / p.entry > 1e-4) lv.push(["Now", now, "now"]);
    const v = lv.map((l) => l[1]), mx = Math.max(...v), mn = Math.min(...v), sp = mx - mn || 1;
    const y = (x) => 5 + ((mx - x) / sp) * 90;
    const it = lv.map((l) => ({ n: l[0], v: l[1], c: l[2], y: y(l[1]) })).sort((q, w) => q.y - w.y);
    let last = -99;
    it.forEach((i) => { i.ly = Math.max(i.y, last + 10); last = i.ly; });
    const over = last - 97;
    if (over > 0) it.forEach((i) => (i.ly -= over));
    const zone = (p1, p2, c) => `<div class="zone ${c}" style="top:${Math.min(y(p1), y(p2))}%;height:${Math.abs(y(p1) - y(p2))}%"></div>`;
    return `<div class="ladder" role="img" aria-label="Price levels: ${it.map((i) => i.n + " " + fmt(i.v, a)).join(", ")}">
      ${zone(p.entry, p.tps[2], "win")}${zone(p.entry, p.sl, "loss")}
      ${it.map((i) => `<div class="rung ${i.c}" style="top:${i.y}%"></div>`).join("")}
      ${it.map((i) => `<div class="lb ${i.c}" style="top:${i.ly}%"><span>${i.n}</span><b>${fmt(i.v, a)}</b></div>`).join("")}</div>`;
  }

  const SRC = { bot: "Bot signal", manual: "Your plan", claude: "Claude's read" };

  function ticketText(p, a, sz) {
    return `${a.name} — ${p.action} (${STYLES[p.styleKey].label}, ${MODES[p.modeKey].label})
Entry ${fmt(p.entry, a)} ${p.entryType === "limit" ? "limit" : "market"}
Stop loss ${fmt(p.sl, a)} (${distText(a, p.entry, p.sl)})
Targets ${p.tps.map((t) => fmt(t, a)).join(" / ")}
Size ${sizeText(sz)} · risk ${money(sz.risk, sz.ccy)}
Hold: ${p.hold || STYLES[p.styleKey].hold}
From SignalPilot. Not financial advice.`;
  }

  function renderTicket() {
    const el = $("#dkTicket");
    const a = asset();
    const p = plan;
    if (!p) {
      el.innerHTML = `<div class="banner none"><h2>No ticket yet</h2><p>${data ? "Ask Claude or plan a trade to build one." : "Loading prices…"}</p></div>
        <p class="small muted">The ticket shows direction, entry, stop loss, three targets, your size in ${unitWord(a)}, and the exact steps for your platform.</p>`;
      return;
    }
    const tag = `<span class="src-tag">${SRC[p.source] || "Signal"}</span>`;
    if (p.action === "WAIT") {
      const reasons = p.source === "claude" ? p.reasons : (p.blockers || []);
      el.innerHTML = `<div class="banner none">${tag}<h2>No trade on ${esc(a.name)}</h2>
          <p>${esc(MODES[p.modeKey].label)} mode · ${esc(STYLES[p.styleKey].label)}${p.confidence ? ` · confidence ${p.confidence}%` : p.confidenceText ? ` · confidence ${esc(p.confidenceText)}` : ""}</p></div>
        ${reasons && reasons.length ? `<h3>Why</h3><ul>${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        ${p.watch ? `<h3>Wait for</h3><p>${esc(p.watch)}</p>` : ""}
        <p class="small muted">Sitting out is a valid signal. You can still plan a buy or sell yourself, or ask again when price moves.</p>`;
      return;
    }
    const prof = profile();
    const sz = Engine.size(p, prof);
    const mode = MODES[p.modeKey];
    const split = mode.split;
    const L = p.dir === 1;
    const winAll = sz.profits.reduce((s, x, i) => s + (x * split[i]) / 100, 0);
    const why = p.source === "bot" ? p.factors.filter((f) => f.pts).sort((q, w) => Math.abs(w.pts) - Math.abs(q.pts)).slice(0, 4).map((f) => f.text) : (p.reasons || []);
    const warns = [...sz.warnings];
    if (p.rebuilt) warns.unshift("Claude's levels didn't line up, so the stop and targets were rebuilt from your mode's rules.");
    if (data && data.source === "demo" && p.source !== "claude") warns.unshift("These levels come from demo prices, not the real market.");
    if (p.news && p.news.length) warns.push(`High-impact news: ${p.news[0].currency} ${p.news[0].title} ${p.news[0].when}.`);
    if (prof.experience === "beginner" && p.modeKey === "risky") warns.push("Risky mode is hard on beginners. Balanced or Safe is a better start.");
    const compatible = Object.entries(PLATFORMS).filter(([, x]) => x.markets.includes(a.market));
    const pid = platformPick && PLATFORMS[platformPick] && PLATFORMS[platformPick].markets.includes(a.market) ? platformPick : Platforms.forMarket(prof, a.market);
    const steps = Platforms.steps(p, sz, { ...prof, platforms: [pid] });
    const conf = p.confidence ? `${p.confidence}%` : p.confidenceText ? esc(p.confidenceText) : "";
    el.innerHTML = `<div class="banner ${p.action}">${tag}<h2>${L ? "Buy" : "Sell"} ${esc(a.name)}</h2>
        <p>${p.entryType === "limit" ? `Limit order at ${fmt(p.entry, a)}` : `Market order at ~${fmt(p.entry, a)}`} · ${esc(STYLES[p.styleKey].label)} · ${esc(mode.label)}${conf ? ` · confidence ${conf}` : ""}</p></div>
      <div class="tk-top">${ladder(p, a)}
        <div class="pl">
          <div class="t lose"><span>If stopped out</span><b>−${money(sz.risk, sz.ccy)}</b></div>
          <div class="t win"><span>At target 1</span><b>+${money(sz.profits[0], sz.ccy)}</b></div>
          <div class="t win"><span>All targets</span><b>+${money(winAll, sz.ccy)}</b></div>
          <div class="t size"><span>Size</span><b>${esc(sizeText(sz))}</b></div>
        </div></div>
      <table class="tk"><tbody>
        <tr><td>Order</td><td>${p.entryType === "limit" ? (L ? "Buy" : "Sell") + " limit" : "Market"} @ ${fmt(p.entry, a)}</td></tr>
        <tr><td>Stop loss<small>${distText(a, p.entry, p.sl)} away</small></td><td class="r">${fmt(p.sl, a)}</td></tr>
        ${p.tps.map((t, i) => `<tr><td>Target ${i + 1}<small>${distText(a, p.entry, t)} · ${p.rr[i]}× risk · close ${split[i]}%</small></td><td class="g">${fmt(t, a)}</td></tr>`).join("")}
        <tr><td>${a.market === "stocks" ? "Cost" : "Margin needed"}<small>${a.market === "stocks" ? "position value" : `at 1:${sz.lev}`}</small></td><td>${money(sz.margin, sz.ccy)}</td></tr>
        <tr><td>Hold for</td><td class="wrap">${esc(p.hold || STYLES[p.styleKey].hold)}</td></tr>
      </tbody></table>
      ${warns.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
      ${why.length ? `<h3>Why</h3><ul>${why.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
      ${p.invalidation ? `<h3>The idea is wrong if</h3><p>${esc(p.invalidation)}</p>` : ""}
      <h3>How to place it</h3>
      <select class="select" id="dkPlatform" aria-label="Platform">${compatible.map(([k, x]) => `<option value="${k}"${k === pid ? " selected" : ""}>On ${esc(x.name)}</option>`).join("")}</select>
      <ol class="steps">${steps.steps.map((x) => `<li>${x}</li>`).join("")}</ol>
      ${steps.notes.map((n) => `<p class="note">${n}</p>`).join("")}
      <details class="acc inner"><summary>Managing the trade</summary><div class="acc-body"><ul>${Platforms.management(p).map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div></details>
      ${api.walletOn() ? `<div class="take-wrap">${api.takeButtonHTML({ ...p, asset: a })}</div>` : ""}
      <div class="btn-row" style="margin-top:14px"><button class="btn${api.walletOn() ? " secondary" : ""}" id="dkCopy" type="button">Copy ticket</button>
        ${p.source === "bot" ? `<button class="btn secondary" id="dkFull" type="button">Full signal page</button>` : ""}
        <span class="small muted" id="dkCopyMsg" role="status"></span></div>
      <textarea id="dkCopyTxt" class="copy-fallback" readonly hidden></textarea>`;
    $("#dkPlatform").onchange = (e) => { platformPick = e.target.value; renderTicket(); };
    const take = $("#dkTicket [data-take]");
    if (take) take.onclick = () => {
      const last = data && data.candles.length ? data.candles[data.candles.length - 1].t : null;
      if (api.takeTrade({ ...p, asset: a }, p.lastBarTime != null ? p.lastBarTime : last)) renderTicket();
    };
    $("#dkCopy").onclick = () => {
      const t = ticketText(p, a, sz);
      const done = () => { $("#dkCopyMsg").textContent = "Copied"; };
      const fail = () => { const ta = $("#dkCopyTxt"); ta.hidden = false; ta.value = t; ta.select(); $("#dkCopyMsg").textContent = "Copy blocked here. Select the text below."; };
      try { navigator.clipboard.writeText(t).then(done, fail); } catch (e) { fail(); }
    };
    const full = $("#dkFull");
    if (full) full.onclick = () => api.openDetail(a.id, cur.style);
  }

  function pop() {
    const t = $("#dkTicket");
    t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop");
    if (window.innerWidth < 900) t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  // ---------------------------------------------------------------- events
  function bind() {
    $("#dkFavs").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b && b.dataset.id !== cur.id) show(b.dataset.id); });
    $("#dkMarket").addEventListener("change", (e) => show(e.target.value));
    $("#dkStyle").addEventListener("click", (e) => {
      const b = e.target.closest("[data-style]");
      if (!b || b.dataset.style === cur.style) return;
      show(cur.id, b.dataset.style);
    });
    $("#dkGhostBtn").addEventListener("click", () => {
      const S = chartSettings(); S.ghosts = S.ghosts === false; api.save(); drawChart();
    });
    $("#dkType").addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]"); if (!b) return;
      chartSettings().type = b.dataset.t; api.save(); renderChartControls(); drawChart();
    });
    [["#dkUp", "up"], ["#dkDn", "dn"], ["#dkLn", "ln"]].forEach(([q, k]) => $(q).addEventListener("input", (e) => { chartSettings()[k] = e.target.value; api.save(); drawChart(); }));
    $("#dkPreset").addEventListener("change", (e) => {
      const p = Chart.PRESETS[e.target.value]; if (!p) return;
      const S = chartSettings(); [S.up, S.dn, S.ln] = p; e.target.value = ""; api.save(); renderChartControls(); drawChart();
    });
    $("#dkIndList").addEventListener("input", (e) => {
      const t = e.target, k = t.dataset.k; if (k == null) return;
      const d = chartSettings().inds[+k]; if (!d) return;
      if (t.dataset.f === "p") { const v = Math.round(+t.value); if (!(v >= 2 && v <= 500)) return; d.p = v; } else d.c = t.value;
      api.save(); drawChart();
    });
    $("#dkIndList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-del]"); if (!b) return;
      chartSettings().inds.splice(+b.dataset.del, 1); api.save(); renderIndicators(); drawChart();
    });
    $("#dkIndAdd").addEventListener("change", (e) => {
      const t = e.target.value; if (!Chart.IND[t]) return;
      const S = chartSettings(), used = S.inds.map((d) => d.c);
      S.inds.push({ t, p: Chart.IND[t].per || 0, c: Chart.PAL.find((c) => !used.includes(c)) || Chart.PAL[0] });
      e.target.value = ""; api.save(); renderIndicators(); drawChart();
    });
    const ownChange = (e) => {
      const t = e.target, n = t.dataset.own || t.dataset.ownc; if (!okName(n)) return;
      const S = chartSettings(); const o = (S.own[n] = S.own[n] || {});
      if (t.dataset.own) { o.on = t.checked; renderIndicators(); } else o.c = t.value;
      api.save(); drawChart();
    };
    $("#dkOwnList").addEventListener("change", ownChange);
    $("#dkOwnList").addEventListener("input", (e) => { if (e.target.dataset.ownc) ownChange(e); });
    const loadCSV = (txt) => {
      try {
        const d = parseCSV(txt);
        custom[cur.id] = d; saveCustom();
        $("#dkCsvMsg").textContent = `Loaded ${d.rows.length} candles${d.cols.length ? ` and ${d.cols.length} indicator column${d.cols.length > 1 ? "s" : ""}` : ""} for ${asset().name}.${d.rows.length < 120 ? " The bot needs 120+ candles for its own call; your own plans work now." : ""}`;
        plan = null; load();
      } catch (e) { $("#dkCsvMsg").textContent = e.message || "That data couldn't be read. Check it has open, high, low and close columns."; }
    };
    $("#dkCsvGo").addEventListener("click", () => loadCSV($("#dkCsvTxt").value));
    $("#dkCsvFile").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 5e6) { $("#dkCsvMsg").textContent = "That file is over 5 MB. Export fewer bars."; return; }
      f.text().then(loadCSV, () => { $("#dkCsvMsg").textContent = "That file couldn't be opened."; });
    });
    $("#dkCsvClr").addEventListener("click", () => {
      delete custom[cur.id]; saveCustom();
      $("#dkCsvTxt").value = ""; $("#dkCsvFile").value = "";
      $("#dkCsvMsg").textContent = `Back to ${profile().apiKey || asset().market === "crypto" ? "live" : "app"} prices for ${asset().name}.`;
      plan = null; load();
    });
    $("#dkBuy").addEventListener("click", () => planYourself(1));
    $("#dkSell").addEventListener("click", () => planYourself(-1));
    Chart.watch($("#dkChart"), () => { if (data) drawChart(); });
  }

  function init(a) {
    api = a;
    custom = loadCustom();
    bind();
    renderAsk();
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("sample").then(async (s) => {
        sample = s; askReady = true;
        if (s) { try { canImg = !!(await s.limits()).images; } catch (e) { canImg = false; } }
        renderAsk();
      }, () => { askReady = true; renderAsk(); });
    } else {
      askReady = true;
      renderAsk();
    }
  }

  return { init, show, refresh, current: () => cur };
})();
