/**
 * Run backtest endpoint
 */

import { Context } from 'hono';
import { Env, BacktestRunRequest } from '../../types';
import { createDbClient } from '../../db/client';
import { insertConfig } from '../../db/queries/configs';
import { getCandles, insertCandles } from '../../db/queries/candles';
import { insertSignal } from '../../db/queries/signals';
import { insertTrades } from '../../db/queries/trades';
import { insertResult } from '../../db/queries/results';
import { BinanceClient } from '../../lib/utils/binance';
import { calculateAllIndicators } from '../../lib/indicators';
import { SignalDetector } from '../../lib/signal-detector';
import { TradeSimulator } from '../../lib/trade-simulator';

export async function runBacktest(c: Context<{ Bindings: Env }>) {
  try {
    const body = await c.req.json<BacktestRunRequest>();

    const {
      symbol,
      timeframe,
      startDate,
      endDate,
      rsiLength = 14,
      wmaLength = 45,
      emaLength = 9,
      atrLength = 14,
      leverage = 10,
      atrMultiplier = 2.0,
      riskRewardRatio = 2.0,
    } = body;

    // Validate required fields
    if (!symbol || !timeframe || !startDate || !endDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const db = createDbClient(c.env);

    // Create a config for this backtest
    const config = await insertConfig(db, {
      name: `Backtest ${symbol} ${timeframe} ${new Date().toISOString()}`,
      symbol,
      timeframe,
      rsi_length: rsiLength,
      wma_length: wmaLength,
      ema_length: emaLength,
      atr_length: atrLength,
      leverage,
      atr_multiplier: atrMultiplier,
      risk_reward_ratio: riskRewardRatio,
      telegram_enabled: false,
    });

    // Fetch candles from database first
    let candles = await getCandles(
      db,
      symbol,
      timeframe,
      startDate,
      endDate,
      10000
    );

    // If not enough candles, fetch from Binance
    if (candles.length < 100) {
      const binance = new BinanceClient();
      const fetchedCandles = await binance.fetchHistoricalCandles(
        symbol,
        timeframe,
        new Date(startDate),
        new Date(endDate)
      );

      // Calculate indicators
      candles = calculateAllIndicators(fetchedCandles, {
        rsiLength,
        wmaLength,
        emaLength,
        atrLength,
      });

      // Save to database
      await insertCandles(db, candles);
    } else {
      // Recalculate indicators with custom settings
      candles = calculateAllIndicators(candles, {
        rsiLength,
        wmaLength,
        emaLength,
        atrLength,
      });
    }

    // Detect signals
    const detector = new SignalDetector();
    const signals = detector.detectSignals(candles);

    // Save signals to database
    const savedSignals = [];
    for (const signal of signals) {
      signal.config_id = config.id;
      const saved = await insertSignal(db, signal);
      savedSignals.push(saved);
    }

    // Simulate trades
    const simulator = new TradeSimulator();
    const trades = simulator.simulate(candles, savedSignals, config);

    // Save trades to database
    await insertTrades(db, trades);

    // Calculate statistics
    const statistics = simulator.calculateStatistics(trades);
    const ratePatterns = simulator.analyzeRatePatterns(savedSignals, trades);

    // Save results
    const result = await insertResult(db, {
      config_id: config.id,
      start_date: startDate,
      end_date: endDate,
      total_trades: statistics.totalTrades,
      winning_trades: statistics.winningTrades,
      losing_trades: statistics.losingTrades,
      win_rate: statistics.winRate,
      total_pnl: statistics.totalPnL,
      avg_pnl: statistics.avgPnL,
      max_win: statistics.maxWin,
      max_loss: statistics.maxLoss,
      sharpe_ratio: statistics.sharpeRatio,
      max_drawdown: statistics.maxDrawdown,
      profit_factor: statistics.profitFactor,
      best_rate_pattern: ratePatterns.bestPattern,
      worst_rate_pattern: ratePatterns.worstPattern,
      rate_statistics: { patterns: ratePatterns.patterns },
    });

    return c.json({
      backtestId: result.id,
      configId: config.id,
      status: 'completed',
      results: {
        ...result,
        trades: trades.length,
        signals: savedSignals.length,
        candles: candles.length,
      },
    });
  } catch (error) {
    console.error('Backtest error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to run backtest',
      },
      500
    );
  }
}
