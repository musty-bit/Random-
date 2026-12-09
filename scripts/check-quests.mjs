// Checks that the quest logic in app/index.html matches supabase/functions/lagta/quests.ts.
// Run from the repo root: deno run --allow-read scripts/check-quests.mjs
const html = await Deno.readTextFile("app/index.html");
const grab = (name) => { const i = html.indexOf(name); return html.slice(i, html.indexOf("\n];", i) + 3); };
const fn = (start, end) => { const i = html.indexOf(start); return html.slice(i, html.indexOf(end, i)); };
const src = [grab("const DROPS = ["), grab("const SIDES = ["), grab("const DUOS = ["), fn("const HOUR = 3600e3", "const fmtLeft"),
  fn("function nextStreak(", "/* ---------- content"), fn("function dropFor(k)", "function quests()")].join("\n") +
  "\nexport {dropFor, duoFor, nextStreak, prevKey};";
const C = await import("data:text/javascript," + encodeURIComponent(src));
const S = await import("../supabase/functions/lagta/quests.ts");
let bad = 0, k = "2026-11-30";
for (let i = 0; i < 400; i++) {
  if (JSON.stringify(C.dropFor(k)) !== JSON.stringify(S.dropFor(k)) || C.duoFor(k) !== S.duoFor(k)) { bad++; console.log("mismatch on", k); }
  k = C.prevKey(k, -1);
}
const days = ["2026-11-29", "2026-11-28", "2026-11-26"];
if (C.nextStreak(days, "2026-11-30") !== S.nextStreak(days, "2026-11-30")) bad++;
console.log(bad ? `FAILED: ${bad} mismatches` : "OK: client and server agree on 400 days of drops, side quests and duo quests");
if (bad) Deno.exit(1);
