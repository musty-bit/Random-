// Record real app footage as a 1080x1920 MP4, with a visible tap ripple wherever the script taps.
// Usage from a project's record.js:
//
//   const { recorder } = require('../record-app.js');
//   const rec = await recorder({ out: __dirname + '/rec', site: '/path/to/static/site' /* or url: 'https://my.app' */ });
//   await rec.scene('signup', async ({ page, tap, type, scroll, wait, start }) => {
//     const stop = await start();          // recording starts here
//     await tap('#signup'); await type('#email', 'alex@example.com'); await wait(800);
//     await stop(500);                     // -> rec/signup.mp4
//   }, { localStorage: { key: 'value' } });
//   await rec.close();
//
// Then: ./extract.sh <project> signup rec/signup.mp4
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const TAP_CSS = `.hv-tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(15,23,42,.18);border:2px solid rgba(15,23,42,.35);pointer-events:none;z-index:2147483647;animation:hvTap .55s ease-out forwards}
@keyframes hvTap{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}} ::-webkit-scrollbar{display:none}`;

async function recorder({ out, site, url, viewport = { width: 405, height: 720 }, css = '', offline = true, settle = 2500 }) {
  const browser = await chromium.launch();
  fs.mkdirSync(out, { recursive: true });
  const ROOT = site && path.resolve(site);

  async function scene(name, fn, { localStorage: ls = null, path: startPath = '/' } = {}) {
    const dir = path.join(out, name);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1080 / viewport.width, isMobile: true, hasTouch: true });
    let base = url;
    if (ROOT) { // serve a static folder without a web server
      base = 'http://app.local';
      await ctx.route('http://app.local/**', (route) => {
        let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
        const f = path.join(ROOT, p);
        if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: '' });
        route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      if (offline) await ctx.route(/^(?!http:\/\/app\.local).*/, (r) => r.abort());
    }
    const page = await ctx.newPage();
    await page.addInitScript(([ls, css]) => {
      if (ls) for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject();
      addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); });
    }, [ls, TAP_CSS + css]);
    await page.goto(base.replace(/\/$/, '') + startPath);
    await page.waitForTimeout(settle);

    const wait = (ms) => page.waitForTimeout(ms);
    const ripple = (x, y) => page.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'hv-tap'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 700); }, [x, y]);
    const tap = async (sel) => {
      const el = typeof sel === 'string' ? await page.waitForSelector(sel, { timeout: 8000 }) : sel;
      const b = await el.boundingBox(); await ripple(b.x + b.width / 2, b.y + b.height / 2); await wait(180); await el.click();
    };
    const type = async (sel, text, delay = 70) => { await tap(sel); await page.type(sel, text, { delay }); };
    const scroll = (by, sel = null) => page.evaluate(([by, sel]) => (sel ? document.querySelector(sel) : window).scrollBy({ top: by, behavior: 'smooth' }), [by, sel]);

    const start = async () => {
      const cdp = await ctx.newCDPSession(page); const frames = [];
      cdp.on('Page.screencastFrame', (f) => {
        const file = path.join(dir, String(frames.length).padStart(5, '0') + '.jpg');
        fs.writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp });
        cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
      });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
      return async (endPadMs = 0) => {
        await wait(endPadMs); await cdp.send('Page.stopScreencast');
        const tEnd = Date.now() / 1000; let list = '';
        // screencast only sends frames when something changes: keep each frame for its real duration
        frames.forEach((fr, i) => { const next = i + 1 < frames.length ? frames[i + 1].t : Math.max(fr.t + 1 / 30, tEnd); list += `file '${fr.file}'\nduration ${Math.max(next - fr.t, 1 / 60).toFixed(4)}\n`; });
        list += `file '${frames.at(-1).file}'\n`;
        fs.writeFileSync(path.join(dir, 'list.txt'), list);
        const mp4 = path.join(out, name + '.mp4');
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', 'fps=30,scale=1080:1920:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '16', mp4]);
        console.log(`${name}: ${(frames.at(-1).t - frames[0].t + endPadMs / 1000).toFixed(1)}s -> ${mp4}`);
      };
    };
    await fn({ page, tap, type, scroll, wait, ripple, start });
    await ctx.close();
  }
  return { scene, close: () => browser.close() };
}
module.exports = { recorder };
