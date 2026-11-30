# Going live: setting up the Lagta backend

This takes about 20 minutes and needs no coding. You will create a free Supabase project, paste in two files from this repo, and send back two values that are safe to share.

## 1. Create the Supabase project

1. Sign up at **supabase.com** and click **New project**.
2. Name it `lagta`. Pick a strong database password and keep it to yourself.
3. For **Region**, pick the one closest to Bahrain that's offered.
4. Wait a minute or two while it finishes setting up.

## 2. Create the database

1. In the left sidebar, open **SQL Editor** and click **New query**.
2. Open [`supabase/schema.sql`](supabase/schema.sql) in this repo, copy all of it, and paste it in.
3. Click **Run**. You should see "Success. No rows returned".

This creates the tables, the leaderboard functions, the photo storage and the security rules. Running it again later is safe.

## 3. Allow sign-up without email

1. Go to **Authentication → Sign In / Providers**.
2. Turn on **Allow anonymous sign-ins** and save.
3. Optional, but useful before a launch event: in **Authentication → Rate Limits**, raise the anonymous sign-in limit. By default only a limited number of sign-ups per hour are allowed from one network, and a whole university on the same Wi-Fi counts as one network.

## 4. Add the judge

1. Go to **Edge Functions** and click **Deploy a new function → Via Editor**.
2. Name it exactly `judge`.
3. Delete the example code. Paste in all of [`supabase/judge-paste.ts`](supabase/judge-paste.ts) and click **Deploy**.

## 5. Turn on the AI judge (optional, but it's the point of the game)

Without this step the game still works, but a demo judge hands out random scores.

1. At **console.anthropic.com**, create an API key and add some credit.
2. In Supabase, go to **Edge Functions → Secrets** and add a secret named `ANTHROPIC_API_KEY` with the key as its value.
3. The judge uses Claude Opus 5.5 by default, which costs roughly 1–2 US cents per photo. To make it much cheaper (well under a tenth of a cent per photo), add another secret: `JUDGE_MODEL` = `claude-haiku-5-5`. Both figures are rough estimates.

**Never paste the Anthropic key into a chat, a file in this repo, or the app.** It belongs only in Supabase's Secrets.

## 6. Send these two values to Claude

1. Go to **Project Settings → API Keys** and **Project Settings → Data API** (the menu names can shift a little).
2. Copy the **Project URL**. It looks like `https://abcd1234.supabase.co`.
3. Copy the **publishable key**, which starts with `sb_publishable_`. On older projects it's called the **anon** key and starts with `eyJ`.

These two values are public by design: they ship inside the app, and the database rules from step 2 decide what anyone can do. Do **not** send the `secret` / `service_role` key, the database password, or the Anthropic key.

Claude then saves them in `public-config.json`, rebuilds the site and pushes it. The site at https://musty-bit.github.io/Random-/ is then live for everyone.

## Running it day to day

- **Moderation:** three reports hide a post automatically. In **Table Editor → posts**, filter by `hidden = true` to review them. Delete a row to remove the post for good, or set `hidden` back to false.
- **Free plan:** Supabase pauses free projects after about a week with no activity. Check the limits and prices on supabase.com/pricing before a big launch.
- **Accounts live in the browser:** players sign up without a password, so clearing Safari's website data loses that account. Adding phone-number login is a good next upgrade.
