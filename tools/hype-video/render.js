#!/usr/bin/env node
// Render a project's frames to <project>/out/%05d.jpg (1080x1920, 30fps).
//   node render.js <projectDir> [from=0] [to=duration] [everySec=1/30] [workers=6]
// Preview tip: `node render.js my-ad 0 60 1` renders one frame per second in a few seconds.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const proj = path.resolve(process.argv[2] || '.');
const PJ = JSON.parse(fs.readFileSync(path.join(proj, 'project.json'), 'utf8'));
const [from = 0, to = PJ.duration, step = 1 / 30, workers = 6] = process.argv.slice(3).map(Number);
const OUT = path.join(proj, 'out');
fs.mkdirSync(OUT, { recursive: true });
const frDir = path.join(proj, 'fr');
const FRAMES = fs.existsSync(frDir) ? Object.fromEntries(fs.readdirSync(frDir).map((d) => [d, fs.readdirSync(path.join(frDir, d)).length])) : {};
const kit = path.relative(proj, __dirname).split(path.sep).join('/');

fs.writeFileSync(path.join(proj, 'stage.html'), `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:${PJ.font || 'Inter'},system-ui,sans-serif}
  .full{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
  #s{position:absolute;inset:0;overflow:hidden}
</style></head><body><div id="s"></div>
<script>window.PROJECT=${JSON.stringify(PJ)};window.FRAMES=${JSON.stringify(FRAMES)};</script>
<script src="${kit}/lib.js"></script><script src="scenes.js"></script><script src="${kit}/engine.js"></script></body></html>`);

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const idx = [];
  for (let i = Math.round(from * 30); i < Math.round(to * 30); i += Math.max(1, Math.round(step * 30))) idx.push(i);
  const chunks = Array.from({ length: workers }, (_, w) => idx.filter((_, j) => j % workers === w));
  const t0 = Date.now();
  let failed = false;
  await Promise.all(chunks.map(async (list) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => { failed = true; console.error('page error:', e.message); });
    await p.goto('file://' + path.join(proj, 'stage.html'));
    await p.evaluate(() => document.fonts.ready);
    for (const i of list) {
      const err = await p.evaluate(async (t) => {
        try {
          const s = document.getElementById('s'); s.innerHTML = window.renderAt(t);
          await Promise.all([...s.querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
        } catch (e) { return e.message; }
      }, i / 30);
      if (err) { failed = true; console.error(`t=${(i / 30).toFixed(2)}s: ${err}`); break; }
      await p.screenshot({ path: path.join(OUT, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
    }
    await p.close();
  }));
  await b.close();
  console.log(`rendered ${idx.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${OUT}`);
  if (failed) process.exit(1);
})();
