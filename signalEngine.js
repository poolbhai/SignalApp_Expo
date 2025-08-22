export function ema(values, period) {
  if (!Array.isArray(values) || values.length === 0) return [];
  const k = 2 / (period + 1);
  const out = [];
  let prev = values[0];
  out.push(prev);
  for (let i = 1; i < values.length; i++) {
    const curr = values[i] * k + prev * (1 - k);
    out.push(curr);
    prev = curr;
  }
  return out;
}

export function atr(candles, period = 14) {
  if (!Array.isArray(candles) || candles.length < 2) return 0;
  const trs = [];
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close;
    const { high, low } = candles[i];
    const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
    trs.push(tr);
  }
  const k = 2 / (period + 1);
  let prevATR = trs[0] || 0;
  for (let i = 1; i < trs.length; i++) prevATR = trs[i] * k + prevATR * (1 - k);
  return prevATR;
}

export function computeSignals(candles) {
  if (!Array.isArray(candles) || candles.length < 60) return { action: 'HOLD' };
  const closes = candles.map((c) => c.close);
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const last = candles[candles.length - 1];
  const lastClose = last.close;
  const lastE20 = ema20[ema20.length - 1];
  const lastE50 = ema50[ema50.length - 1];
  const lastATR = atr(candles, 14);
  let action = 'HOLD';
  let entry;
  let stop;
  let target;
  if (lastClose > lastE20 && lastClose > lastE50 && lastE20 > lastE50) {
    action = 'BUY';
    entry = Number(lastClose.toFixed(2));
    target = Number((lastClose * 1.2).toFixed(2));
    stop = Number((lastClose - lastATR).toFixed(2));
  } else if (lastClose < lastE20 && lastClose < lastE50 && lastE20 < lastE50) {
    action = 'SELL';
    entry = Number(lastClose.toFixed(2));
    target = Number((lastClose * 0.9).toFixed(2));
    stop = Number((lastClose + lastATR).toFixed(2));
  }
  return { action, entry, stop, target, lastClose };
}
