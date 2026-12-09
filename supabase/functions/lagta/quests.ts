// Daily Drop, side quests and the duo quest. Must stay identical to the copy in app/index.html,
// so the server and the phone agree on today's prompts and Drop time.
// scripts/check-quests.mjs compares the two.

export const DROPS = [
  "Main character energy: make an ordinary moment look like a movie poster",
  "Your most unserious NPC moment",
  "Forced perspective: make something tiny look massive",
  "Karak cup in its natural habitat",
  "The most Bahraini photo possible",
  "Recreate a meme with your duo",
  "Delulu, but make it art",
  "Something that looks like a face but isn't",
  "The view from the lowest angle you can get",
  "Your snack, styled like a luxury ad",
  "Shadows only: tell a story without showing anyone",
  "Uni life in one frame, no faces needed"
];
export const SIDES = [
  "Find the colour red in the wild",
  "Make your shoes the main character",
  "A sign that accidentally sounds deep",
  "Two things that should not be together",
  "Your desk, but make it a crime scene",
  "Golden hour, anywhere",
  "Something perfectly symmetrical",
  "An object having a worse day than you",
  "Reflections only",
  "The cutest thing within 50 metres",
  "Make a door look like a portal",
  "Your car's dashboard, cinematic"
];
export const DUOS = [
  "Recreate a meme together",
  "Same pose, two different places",
  "Twin fit check, no planning allowed",
  "Your duo, but make it a movie poster",
  "Your duo's most unserious habit",
  "Hands only: your friendship in one frame",
  "Shoot your duo from the lowest angle possible",
  "A photo your duo would screenshot instantly",
  "Your two snacks, styled like an ad",
  "Your shoes next to your duo's shoes",
  "Recreate a childhood photo vibe",
  "The most chaotic thing you two did today"
];

export const HOUR = 3600e3, DAY = 24 * HOUR, BH = 3 * HOUR;
export const dayKey = (t = Date.now()) => new Date(t + BH).toISOString().slice(0, 10);
export const dayStart = (k: string) => Date.parse(k + "T00:00:00Z") - BH;
export const prevKey = (k: string, n = 1) => dayKey(dayStart(k) - n * DAY + HOUR);
export const hash = (s: string) => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
export const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function dropFor(k: string) {
  const r = rng(hash("drop" + k));
  const at = dayStart(k) + (660 + Math.floor(r() * 600)) * 60e3; // between 11:00 and 21:00 Bahrain time
  const prompt = DROPS[Math.floor(r() * DROPS.length)];
  const pool = SIDES.slice(), sides: string[] = [];
  for (let i = 0; i < 3; i++) sides.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return { k, at, prompt, sides };
}

// Today's duo quest: one prompt both partners shoot. Separate seed, so the Drop and side quests never change.
export const duoFor = (k: string) => DUOS[Math.floor(rng(hash("duo" + k))() * DUOS.length)];

// The quest behind a key such as "2026-11-30:drop", "2026-11-30:side1" or "2026-11-30:duo", if it is open right now.
export function openQuest(key: unknown, now = Date.now()): { key: string; type: "drop" | "side" | "duo"; prompt: string; at?: number } | null {
  const m = /^(\d{4}-\d{2}-\d{2}):(drop|side[0-2]|duo)$/.exec(String(key));
  if (!m || m[1] !== dayKey(now)) return null;
  if (m[2] === "duo") return { key: m[0], type: "duo", prompt: duoFor(m[1]) };
  const d = dropFor(m[1]);
  if (m[2] === "drop") {
    if (now < d.at) return null;
    return { key: m[0], type: "drop", prompt: d.prompt, at: d.at };
  }
  return { key: m[0], type: "side", prompt: d.sides[Number(m[2].slice(4))] };
}

// Streak the player will be on after posting today, from the days they posted before.
export function nextStreak(days: string[], today: string): number {
  const set = new Set(days);
  if (set.has(today)) { let n = 0, k = today; while (set.has(k)) { n++; k = prevKey(k); } return n; }
  let n = 1, k = prevKey(today);
  while (set.has(k)) { n++; k = prevKey(k); }
  return n;
}
