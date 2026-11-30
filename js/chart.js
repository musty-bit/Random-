// Minimal candlestick chart on <canvas> with EMA lines and entry / SL / TP levels.
const Chart = (() => {
  function draw(canvas, candles, sig) {
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const a = sig.asset;
    const showN = Math.min(W < 500 ? 60 : 90, candles.length);
    const closes = candles.map((k) => k.c);
    const e20 = TA.ema(closes, 20).slice(-showN);
    const e50 = TA.ema(closes, 50).slice(-showN);
    const cs = candles.slice(-showN);

    const levels = [];
    if (sig.action !== "WAIT") {
      levels.push({ p: sig.entry, c: "#6d8cff", label: sig.entryType === "limit" ? "LIMIT ENTRY" : "ENTRY" });
      levels.push({ p: sig.sl, c: "#ff5c70", label: "STOP LOSS" });
      sig.tps.forEach((tp, i) => levels.push({ p: tp, c: "#2fcf7f", label: `TP${i + 1}` }));
    }

    let hi = Math.max(...cs.map((k) => k.h), ...levels.map((l) => l.p));
    let lo = Math.min(...cs.map((k) => k.l), ...levels.map((l) => l.p));
    const pad = (hi - lo) * 0.06;
    hi += pad; lo -= pad;

    const right = 86, top = 10, bottom = 18;
    const plotW = W - right, plotH = H - top - bottom;
    const zoneW = Math.min(90, plotW * 0.18); // empty space on the right for the "future"
    const barW = (plotW - zoneW) / showN;
    const y = (p) => top + ((hi - p) / (hi - lo)) * plotH;
    const x = (i) => i * barW + barW / 2;

    // grid
    ctx.strokeStyle = "rgba(138,150,173,0.07)";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#8b98b4";
    ctx.font = "11px system-ui, sans-serif";
    for (let g = 0; g <= 5; g++) {
      const p = lo + ((hi - lo) * g) / 5;
      const yy = Math.round(y(p)) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(plotW, yy); ctx.stroke();
      if (!levels.some((l) => Math.abs(y(l.p) - yy) < 14)) ctx.fillText(fmt(p, a), plotW + 6, yy + 4);
    }

    // risk / reward zones
    if (sig.action !== "WAIT") {
      const x0 = x(showN - 1);
      ctx.fillStyle = "rgba(255,92,112,0.08)";
      ctx.fillRect(x0, Math.min(y(sig.entry), y(sig.sl)), plotW - x0, Math.abs(y(sig.entry) - y(sig.sl)));
      ctx.fillStyle = "rgba(47,207,127,0.08)";
      ctx.fillRect(x0, Math.min(y(sig.entry), y(sig.tps[2])), plotW - x0, Math.abs(y(sig.entry) - y(sig.tps[2])));
    }

    // candles
    cs.forEach((k, i) => {
      const up = k.c >= k.o;
      ctx.strokeStyle = ctx.fillStyle = up ? "#2fcf7f" : "#ff5c70";
      ctx.beginPath();
      ctx.moveTo(Math.round(x(i)) + 0.5, y(k.h));
      ctx.lineTo(Math.round(x(i)) + 0.5, y(k.l));
      ctx.stroke();
      const bw = Math.max(1, barW * 0.65);
      const yo = y(k.o), yc = y(k.c);
      ctx.fillRect(x(i) - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yo - yc)));
    });

    // EMAs
    const line = (arr, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.beginPath();
      let started = false;
      arr.forEach((v, i) => {
        if (isNaN(v)) return;
        if (!started) { ctx.moveTo(x(i), y(v)); started = true; } else ctx.lineTo(x(i), y(v));
      });
      ctx.stroke();
    };
    line(e20, "rgba(250,204,21,0.8)");
    line(e50, "rgba(167,139,250,0.8)");

    // level lines
    ctx.lineWidth = 1.2;
    levels.forEach((l) => {
      const yy = Math.round(y(l.p)) + 0.5;
      ctx.strokeStyle = l.c;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(plotW, yy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = l.c;
      ctx.fillRect(plotW, yy - 9, right, 18);
      ctx.fillStyle = "#04121f";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText(fmt(l.p, a), plotW + 5, yy + 4);
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.fillStyle = l.c;
      ctx.fillText(l.label, plotW - ctx.measureText(l.label).width - 6, yy - 4);
    });

    // last price marker (when no levels)
    if (sig.action === "WAIT") {
      const p = cs[cs.length - 1].c;
      const yy = Math.round(y(p)) + 0.5;
      ctx.fillStyle = "#e6ecf7";
      ctx.fillRect(plotW, yy - 9, right, 18);
      ctx.fillStyle = "#0b1220";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText(fmt(p, a), plotW + 5, yy + 4);
    }

    // legend
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = "rgba(250,204,21,0.9)"; ctx.fillText("EMA 20", 8, H - 5);
    ctx.fillStyle = "rgba(167,139,250,0.9)"; ctx.fillText("EMA 50", 60, H - 5);
  }

  return { draw };
})();
