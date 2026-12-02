# SignalPilot

A personal trading-signal assistant for **forex, crypto and stocks**. It watches the markets you pick as favourites and tells you:

- **What to do:** BUY, SELL or WAIT, with a confidence score
- **Where:** the entry (market or limit), stop loss and three take-profit levels, drawn on a chart
- **How much:** lots, units, shares or an amount, sized from your balance and risk mode, with stop-loss and take-profit distances in pips, points, % and money
- **How long:** scalping (minutes), short-term (hours to days) or long-term (weeks)
- **Why:** every indicator that went into the decision, in plain English
- **How to execute it** on your own platform: MetaTrader 4/5, cTrader, TradingView, Binance, Bybit, Coinbase, eToro, Interactive Brokers, Robinhood, Trading 212

The bot only informs. **You decide and you place every trade yourself.**

## Ghost trades

Under every signal, SignalPilot replays the price history and finds each past time the bot gave **the same call on that market**. Each of those trades is drawn as a faint "ghost" line in a future area right of the last candle, laid over today's entry and stop. The line ends in a green dot if it reached a target and a red dot if it was stopped out.

A summary card says plainly how it went, for example *"12 of the last 19 reached target 1 · typical time 9 hours · average +0.6R"*, and the signal cards show the same as a row of dots. It shows the losers too, so users can judge a signal before taking it.

## Risk wallet

The easiest way to size trades: *"This week I'm OK losing $50."* That becomes 5 chips of $10, and every trade is sized so that being stopped out costs exactly one chip.

- **Take this trade** puts a chip at risk.
- The chip comes back if the trade wins, breaks even or never fills. It's used up only when the stop is hit.
- The app follows the result on live prices, or you can mark it yourself.
- When the chips are gone, it says you're done for the week.
- It refills every Monday.
- Telegram alerts are sized to your chip too.

## The Desk

The **Desk** tab (merged in from Signal Desk) is a workspace for one market at a time:

- **Chart:** candles or line, colour themes, and indicators (SMA, EMA, Bollinger, VWAP, RSI, MACD) with your own periods and colours. Hover to read prices.
- **Four ways to a trade:**
  1. the bot's own call;
  2. **Ask Claude**, which reads your chart screenshot and notes (only when SignalPilot is opened inside Claude);
  3. **Plan it yourself**: pick buy or sell and the bot sets stop, targets and size;
  4. **load your own candles** from TradingView or MT5, including your own indicator columns.
- **Ticket:** every answer ends as one, with a price ladder, money at risk and at each target, your size, steps for your platform, and **Copy ticket**.

Signal pages share the same chart and have an **Open in Desk** button.

## Risk modes

| Mode | Risk per trade | Min. confidence | Stop | Targets | Extra filters |
|---|---|---|---|---|---|
| 🛡️ Extra Safe | 0.5% | 65% | 2.0 × ATR | 1R / 1.6R / 2.2R | higher timeframe must agree, needs a real trend (ADX ≥ 20), skips extreme volatility and stretched RSI, max 5x leverage |
| ⚖️ Balanced | 1% | 52% | 1.5 × ATR | 1.5R / 2.5R / 3.5R | skips very choppy and extremely volatile markets, max 20x |
| 🔥 Risky | 2.5% | 38% | 1.1 × ATR | 2R / 3R / 5R | none |

## First launch

A short chat asks about your markets, platform(s), account currency and balance, leverage, how you want trades sized (by risk % or a fixed amount per trade), trading style, risk mode, experience, and favourite markets. Everything after that is tailored to your answers. You can change any of them in **Profile**.

## Data

- **Crypto:** live candles from the Binance public API, no key needed.
- **Forex, gold and stocks:** live candles from [Twelve Data](https://twelvedata.com/register). Create a free API key and paste it into Profile. The key stays in your browser.
- With no key, or if a source is unreachable, the app uses **synthetic demo candles**, clearly marked `DEMO`. Never trade from demo signals.

Your profile, favourites and signal history are stored only in your browser (localStorage).

## Running it

It's a static site with no build step:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

**See [LAUNCH.md](LAUNCH.md) for the full launch checklist.**

### Putting it online

Any static host works. Point it at the repository root, with no build command:

- **Cloudflare Pages (recommended):** free, and also runs the `functions/api` server, which gives everyone live forex & stock prices from one secret key (`TWELVE_DATA_KEY`), caches prices for all users, and adds a high-impact news calendar.
- **Netlify / Vercel:** work too, but only as a static site (each user adds their own price key).
- **GitHub Pages:** free for public repos.

Once it's on an `https://` address, phones can **Add to Home Screen** and it opens full-screen like a normal app (`manifest.webmanifest`, `sw.js`).

## How a signal is made

`js/engine.js` scores each market from −100 to +100 using the EMA 20/50/200 trend, the higher-timeframe trend, MACD momentum, RSI, Bollinger Band pullbacks, 20-bar breakouts and ADX trend strength. The risk mode then decides whether the score is strong enough to trade. Stops use ATR and are pushed beyond the nearest swing high or low. Take profits are multiples of the risk (R). If price has run too far from its average, the bot suggests a limit order on the pullback instead of chasing.

**Telegram alerts:** users connect from Profile. Every 5 minutes the server checks each subscriber's favourites with the same engine (`functions/_lib/core.js`, built from `js/`) and messages them about new or cancelled signals. Setup steps are in LAUNCH.md.

The **History** tab logs every signal and checks later candles to see whether a target or the stop was hit first.

## Files

```
index.html        page layout
styles.css        styling (mobile first)
js/indicators.js  EMA, RSI, MACD, ATR, Bollinger, ADX
js/data.js        market list, Binance / Twelve Data / demo data, FX conversion
js/engine.js      signal scoring, risk modes, SL/TP, position sizing
js/platforms.js   step-by-step execution instructions for each platform
js/chart.js       SVG price chart: candles/line, indicators, trade levels, hover readout
js/desk.js        the Desk: chart workspace, Ask Claude, your own plan, CSV candles, ticket
js/app.js         onboarding chat, dashboard, details, history, profile, alerts
assets/logos/     a logo for every market (see CREDITS.md)
assets/icons/     app icons for the home screen
manifest.webmanifest, sw.js   installable app + offline support
functions/api/    server: /api/health, /api/candles (cached prices), /api/calendar (news),
                  /api/alerts/* and /api/telegram/* (Telegram alerts)
functions/_lib/   server helpers; core.js is GENERATED from js/ by `node tools/build-core.mjs`
workers/alerts-cron/  tiny Cloudflare Worker that triggers the alert check every 5 minutes
tools/backtest.mjs   test the rules on months of real past prices
legal.html        terms, risk warning, privacy policy (draft)
_headers          security headers for the host
```

## Disclaimer

SignalPilot provides educational, rule-based technical analysis. It is **not financial advice**. Indicators describe the past and can't predict news, earnings or central-bank decisions. Signals can and do lose. Only trade money you can afford to lose.
