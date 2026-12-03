// SignalPilot 60s ad: the worked example. Every scene is addressed by beat number (bt(k)).
// Frame sources (fr/<name>): trader, fpv, cockpit, trails, chipdrop, spin = Higgsfield clips;
// onboard, modes, detail, desk, wallet = app recordings (see record.js).

// project-specific pieces
const LOGO = (s, bg = '#0f172a', fg = '#fff', draw = 1) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}"><rect width="32" height="32" rx="8" fill="${bg}"/><path d="M6 21l6-7 5 5 9-10" stroke="${fg}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="${40 * (1 - draw)}"/></svg>`;
const GHOST = (s, c = '#a78bfa') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.33-1.6-2.34 1.6L12 18.9l-2.33 1.6-2.34-1.6z" fill="${c}22" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9.4" cy="11.2" r="1.3" fill="${c}"/><circle cx="14.6" cy="11.2" r="1.3" fill="${c}"/></svg>`;
const chip = (s, label = '$10') => coin(s, label);
const sigAlert = (dir, name, line) => notif(LOGO(92), 'SignalPilot Alerts', `${dir === 'BUY' ? '🟢' : '🔴'} ${dir} ${name}`, line);

window.SCENES = [
  { name: 'intro', from: -1, to: 15, draw: (t, l) => {
    let h = '';
    h += bg(frame('trader', l * 0.66), 0.25);
    // glitch bars on beats
    const kb = Math.floor((t - P) / B);
    if (kb >= 2 && (t - bt(kb)) < 0.12) for (let i = 0; i < 6; i++) h += `<div style="position:absolute;left:0;right:0;top:${rnd(kb * 9 + i) * 1920}px;height:${10 + rnd(kb + i) * 60}px;background:${i % 2 ? 'rgba(226,59,82,.55)' : 'rgba(18,161,80,.55)'};mix-blend-mode:screen;transform:translateX(${(rnd(i + kb) - 0.5) * 200}px)"></div>`;
    const words = [[2, 'BUY?', '#4ade80'], [4, 'SELL?', '#fb7185'], [6, 'HOLD?', '#fde68a'], [8, 'NOW?!', '#fff'], [9, 'WAIT?', '#93c5fd'], [10, 'LONG?', '#4ade80'], [11, 'SHORT?', '#fb7185'], [12, 'ALL IN?!', '#fde68a']];
    for (let i = 0; i < words.length; i++) {
      const [k, w, c] = words[i], next = i + 1 < words.length ? bt(words[i + 1][0]) : bt(13);
      h += slam(t, bt(k), w, { y: 820 + (i % 2 ? 90 : -40), size: 210, color: c, out: next });
    }
    h += slam(t, bt(13), 'STOP<br>GUESSING.', { y: 900, size: 200 });
    h += `<div class="full" style="background:rgba(0,0,0,${pr(t, bt(14.5), B * 0.5) * 0.9})"></div>`;
    return h;
  } },
  { name: 'logo', from: 15, to: 23, draw: (t, l) => {
    let h = '';
    h += bg(frame('fpv', l * 0.95), 0.45);
    const p = pr(t, bt(15), 0.25);
    h += `<div style="position:absolute;left:540px;top:640px;transform:translate(-50%,-50%) scale(${1 + (1 - eback(p)) * 1.2});opacity:${cl(p * 2)}">${LOGO(250, '#fff', '#0f172a', pr(t, bt(15) + 0.12, 0.4))}</div>`;
    h += slam(t, bt(16), 'SignalPilot', { y: 920, size: 170, ls: -0.04 });
    h += slam(t, bt(19), 'YOUR TRADING<br><span style="color:#4ade80">CO-PILOT</span>', { y: 1240, size: 110 });
    h += pop(t, bt(21), tag('Forex', '#fff'), 280, 1560, -4) + pop(t, bt(21.5), tag('Crypto', '#4ade80', '#052e16'), 540, 1600, 3) + pop(t, bt(22), tag('Stocks', '#a78bfa', '#1e1b4b'), 800, 1560, -2);
    return h;
  } },
  { name: 'storm', from: 23, to: 31, draw: (t, l) => {
    let h = '';
    h += bg(frame('cockpit', l * 1.3), 0.2);
    h += slam(t, bt(23.5), 'Markets are<br>a storm.', { y: 1400, size: 130, out: bt(27) });
    h += slam(t, bt(27), 'Fly with<br>a <span style="color:#4ade80">pilot.</span>', { y: 1400, size: 150 });
    return h;
  } },
  { name: 'onboard', from: 31, to: 46, draw: (t, l) => {
    let h = '';
    h += neon(t);
    h += slam(t, bt(31), kicker('Setup', '#4ade80'), { y: 150, size: 40, w: 1000 });
    h += slam(t, bt(31.5), 'Tell it how<br>you trade.', { y: 330, size: 100, out: bt(43) });
    h += slam(t, bt(43), 'Your bot<br>is <span style="color:#4ade80">ready.</span>', { y: 330, size: 100 });
    const wv = whip(t, bt(31));
    h += phone(frame('onboard', 0.2 + l * 2.75), { y: 1210, w: 600, ...wv });
    const chips = [[32, '🌍 Forex', 170, 640, -8], [33, '₿ Crypto', 900, 720, 6], [34, '📈 Stocks', 160, 860, 4], [35, 'MetaTrader 5', 905, 940, -5], [36, '💵 $2,000', 170, 1090, -3],
      [37, '🪙 $50 / week', 900, 1180, 5], [38, '⏱ Short-term', 165, 1330, -6], [39, '⚖️ Balanced', 905, 1420, 3], [40, '🇪🇺 EUR/USD', 170, 1570, 6], [41, '🥇 Gold', 900, 1660, -4], [42, '₿ BTC', 200, 1780, 3]];
    for (const [k, txt, x, y, r] of chips) h += pop(t, bt(k), tag(txt, '#fff', '#0f172a', 36), x, y, r);
    h += foot();
    return h;
  } },
  { name: 'modes', from: 46, to: 51, draw: (t, l) => {
    let h = '';
    h += `<div class="full" style="background:#050816"></div>`;
    const m = t < bt(48) ? 0 : t < bt(50) ? 1 : 2;
    const M = [['SAFE', '#94a3b8', '0.5% risk · fewer, stronger setups'], ['BALANCED', '#4ade80', '1% risk · the sweet spot'], ['RISKY', '#fb7185', '2.5% risk · more trades, bigger targets']][m];
    const at = [bt(46), bt(48), bt(50)][m];
    h += `<div class="full" style="background:radial-gradient(1000px 1000px at 50% 55%, ${M[1]}44, transparent 65%)"></div>`;
    h += slam(t, at, M[0], { y: 330, size: m === 1 ? 170 : 220, color: M[1], ls: -0.02 });
    h += slam(t, at + 0.1, M[2], { y: 520, size: 44, weight: 700, color: '#e2e8f0' });
    h += phone(frame('modes', interp([[0, 0.2], [bt(48) - bt(46), 1.05], [bt(50) - bt(46), 3.0], [3, 3.6]], l)), { y: 1290, w: 560, glow: M[1] + '88', rz: [-3, 0, 3][m] });
    h += slam(t, bt(46.5), kicker('You pick the risk', '#e2e8f0'), { y: 640, size: 36 });
    return h;
  } },
  { name: 'detail', from: 51, to: 59, draw: (t, l) => {
    let h = '';
    h += neon(t);
    h += slam(t, bt(51), 'Exactly<br><span style="color:#4ade80">what to do.</span>', { y: 250, size: 110 });
    const wv = whip(t, bt(51), -1);
    h += phone(frame('detail', 0.95 + l * 0.9), { y: 1180, w: 560, ...wv });
    const cs = [[52, tag('SELL at 85,037.96', '#fff', '#e23b52', 38), 260, 760, -4], [53, tag('Stop loss 86,268.49', '#e23b52', '#fff', 38), 820, 900, 4],
      [54, tag('3 targets → 83,192', '#12a150', '#fff', 38), 260, 1100, 3], [55, tag('Size 0.0081 BTC', '#fff', '#0f172a', 38), 830, 1300, -3],
      [56, tag('Max loss $10', '#fde68a', '#422006', 40), 270, 1480, 5], [57, tag('Hold 4h – 3 days', '#a78bfa', '#1e1b4b', 38), 820, 1650, -4]];
    for (const [k, html, x, y, r] of cs) h += pop(t, bt(k), html, x, y, r);
    h += foot();
    return h;
  } },
  { name: 'trails', from: 59, to: 67, draw: (t, l) => {
    let h = '';
    h += bg(frame('trails', l * 1.25), 0.15);
    h += pop(t, bt(59), `<div style="filter:drop-shadow(0 0 40px #a78bfa)">${GHOST(220, '#c4b5fd')}</div>`, 540, 620);
    h += slam(t, bt(59.5), 'GHOST<br>TRADES', { y: 900, size: 200, color: '#ede9fe', ls: 0.01 });
    h += slam(t, bt(63), 'See where this setup<br>went <span style="color:#4ade80">before.</span>', { y: 1380, size: 76, weight: 800 });
    return h;
  } },
  { name: 'desk', from: 67, to: 79, draw: (t, l) => {
    let h = '';
    h += neon(t);
    h += slam(t, bt(67), kicker('Ghost trades', '#c4b5fd', GHOST(40, '#c4b5fd')), { y: 140, size: 40 });
    h += slam(t, bt(67.5), 'The last 10 times<br>the bot said this…', { y: 320, size: 88, weight: 800 });
    const wv = whip(t, bt(67));
    h += phone(frame('desk', 0.35 + l * 1.0), { x: 470, y: 1230, w: 600, ...wv, glow: 'rgba(167,139,250,.5)' });
    // counter card
    if (t >= bt(71)) {
      const n = Math.min(7, Math.floor((t - bt(71)) / (B / 2)) + 1);
      const p = eback(pr(t, bt(71), 0.25));
      let dots = '';
      const pat = [1, 0, 1, 1, 1, 1, 0, 1, 1, 0];
      for (let i = 0; i < 10; i++) { const on = t >= bt(71) + i * B * 0.3; dots += `<span style="width:30px;height:30px;border-radius:50%;display:inline-block;background:${on ? (pat[i] ? '#12a150' : '#e23b52') : '#cbd5e1'};transform:scale(${on ? 1 : 0.6})"></span>`; }
      h += `<div style="position:absolute;left:760px;top:1240px;transform:translate(-50%,-50%) scale(${p}) rotate(4deg);padding:34px 38px;border-radius:40px;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.5);text-align:center;width:500px">
        <div style="font-size:150px;font-weight:900;color:#12a150;line-height:1;letter-spacing:-.04em">${n}<span style="color:#94a3b8;font-size:90px">/10</span></div>
        <div style="font-size:36px;font-weight:700;color:#334155;margin:8px 0 18px">hit the target</div><div style="display:flex;gap:10px;justify-content:center">${dots}</div></div>`;
    }
    h += slam(t, bt(76), tag('Avg result +1.3R', '#12a150', '#fff', 40), { x: 700, y: 1560, size: 40 });
    h += foot();
    return h;
  } },
  { name: 'slam', from: 79, to: 87, draw: (t, l) => {
    let h = '';
    h += bg(frame('chipdrop', l * 1.3), 0.1);
    h += slam(t, bt(79), 'RISK<br>WALLET', { y: 380, size: 200, color: '#0f172a', shadow: false });
    h += slam(t, bt(83), '$10 a chip.', { y: 1480, size: 110, color: '#0f172a', shadow: false, out: bt(85) });
    h += slam(t, bt(85), 'That\'s your<br><span style="color:#12a150">max loss.</span>', { y: 1500, size: 110, color: '#0f172a', shadow: false });
    return h;
  } },
  { name: 'wallet', from: 87, to: 99, draw: (t, l) => {
    let h = '';
    h += neon(t);
    h += slam(t, bt(87), 'One chip<br>per trade.', { y: 290, size: 110, out: bt(95) });
    h += slam(t, bt(95), 'Lose only what<br>you <span style="color:#4ade80">planned.</span>', { y: 290, size: 100 });
    const wv = whip(t, bt(87), -1);
    h += phone(frame('wallet', 0.9 + l * 1.3), { y: 1200, w: 600, ...wv });
    // chip flies out of the phone when the trade is taken
    const ft = bt(93.3);
    if (t >= ft && t < ft + 1.4) {
      const p = eo(pr(t, ft, 0.7));
      h += `<div style="position:absolute;left:${540 + p * 220}px;top:${1250 - p * 620}px;transform:translate(-50%,-50%) perspective(900px) rotateY(${p * 540}deg) scale(${0.4 + p * 1.6});opacity:${1 - pr(t, ft + 1.0, 0.4)}">${chip(160)}</div>`;
    }
    for (let i = 0; i < 4; i++) h += pop(t, bt(89 + i * 0.5), chip(110), 150 + i * 0, 900 + i * 170, 0, bt(93));
    h += foot();
    return h;
  } },
  { name: 'alerts', from: 99, to: 111, draw: (t, l) => {
    let h = '';
    h += bg(frame('spin', l * 0.9), 0.35);
    const A = [['BUY', 'EUR/USD', 'Limit 1.03953 · SL 1.03760 · TP 1.04242'], ['SELL', 'Bitcoin', 'Limit 85,037.96 · SL 86,268.49 · TP 83,192'], ['BUY', 'Gold', 'Entry 2,648.10 · SL 2,631.40 · TP 2,681.50'],
      ['SELL', 'Apple', 'Entry 275.70 · SL 278.06 · TP 270.99'], ['BUY', 'NVIDIA', 'Entry 141.22 · SL 138.90 · TP 146.10'], ['SELL', 'Ethereum', 'Entry 2,564.81 · SL 2,640.99 · TP 2,412']];
    for (let i = 0; i < A.length; i++) {
      const at = bt(100 + i * 1.5); if (t < at) continue;
      const p = eback(pr(t, at, 0.25)), stackY = 260 + (Math.min(A.length - 1, Math.floor((t - bt(100)) / (B * 1.5))) - i) * 200;
      h += `<div style="position:absolute;left:60px;top:${stackY - (1 - p) * 300}px;opacity:${cl(p * 2) * (stackY > 1300 ? 0 : 1)};transform:rotate(${(rnd(i) - 0.5) * 3}deg)">${sigAlert(...A[i])}</div>`;
    }
    h += slam(t, bt(99), 'Alerts on <span style="color:#38bdf8">Telegram.</span>', { y: 1560, size: 96 });
    h += slam(t, bt(104), 'Even when the app is closed.', { y: 1720, size: 54, weight: 700, color: '#cbd5e1' });
    h += foot();
    return h;
  } },
  { name: 'build', from: 111, to: 119, draw: (t, l) => {
    let h = '';
    const k = Math.floor((t - P) / B);
    const strobe = k >= 116 ? ((t - P) / (B / 2)) % 1 < 0.35 : false;
    h += `<div class="full" style="background:${strobe ? '#f8fafc' : '#050816'}"></div>`;
    if (!strobe) h += neon(t);
    const ink = strobe ? '#0f172a' : '#fff';
    h += slam(t, bt(111), 'THE BOT', { y: 640, size: 190, color: ink });
    h += slam(t, bt(112), 'INFORMS.', { y: 830, size: 190, color: strobe ? '#0f172a' : '#94a3b8' });
    h += slam(t, bt(114), 'YOU', { y: 1130, size: 220, color: ink });
    h += slam(t, bt(115), '<span style="color:#22c55e">DECIDE.</span>', { y: 1340, size: 220 });
    return h;
  } },
  { name: 'end', from: 119, to: null, draw: (t, l) => {
    let h = '';
    h += neon(t);
    const p = pr(t, bt(119), 0.3);
    h += `<div style="position:absolute;left:540px;top:560px;transform:translate(-50%,-50%) scale(${1 + (1 - eback(p)) * 1.3});opacity:${cl(p * 2)}">${LOGO(230, '#fff', '#0f172a', pr(t, bt(119) + 0.15, 0.4))}</div>`;
    h += slam(t, bt(119.5), 'SignalPilot', { y: 820, size: 160, ls: -0.04 });
    h += slam(t, bt(120.5), 'Trade with a <span style="color:#4ade80">plan.</span>', { y: 960, size: 66, weight: 700 });
    for (let i = 0; i < 5; i++) h += pop(t, bt(121.5) + i * 0.1, chip(110), 300 + i * 120, 1160);
    h += pop(t, bt(123), `<div style="white-space:nowrap;padding:34px 80px;border-radius:999px;background:#22c55e;color:#052e16;font-size:54px;font-weight:900;box-shadow:0 0 80px rgba(34,197,94,.6)">Get SignalPilot</div>`, 540, 1400);
    h += pop(t, bt(123.5), `<div style="display:flex;gap:16px">${tag('👻 Ghost trades', 'rgba(255,255,255,.1)', '#e2e8f0', 32)}${tag('🪙 Risk wallet', 'rgba(255,255,255,.1)', '#e2e8f0', 32)}</div>`, 540, 1580);
    h += `<div style="position:absolute;left:90px;right:90px;bottom:60px;text-align:center;color:rgba(203,213,225,.8);font-size:25px;line-height:1.45;opacity:${pr(t, bt(124), 0.3)}">Educational technical analysis, not financial advice. Trading carries a risk of loss. Past results don't guarantee future ones. You place every trade. App screens show sample data.</div>`;
    return h;
  } },
];
