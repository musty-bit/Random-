// Signal engine: turns candles into a BUY / SELL / WAIT decision with
// entry, stop-loss, take-profits, holding time, reasons and position size.

const MODES = {
  safe: {
    label: "Extra Safe",
    riskPct: 0.5,          // % of balance risked per trade
    minConfidence: 65,     // below this -> WAIT
    slAtr: 2.0,            // stop distance in ATRs (wider = fewer random stop-outs)
    tpR: [1, 1.6, 2.2],    // take-profits as multiples of risk (R)
    needHtf: true,         // higher timeframe must agree
    minAdx: 20,            // must be a real trend
    maxVolPct: 85,         // skip when volatility is in the top 15%
    maxLeverage: 5,
    split: [50, 30, 20],   // % of position closed at TP1/TP2/TP3
  },
  balanced: {
    label: "Balanced",
    riskPct: 1,
    minConfidence: 52,
    slAtr: 1.5,
    tpR: [1.5, 2.5, 3.5],
    needHtf: false,
    minAdx: 15,
    maxVolPct: 95,
    maxLeverage: 20,
    split: [40, 30, 30],
  },
  risky: {
    label: "Risky",
    riskPct: 2.5,
    minConfidence: 38,
    slAtr: 1.1,
    tpR: [2, 3, 5],
    needHtf: false,
    minAdx: 0,
    maxVolPct: 100,
    maxLeverage: 100,
    split: [30, 30, 40],
  },
};

const Engine = (() => {
  function analyze(asset, candles, styleKey, modeKey) {
    const style = STYLES[styleKey];
    const mode = MODES[modeKey];
    const closes = candles.map((k) => k.c);
    const n = candles.length;
    const price = closes[n - 1];

    const ema20 = TA.ema(closes, 20), ema50 = TA.ema(closes, 50), ema200 = TA.ema(closes, 200);
    const rsi = TA.rsi(closes, 14);
    const macd = TA.macd(closes);
    const atrArr = TA.atr(candles, 14);
    const bb = TA.bollinger(closes, 20, 2);
    const adxArr = TA.adx(candles, 14);

    const htf = TA.aggregate(candles, style.htfFactor);
    const htfCloses = htf.map((k) => k.c);
    const htfEma21 = TA.ema(htfCloses, 21);
    const htfEmaPrev = htfEma21[htfEma21.length - 3];
    const htfEmaNow = TA.last(htfEma21);
    const htfPrice = htfCloses[htfCloses.length - 1];
    let htfTrend = 0;
    if (!isNaN(htfEmaNow) && !isNaN(htfEmaPrev)) {
      if (htfPrice > htfEmaNow && htfEmaNow > htfEmaPrev) htfTrend = 1;
      else if (htfPrice < htfEmaNow && htfEmaNow < htfEmaPrev) htfTrend = -1;
    }

    const e20 = ema20[n - 1], e50 = ema50[n - 1], e200 = ema200[n - 1];
    const r = rsi[n - 1];
    const hist = macd.hist[n - 1], histPrev = macd.hist[n - 2];
    const atr = atrArr[n - 1];
    const adx = adxArr[n - 1];
    const bbU = bb.upper[n - 1], bbL = bb.lower[n - 1];

    // Volatility percentile of current ATR (as % of price) over last 150 bars
    const atrPctHist = [];
    for (let i = Math.max(15, n - 150); i < n; i++) atrPctHist.push(atrArr[i] / closes[i]);
    const curAtrPct = atr / price;
    const volPct = Math.round((100 * atrPctHist.filter((v) => v <= curAtrPct).length) / atrPctHist.length);

    // Structure: recent swing high / low (last 20 bars, excluding current)
    const look = candles.slice(n - 21, n - 1);
    const swingHigh = Math.max(...look.map((k) => k.h));
    const swingLow = Math.min(...look.map((k) => k.l));

    const factors = [];
    let score = 0;
    const add = (pts, text) => { score += pts; factors.push({ pts, text }); };

    // 1. EMA stack (trend on the trading timeframe)
    if (price > e20 && e20 > e50) add(20, `Uptrend on the ${style.tfLabel} chart: price is above the 20 & 50 EMAs and they are stacked bullishly.`);
    else if (price < e20 && e20 < e50) add(-20, `Downtrend on the ${style.tfLabel} chart: price is below the 20 & 50 EMAs and they are stacked bearishly.`);
    else if (price > e50) add(8, `Price holds above the 50 EMA, but the short-term trend is mixed.`);
    else if (price < e50) add(-8, `Price is below the 50 EMA, but the short-term trend is mixed.`);

    // 2. Long-term bias
    if (!isNaN(e200)) {
      if (price > e200) add(10, `Above the 200 EMA – the bigger picture favours buyers.`);
      else add(-10, `Below the 200 EMA – the bigger picture favours sellers.`);
    }

    // 3. Higher timeframe
    if (htfTrend === 1) add(20, `The ${style.htfLabel} trend is up (price above a rising 21 EMA).`);
    else if (htfTrend === -1) add(-20, `The ${style.htfLabel} trend is down (price below a falling 21 EMA).`);
    else factors.push({ pts: 0, text: `The ${style.htfLabel} trend is flat / undecided.` });

    // 4. MACD momentum
    if (hist > 0 && hist > histPrev) add(15, `MACD momentum is positive and growing.`);
    else if (hist < 0 && hist < histPrev) add(-15, `MACD momentum is negative and accelerating down.`);
    else if (hist > 0) add(5, `MACD is positive but momentum is fading.`);
    else if (hist < 0) add(-5, `MACD is negative but selling momentum is fading.`);
    if (macd.hist[n - 2] <= 0 && hist > 0) add(8, `Fresh bullish MACD cross.`);
    if (macd.hist[n - 2] >= 0 && hist < 0) add(-8, `Fresh bearish MACD cross.`);

    // 5. RSI
    if (r >= 75) add(-12, `RSI ${r.toFixed(0)} is overbought – buying here is chasing; a pullback is likely.`);
    else if (r <= 25) add(12, `RSI ${r.toFixed(0)} is oversold – selling here is chasing; a bounce is likely.`);
    else if (r > 55) add(10, `RSI ${r.toFixed(0)} shows healthy bullish momentum.`);
    else if (r < 45) add(-10, `RSI ${r.toFixed(0)} shows bearish momentum.`);
    else factors.push({ pts: 0, text: `RSI ${r.toFixed(0)} is neutral.` });

    // 6. Bollinger pullbacks in trend
    if (price <= bbL * 1.001 && score > 0) add(8, `Price is at the lower Bollinger Band inside an uptrend – a discounted entry.`);
    if (price >= bbU * 0.999 && score < 0) add(-8, `Price is at the upper Bollinger Band inside a downtrend – a premium place to sell.`);

    // 7. Breakouts
    if (price > swingHigh) add(10, `Breakout above the recent 20-bar high (${fmt(swingHigh, asset)}).`);
    if (price < swingLow) add(-10, `Breakdown below the recent 20-bar low (${fmt(swingLow, asset)}).`);

    // 8. Trend strength filter
    if (!isNaN(adx)) {
      if (adx < 18) { score *= 0.7; factors.push({ pts: 0, text: `ADX ${adx.toFixed(0)}: weak trend / choppy market – signal strength reduced.` }); }
      else if (adx > 25) { score *= 1.1; factors.push({ pts: 0, text: `ADX ${adx.toFixed(0)}: strong trend in play.` }); }
    }

    score = Math.max(-100, Math.min(100, score));
    const confidence = Math.round(Math.abs(score));
    const dir = score > 0 ? 1 : -1;

    // ---- Mode filters ----
    const blockers = [], shorts = [];
    const block = (short, text) => { shorts.push(short); blockers.push(text); };
    if (confidence < mode.minConfidence) block("Signal too weak", `Confidence ${confidence}% is below the ${mode.label} minimum of ${mode.minConfidence}%.`);
    if (mode.needHtf && htfTrend !== dir) block("Bigger trend disagrees", `${mode.label} mode needs the ${style.htfLabel} trend to agree – it doesn't right now.`);
    if (!isNaN(adx) && adx < mode.minAdx) block("Choppy market", `Trend strength (ADX ${adx.toFixed(0)}) is below ${mode.minAdx}; ${mode.label} mode avoids choppy markets.`);
    if (volPct > mode.maxVolPct) block("Too volatile", `Volatility is unusually high (top ${100 - volPct}% of recent bars) – too unpredictable for ${mode.label} mode.`);
    if (modeKey === "safe" && ((dir === 1 && r > 70) || (dir === -1 && r < 30))) block("Waiting for a pullback", `RSI is stretched in the trade direction – waiting for a pullback.`);

    const ctx = { price, atr, adx, rsi: r, volPct, htfTrend, e20, e50, e200, swingHigh, swingLow, score };
    const base = { asset, styleKey, modeKey, at: Date.now(), lastBarTime: candles[n - 1].t, confidence, factors, ctx };

    if (blockers.length) {
      return {
        ...base,
        action: "WAIT",
        leaning: score > 10 ? "BUY" : score < -10 ? "SELL" : null,
        blockers,
        reason: shorts[0],
      };
    }

    // ---- Entry ----
    let entryType = "market";
    let entry = price;
    const extension = Math.abs(price - e20) / atr;
    if (modeKey !== "risky" && extension > 1.3) {
      entryType = "limit";
      entry = e20 + dir * 0.3 * atr; // wait for a pullback towards the 20 EMA
    }

    // ---- Stop-loss: ATR based, pushed beyond structure if close ----
    let slDist = mode.slAtr * atr;
    const structDist = dir === 1 ? entry - swingLow + 0.25 * atr : swingHigh - entry + 0.25 * atr;
    if (structDist > slDist && structDist < 3 * atr) slDist = structDist;
    const sl = entry - dir * slDist;
    const tps = mode.tpR.map((R) => entry + dir * slDist * R);

    const barsToTp = Math.ceil((slDist * mode.tpR[1]) / atr * 2);
    return {
      ...base,
      action: dir === 1 ? "BUY" : "SELL",
      dir,
      entryType,
      entry,
      sl,
      slDist,
      tps,
      rr: mode.tpR,
      expectedTime: humanDuration(barsToTp * style.minutesPerBar),
      expiry: humanDuration(style.expiryBars * style.minutesPerBar),
    };
  }

  // ---- Position sizing ----
  // profile: { balance, currency, leverage, sizing: "risk"|"fixed", fixedAmount, riskOverride }
  function size(signal, profile) {
    const mode = MODES[signal.modeKey];
    const { asset } = signal;
    const ccy = profile.currency || "USD";
    const riskPct = profile.riskOverride ? +profile.riskOverride : mode.riskPct;
    const accLev = Math.max(1, +profile.leverage || 1);       // broker / account leverage
    const capLev = Math.min(accLev, mode.maxLeverage);         // what this mode allows you to use
    // Forex/stock CFD leverage is set by the broker; crypto futures leverage is chosen per trade.
    const lev = asset.market === "crypto" ? capLev : accLev;
    const balance = +profile.balance || 0;
    let riskMoney = (balance * riskPct) / 100;
    const out = { ccy, riskPct, lev, warnings: [] };
    if (asset.market === "crypto" && accLev > mode.maxLeverage) out.warnings.push(`${mode.label} mode: use at most ${mode.maxLeverage}x leverage on this trade (your setting is ${accLev}x).`);

    if (asset.market === "forex") {
      const pips = signal.slDist / asset.pip;
      const pipValueQuote = asset.contract * asset.pip; // per 1.00 lot, in quote ccy
      const pipValue = DataSource.convert(pipValueQuote, asset.quote, ccy);
      let lots;
      if (profile.sizing === "fixed" && +profile.fixedAmount > 0) {
        // fixedAmount = margin the user wants to put in
        const notionalAcc = +profile.fixedAmount * capLev;
        const lotNotionalAcc = DataSource.convert(asset.contract * signal.entry, asset.quote, ccy);
        lots = notionalAcc / lotNotionalAcc;
      } else {
        lots = riskMoney / (pips * pipValue);
      }
      lots = Math.floor(lots * 100 + 1e-6) / 100;
      if (lots < 0.01) {
        out.warnings.push(`Your balance is too small for this stop at ${riskPct}% risk – even the minimum 0.01 lot risks more. Consider skipping or using a micro/cent account.`);
        lots = 0.01;
      }
      const lotNotionalAcc = DataSource.convert(asset.contract * signal.entry, asset.quote, ccy);
      out.lots = lots;
      out.units = Math.round(lots * asset.contract);
      out.pipValue = pipValue * lots;
      out.slPips = pips;
      out.slPoints = Math.round(pips * 10);
      out.tpPips = signal.tps.map((tp) => Math.abs(tp - signal.entry) / asset.pip);
      out.risk = pips * pipValue * lots;
      out.profits = out.tpPips.map((p) => p * pipValue * lots);
      out.notional = lotNotionalAcc * lots;
      out.margin = out.notional / lev;
      out.unitLabel = "lots";
    } else {
      // crypto & stocks: units/shares, priced in USD
      const riskUsd = DataSource.convert(riskMoney, ccy, "USD");
      let units;
      if (profile.sizing === "fixed" && +profile.fixedAmount > 0) {
        units = (DataSource.convert(+profile.fixedAmount, ccy, "USD") * capLev) / signal.entry;
      } else {
        units = riskUsd / signal.slDist;
      }
      // Never exceed what the account can buy with allowed leverage
      const maxUnits = (DataSource.convert(balance, ccy, "USD") * lev) / signal.entry;
      if (units > maxUnits) {
        units = maxUnits;
        out.warnings.push(`Position capped by your buying power (${lev}x leverage). Real risk is lower than ${riskPct}%.`);
      }
      if (asset.market === "stocks") {
        units = Math.floor(units);
        if (units < 1) {
          out.warnings.push(`At ${riskPct}% risk you can't afford a whole share; use fractional shares if your broker allows.`);
          units = Math.floor(((DataSource.convert(riskMoney, ccy, "USD") / signal.slDist)) * 1000) / 1000;
        }
      } else {
        units = roundSig(units, 4);
      }
      const toAcc = (usd) => DataSource.convert(usd, "USD", ccy);
      out.units = units;
      out.risk = toAcc(units * signal.slDist);
      out.profits = signal.tps.map((tp) => toAcc(units * Math.abs(tp - signal.entry)));
      out.notional = toAcc(units * signal.entry);
      out.margin = out.notional / lev;
      out.slPct = (signal.slDist / signal.entry) * 100;
      out.tpPct = signal.tps.map((tp) => (Math.abs(tp - signal.entry) / signal.entry) * 100);
      out.unitLabel = asset.market === "stocks" ? "shares" : asset.ticker;
    }
    out.riskPctReal = balance ? (out.risk / balance) * 100 : 0;
    if (out.riskPctReal > mode.riskPct * 1.5 + 0.01) {
      out.warnings.push(`This size risks ${out.riskPctReal.toFixed(1)}% of your account – more than the ${mode.label} guideline of ${mode.riskPct}%.`);
    }
    if (out.margin > balance) out.warnings.push(`Required margin (${money(out.margin, ccy)}) is more than your balance.`);
    return out;
  }

  function roundSig(x, sig) {
    if (x === 0) return 0;
    const d = Math.max(0, sig - Math.ceil(Math.log10(Math.abs(x))));
    const f = 10 ** d;
    return Math.floor(x * f) / f;
  }

  function humanDuration(mins) {
    if (mins < 90) return `~${Math.max(5, Math.round(mins / 5) * 5)} min`;
    const h = mins / 60;
    if (h < 36) return `~${Math.round(h)} hours`;
    const d = h / 24;
    if (d < 14) return `~${Math.round(d)} days`;
    return `~${Math.round(d / 7)} weeks`;
  }

  return { analyze, size };
})();

function fmt(price, asset) {
  if (price == null || isNaN(price)) return "–";
  return price.toLocaleString("en-US", { minimumFractionDigits: asset.digits, maximumFractionDigits: asset.digits, useGrouping: false });
}

function money(v, ccy = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: v < 10 ? 2 : 0 }).format(v);
  } catch (e) {
    return `${v.toFixed(2)} ${ccy}`;
  }
}
