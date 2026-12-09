# Going live: setting up the Lagta backend

This takes about 25 minutes and needs no coding. You create a free Supabase project, paste in two files from this repo, and send back three things that are safe to share.

## 1. Create the Supabase project

1. Sign up at **supabase.com** and click **New project**.
2. Name it `lagta`. Pick a strong database password and keep it to yourself.
3. For **Region**, pick the one closest to Bahrain that's offered.
4. Wait a minute or two while it finishes setting up.

## 2. Create the database

1. In the left sidebar, open **SQL Editor** and click **New query**.
2. Open [`supabase/schema.sql`](supabase/schema.sql) in this repo, copy all of it, and paste it in.
3. Click **Run**. You should see "Success. No rows returned".

This creates the tables, leaderboards, duos, photo storage and security rules. Running it again later is safe, and it's how updates are applied.

## 3. Allow sign-up without email

1. Go to **Authentication → Sign In / Providers**.
2. Turn on **Allow anonymous sign-ins** and save.
3. Before a launch event, go to **Authentication → Rate Limits** and raise the anonymous sign-in limit. A whole university on one Wi-Fi counts as one network, and the default limit is low.

## 4. Add the server function

1. Go to **Edge Functions** and click **Deploy a new function → Via Editor**.
2. Name it exactly `lagta`.
3. Delete the example code. Paste in all of [`supabase/lagta-paste.ts`](supabase/lagta-paste.ts) and click **Deploy**.
4. Open the function's **Details** or **Settings** and turn **off** the JWT verification setting (it may be called "Verify JWT" or "Enforce JWT verification"). The function checks who is signed in itself, and the scheduled job in step 7 needs to reach it.

## 5. Turn on the AI judge

Without this step the game still works, but a demo judge hands out random scores.

1. At **console.anthropic.com**, create an API key and add some credit.
2. In Supabase, go to **Edge Functions → Secrets** and add a secret named `ANTHROPIC_API_KEY` with the key as its value.
3. The judge uses Claude Opus 5.5 by default, which costs roughly 1–2 US cents per photo. To make it much cheaper (well under a tenth of a cent per photo), add another secret: `JUDGE_MODEL` = `claude-haiku-5-5`. Both figures are rough estimates.

**Never paste the Anthropic key into a chat, a file in this repo, or the app.** It belongs only in Supabase's Secrets.

## 6. Send these three things to Claude

1. Go to **Project Settings → API Keys** and **Project Settings → Data API** (the menu names can shift a little).
2. Copy the **Project URL**. It looks like `https://abcd1234.supabase.co`.
3. Copy the **publishable key**, which starts with `sb_publishable_`. On older projects it's called the **anon** key and starts with `eyJ`.
4. Decide on a **contact** for the privacy page: an email address or an Instagram handle like `@lagta.bh`. Players use it to ask about their data.

The URL and key are public by design: they ship inside the app, and the database rules from step 2 decide what anyone can do. Do **not** send the `secret` / `service_role` key, the database password, or the Anthropic key.

Claude then switches the site to online mode, pushes it, and generates `supabase/cron.sql` for the next step.

## 7. Turn on Drop alerts and photo cleanup

1. Open the new [`supabase/cron.sql`](supabase/cron.sql) from this repo.
2. In the **SQL Editor**, paste it into a new query and click **Run**.

This runs the function every minute. It sends the "Drop just landed" alert, sends the 21:30 "your streak ends at midnight" reminder, and deletes photos once they've vanished. If the editor complains about the extensions, turn on **pg_cron** and **pg_net** under **Database → Extensions** and run it again. You can check it's running under **Integrations → Cron**.

## 8. Test it yourself before sharing the QR

Use two phones (or a phone and a friend's):

1. Open https://musty-bit.github.io/Random-/ and sign up.
2. On iPhone: add it to your Home Screen (Share → Add to Home Screen), open it from there, restore with your backup code, and turn on **Drop alerts** on the Me tab.
3. Shoot a side quest. Check the scorecard says **AI judge**, not Demo judge.
4. On the Me tab, tap **Send invite** and open the link on the second phone. Both phones should show the duo.
5. Both post the duo quest. You should each get +100.
6. React to each other's posts and check the leaderboard.

If anything fails, tell Claude what you saw. Supabase's **Edge Functions → lagta → Logs** shows the server side.

## Running it day to day

- **Moderation:** three reports hide a post automatically. In **Table Editor → posts**, filter by `hidden = true` to review them. Delete a row to remove the post for good, or set `hidden` back to false.
- **Banning someone:** in **Authentication → Users**, find them by their ID (the `id` in **Table Editor → profiles**) and delete them.
- **Free plan:** Supabase pauses free projects after about a week with no activity, and the free plan has storage and bandwidth limits. Check supabase.com/pricing before a big launch.
- **Updating:** when Claude changes the backend, re-run `schema.sql` and re-paste `lagta-paste.ts` into the function.
