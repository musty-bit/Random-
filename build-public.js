// Builds index.html at the repo root: the public version of app/index.html for GitHub Pages.
// Usage: npm i qrcode && node build-public.js
//
// If public-config.json exists, the site runs online against that Supabase project:
//   { "url": "https://YOUR-PROJECT.supabase.co", "key": "YOUR-ANON-OR-PUBLISHABLE-KEY" }
// The anon/publishable key is meant to be public; the database rules protect the data.
// Never put the service_role or secret key in this file.
const fs = require("fs"), QR = require("qrcode");
const SITE = "https://musty-bit.github.io/Random-/";
(async () => {
  let src = fs.readFileSync("app/index.html", "utf8");
  let cfg = {url: "", key: ""};
  if (fs.existsSync("public-config.json")) {
    const c = JSON.parse(fs.readFileSync("public-config.json", "utf8"));
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url || "")) throw new Error("public-config.json: url should look like https://abcd1234.supabase.co");
    if (/service_role|sb_secret_/.test(c.key) || (c.key.split(".").length === 3 && JSON.parse(Buffer.from(c.key.split(".")[1], "base64url")).role === "service_role")) {
      throw new Error("public-config.json: that is the secret service_role key. Use the anon / publishable key instead.");
    }
    cfg = {url: c.url, key: c.key, lib: "vendor/supabase.js"};
  }
  const svg = (await QR.toString(SITE, {type: "svg", margin: 0, errorCorrectionLevel: "M", color: {dark: "#0e0e11", light: "#ffffff"}})).replace(/\n/g, "").replace(/"/g, "'");
  src = src
    .replace(/const CFG = \{.*?\};/, `const CFG = ${JSON.stringify(cfg)};`)
    .replace(/const INVITE_URL = ".*?";/, `const INVITE_URL = "${SITE}";`)
    .replace(/const INVITE_QR = ".*?";/, `const INVITE_QR = "${svg}";`);
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="description" content="Bahrain's photo game. Shoot the Drop, earn Aura, gone in 24h."><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>`;
  fs.writeFileSync("index.html", head + src + "</body></html>\n");
  await QR.toFile("lagta-qr-public.png", SITE, {width: 900, margin: 3, color: {dark: "#0e0e11", light: "#ffffff"}});
  console.log(`built index.html for ${SITE} (${cfg.url ? "online: " + cfg.url : "demo mode, no public-config.json"})`);
})().catch(e => { console.error(e.message); process.exit(1); });
