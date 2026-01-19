// Shared types for frontend
export interface BacktestConfig {
  id: string;
  name: string;
  symbol: string;
  timeframe: string;
  rsi_length: number;
  wma_length: number;
  ema_length: number;
  atr_length: number;
  leverage: number;
  atr_multiplier: number;
  risk_reward_ratio: number;
  telegram_enabled: boolean;
  telegram_chat_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Candle {
  id: number;
  symbol: string;
  timeframe: string;
  open_time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  rsi?: number;
  wma?: number;
  ema?: number;
  atr?: number;
  created_at: string;
}

export interface Signal {
  id: number;
  config_id?: string;
  symbol: string;
  timeframe: string;
  direction: 'LONG' | 'SHORT';
  signal_time: string;
  entry_price: number;
  rsi: number;
  ema: number;
  wma: number;
  atr: number;
  rate_step1_2: number;
  rate_step2_3: number;
  rate_step3_4: number;
  rate_step4_entry: number;
  volume_current?: number;
  volume_1h?: number;
  volume_24h?: number;
  telegram_sent: boolean;
  created_at: string;
}

export interface BacktestTrade {
  id: number;
  signal_id: number;
  config_id: string;
  direction: 'LONG' | 'SHORT';
  entry_price: number;
  entry_time: string;
  exit_price: number;
  exit_time: string;
  exit_reason: 'TP' | 'SL' | 'OPPOSITE_SIGNAL';
  leverage: number;
  position_size: number;
  stop_loss: number;
  take_profit: number;
  pnl: number;
  pnl_percent: number;
  max_drawdown?: number;
  created_at: string;
}

export interface BacktestResult {
  id: string;
  config_id: string;
  start_date: string;
  end_date: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  total_pnl: number;
  avg_pnl: number;
  max_win: number;
  max_loss: number;
  sharpe_ratio?: number;
  max_drawdown?: number;
  profit_factor?: number;
  best_rate_pattern?: RatePattern;
  worst_rate_pattern?: RatePattern;
  rate_statistics?: Record<string, any>;
  created_at: string;
}

export interface RatePattern {
  step1_2: number;
  step2_3: number;
  step3_4: number;
  step4_entry: number;
  trades: number;
  wins: number;
  totalPnL: number;
  avgPnL: number;
  winRate: number;
}
