# Crypto Backtest Platform

Dark-themed cryptocurrency trading analysis platform for backtesting RSI-WMA-EMA multi-step signals with real-time monitoring and Telegram notifications.

## Features

- **Advanced Signal Detection**: 4-step signal system for LONG and SHORT trades
- **Technical Indicators**: RSI, WMA, EMA, ATR calculations
- **Backtest Engine**: Simulate trades with stop loss and take profit
- **Dark Theme**: Professional dark UI with green accent (#00ff00)
- **Real-time Data**: Binance API integration for historical candles
- **Telegram Notifications**: Alert system for trading signals
- **Performance Metrics**: Win rate, Sharpe ratio, profit factor, drawdown analysis
- **Rate Pattern Analysis**: Identify best performing signal patterns

## Tech Stack

### Frontend
- **Next.js 14** (App Router, TypeScript)
- **shadcn/ui** + Tailwind CSS
- **TradingView Lightweight Charts**
- **Recharts** for statistics visualization

### Backend
- **Cloudflare Workers** with Hono framework
- **Neon PostgreSQL** (serverless)
- **Binance API** for market data
- **Telegram Bot API** for notifications

## Project Structure

```
/
├── app/                      # Next.js pages
│   ├── page.tsx             # Dashboard
│   └── backtest/page.tsx    # Backtest page
├── components/              # React components
│   └── ui/                  # shadcn/ui components
├── lib/                     # Frontend utilities
│   ├── api.ts              # API client
│   ├── types.ts            # TypeScript types
│   └── utils.ts            # Helper functions
├── workers/                 # Cloudflare Workers backend
│   └── src/
│       ├── api/            # API routes
│       ├── db/             # Database queries
│       ├── lib/            # Core logic
│       │   ├── indicators/      # RSI, WMA, EMA, ATR
│       │   ├── signal-detector/ # Signal detection
│       │   ├── trade-simulator/ # Backtest simulation
│       │   └── utils/           # Binance, Telegram
│       └── types/          # Shared types
└── schema.sql              # Database schema
```

## Setup

### Prerequisites

- Node.js 18+ and npm
- Cloudflare account (for Workers deployment)
- Neon PostgreSQL account
- Telegram Bot Token (optional)

### 1. Database Setup

Create a Neon PostgreSQL database:

```bash
# Sign up at https://neon.tech
# Create a new project
# Get your DATABASE_URL

# Run the schema
psql $DATABASE_URL < schema.sql
```

### 2. Backend Setup (Workers)

```bash
cd workers
npm install

# Set up environment secrets
wrangler secret put DATABASE_URL
# Paste your Neon database URL

# Optional: Telegram notifications
wrangler secret put TELEGRAM_BOT_TOKEN
# Paste your Telegram bot token

# Deploy to Cloudflare Workers
npm run deploy
```

### 3. Frontend Setup

```bash
# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Edit .env.local and set:
NEXT_PUBLIC_WORKER_URL=https://your-worker.your-subdomain.workers.dev

# Run development server
npm run dev
```

Visit http://localhost:3000

### 4. Deploy Frontend (Cloudflare Pages)

```bash
# Build the app
npm run build

# Deploy to Cloudflare Pages
npx wrangler pages deploy .next
```

## Environment Variables

### Frontend (.env.local)
```bash
NEXT_PUBLIC_WORKER_URL=https://your-worker.workers.dev
```

### Workers (Secrets)
```bash
DATABASE_URL=postgresql://user:pass@host/db
TELEGRAM_BOT_TOKEN=123456:ABC-DEF... (optional)
```

## Signal Detection Logic

### LONG Signal (4-Step System)

1. **Step 1**: RSI >= 70 (overbought)
2. **Step 2**: RSI crosses under EMA or WMA
3. **Step 3**: EMA crosses under WMA
4. **Step 4**: RSI < 50 AND EMA < 50 AND WMA < 50
5. **Entry**: All 4 steps completed + RSI > WMA

### SHORT Signal (4-Step System)

1. **Step 1**: RSI <= 40 (oversold)
2. **Step 2**: RSI crosses over EMA or WMA
3. **Step 3**: EMA crosses over WMA
4. **Step 4**: RSI > 50 AND EMA > 50 AND WMA > 50
5. **Entry**: All 4 steps completed + RSI < WMA

## API Endpoints

### Backtest
- `POST /api/backtest/run` - Run a new backtest
- `GET /api/backtest/status/:id` - Get backtest status
- `GET /api/backtest/results/:id` - Get backtest results

### Signals
- `GET /api/signals` - List signals
- `GET /api/signals/:id` - Get signal by ID
- `POST /api/signals/notify` - Send Telegram notification
- `DELETE /api/signals/:id` - Delete signal

### Candles
- `GET /api/candles` - Get candles with indicators
- `POST /api/candles/refresh` - Fetch latest from Binance

### Configs
- `GET /api/configs` - List configurations
- `POST /api/configs` - Create configuration
- `PUT /api/configs/:id` - Update configuration
- `DELETE /api/configs/:id` - Delete configuration

## Default Parameters

- **RSI Length**: 14
- **WMA Length**: 45
- **EMA Length**: 9
- **ATR Length**: 14
- **Leverage**: 10x
- **ATR Multiplier**: 2.0 (for stop loss)
- **Risk/Reward Ratio**: 2.0

## Performance Metrics

The platform calculates:
- **Win Rate**: Percentage of profitable trades
- **Total PnL**: Net profit/loss in USD
- **Average PnL**: Mean profit/loss per trade
- **Sharpe Ratio**: Risk-adjusted return metric
- **Max Drawdown**: Largest peak-to-trough decline
- **Profit Factor**: Gross profit / Gross loss
- **Rate Pattern Analysis**: Best/worst performing patterns

## Telegram Notifications

To enable Telegram notifications:

1. Create a bot via @BotFather on Telegram
2. Get your bot token
3. Get your chat ID (use @userinfobot)
4. Set TELEGRAM_BOT_TOKEN secret in Workers
5. Configure chat ID in settings

## Development

```bash
# Frontend development
npm run dev

# Backend development
cd workers
npm run dev

# Type checking
npm run lint

# Build
npm run build
```

## Contributing

This is a personal trading analysis tool. Feel free to fork and customize for your needs.

## Disclaimer

This tool is for educational and research purposes only. Trading cryptocurrencies involves significant risk. Always do your own research and never invest more than you can afford to lose. Past performance does not guarantee future results.

## License

MIT

## Support

For issues and questions, please open a GitHub issue.

---

Built with ❤️ for crypto traders
