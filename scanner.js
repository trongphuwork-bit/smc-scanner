const axios = require("axios");

async function getCandles(symbol, tf) {
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=120`;
  const res = await axios.get(url);
  return res.data.map(c => ({
    high: +c[2],
    low: +c[3],
    close: +c[4]
  }));
}

function pivots(c) {
  let highs = [], lows = [];
  for (let i = 2; i < c.length - 2; i++) {
    if (c[i].high > c[i - 1].high && c[i].high > c[i + 1].high)
      highs.push(c[i].high);
    if (c[i].low < c[i - 1].low && c[i].low < c[i + 1].low)
      lows.push(c[i].low);
  }
  return { highs, lows };
}

function detectTriangle(highs, lows) {
  if (highs.length < 2 || lows.length < 2) return null;
  if (highs.at(-1) < highs[0] && lows.at(-1) > lows[0]) {
    return {
      high: Math.max(...highs),
      low: Math.min(...lows)
    };
  }
  return null;
}

module.exports.scanSymbol = async function (symbol, tf) {
  const candles = await getCandles(symbol, tf);
  const price = candles.at(-1).close;

  const trend =
    price > candles[candles.length - 20].close
      ? "LONG"
      : "SHORT";

  const { highs, lows } = pivots(candles);
  const triangle = detectTriangle(highs, lows);
  if (!triangle) return null;

  const sweep =
    price > triangle.high * 1.002 ||
    price < triangle.low * 0.998;
  if (!sweep) return null;

  const mid = (triangle.high + triangle.low) / 2;
  const near50 = Math.abs(price - mid) / mid < 0.015;
  if (!near50) return null;

  return {
    symbol,
    tf,
    bias: trend,
    status: "Sắp chạm 50%"
  };
};
