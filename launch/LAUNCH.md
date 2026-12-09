# Launching Lagta at BIBF

A social game with 10 players feels dead, and one with 150 people on one campus feels alive. So launch on one campus first, make the first week an event, and open it to the rest of Bahrain once the feed is busy.

## Before launch (a week out)

- Finish [SETUP.md](../SETUP.md) and test with 5 friends for 2–3 days. Fix anything weird before the public sees it.
- Raise the anonymous sign-in rate limit in Supabase (step 3), because the whole campus shares a few networks.
- Get 10–20 "founding" players to post on day one, so the feed isn't empty when everyone else arrives.
- Make an Instagram account for Lagta and put it in `public-config.json` as the contact.
- Ask the student council or a club to co-host. A stall in a busy spot beats posters alone.

## Launch week: "Drop Week"

- **Print** [`poster.pdf`](poster.pdf) (A4) and put it where people wait: lifts, the cafeteria, study areas, bathroom mirrors. The QR code goes straight to the app.
- **Day 1:** a stall with the poster. Help people sign up, pair them into duos on the spot, and turn on Drop alerts.
- **Every day:** post the day's top shot on the Lagta Instagram story. The in-app **Share** button makes the story card.
- **Prize:** the top aura of the week wins something small but wanted, like a karak run for their duo or a café voucher. Run it under its own short rules (the Terms say aura itself has no money value).
- **Fareej wars:** shout out the leading area every evening. People defend their area.

## Watch these numbers (Supabase Table Editor)

- **Sign-ups:** rows in `profiles`.
- **Daily players:** distinct `user_id` in `aura` where `day` is today.
- **Drop alerts on:** rows in `push_subs`. If this is low, push the Home Screen step harder at the stall.
- **Duos:** profiles with a `partner`. Duos come back more, so pair people up.

## After week one

If 30% or more of sign-ups are still posting on day 7, open it up: share the QR in Bahraini uni group chats and on TikTok, and invite other universities to a campus-vs-campus Fareej war.

## Making money later (once there are real users)

- **Sponsored Drops:** a café or brand pays for the day's prompt ("Your Karak Co. cup in its natural habitat"). It's native, fun, and doesn't need ads in the feed.
- **Prizes from sponsors** for the weekly leaderboard.
- **Lagta+:** small cosmetic extras like profile frames or a bigger vault, never paid scoring.
