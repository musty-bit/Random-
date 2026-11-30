// Builds index.html at the repo root: the standalone version of app/index.html for GitHub Pages.
// Usage: node build-public.js   (needs `npm i qrcode` once)
const fs = require("fs"), QR = require("qrcode");
const URL = "https://musty-bit.github.io/Random-/";
(async () => {
  let src = fs.readFileSync("app/index.html", "utf8");
  const svg = (await QR.toString(URL, {type: "svg", margin: 0, errorCorrectionLevel: "M", color: {dark: "#0e0e11", light: "#ffffff"}})).replace(/\n/g, "").replace(/"/g, "'");
  src = src.replace(/const INVITE_URL = ".*?";/, `const INVITE_URL = "${URL}";`).replace(/const INVITE_QR = ".*?";/, `const INVITE_QR = "${svg}";`);
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="description" content="Bahrain's photo game. Shoot the Drop, earn Aura, gone in 24h."><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>`;
  fs.writeFileSync("index.html", head + src + "</body></html>\n");
  await QR.toFile("lagta-qr-public.png", URL, {width: 900, margin: 3, color: {dark: "#0e0e11", light: "#ffffff"}});
  console.log("built index.html for", URL);
})();
