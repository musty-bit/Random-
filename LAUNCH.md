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

## Still to build (needs your decision first)

| Feature | What's needed |
|---|---|
| **Alerts when the app is closed** | A server that checks markets 24/7. Simplest option: a **Telegram bot** (free; you create it in 2 minutes with @BotFather). Alternative: real phone push notifications. |
| **Accounts / sync between devices** | A login and database provider, e.g. **Supabase** (free tier). The other project in this repo already uses Supabase, so you may have an account. |
| **Payments** (if you want to charge) | Stripe or Lemon Squeezy account, plus the legal check above. |
