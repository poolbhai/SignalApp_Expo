// Simple proxy example (deploy separately)
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());

app.get('/ohlc', async (req, res) => {
  try {
    const { symbol = 'NSE:TATAPOWER', interval = 'DAY', count = 200 } = req.query;
    const mapping = {
      'NSE:TATAPOWER': { exchange: 'NSE', token: '3787' },
      'NSE:HAL': { exchange: 'NSE', token: '5900' },
      'NSE:RVNL': { exchange: 'NSE', token: '16423' },
      'NSE:DCXINDIA': { exchange: 'NSE', token: '999999' },
    };
    const m = mapping[symbol];
    if (!m) return res.status(400).json({ error: 'Unknown symbol mapping' });
    const url = 'https://smartapi.angelbroking.com/historical/candle';
    const headers = {
      'X-PrivateKey': process.env.ANGEL_API_KEY,
      Authorization: `Bearer ${process.env.ANGEL_JWT}`,
      'Content-Type': 'application/json',
    };
    const body = {
      exchange: m.exchange,
      symboltoken: m.token,
      interval,
      fromdate: '2024-01-01 09:15',
      todate: new Date().toISOString().slice(0,19).replace('T',' '),
    };
    const { data } = await axios.post(url, body, { headers });
    const candles = (data && data.data ? data.data : []).map((row) => ({
      open: Number(row[1]),
      high: Number(row[2]),
      low: Number(row[3]),
      close: Number(row[4]),
    })).slice(-Number(count));
    res.json({ candles });
  } catch (err) {
    res.status(500).json({ error: 'Broker fetch failed' });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log('Proxy listening on ' + PORT));
