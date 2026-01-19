-- Trading Backtest Platform Database Schema

-- Backtest configurations
CREATE TABLE IF NOT EXISTS backtest_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  symbol VARCHAR(20) NOT NULL,
  timeframe VARCHAR(10) NOT NULL,
  rsi_length INT DEFAULT 14,
  wma_length INT DEFAULT 45,
  ema_length INT DEFAULT 9,
  atr_length INT DEFAULT 14,
  leverage INT DEFAULT 10,
  atr_multiplier DECIMAL(3,2) DEFAULT 2.0,
  risk_reward_ratio DECIMAL(3,2) DEFAULT 2.0,
  telegram_enabled BOOLEAN DEFAULT false,
  telegram_chat_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Historical candles with pre-calculated indicators
CREATE TABLE IF NOT EXISTS candles (
  id BIGSERIAL PRIMARY KEY,
  symbol VARCHAR(20) NOT NULL,
  timeframe VARCHAR(10) NOT NULL,
  open_time TIMESTAMPTZ NOT NULL,
  open DECIMAL(20,8) NOT NULL,
  high DECIMAL(20,8) NOT NULL,
  low DECIMAL(20,8) NOT NULL,
  close DECIMAL(20,8) NOT NULL,
  volume DECIMAL(20,8) NOT NULL,
  rsi DECIMAL(10,4),
  wma DECIMAL(10,4),
  ema DECIMAL(10,4),
  atr DECIMAL(10,4),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_candle UNIQUE(symbol, timeframe, open_time)
);

CREATE INDEX IF NOT EXISTS idx_candles_lookup ON candles(symbol, timeframe, open_time DESC);
CREATE INDEX IF NOT EXISTS idx_candles_indicators ON candles(symbol, timeframe, open_time) WHERE rsi IS NOT NULL;

-- Detected signals
CREATE TABLE IF NOT EXISTS signals (
  id BIGSERIAL PRIMARY KEY,
  config_id UUID REFERENCES backtest_configs(id) ON DELETE CASCADE,
  symbol VARCHAR(20) NOT NULL,
  timeframe VARCHAR(10) NOT NULL,
  direction VARCHAR(10) NOT NULL CHECK (direction IN ('LONG', 'SHORT')),
  signal_time TIMESTAMPTZ NOT NULL,
  entry_price DECIMAL(20,8) NOT NULL,
  rsi DECIMAL(10,4) NOT NULL,
  ema DECIMAL(10,4) NOT NULL,
  wma DECIMAL(10,4) NOT NULL,
  atr DECIMAL(10,4) NOT NULL,
  rate_step1_2 INT NOT NULL,
  rate_step2_3 INT NOT NULL,
  rate_step3_4 INT NOT NULL,
  rate_step4_entry INT NOT NULL,
  volume_current DECIMAL(20,8),
  volume_1h DECIMAL(20,8),
  volume_24h DECIMAL(20,8),
  telegram_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_signals_lookup ON signals(symbol, timeframe, signal_time DESC);
CREATE INDEX IF NOT EXISTS idx_signals_config ON signals(config_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_signals_rate ON signals(rate_step1_2, rate_step2_3, rate_step3_4);

-- Simulated trades
CREATE TABLE IF NOT EXISTS backtest_trades (
  id BIGSERIAL PRIMARY KEY,
  signal_id BIGINT REFERENCES signals(id) ON DELETE CASCADE,
  config_id UUID REFERENCES backtest_configs(id) ON DELETE CASCADE,
  direction VARCHAR(10) NOT NULL CHECK (direction IN ('LONG', 'SHORT')),
  entry_price DECIMAL(20,8) NOT NULL,
  entry_time TIMESTAMPTZ NOT NULL,
  exit_price DECIMAL(20,8) NOT NULL,
  exit_time TIMESTAMPTZ NOT NULL,
  exit_reason VARCHAR(50) NOT NULL CHECK (exit_reason IN ('TP', 'SL', 'OPPOSITE_SIGNAL')),
  leverage INT NOT NULL,
  position_size DECIMAL(20,8) NOT NULL,
  stop_loss DECIMAL(20,8) NOT NULL,
  take_profit DECIMAL(20,8) NOT NULL,
  pnl DECIMAL(20,8) NOT NULL,
  pnl_percent DECIMAL(10,4) NOT NULL,
  max_drawdown DECIMAL(10,4),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trades_config ON backtest_trades(config_id, entry_time DESC);
CREATE INDEX IF NOT EXISTS idx_trades_pnl ON backtest_trades(pnl DESC);

-- Backtest results summary
CREATE TABLE IF NOT EXISTS backtest_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID REFERENCES backtest_configs(id) ON DELETE CASCADE,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  total_trades INT NOT NULL,
  winning_trades INT NOT NULL,
  losing_trades INT NOT NULL,
  win_rate DECIMAL(5,2) NOT NULL,
  total_pnl DECIMAL(20,8) NOT NULL,
  avg_pnl DECIMAL(20,8) NOT NULL,
  max_win DECIMAL(20,8) NOT NULL,
  max_loss DECIMAL(20,8) NOT NULL,
  sharpe_ratio DECIMAL(10,4),
  max_drawdown DECIMAL(10,4),
  profit_factor DECIMAL(10,4),
  best_rate_pattern JSONB,
  worst_rate_pattern JSONB,
  rate_statistics JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_results_config ON backtest_results(config_id, created_at DESC);
