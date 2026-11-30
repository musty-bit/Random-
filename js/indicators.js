// Technical indicators. All functions take plain number arrays and return
// arrays aligned to the input (NaN where not enough data yet).
const TA = (() => {
  function sma(values, period) {
    const out = new Array(values.length).fill(NaN);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= period) sum -= values[i - period];
      if (i >= period - 1) out[i] = sum / period;
    }
    return out;
  }

  function ema(values, period) {
    const out = new Array(values.length).fill(NaN);
    if (values.length < period) return out;
    const k = 2 / (period + 1);
    let prev = 0;
    for (let i = 0; i < period; i++) prev += values[i];
    prev /= period;
    out[period - 1] = prev;
    for (let i = period; i < values.length; i++) {
      prev = values[i] * k + prev * (1 - k);
      out[i] = prev;
    }
    return out;
  }

  // Wilder's RSI
  function rsi(closes, period = 14) {
    const out = new Array(closes.length).fill(NaN);
    if (closes.length <= period) return out;
    let gain = 0, loss = 0;
    for (let i = 1; i <= period; i++) {
      const d = closes[i] - closes[i - 1];
      if (d >= 0) gain += d; else loss -= d;
    }
    gain /= period; loss /= period;
    out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    for (let i = period + 1; i < closes.length; i++) {
      const d = closes[i] - closes[i - 1];
      gain = (gain * (period - 1) + Math.max(d, 0)) / period;
      loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
      out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    }
    return out;
  }

  function macd(closes, fast = 12, slow = 26, signal = 9) {
    const ef = ema(closes, fast), es = ema(closes, slow);
    const line = closes.map((_, i) => ef[i] - es[i]);
    const firstValid = line.findIndex((v) => !isNaN(v));
    const sig = new Array(closes.length).fill(NaN);
    if (firstValid >= 0) {
      const sub = ema(line.slice(firstValid), signal);
      sub.forEach((v, j) => (sig[firstValid + j] = v));
    }
    const hist = line.map((v, i) => v - sig[i]);
    return { line, signal: sig, hist };
  }

  function trueRange(c) {
    return c.map((k, i) => {
      if (i === 0) return k.h - k.l;
      const pc = c[i - 1].c;
      return Math.max(k.h - k.l, Math.abs(k.h - pc), Math.abs(k.l - pc));
    });
  }

  // Wilder's ATR
  function atr(candles, period = 14) {
    const tr = trueRange(candles);
    const out = new Array(candles.length).fill(NaN);
    if (candles.length <= period) return out;
    let prev = 0;
    for (let i = 1; i <= period; i++) prev += tr[i];
    prev /= period;
    out[period] = prev;
    for (let i = period + 1; i < candles.length; i++) {
      prev = (prev * (period - 1) + tr[i]) / period;
      out[i] = prev;
    }
    return out;
  }

  function bollinger(closes, period = 20, mult = 2) {
    const mid = sma(closes, period);
    const upper = [], lower = [];
    for (let i = 0; i < closes.length; i++) {
      if (isNaN(mid[i])) { upper.push(NaN); lower.push(NaN); continue; }
      let s = 0;
      for (let j = i - period + 1; j <= i; j++) s += (closes[j] - mid[i]) ** 2;
      const sd = Math.sqrt(s / period);
      upper.push(mid[i] + mult * sd);
      lower.push(mid[i] - mult * sd);
    }
    return { mid, upper, lower };
  }

  // Average Directional Index (trend strength, 0-100)
  function adx(candles, period = 14) {
    const n = candles.length;
    const out = new Array(n).fill(NaN);
    if (n < period * 2 + 1) return out;
    const tr = trueRange(candles);
    const pdm = [0], mdm = [0];
    for (let i = 1; i < n; i++) {
      const up = candles[i].h - candles[i - 1].h;
      const down = candles[i - 1].l - candles[i].l;
      pdm.push(up > down && up > 0 ? up : 0);
      mdm.push(down > up && down > 0 ? down : 0);
    }
    let trS = 0, pS = 0, mS = 0;
    for (let i = 1; i <= period; i++) { trS += tr[i]; pS += pdm[i]; mS += mdm[i]; }
    const dx = new Array(n).fill(NaN);
    for (let i = period; i < n; i++) {
      if (i > period) {
        trS = trS - trS / period + tr[i];
        pS = pS - pS / period + pdm[i];
        mS = mS - mS / period + mdm[i];
      }
      const pdi = (100 * pS) / trS, mdi = (100 * mS) / trS;
      dx[i] = pdi + mdi === 0 ? 0 : (100 * Math.abs(pdi - mdi)) / (pdi + mdi);
    }
    let prev = 0;
    for (let i = period; i < period * 2; i++) prev += dx[i];
    prev /= period;
    out[period * 2 - 1] = prev;
    for (let i = period * 2; i < n; i++) {
      prev = (prev * (period - 1) + dx[i]) / period;
      out[i] = prev;
    }
    return out;
  }

  // Combine every `factor` candles into one higher-timeframe candle.
  function aggregate(candles, factor) {
    const out = [];
    const start = candles.length % factor;
    for (let i = start; i + factor <= candles.length; i += factor) {
      const slice = candles.slice(i, i + factor);
      out.push({
        t: slice[0].t,
        o: slice[0].o,
        h: Math.max(...slice.map((k) => k.h)),
        l: Math.min(...slice.map((k) => k.l)),
        c: slice[slice.length - 1].c,
        v: slice.reduce((s, k) => s + (k.v || 0), 0),
      });
    }
    return out;
  }

  function last(arr) {
    for (let i = arr.length - 1; i >= 0; i--) if (!isNaN(arr[i])) return arr[i];
    return NaN;
  }

  return { sma, ema, rsi, macd, atr, bollinger, adx, aggregate, last };
})();
