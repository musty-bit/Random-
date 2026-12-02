// Trading platforms and step-by-step execution instructions for each.

const PLATFORMS = {
  mt4: { name: "MetaTrader 4", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  mt5: { name: "MetaTrader 5", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  ctrader: { name: "cTrader", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  tradingview: { name: "TradingView (broker connected)", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  binance: { name: "Binance", markets: ["crypto"], shorts: "futures", oneTp: false },
  bybit: { name: "Bybit", markets: ["crypto"], shorts: "futures", oneTp: false },
  okx: { name: "OKX", markets: ["crypto"], shorts: "futures", oneTp: false },
  coinbase: { name: "Coinbase", markets: ["crypto"], shorts: false, oneTp: true },
  etoro: { name: "eToro", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
  ibkr: { name: "Interactive Brokers", markets: ["stocks", "forex"], shorts: true, oneTp: true },
  robinhood: { name: "Robinhood", markets: ["stocks", "crypto"], shorts: false, oneTp: true },
  trading212: { name: "Trading 212", markets: ["stocks", "forex"], shorts: "cfd", oneTp: true },
  other: { name: "My broker / app", markets: ["forex", "crypto", "stocks"], shorts: true, oneTp: true },
};

const Platforms = (() => {
  function forMarket(profile, market) {
    const list = (profile.platforms || []).filter((p) => PLATFORMS[p] && PLATFORMS[p].markets.includes(market));
    // Prefer the platform that specialises in this market (e.g. Binance for crypto, MT5 for forex)
    const native = { forex: ["mt4", "mt5", "ctrader"], crypto: ["binance", "bybit", "okx", "coinbase"], stocks: ["ibkr", "robinhood", "trading212"] }[market];
    return list.find((p) => native.includes(p)) || list[0] || "other";
  }

  function qty(sz) {
    if (sz.unitLabel === "lots") return `${sz.lots.toFixed(2)} lots`;
    return `${sz.units} ${sz.unitLabel}`;
  }

  // Split a position into the TP1/TP2/TP3 portions.
  function splitParts(sig, sz) {
    const split = MODES[sig.modeKey].split;
    if (sz.unitLabel === "lots") {
      let parts = split.map((p) => Math.floor(((sz.lots * p) / 100) * 100) / 100);
      const used = parts.reduce((a, b) => a + b, 0);
      parts[0] = Math.round((parts[0] + (sz.lots - used)) * 100) / 100;
      if (parts.some((p) => p < 0.01)) return null; // too small to split
      return parts.map((p) => `${p.toFixed(2)} lots`);
    }
    const isShares = sz.unitLabel === "shares" && Number.isInteger(sz.units);
    let parts = split.map((p) => (isShares ? Math.floor((sz.units * p) / 100) : +((sz.units * p) / 100).toPrecision(4)));
    if (isShares) {
      parts[0] += sz.units - parts.reduce((a, b) => a + b, 0);
      if (parts.some((p) => p < 1)) return null;
    }
    return parts.map((p) => `${p} ${sz.unitLabel}`);
  }

  function steps(sig, sz, profile) {
    const pid = forMarket(profile, sig.asset.market);
    const P = PLATFORMS[pid];
    const a = sig.asset;
    const buy = sig.dir === 1;
    const side = buy ? "BUY" : "SELL";
    const f = (p) => `<b>${fmt(p, a)}</b>`;
    const limit = sig.entryType === "limit";
    const parts = splitParts(sig, sz);
    const split = MODES[sig.modeKey].split;
    const s = [];
    const notes = [];
    const symbol = a.market === "crypto" ? `${a.ticker}/USDT` : a.market === "forex" ? a.name.replace(" (Gold)", "") : a.id;

    const tpPlan = () => {
      if (!parts) return `Set Take Profit at TP2 ${f(sig.tps[1])} (position too small to split).`;
      return `Split into ${parts.length} orders so each can have its own target: ` +
        parts.map((p, i) => `<b>${p}</b> → TP${i + 1} ${f(sig.tps[i])}`).join(", ") + ".";
    };

    if (!P.shorts && !buy) {
      return {
        platform: P.name,
        blocked: true,
        steps: [`${P.name} doesn't let you short-sell ${a.market === "crypto" ? "crypto" : "stocks"} on a normal account. <b>Skip this signal</b> (or, if you already hold ${symbol}, it's a signal to take profit / reduce your position).`],
        notes,
      };
    }

    switch (pid) {
      case "mt4":
      case "mt5": {
        s.push(`Open ${P.name}, find <b>${symbol}</b> in Market Watch (Ctrl+M), right-click → <b>New Order</b> (F9).`);
        if (limit) s.push(`Type: <b>Pending Order</b> → <b>${side} Limit</b> at ${f(sig.entry)}. Expiry: ${sig.expiry} (cancel if not filled).`);
        else s.push(`Type: <b>Market Execution</b>.`);
        s.push(`Volume: <b>${qty(sz)}</b>.`);
        s.push(`Stop Loss: ${f(sig.sl)}${sz.slPips ? ` (${sz.slPips.toFixed(1)} pips = ${sz.slPoints} points)` : ""}.`);
        s.push(`Take Profit: ${f(sig.tps[0])}. ${P.oneTp ? tpPlan() : ""}`);
        s.push(`Click <b>${limit ? "Place" : side + " by Market"}</b>.`);
        if (a.market !== "forex") notes.push(`For CFDs on ${a.market}, 1.00 lot usually = 1 ${a.market === "crypto" ? a.ticker : "share"}, but check your broker's contract size (right-click symbol → Specification).`);
        break;
      }
      case "ctrader": {
        s.push(`Open cTrader, select <b>${symbol}</b>, click <b>New Order</b> (F9).`);
        s.push(limit ? `Choose <b>Limit</b> order, ${side} at ${f(sig.entry)}.` : `Choose <b>Market</b> order.`);
        s.push(`Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Tick Stop Loss: ${f(sig.sl)}${sz.slPips ? ` (${sz.slPips.toFixed(1)} pips)` : ""}. Tick Take Profit: ${f(sig.tps[0])}.`);
        s.push(tpPlan());
        s.push(`Click <b>${side}</b>.`);
        break;
      }
      case "tradingview": {
        s.push(`Open the <b>${symbol}</b> chart with your broker connected (Trading Panel).`);
        s.push(`Click <b>${side}</b>, choose <b>${limit ? "Limit" : "Market"}</b>${limit ? ` at ${f(sig.entry)}` : ""}.`);
        s.push(`Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Enable <b>Take Profit</b> → price ${f(sig.tps[0])} and <b>Stop Loss</b> → price ${f(sig.sl)}.`);
        s.push(tpPlan());
        s.push(`Tip: drag the TP/SL lines on the chart to match the levels shown above.`);
        break;
      }
      case "binance":
      case "bybit":
      case "okx": {
        const name = P.name;
        if (buy && +profile.leverage <= 1) {
          s.push(`${name} → <b>Trade → Spot</b> → <b>${symbol}</b>.`);
          s.push(`${limit ? `<b>Limit</b> buy at ${f(sig.entry)}` : `<b>Market</b> buy`}, Amount: <b>${qty(sz)}</b> (≈ ${money(sz.notional, sz.ccy)}).`);
          s.push(`Once filled, place an <b>OCO</b> sell order for the same amount: Take-profit (limit) price ${f(sig.tps[0])}, Stop price ${f(sig.sl)}, Stop-limit price ${f(sig.sl * 0.998)}.`);
          if (parts) s.push(`To use all 3 targets, make 3 OCO orders: ${parts.map((p, i) => `<b>${p}</b> → TP${i + 1} ${f(sig.tps[i])}`).join(", ")}, all with the same stop ${f(sig.sl)}.`);
        } else {
          const lev = sz.lev;
          s.push(`${name} → <b>Derivatives → USDT-M Perpetual</b> → <b>${a.ticker}USDT</b>.`);
          s.push(`Set margin mode <b>Isolated</b> and leverage <b>${lev}x</b>.`);
          s.push(`${limit ? `<b>Limit</b> at ${f(sig.entry)}` : `<b>Market</b>`}, Size: <b>${qty(sz)}</b> (margin ≈ ${money(sz.margin, sz.ccy)}).`);
          s.push(`Tick <b>TP/SL</b>: Take Profit ${f(sig.tps[0])}, Stop Loss ${f(sig.sl)} (trigger: Mark price).`);
          s.push(`Click <b>${buy ? "Buy / Long" : "Sell / Short"}</b>.`);
          if (parts) s.push(`After entry, add partial take-profits in Positions → TP/SL → Partial: ${parts.map((p, i) => `<b>${p}</b> at ${f(sig.tps[i])}`).join(", ")}.`);
          notes.push(`Make sure your liquidation price is beyond the stop-loss ${fmt(sig.sl, a)}. If not, lower the leverage.`);
        }
        break;
      }
      case "coinbase": {
        s.push(`Coinbase → <b>Advanced</b> trade → <b>${symbol.replace("USDT", "USD")}</b>.`);
        s.push(`${limit ? `<b>Limit</b> buy at ${f(sig.entry)}` : `<b>Market</b> buy`} for <b>${qty(sz)}</b> (≈ ${money(sz.notional, sz.ccy)}).`);
        s.push(`After it fills, place a <b>Stop-limit</b> sell: stop ${f(sig.sl)}, limit ${f(sig.sl * 0.997)}.`);
        s.push(`Watch for TP1 ${f(sig.tps[0])} – when hit, sell ${split[0]}% and raise your stop to the entry price (Coinbase lets you hold only one sell order per coin amount).`);
        break;
      }
      case "etoro": {
        s.push(`eToro → search <b>${a.market === "crypto" ? a.ticker : symbol.replace("/", "")}</b> → <b>Trade</b>.`);
        s.push(`Choose <b>${buy ? "Buy" : "Sell"}</b>${limit ? `, switch to <b>Order</b> and set rate ${f(sig.entry)}` : ""}.`);
        const eLev = Math.min(sz.lev, MODES[sig.modeKey].maxLeverage);
        s.push(`Amount: <b>${money(sz.notional / eLev, sz.ccy)}</b>${eLev > 1 ? ` with leverage <b>x${eLev}</b>` : ""} (= ${qty(sz)}).`);
        s.push(`Stop Loss → switch to <b>Rate</b> → ${f(sig.sl)}. Take Profit → <b>Rate</b> → ${f(sig.tps[1])}.`);
        s.push(`Click <b>Open Trade</b>. When TP1 ${f(sig.tps[0])} is reached, close part of the position and move the stop to entry.`);
        break;
      }
      case "ibkr": {
        s.push(`In TWS / IBKR Mobile, open <b>${symbol}</b> and click <b>${buy ? "Buy" : "Sell"}</b>.`);
        s.push(`Quantity: <b>${qty(sz)}</b>, Order type: <b>${limit ? "LMT " + fmt(sig.entry, a) : "MKT"}</b>.`);
        s.push(`Attach a <b>Bracket</b> order: Profit Taker ${f(sig.tps[1])}, Stop Loss ${f(sig.sl)}.`);
        s.push(`Transmit. For scaling out, create separate brackets per part: ${parts ? parts.map((p, i) => `${p} → ${fmt(sig.tps[i], a)}`).join(", ") : "position too small to split"}.`);
        break;
      }
      case "robinhood": {
        s.push(`Robinhood → search <b>${a.market === "crypto" ? a.ticker : a.id}</b> → <b>Trade → Buy</b>.`);
        s.push(`${limit ? `<b>Limit order</b> at ${f(sig.entry)}` : `<b>Market order</b>`}, ${a.market === "stocks" ? "Shares" : "Amount"}: <b>${qty(sz)}</b>.`);
        s.push(`After it fills: <b>Sell → Stop Loss order</b> at ${f(sig.sl)} (Good till canceled).`);
        s.push(`Robinhood allows one open sell order per shares held, so watch TP1 ${f(sig.tps[0])}: when hit, cancel the stop, sell ${split[0]}%, and re-place the stop at your entry price.`);
        break;
      }
      case "trading212": {
        if (!buy) notes.push(`Short selling needs a Trading 212 <b>CFD</b> account (not Invest/ISA).`);
        s.push(`Trading 212 → <b>${symbol}</b> → <b>${buy ? "Buy" : "Sell"}</b>.`);
        s.push(`${limit ? `<b>Limit order</b> at ${f(sig.entry)}` : `<b>Market order</b>`}, Quantity: <b>${qty(sz)}</b>.`);
        s.push(`Add Stop Loss ${f(sig.sl)} and Take Profit ${f(sig.tps[1])} (CFD) – or on Invest, place a Stop order at ${f(sig.sl)} after the buy fills.`);
        break;
      }
      default: {
        s.push(`Open <b>${symbol}</b> in your trading app.`);
        s.push(`Place a <b>${side}</b> ${limit ? `limit order at ${f(sig.entry)}` : "market order"} for <b>${qty(sz)}</b>.`);
        s.push(`Stop Loss: ${f(sig.sl)}. Take Profit: ${f(sig.tps[0])} / ${f(sig.tps[1])} / ${f(sig.tps[2])}.`);
        s.push(tpPlan());
      }
    }
    return { platform: P.name, steps: s, notes };
  }

  function management(sig) {
    const m = MODES[sig.modeKey];
    const a = sig.asset;
    const out = [
      `At TP1 (${fmt(sig.tps[0], a)}) close ${m.split[0]}% and move your stop-loss to entry (${fmt(sig.entry, a)}) – the trade is then risk-free.`,
      `At TP2 (${fmt(sig.tps[1], a)}) close another ${m.split[1]}% and move the stop to TP1.`,
      `Let the last ${m.split[2]}% run to TP3 (${fmt(sig.tps[2], a)}).`,
      `Expected time to TP2: ${sig.expectedTime}. Planned holding: ${STYLES[sig.styleKey].hold}.`,
    ];
    if (sig.entryType === "limit") out.unshift(`Limit entry: if price doesn't come back to ${fmt(sig.entry, a)} within ${sig.expiry}, cancel the order – the setup is gone.`);
    if (sig.styleKey === "scalp") out.push(`Scalps: if neither TP1 nor SL is hit within ${sig.expiry}, close manually. Avoid holding through big news.`);
    if (sig.modeKey === "safe") out.push(`Extra Safe: never move the stop-loss further away. If you feel unsure, don't trade – there will be another signal.`);
    return out;
  }

  return { forMarket, steps, management };
})();
