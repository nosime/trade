# Quick Setup Guide

## 1. Install Dependencies

```bash
# Root project (Frontend)
npm install

# Workers (Backend)
cd workers
npm install
cd ..
```

## 2. Database Setup

### Create Neon Database

1. Go to https://neon.tech and sign up
2. Create a new project
3. Copy your connection string (DATABASE_URL)

### Run Schema

```bash
# Replace with your actual DATABASE_URL
export DATABASE_URL="postgresql://user:pass@host/dbname"
psql $DATABASE_URL < schema.sql
```

## 3. Configure Workers

```bash
cd workers

# Set database URL secret
wrangler secret put DATABASE_URL
# When prompted, paste your Neon DATABASE_URL

# Optional: Set Telegram bot token
wrangler secret put TELEGRAM_BOT_TOKEN
# When prompted, paste your bot token

# Deploy workers
npm run deploy
```

After deployment, you'll get a URL like:
`https://crypto-backtest-workers.your-subdomain.workers.dev`

## 4. Configure Frontend

Create `.env.local` in the root directory:

```bash
NEXT_PUBLIC_WORKER_URL=https://crypto-backtest-workers.your-subdomain.workers.dev
```

## 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 6. Test the Platform

### Run a Backtest

1. Navigate to the Backtest page
2. Select:
   - Symbol: BTCUSDT
   - Timeframe: 5m
   - Start Date: 2024-01-01
   - End Date: 2024-01-31
3. Click "Run Backtest"
4. Wait for results (may take 1-2 minutes)

### View Results

- Check the statistics cards for win rate, PnL, Sharpe ratio
- Browse the trades table
- Go to Dashboard to see recent signals

## 7. Deploy to Production

### Deploy Workers

```bash
cd workers
npm run deploy
```

### Deploy Frontend to Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy .next
```

Or connect your GitHub repo to Cloudflare Pages for automatic deployments.

## Troubleshooting

### Database Connection Error

- Verify your DATABASE_URL is correct
- Check if Neon database is active
- Ensure schema.sql was run successfully

### Workers Deployment Error

- Make sure you're logged in: `wrangler login`
- Check wrangler.toml configuration
- Verify secrets are set: `wrangler secret list`

### Frontend API Error

- Verify NEXT_PUBLIC_WORKER_URL in .env.local
- Check Workers deployment is successful
- Look at browser console for detailed errors

### No Candles Fetched

- Binance API might be rate-limited
- Try a smaller date range
- Check internet connectivity

## Next Steps

1. Customize indicator parameters in the backtest page
2. Set up Telegram notifications for real-time alerts
3. Create multiple configurations for different strategies
4. Analyze rate patterns to find optimal entry points
5. Deploy to production for 24/7 monitoring

## Support

Check the main README.md for detailed documentation and API reference.
