# Stock Exchange — SCE Financial Advising App

A React app that tracks real-time stock prices using the [Finnhub API](https://finnhub.io).

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Finnhub API key
Create a free account at [https://finnhub.io/register](https://finnhub.io/register) to get an API key.

Then open the `.env` file and replace the placeholder with your key:
```
VITE_FINNHUB_API_KEY=your_actual_key_here
```

### 3. Start the app
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How to use
1. Enter a stock symbol (e.g. `AAPL`, `GOOGL`, `TSLA`)
2. Set a refresh interval using the Minutes and Seconds fields
3. Click **Start Tracking** — the app will fetch stock data immediately and add a new row to the table every time the timer fires
4. Click **↻ Refresh Now** to manually fetch a new snapshot at any time
5. Click **■ Stop** to stop auto-refreshing
