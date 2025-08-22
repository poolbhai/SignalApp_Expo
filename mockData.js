export const MOCK_SERIES = {
  TATAPOWER: genSeries(400, 410),
  HAL: genSeries(400, 4450),
  RVNL: genSeries(400, 410),
  DCXINDIA: genSeries(400, 270),
};

function genSeries(days, anchor) {
  const out = [];
  let price = anchor;
  for (let i = 0; i < days; i++) {
    const drift = (Math.random() - 0.5) * (anchor * 0.02);
    const open = price + drift * 0.3;
    const high = open + Math.abs(drift) * 1.2 + Math.random() * (anchor * 0.003);
    const low = open - Math.abs(drift) * 1.2 - Math.random() * (anchor * 0.003);
    const close = open + drift * 0.5;
    price = close;
    out.push({ open, high, low, close });
  }
  return out;
}
