# Lagta (لقطة)

A photo game for Gen Z in Bahrain. Every day a **Drop** lands at a random time with one prompt. Players shoot it with their camera, an AI judge scores the shot for how **funny**, **creative** and **aesthetic** it is, and the score becomes **Aura**. Posts vanish after 24 hours. Aura stays.

![Lagta screens](lagta-preview.png)

## Try it

- Public site (after GitHub Pages is switched on): https://musty-bit.github.io/Random-/
  QR code: [`lagta-qr-public.png`](lagta-qr-public.png)
- claude.ai version, which has the real AI judge for signed-in viewers: https://claude.ai/artifact/M3GyVZKiARLGUHcp3MozPH
  QR code: [`lagta-qr.png`](lagta-qr.png)

`app/index.html` is the source. `index.html` at the root is the standalone build for GitHub Pages. Rebuild it after editing with `npm i qrcode && node build-public.js`. 

## How it works

- **`app/index.html`**: the whole app in one file. With no backend configured it runs in demo mode on the phone, which is what the claude.ai link uses. With a Supabase project in `public-config.json` it runs online: shared accounts, feed, duos, reactions, reports, leaderboards, Drop alerts and backup codes.
- **`index.html`, `privacy.html`, `terms.html`**: the public build for GitHub Pages, made from `app/` with `npm i qrcode && node build-public.js`.
- **`manifest.webmanifest`, `sw.js`, `icons/`**: make the site installable on the Home Screen, and receive Drop alerts.
- **`supabase/schema.sql`**: tables, leaderboard and duo functions, photo storage and security rules. Players can only change their own rows. Scores and aura can only be written by the server.
- **`supabase/functions/lagta/`**: the server function. It judges photos with Claude (or a demo judge without an API key), blocks unsafe photos and adds the bonuses. It also sends Drop alerts and streak reminders with Web Push (`push.ts`), makes backup codes, deletes accounts, and deletes photos older than 24 hours.
- **`supabase/lagta-paste.ts`**: the same function as a single file, for pasting into the Supabase dashboard. Regenerate it with `python3 scripts/make-paste-function.py`.
- **`launch/`**: a printable A4 poster with the QR code, and [LAUNCH.md](launch/LAUNCH.md), a plan for launching at BIBF.
- **`vendor/`**: supabase-js 2.118.0 and qrcode 1.5.4 (both MIT licence).

To set up the backend, follow **[SETUP.md](SETUP.md)**.

## Game rules

- **Daily Drop:** one prompt a day at a random time between 11:00 and 21:00 Bahrain time. It's live for an hour, with a +50 speed bonus in the first 10 minutes, and stays open until midnight.
- **Side quests:** three more prompts each day.
- **Duos:** pair up with a friend using a code or invite link. You get one shared duo quest a day, and when you both post it you each get +100.
- **Score:** Funny + Creative + Aesthetic (0–100 each) times a prompt match (×1–2 for the Drop, ×1–1.5 for side quests), plus a streak bonus (+10 a day, up to +50). Photos older than 15 minutes score half. Each reaction on your post earns +2, up to +100.
- **24 hours:** posts and their photos are deleted after a day. Aura stays. Your own copies can stay in a private vault on your phone.
- **Safety:** players confirm they're 16 or older, the judge blocks unsafe photos, and three reports hide a post.
- **Accounts:** no password. A backup code on the Me tab restores the account on any phone, and Delete account removes everything.
