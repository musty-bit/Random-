# Lagta (لقطة)

A photo game for Gen Z in Bahrain. Every day a **Drop** lands at a random time with one prompt. Players shoot it with their camera, an AI judge scores the shot for how **funny**, **creative** and **aesthetic** it is, and the score becomes **Aura**. Posts vanish after 24 hours. Aura stays.

![Lagta screens](lagta-preview.png)

## Try it

- Live test version: https://claude.ai/artifact/M3GyVZKiARLGUHcp3MozPH
- QR code for that link: [`lagta-qr.png`](lagta-qr.png)

## What's in this version (`app/index.html`)

- **Sign up:** username, profile photo and area (fareej). You stay signed in on that phone. No password.
- **Daily Drop:** one prompt a day at a random time between 11:00 and 21:00 Bahrain time. Live for an hour, with a +50 speed bonus in the first 10 minutes.
- **Side quests:** three extra prompts a day.
- **Shoot flow:** opens the phone camera. Photos older than 15 minutes score half.
- **Judge:** an AI vision judge where available. Otherwise a demo judge that reads light and colour from the photo.
- **Scoring:** Funny + Creative + Aesthetic (0–100 each), times a prompt match (×1–2 for the Drop, ×1–1.5 for side quests), plus the speed and streak bonuses.
- **24-hour posts:** a countdown ring on each post. After 24 hours the shot moves to your private vault, or is deleted if the vault is off.
- **Leaderboards:** today and all-time, all of Bahrain or just your fareej, plus Fareej Wars.
- **Profile:** your stats, live shots, the vault and an invite QR code.

## Limits of this test version

- Accounts, posts and aura are stored **on each phone only**. Players can't see each other's posts yet. The other players in the feed and on the leaderboards are clearly marked samples.
- The AI judge only runs for people signed in to claude.ai who have access to the page. Everyone else gets the demo judge.

## Next step: going public

To let strangers play together, the app needs a shared backend and its own domain:

1. **Supabase** (free tier): accounts, Postgres for posts and aura, file storage with a 24-hour delete job.
2. **AI judge** in a server function, so the API key never reaches the phone.
3. **Hosting** on Vercel or Netlify with a domain such as `lagta.app`, set up as an installable web app.
