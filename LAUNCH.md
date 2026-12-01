# Launching SignalPilot

The app is ready to deploy. A few steps need **your** accounts, so they can't be done from the code. Allow about 30 minutes in total.

---

## 1. Put it online with Cloudflare Pages (free, ~10 min)

Cloudflare Pages hosts the app **and** runs its small server (the `functions/` folder), which gives every user live prices, keeps the API key secret and adds the news calendar.

> GitHub Pages is already used by the other project in this repository (the photo game on the default branch), so don't change those settings. Cloudflare publishes from the branch you choose.

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. Go to **Workers & Pages → Create → Pages → Connect to Git**, and allow access to the `musty-bit/Random-` repository.
3. Settings:
   - **Production branch:** `claude/wonderful-planck-ygxdnk`
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
4. Press **Save and Deploy**. After about a minute you get a link like `https://signalpilot.pages.dev`.
5. Open `https://<your-link>/api/health`. You should see `{"ok":true,...}`, which means the server part is running.

Every push to that branch updates the site automatically.

**Optional:** under **Custom domains**, add your own domain (e.g. `signalpilot.app`).

## 2. Live forex & stock prices for everyone (~5 min)

Crypto prices work straight away. Forex, gold and stocks need a Twelve Data key, stored once on the server:

1. Create an account at <https://twelvedata.com/register> and copy your API key.
   - The **free** plan (8 requests/minute, personal use) is fine for you and a few friends.
   - For a **public** app, choose a paid plan that allows displaying data to other users. Check their pricing and licence page.
2. In Cloudflare: **your Pages project → Settings → Variables and Secrets → Add**
   - Type: **Secret**, Name: `TWELVE_DATA_KEY`, Value: *your key* (Production).
3. **Deployments →** latest deployment **→ Retry deployment**.
4. Check `https://<your-link>/api/health`. `"liveForexStocks": true` means it worked, and the yellow "demo data" banner disappears from the app.

## 3. Check it on your phone

- Open the link. You should **not** see the yellow "demo data" banner.
- iPhone: Share → **Add to Home Screen**. Android: ⋮ → **Install app**.

## 4. Test the signals on real past prices (before telling anyone to trade)

- In the app: **History → Test the bot on past prices** (about the last 3 weeks of each favourite).
- For a much longer test, install Node.js (<https://nodejs.org>) on your computer, then run in the project folder:
  ```bash
  node tools/backtest.mjs                                   # crypto, ~4 months of 1-hour candles
  node tools/backtest.mjs --style long                      # daily candles, ~4 years
  TWELVE_DATA_KEY=your_key node tools/backtest.mjs --symbols EURUSD,XAUUSD,AAPL
  ```
  Send the results back to Claude to tune the rules for markets or modes that lose.

## 5. Legal (please don't skip)

- Open `legal.html` and fill in the highlighted parts: date, your name or company, address, contact email, country, hosting provider.
- Have a lawyer in your country review it. In many countries (UK, EU, US, UAE, Saudi Arabia and others), publishing trading signals to the public, and especially charging for them, can need a licence.
- The news calendar uses Forex Factory's public weekly feed. If you charge for the app, check that this use is allowed, or switch to a paid calendar provider.

## 6. Telegram alerts (~15 min)

Users get a Telegram message whenever one of their favourite markets has a new BUY or SELL signal, with entry, stop loss, targets and their own position size, even when the app is closed. Do this after step 1.

**a) Create the bot**
1. In Telegram, open **@BotFather** and send `/newbot`.
2. Pick a name (e.g. *SignalPilot Alerts*) and a username ending in `bot` (e.g. `SignalPilotAlertsBot`).
3. BotFather replies with a **token** like `123456789:AA...`. Keep it secret.

**b) Storage for subscribers**
1. Cloudflare → **Storage & Databases → KV → Create** a namespace called `signalpilot-alerts`.
2. Your Pages project → **Settings → Bindings → Add → KV namespace**. Variable name: `ALERTS`. Namespace: `signalpilot-alerts`.

**c) Settings** (Pages project → **Settings → Variables and Secrets**)

| Type | Name | Value |
|---|---|---|
| Secret | `TELEGRAM_BOT_TOKEN` | the token from BotFather |
| Text | `TELEGRAM_BOT_USERNAME` | the bot's username, without `@` |
| Secret | `CRON_SECRET` | a long random password you make up (e.g. 40 random letters and numbers) |

Then **Deployments → Retry deployment**.

**d) Connect the bot to your site**
Open `https://<your-link>/api/telegram/setup?key=<your CRON_SECRET>`. You should see **"✅ Telegram bot is connected"**.

**e) The 5-minute timer**
A Pages site can't run on a timer by itself, so a tiny Cloudflare Worker calls it:
1. **Workers & Pages → Create → Worker →** start from "Hello World", name it `signalpilot-alerts-cron`, **Deploy**.
2. **Edit code**: replace everything with the contents of `workers/alerts-cron/worker.js`, then **Deploy**.
3. Worker → **Settings → Variables and Secrets**: Text `SITE_URL` = `https://<your-link>`, Secret `CRON_SECRET` = the same password as above.
4. Worker → **Settings → Triggers → Cron Triggers → Add**: every 5 minutes (`*/5 * * * *`).
5. To check it by hand, open `https://<your-link>/api/alerts/run?key=<your CRON_SECRET>`. It shows how many subscribers and markets were checked.

**f) Try it**
In the app: **Profile → Telegram alerts → Connect Telegram → Open Telegram → Start**. You get a "Connected" message, and your current signals arrive within 5 minutes. **Send test message** checks it any time.

**Limits on the free plans:** fine for you and a few dozen users. Each check can fetch up to 7 forex/stock markets from a free Twelve Data key; crypto is unlimited. For many users, use Cloudflare Workers Paid ($5/month) and a paid Twelve Data plan.

## Still to build (needs your decision first)

| Feature | What's needed |
|---|---|
| **Accounts / sync between devices** | A login and database provider, e.g. **Supabase** (free tier). The other project in this repo already uses Supabase, so you may have an account. |
| **Payments** (if you want to charge) | Stripe or Lemon Squeezy account, plus the legal check above. |
