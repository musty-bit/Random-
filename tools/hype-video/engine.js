// Runs the project's scenes for time t and adds the global camera shake, flash and vignette.
// window.SCENES = [{ name, from: beat, to: beat | null (= end of video), draw: (t, local) => html }]
(function () {
  const PJ = window.PROJECT;
  const hits = (PJ.shakeBeats || []).map(bt);
  const flashes = (PJ.flashBeats || []).map(bt);
  const shakeAmp = PJ.shakeAmp ?? 26;

  window.renderAt = function (t) {
    let h = '';
    for (const s of window.SCENES) {
      const a = bt(s.from), b = s.to == null ? PJ.duration + 1 : bt(s.to);
      if (t >= a && t < b) h += s.draw(t, t - a);
    }
    let sx = 0, sy = 0;
    for (const x of hits) if (t >= x && t - x < 0.35) { const d = Math.exp(-(t - x) * 14) * shakeAmp; sx += Math.sin((t - x) * 90) * d; sy += Math.cos((t - x) * 77) * d; }
    let fl = 0; for (const f of flashes) if (t >= f) fl = Math.max(fl, Math.exp(-(t - f) * 9));
    return `<div class="full" style="transform:translate(${sx}px,${sy}px)">${h}</div>
      <div class="full" style="pointer-events:none;box-shadow:inset 0 0 260px rgba(0,0,0,.45)"></div>
      <div class="full" style="background:#fff;opacity:${fl}"></div>`;
  };
})();
