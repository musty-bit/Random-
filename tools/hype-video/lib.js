// Hype-video toolkit: building blocks for beat-synced 1080x1920 frames.
// Everything is a pure function of time t (seconds), so any frame can be rendered on its own.
// Loaded by the generated stage.html after window.PROJECT (project.json) and window.FRAMES.
(function () {
  const PJ = window.PROJECT;
  const B = 60 / PJ.bpm, P = PJ.firstBeat;
  const brand = Object.assign({ name: 'Brand', accent: '#4ade80', accent2: '#a78bfa', ink: '#0f172a', footnote: '' }, PJ.brand || {});

  // ---- timing
  const bt = (k) => P + k * B;                                   // time of beat k
  const beatOf = (t) => Math.floor((t - P) / B);                // beat index at time t
  const FR = (name, i) => `fr/${name}/${String(Math.max(1, i)).padStart(5, '0')}.jpg`;
  const frame = (name, sec) => {                                 // frame of a source clip at `sec` seconds
    const n = (window.FRAMES || {})[name];
    if (!n) throw new Error('No frames for "' + name + '" (run extract.sh)');
    return FR(name, Math.min(n, Math.floor(Math.max(0, sec) * 30) + 1));
  };

  // ---- math
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const pr = (t, a, d) => cl((t - a) / d);                       // 0..1 progress of an animation that starts at a and lasts d
  const eo = (p) => 1 - Math.pow(1 - p, 3);                      // ease-out
  const eback = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }; // overshoot
  const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };      // stable random
  const interp = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + (vb - va) * (x - a) / (b - a); } return tab.at(-1)[1]; };

  // ---- backgrounds
  const bg = (src, dim = 0) => `<img class="full" src="${src}"><div class="full" style="background:rgba(2,6,23,${dim})"></div>`;
  const neon = (t, c1 = 'rgba(18,161,80,.32)', c2 = 'rgba(124,58,237,.28)', base = '#050816') => {
    const off = (t * 120) % 120; // grid scrolls; nothing zooms
    return `<div class="full" style="background:radial-gradient(900px 900px at 15% 85%, ${c1}, transparent 60%),radial-gradient(900px 900px at 90% 10%, ${c2}, transparent 60%),${base}"></div>
      <div class="full" style="opacity:.35;background-image:linear-gradient(rgba(148,163,184,.18) 2px,transparent 2px),linear-gradient(90deg,rgba(148,163,184,.18) 2px,transparent 2px);background-size:120px 120px;background-position:0 ${off}px"></div>`;
  };
  const glitchBars = (t, colors = ['rgba(226,59,82,.55)', 'rgba(18,161,80,.55)']) => {
    const k = beatOf(t); if (t - bt(k) > 0.12) return '';
    let h = ''; for (let i = 0; i < 6; i++) h += `<div style="position:absolute;left:0;right:0;top:${rnd(k * 9 + i) * 1920}px;height:${10 + rnd(k + i) * 60}px;background:${colors[i % colors.length]};mix-blend-mode:screen;transform:translateX(${(rnd(i + k) - 0.5) * 200}px)"></div>`;
    return h;
  };
  const fadeBlack = (t, at, d) => `<div class="full" style="background:rgba(0,0,0,${pr(t, at, d) * 0.9})"></div>`;

  // ---- text
  // Slam: text drops in from 1.9x with blur and an RGB split that settles in ~0.2s. `out` = time it disappears.
  const slam = (t, at, html, { x = 540, y = 960, size = 120, color = '#fff', w = 1000, weight = 900, dur = 0.16, out = Infinity, align = 'center', ls = -0.03, shadow = true } = {}) => {
    if (t < at || t > out) return '';
    const p = pr(t, at, dur), s = 1 + (1 - eback(p)) * 0.9, g = Math.max(0, 1 - (t - at) / 0.22) * 14;
    const fo = out < Infinity ? 1 - pr(t, out - 0.08, 0.08) : 1;
    const sh = `${g}px 0 rgba(255,0,80,.8), ${-g}px 0 rgba(0,220,255,.8)${shadow ? ', 0 10px 40px rgba(0,0,0,.45)' : ''}`;
    return `<div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;transform:translateY(-50%) scale(${s});opacity:${Math.min(p * 1.6, 1) * fo};filter:blur(${(1 - p) * 10}px);
      text-align:${align};font-size:${size}px;font-weight:${weight};color:${color};line-height:1.02;letter-spacing:${ls}em;text-shadow:${sh}">${html}</div>`;
  };
  // Word sequence: each [beat, text, color] replaces the previous one on its beat.
  const wordRun = (t, words, { y = 900, size = 200, end = Infinity, zigzag = 90 } = {}) => {
    let h = '';
    words.forEach(([k, w, c], i) => { const next = i + 1 < words.length ? bt(words[i + 1][0]) : end; h += slam(t, bt(k), w, { y: y + (i % 2 ? zigzag : -zigzag / 2), size, color: c, out: next }); });
    return h;
  };
  const kicker = (txt, c = brand.accent, icon = '') => `<div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px;border-radius:999px;background:rgba(255,255,255,.08);border:2px solid ${c};color:${c};font-size:38px;font-weight:800;letter-spacing:.04em;text-transform:uppercase">${icon}${txt}</div>`;
  const tag = (txt, bgc = '#fff', fg = '#0f172a', size = 40) => `<div style="white-space:nowrap;padding:18px 30px;border-radius:999px;background:${bgc};color:${fg};font-size:${size}px;font-weight:800;box-shadow:0 18px 40px rgba(0,0,0,.35), 0 0 0 3px rgba(255,255,255,.15)">${txt}</div>`;
  const button = (txt, bgc = brand.accent, fg = '#052e16') => `<div style="white-space:nowrap;padding:34px 80px;border-radius:999px;background:${bgc};color:${fg};font-size:54px;font-weight:900;box-shadow:0 0 80px ${bgc}99">${txt}</div>`;
  const foot = (txt = brand.footnote) => txt ? `<div style="position:absolute;left:0;right:0;bottom:26px;text-align:center;color:rgba(203,213,225,.75);font-size:24px;font-weight:500">${txt}</div>` : '';

  // ---- motion
  // Pop: element bounces in (scale with overshoot) at time `at`, optional rotation and exit time.
  const pop = (t, at, html, x, y, rot = 0, out = Infinity) => {
    if (t < at || t > out) return '';
    const p = pr(t, at, 0.22), s = eback(p);
    return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${s}) rotate(${rot}deg);opacity:${cl(p * 2)}">${html}</div>`;
  };
  // Whip: returns {tx, ry} to slide a phone in from the side (from = 1 right, -1 left).
  const whip = (t, at, from = 1, d = 0.22) => { const p = eo(pr(t, at, d)); return { tx: (1 - p) * 1100 * from, ry: (1 - p) * -35 * from }; };
  // Fly: element travels from (x0,y0) to (x1,y1) while spinning and growing, then fades.
  const fly = (t, at, html, [x0, y0], [x1, y1], { d = 0.7, spin = 540, s0 = 0.4, s1 = 2, life = 1.4 } = {}) => {
    if (t < at || t > at + life) return '';
    const p = eo(pr(t, at, d));
    return `<div style="position:absolute;left:${x0 + (x1 - x0) * p}px;top:${y0 + (y1 - y0) * p}px;transform:translate(-50%,-50%) perspective(900px) rotateY(${p * spin}deg) scale(${s0 + p * (s1 - s0)});opacity:${1 - pr(t, at + life - 0.4, 0.4)}">${html}</div>`;
  };
  // Counter: integer that ticks from `from` to `to`, one step every `every` seconds starting at `at`.
  const counter = (t, at, from, to, every) => t < at ? from : Math.min(to, from + Math.floor((t - at) / every) + 1);

  // ---- devices & cards
  // Phone mockup showing a frame image (an app recording). w = width in px, ry/rz rotate, tx slides.
  const phone = (src, { x = 540, y = 1060, w = 640, ry = 0, rz = 0, tx = 0, glow = 'rgba(18,161,80,.45)', screenBg = '#f4f6fb', statusInk = '#0f172a' } = {}) => {
    const h = w * 2.06, sw = w - 28, sh = h - 28, sb = sw * 0.087;
    return `<div style="position:absolute;left:${x - w / 2 + tx}px;top:${y - h / 2}px;width:${w}px;height:${h}px;border-radius:${w * 0.13}px;background:#0b1120;
      box-shadow:0 0 0 3px #475569, 0 40px 120px rgba(0,0,0,.6), 0 0 160px ${glow};transform:perspective(2200px) rotateY(${ry}deg) rotateZ(${rz}deg)">
      <div style="position:absolute;left:14px;top:14px;width:${sw}px;height:${sh}px;border-radius:${w * 0.11}px;overflow:hidden;background:${screenBg}">
        <div style="position:absolute;left:0;right:0;top:0;height:${sb}px;background:${screenBg};z-index:2;font:700 ${sw * 0.037}px Inter;color:${statusInk}">
          <span style="position:absolute;left:${sw * 0.1}px;top:${sb * 0.32}px">9:41</span>
          <span style="position:absolute;left:50%;top:${sb * 0.18}px;width:${sw * 0.24}px;height:${sb * 0.62}px;margin-left:${-sw * 0.12}px;border-radius:99px;background:#0b1120"></span>
          <span style="position:absolute;right:${sw * 0.09}px;top:${sb * 0.38}px;width:${sw * 0.05}px;height:${sw * 0.026}px;border-radius:4px;border:2px solid ${statusInk}"></span></div>
        <img src="${src}" style="position:absolute;left:0;top:${sb}px;width:100%">
      </div></div>`;
  };
  // Push-notification banner. icon = HTML (e.g. LOGO(92)).
  const notif = (icon, app, title, body) => `<div style="width:960px;padding:26px 30px;border-radius:44px;background:rgba(248,250,252,.94);box-shadow:0 30px 70px rgba(0,0,0,.45);display:flex;gap:24px;align-items:flex-start;color:#0f172a">
      ${icon}<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;font-size:30px;color:#64748b;font-weight:600"><span>${app}</span><span>now</span></div>
      <div style="font-size:38px;font-weight:800;margin-top:6px">${title}</div>
      <div style="font-size:31px;color:#334155;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${body}</div></div></div>`;
  // Stack of notifications dropping in one by one (newest on top), one every `every` beats from beat k0.
  const notifStack = (t, k0, items, { every = 1.5, top = 260, gap = 200, maxY = 1300 } = {}) => {
    let h = ''; const shown = Math.min(items.length - 1, Math.floor((t - bt(k0)) / (B * every)));
    items.forEach((html, i) => {
      const at = bt(k0 + i * every); if (t < at) return;
      const p = eback(pr(t, at, 0.25)), y = top + (shown - i) * gap;
      h += `<div style="position:absolute;left:60px;top:${y - (1 - p) * 300}px;opacity:${cl(p * 2) * (y > maxY ? 0 : 1)};transform:rotate(${(rnd(i) - 0.5) * 3}deg)">${html}</div>`;
    });
    return h;
  };
  const coin = (s, label = '', from = '#4ade80', mid = '#12a150', to = '#0b7a3b', ring = '#bbf7d0') => `<div style="width:${s}px;height:${s}px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900;font-size:${s * 0.3}px;
    background:radial-gradient(circle at 35% 30%,${from},${mid} 60%,${to});box-shadow:0 0 0 ${s * 0.07}px ${ring}, 0 ${s * 0.15}px ${s * 0.35}px ${mid}88, 0 0 ${s * 0.6}px ${from}99">${label}</div>`;
  const statCard = (big, small, sub, extra = '') => `<div style="padding:34px 38px;border-radius:40px;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.5);text-align:center;width:500px">
      <div style="font-size:150px;font-weight:900;color:#12a150;line-height:1;letter-spacing:-.04em">${big}<span style="color:#94a3b8;font-size:90px">${small}</span></div>
      <div style="font-size:36px;font-weight:700;color:#334155;margin:8px 0 18px">${sub}</div>${extra}</div>`;

  // ---- strobe (alternating light/dark on half beats); returns true when the light phase is on
  const strobeOn = (t, fromBeat) => t >= bt(fromBeat) && ((t - P) / (B / 2)) % 1 < 0.35;

  Object.assign(window, { B, P, brand, bt, beatOf, frame, cl, pr, eo, eback, rnd, interp, bg, neon, glitchBars, fadeBlack, slam, wordRun, kicker, tag, button, foot, pop, whip, fly, counter, phone, notif, notifStack, coin, statCard, strobeOn });
})();
