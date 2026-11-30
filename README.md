# Lagta (لقطة)

A photo game for Gen Z in Bahrain. Every day a **Drop** lands at a random time with one prompt. Players shoot it with their camera, an AI judge scores the shot for how **funny**, **creative** and **aesthetic** it is, and the score becomes **Aura**. Posts vanish after 24 hours. Aura stays.

![Lagta screens](lagta-preview.png)

## Try it

- Public site (after GitHub Pages is switched on): https://musty-bit.github.io/Random-/
  QR code: [`lagta-qr-public.png`](lagta-qr-public.png)
- claude.ai version, which has the real AI judge for signed-in viewers: https://claude.ai/artifact/M3GyVZKiARLGUHcp3MozPH
  QR code: [`lagta-qr.png`](lagta-qr.png)

`app/index.html` is the source. `index.html` at the root is the standalone build for GitHub Pages. Rebuild it after editing with `npm i qrcode && node build-public.js`. The public site always uses the demo judge.

## How it works

- **`app/index.html`**: the whole app in one file. With no backend configured it runs in demo mode on the phone, which is what the claude.ai link uses. With a Supabase project in `public-config.json` it runs online: shared accounts, feed, reactions, reports and leaderboards.
- **`index.html`**: the public build for GitHub Pages. Make it with `npm i qrcode && node build-public.js`.
- **`supabase/schema.sql`**: tables, leaderboard functions, photo storage and security rules. Players can only change their own rows. Scores and aura can only be written by the judge.
- **`supabase/functions/judge/`**: the judge, a server function. It checks the quest is open, scores the photo with Claude (or a demo judge without an API key), blocks unsafe photos, adds the bonuses, saves a draft, and deletes photos older than 24 hours. Each player gets 3 tries per quest.
- **`supabase/judge-paste.ts`**: the same function as a single file, for pasting into the Supabase dashboard. Regenerate it with `python3 scripts/make-paste-function.py`.
- **`vendor/supabase.js`**: the Supabase browser library (supabase-js 2.118.0, MIT licence).

To set up the backend, follow **[SETUP.md](SETUP.md)**.

## Game rules

- **Daily Drop:** one prompt a day at a random time between 11:00 and 21:00 Bahrain time. It's live for an hour, with a +50 speed bonus in the first 10 minutes, and stays open until midnight.
- **Side quests:** three more prompts each day.
- **Score:** Funny + Creative + Aesthetic (0–100 each) times a prompt match (×1–2 for the Drop, ×1–1.5 for side quests), plus a streak bonus (+10 a day, up to +50). Photos older than 15 minutes score half. Each reaction on your post earns +2, up to +100.
- **24 hours:** posts and their photos are deleted after a day. Aura stays. Your own copies can stay in a private vault on your phone.
- **Safety:** players confirm they're 16 or older, the judge blocks unsafe photos, and three reports hide a post.
