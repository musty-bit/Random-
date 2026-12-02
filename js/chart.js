// Price chart (SVG): candles or line, indicators, your own data columns,
// trade levels with win / loss zones, and an OHLC readout on hover.
// Used by the signal page and the Desk.
const Chart = (() => {
  const DEFAULTS = {
    type: "candle", up: "#12a150", dn: "#e23b52", ln: "#2563eb",
    inds: [{ t: "ema", p: 20, c: "#d97706" }, { t: "ema", p: 50, c: "#7c3aed" }],
    own: {},
  };
  const IND = {
    sma: { n: "SMA", per: 20 }, ema: { n: "EMA", per: 20 }, bb: { n: "Bollinger", per: 20 },
    vwap: { n: "VWAP" }, rsi: { n: "RSI", per: 14 }, macd: { n: "MACD 12/26/9" },
  };
  const PRESETS = {
    classic: ["#12a150", "#e23b52", "#2563eb"],
    teal: ["#0d9488", "#f43f5e", "#0d9488"],
    ocean: ["#2563eb", "#ea580c", "#2563eb"],
    mono: ["#0f172a", "#94a3b8", "#0f172a"],
  };
  const PAL = ["#d97706", "#7c3aed", "#0284c7", "#ea580c", "#db2777", "#64748b"];
  // Colours saved while the app was dark, mapped to their light-theme versions.
  const OLD = { "#2fcf7f": "#12a150", "#ff5c70": "#e23b52", "#e2e8f0": "#2563eb", "#facc15": "#d97706", "#a78bfa": "#7c3aed",
    "#38bdf8": "#0284c7", "#fb923c": "#ea580c", "#f472b6": "#db2777", "#2dd4bf": "#0d9488", "#fb7185": "#f43f5e",
    "#60a5fa": "#2563eb", "#e8edf6": "#0f172a", "#5d6a82": "#94a3b8" };
  const lighten = (c) => OLD[String(c || "").toLowerCase()] || c;
  const okc = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : d);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clean = (arr) => arr.map((v) => (Number.isFinite(v) ? v : null));
  const fmtN = (v) => (!Number.isFinite(v) ? "–" : Math.abs(v) >= 100 ? v.toFixed(1) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(3));
  const indName = (i) => IND[i.t].n + (IND[i.t].per ? " " + i.p : "");

  function settings(s) {
    const o = { ...DEFAULTS, ...(s || {}) };
    o.up = lighten(o.up); o.dn = lighten(o.dn); o.ln = lighten(o.ln);
    o.inds = (Array.isArray(o.inds) ? o.inds : DEFAULTS.inds).filter((d) => d && IND[d.t]);
    o.inds.forEach((d) => { d.c = lighten(d.c); });
    if (!o.own || typeof o.own !== "object") o.own = {};
    return o;
  }

  function vwap(rows) {
    let pv = 0, vv = 0;
    return rows.map((x) => { if (!(x.v > 0)) return null; pv += ((x.h + x.l + x.c) / 3) * x.v; vv += x.v; return pv / vv; });
  }

  function calc(d, rows) {
    const C = rows.map((x) => x.c);
    const p = Math.max(2, Math.min(500, Math.round(+d.p || IND[d.t].per || 14)));
    if (d.t === "sma") return { pane: "price", lines: [{ v: clean(TA.sma(C, p)), c: d.c }] };
    if (d.t === "ema") return { pane: "price", lines: [{ v: clean(TA.ema(C, p)), c: d.c }] };
    if (d.t === "bb") {
      const b = TA.bollinger(C, p, 2);
      return { pane: "price", lines: [{ v: clean(b.mid), c: d.c }, { v: clean(b.upper), c: d.c, o: 0.55 }, { v: clean(b.lower), c: d.c, o: 0.55 }] };
    }
    if (d.t === "vwap") return { pane: "price", lines: [{ v: vwap(rows), c: d.c }] };
    if (d.t === "rsi") return { pane: "sub", fix: [0, 100], guides: [30, 70], lines: [{ v: clean(TA.rsi(C, p)), c: d.c }] };
    const m = TA.macd(C);
    return { pane: "sub", guides: [0], hist: clean(m.hist), lines: [{ v: clean(m.line), c: d.c }, { v: clean(m.signal), c: "#64748b", o: 0.9 }] };
  }

  // Extra numeric columns from the trader's own CSV: on the price pane if they look like prices.
  function ownLines(rows, cols, S) {
    if (!cols || !cols.length || !rows.length) return [];
    const lo = Math.min(...rows.map((x) => x.l)), hi = Math.max(...rows.map((x) => x.h)), sp = hi - lo;
    return cols.map((n, k) => [n, k]).filter(([n]) => (S.own[n] || {}).on !== false).map(([n, k]) => {
      const v = rows.map((x) => (x.x && x.x[n] != null ? x.x[n] : null));
      const vs = v.filter((x) => x != null).sort((a, b) => a - b);
      const med = vs[vs.length >> 1];
      return { nm: n, pane: med >= lo - sp && med <= hi + sp ? "price" : "sub", lines: [{ v, c: okc((S.own[n] || {}).c, PAL[(k + 2) % PAL.length]) }] };
    });
  }

  function timeLabel(t, spanMs) {
    if (typeof t === "number") {
      const d = new Date(t);
      if (spanMs > 3 * 86400e3) return d.toLocaleDateString([], { day: "numeric", month: "short" });
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    const s = String(t).replace("T", " ");
    const m = s.match(/\d{1,2}:\d{2}/), dd = s.match(/\d{4}[./-]\d{2}[./-]\d{2}/);
    return m && dd ? dd[0].slice(5).replace(/[./]/g, "-") + " " + m[0] : m ? m[0] : dd ? dd[0].slice(5) : s.slice(0, 10);
  }

  const states = new WeakMap();

  // opts: { candles, asset, sig, settings, cols, readout, height, ghosts }
  // ghosts: Engine.ghosts() result – past paths drawn in a "future" area right of the last candle.
  function render(svg, opts) {
    const W = Math.round(svg.getBoundingClientRect().width);
    if (W < 60) return;
    const S = settings(opts.settings);
    const a = opts.asset;
    const rows = opts.candles || [];
    if (rows.length < 2) { svg.innerHTML = ""; return; }
    const sig = opts.sig && opts.sig.action !== "WAIT" && opts.sig.entry > 0 ? opts.sig : null;
    const H0 = opts.height || (W < 600 ? 280 : 360);
    const gh = sig && opts.ghosts && opts.ghosts.list && opts.ghosts.list.some((g) => g.path.length > 1) ? opts.ghosts : null;
    const FW = gh ? Math.round((W - 86) * (W < 520 ? 0.3 : 0.32)) : 0;
    const n = Math.max(2, Math.min(rows.length, Math.floor((W - 86 - FW) / (W < 520 ? 6 : 8))));
    const off = rows.length - n;
    const r = rows.slice(off);
    const all = S.inds.map((i) => ({ ...calc(i, rows), nm: indName(i) })).concat(ownLines(rows, opts.cols, S));
    const priceInds = all.filter((x) => x.pane === "price");
    const subs = all.filter((x) => x.pane === "sub");
    const SH = 92, H = H0 + subs.length * (SH + 10);
    svg.style.height = H + "px";
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const R = 80, L = 6, T = 30, B = 24, PW = W - R - L, CW = PW - FW, cw = CW / n, ph = H0 - T - B;

    let lo = Math.min(...r.map((x) => x.l)), hi = Math.max(...r.map((x) => x.h));
    const span0 = hi - lo || hi * 0.001;
    const levels = sig ? [
      ...sig.tps.map((v, i) => ({ nm: `TP${i + 1}`, v, c: "var(--buy)", dash: true })).reverse(),
      { nm: sig.entryType === "limit" ? "Limit" : "Entry", v: sig.entry, c: "var(--entry)" },
      { nm: "Stop", v: sig.sl, c: "var(--sell)", dash: true },
    ] : [];
    levels.forEach((l) => { if (Math.abs(l.v - (lo + hi) / 2) < span0 * 4) { lo = Math.min(lo, l.v); hi = Math.max(hi, l.v); } });
    const gPrice = (y) => sig.entry + sig.dir * y * sig.slDist;
    if (gh) {
      const top = Math.abs(sig.tps[2] - sig.entry) / sig.slDist + 0.6;
      gh.list.forEach((g) => g.path.forEach((y) => {
        const v = gPrice(Math.max(-1.4, Math.min(top, y)));
        lo = Math.min(lo, v); hi = Math.max(hi, v);
      }));
    }
    priceInds.forEach((x) => x.lines.forEach((l) => l.v.slice(off).forEach((v) => {
      if (v != null && v > lo - span0 * 0.5 && v < hi + span0 * 0.5) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    })));
    const pad = (hi - lo) * 0.07 || hi * 0.001;
    lo -= pad; hi += pad;
    const X = (i) => L + (i + 0.5) * cw;
    const Y = (v) => T + ((hi - v) / (hi - lo)) * ph;
    const path = (vals, Yf) => {
      let p = "", pen = false;
      vals.forEach((v, i) => {
        if (v == null || !Number.isFinite(v)) { pen = false; return; }
        p += (pen ? "L" : "M") + X(i).toFixed(1) + "," + Yf(v).toFixed(1);
        pen = true;
      });
      return p;
    };
    const up = okc(S.up, DEFAULTS.up), dn = okc(S.dn, DEFAULTS.dn), ln = okc(S.ln, DEFAULTS.ln);
    const f = (v) => fmt(v, a);
    const cid = "c" + Math.random().toString(36).slice(2, 8);

    let s = `<defs><clipPath id="${cid}"><rect x="${L}" y="${T}" width="${PW}" height="${ph}"/></clipPath>
      <linearGradient id="${cid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ln}" stop-opacity=".22"/><stop offset="1" stop-color="${ln}" stop-opacity="0"/></linearGradient></defs>`;

    // win / loss zones
    if (sig) {
      const z = (y1, y2, col) => `<rect x="${L}" width="${PW}" y="${Math.min(Y(y1), Y(y2))}" height="${Math.abs(Y(y1) - Y(y2))}" fill="${col}"/>`;
      s += `<g clip-path="url(#${cid})">${z(sig.entry, sig.tps[2], "rgba(47,207,127,.07)")}${z(sig.entry, sig.sl, "rgba(255,92,112,.08)")}</g>`;
    }
    // the "future" area where ghost trades run
    if (gh) {
      const x0 = L + CW;
      s += `<rect x="${x0}" y="${T}" width="${FW}" height="${ph}" class="fut"/><line x1="${x0}" x2="${x0}" y1="${T}" y2="${T + ph}" class="fut-edge"/>`;
      s += `<text x="${x0 + 8}" y="${T + 14}" class="fut-label">Past setups</text>`;
    }
    // grid + price axis
    for (let k = 0; k <= 4; k++) {
      const v = lo + ((hi - lo) * k) / 4, y = Y(v);
      s += `<line x1="${L}" x2="${L + PW}" y1="${y}" y2="${y}" stroke="rgba(138,150,173,.12)"/>`;
      if (!levels.some((l) => Math.abs(Y(l.v) - y) < 14)) s += `<text x="${W - R + 8}" y="${y + 4}" class="ax">${f(v)}</text>`;
    }
    // time axis
    const spanMs = typeof r[0].t === "number" ? r[r.length - 1].t - r[0].t : 0;
    const every = Math.max(1, Math.round(n / (W < 520 ? 3 : 6)));
    for (let i = Math.floor(every / 2); i < n; i += every) {
      if (r[i].t !== "" && r[i].t != null) s += `<text x="${X(i)}" y="${H0 - 6}" text-anchor="middle" class="ax">${esc(timeLabel(r[i].t, spanMs))}</text>`;
    }
    // price
    s += `<g clip-path="url(#${cid})">`;
    if (S.type === "line") {
      const pts = r.map((x, i) => X(i).toFixed(1) + "," + Y(x.c).toFixed(1)).join(" ");
      s += `<polygon points="${X(0)},${T + ph} ${pts} ${X(n - 1)},${T + ph}" fill="url(#${cid}g)"/><polyline points="${pts}" fill="none" stroke="${ln}" stroke-width="2" stroke-linejoin="round"/>`;
    } else {
      const bw = Math.max(1, cw * 0.66);
      r.forEach((x, i) => {
        const c = x.c >= x.o ? up : dn;
        const y1 = Y(Math.max(x.o, x.c)), y2 = Y(Math.min(x.o, x.c));
        s += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(x.h)}" y2="${Y(x.l)}" stroke="${c}" stroke-width="1"/><rect x="${X(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(1, y2 - y1)}" rx="${bw > 4 ? 1 : 0}" fill="${c}"/>`;
      });
    }
    priceInds.forEach((x) => x.lines.forEach((l) => {
      s += `<path d="${path(l.v.slice(off), Y)}" fill="none" stroke="${okc(l.c, "#94a3b8")}" stroke-width="1.6" opacity="${l.o || 0.9}"/>`;
    }));
    // ghost trades: each past path, coloured by how it ended, drawn in one after another
    if (gh) {
      const x0 = L + CW + 4, span = FW - 12;
      const fx = (k) => x0 + (k / gh.horizon) * span;
      gh.list.forEach((g, gi) => {
        if (g.path.length < 2) return;
        const cls = !g.done ? "run" : g.hit >= 1 || g.R > 0 ? "win" : "loss";
        const pts = g.path.map((y, k) => `${fx(k).toFixed(1)},${Y(gPrice(y)).toFixed(1)}`).join(" ");
        const end = g.path.length - 1;
        s += `<polyline points="${pts}" class="ghost ${cls}" pathLength="1" style="--d:${gi}"/>`;
        if (g.done) s += `<circle cx="${fx(end).toFixed(1)}" cy="${Y(gPrice(g.path[end])).toFixed(1)}" r="2.6" class="gdot ${cls}" style="--d:${gi}"/>`;
      });
    }
    s += "</g>";

    // trade levels, with labels that never overlap
    if (levels.length) {
      const tags = levels.map((l) => ({ ...l, y: Y(l.v) })).filter((g) => g.y >= T - 2 && g.y <= T + ph + 2).sort((p, q) => p.y - q.y);
      let last = -99;
      tags.forEach((g) => { g.ly = Math.max(g.y, last + 21); last = g.ly; });
      const over = last - (T + ph);
      if (over > 0) tags.forEach((g) => (g.ly -= over));
      tags.forEach((g) => {
        s += `<line x1="${L}" x2="${L + PW}" y1="${g.y}" y2="${g.y}" style="stroke:${g.c}" stroke-width="1.4"${g.dash ? ' stroke-dasharray="6 4"' : ""}/>`;
        s += `<text x="${L + CW - 6}" y="${g.y - 5}" text-anchor="end" class="lvl" style="fill:${g.c}">${g.nm}</text>`;
        s += `<rect x="${W - R + 2}" y="${g.ly - 10}" width="${R - 4}" height="20" rx="7" style="fill:${g.c}"/><text x="${W - R + 9}" y="${g.ly + 4}" class="tagt">${f(g.v)}</text>`;
      });
    } else {
      const c = r[n - 1].c, y = Y(c);
      s += `<line x1="${L}" x2="${L + PW}" y1="${y}" y2="${y}" style="stroke:var(--text)" stroke-dasharray="2 4" opacity=".45"/><rect x="${W - R + 2}" y="${y - 10}" width="${R - 4}" height="20" rx="7" style="fill:var(--text)"/><text x="${W - R + 9}" y="${y + 4}" class="tagt">${f(c)}</text>`;
    }

    // indicator panes (RSI, MACD, own columns)
    let top = H0;
    subs.forEach((x) => {
      const y0 = top + 4;
      top += SH + 10;
      const vals = x.lines.flatMap((l) => l.v.slice(off)).concat(x.hist ? x.hist.slice(off) : []).filter((v) => v != null && Number.isFinite(v));
      if (!vals.length) return;
      let [a0, a1] = x.fix || [Math.min(...vals), Math.max(...vals)];
      if (a1 - a0 < 1e-12) { a0 -= 1; a1 += 1; }
      const Ys = (v) => y0 + 8 + ((a1 - v) / (a1 - a0)) * (SH - 16);
      s += `<rect x="${L}" y="${y0}" width="${PW}" height="${SH}" rx="10" fill="none" stroke="rgba(138,150,173,.18)"/>`;
      (x.guides || []).forEach((g) => {
        if (g >= a0 && g <= a1) s += `<line x1="${L}" x2="${L + PW}" y1="${Ys(g)}" y2="${Ys(g)}" stroke="rgba(138,150,173,.22)" stroke-dasharray="3 3"/><text x="${W - R + 8}" y="${Ys(g) + 4}" class="ax">${g}</text>`;
      });
      if (x.hist) {
        const z = Ys(Math.max(a0, Math.min(a1, 0)));
        x.hist.slice(off).forEach((v, i) => {
          if (v == null) return;
          const y = Ys(v);
          s += `<rect x="${X(i) - cw * 0.33}" width="${cw * 0.66}" y="${Math.min(y, z)}" height="${Math.max(0.5, Math.abs(y - z))}" fill="${v >= 0 ? up : dn}" opacity=".5"/>`;
        });
      }
      x.lines.forEach((l) => { s += `<path d="${path(l.v.slice(off), Ys)}" fill="none" stroke="${okc(l.c, "#94a3b8")}" stroke-width="1.6" opacity="${l.o || 1}"/>`; });
      const v0 = x.lines[0].v[rows.length - 1];
      s += `<text x="${L + 10}" y="${y0 + 17}" class="lvl" fill="${okc(x.lines[0].c, "#94a3b8")}">${esc(x.nm)}${v0 != null && Number.isFinite(v0) ? " " + fmtN(v0) : ""}</text>`;
    });

    // crosshair (moved on hover)
    s += `<line class="xh" x1="0" x2="0" y1="${T}" y2="${T + ph}" style="stroke:var(--text)" stroke-width="1" opacity="0"/>`;
    svg.innerHTML = s;

    const legend = () => {
      if (!opts.readout) return;
      opts.readout.innerHTML = `<span>${S.type === "line" ? "Line" : "Candles"}</span>` +
        all.map((x) => ` · <span style="color:${okc(x.lines[0].c, "#94a3b8")}">${esc(x.nm)}</span>`).join("");
    };
    legend();
    states.set(svg, { r, L, cw, f, legend, T, ph, spanMs });
    if (!svg.dataset.hover) {
      svg.dataset.hover = "1";
      svg.addEventListener("pointermove", (e) => {
        const st = states.get(svg);
        if (!st) return;
        const rect = svg.getBoundingClientRect();
        const i = Math.floor((e.clientX - rect.left - st.L) / st.cw);
        const x = st.r[i];
        const xh = svg.querySelector(".xh");
        if (!x) { st.legend(); if (xh) xh.setAttribute("opacity", 0); return; }
        if (xh) { const cx = st.L + (i + 0.5) * st.cw; xh.setAttribute("x1", cx); xh.setAttribute("x2", cx); xh.setAttribute("opacity", 0.25); }
        if (opts.readout) {
          const t = x.t !== "" && x.t != null ? esc(timeLabel(x.t, st.spanMs > 3 * 86400e3 ? st.spanMs : 0)) + " · " : "";
          opts.readout.innerHTML = `${t}O ${st.f(x.o)} · H ${st.f(x.h)} · L ${st.f(x.l)} · C <b style="color:${x.c >= x.o ? up : dn}">${st.f(x.c)}</b>`;
        }
      });
      svg.addEventListener("pointerleave", () => {
        const st = states.get(svg);
        if (st) st.legend();
        const xh = svg.querySelector(".xh");
        if (xh) xh.setAttribute("opacity", 0);
      });
    }
  }

  // Redraw when the box changes width.
  function watch(el, redraw) {
    if (el._ro) return;
    let w = 0;
    el._ro = new ResizeObserver(() => {
      const nw = Math.round(el.getBoundingClientRect().width);
      if (nw && nw !== w) { w = nw; redraw(); }
    });
    el._ro.observe(el);
  }

  const GHOST_ICON = `<svg class="ghost-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.33-1.6-2.34 1.6L12 18.9l-2.33 1.6-2.34-1.6z"/><circle cx="9.4" cy="11.2" r="1.3"/><circle cx="14.6" cy="11.2" r="1.3"/></svg>`;

  // "What happened the last N times" card under a chart.
  function ghostCard(g, sig, opts = {}) {
    const name = esc(sig.asset.name);
    const act = sig.dir === 1 ? "BUY" : "SELL";
    const dots = g.list.map((x) => {
      const c = !x.done ? "run" : x.status === "expired" ? "exp" : x.hit >= 1 || x.R > 0 ? "win" : "loss";
      const tip = !x.done ? "still running" : x.status === "expired" ? "limit never filled" : x.hit >= 1 ? `reached target ${x.hit}` : x.R > 0 ? "closed in profit" : "stopped out";
      return `<i class="gd ${c}" title="${tip}"></i>`;
    }).join("");
    const head = `<h3 class="ghost-h">${GHOST_ICON}Ghost trades</h3>`;
    if (g.total < 3) {
      return `<div class="card ghost-card">${head}
        <p class="small muted">The bot said ${act} on ${name} only ${g.total} time${g.total === 1 ? "" : "s"} in the price history here, so there's not enough to judge yet.${opts.demo ? " These are demo prices." : ""}</p>
        ${g.list.length ? `<div class="gdots">${dots}</div>` : ""}</div>`;
    }
    const pct = Math.round((g.reached / g.total) * 100);
    const money = opts.riskMoney ? ` On average that's ${g.avgR >= 0 ? "+" : "−"}${opts.money(Math.abs(g.avgR * opts.riskMoney))} per trade at your risk.` : "";
    return `<div class="card ghost-card">${head}
      <p class="small muted">The last ${g.total} times the bot said <b>${act}</b> on ${name} (${STYLES[sig.styleKey].label}, ${MODES[sig.modeKey].label}), this is what happened:</p>
      <div class="ghost-big"><b class="${pct >= 50 ? "good" : "bad"}">${g.reached} of ${g.total}</b><span>reached target 1</span></div>
      <div class="gdots" role="img" aria-label="${g.reached} reached a target, ${g.stopped} stopped out">${dots}</div>
      <div class="ghost-facts">
        <span>Stopped out<b>${g.stopped}</b></span>
        <span>Typical time to target 1<b>${g.typical || "–"}</b></span>
        <span>Average result<b class="${g.avgR >= 0 ? "good" : "bad"}">${g.avgR >= 0 ? "+" : "−"}${Math.abs(g.avgR).toFixed(1)}R</b></span>
      </div>
      <p class="small muted" style="margin-top:10px">${opts.demo ? "<b>Demo prices:</b> these ghosts aren't real history. " : ""}Each ghost on the chart is one of these past trades, laid over today's entry and stop.${money} Past results don't guarantee future ones.</p>
    </div>`;
  }

  return { render, watch, settings, IND, PRESETS, PAL, indName, calc, okc, DEFAULTS, ghostCard, GHOST_ICON };
})();
