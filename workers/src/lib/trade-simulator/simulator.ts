/**
 * Trade Simulator
 * Simulates trades based on signals
 */

import { Candle, Signal, BacktestTrade, BacktestConfig } from '../../types';
import { RiskManager, TradeSetup } from './risk-manager';
import { PnLCalculator } from './pnl-calculator';

interface ActivePosition {
  signal: Signal;
  setup: TradeSetup;
  entryTime: string;
}

export class TradeSimulator {
  private riskManager: RiskManager;
  private pnlCalculator: PnLCalculator;

  constructor() {
    this.riskManager = new RiskManager();
    this.pnlCalculator = new PnLCalculator();
  }

  /**
   * Simulate trades based on signals and candles
   * @param candles Array of candles
   * @param signals Array of signals
   * @param config Backtest configuration
   * @returns Array of simulated trades
   */
  simulate(
    candles: Candle[],
    signals: Signal[],
    config: BacktestConfig
  ): BacktestTrade[] {
    const trades: BacktestTrade[] = [];
    let activePosition: ActivePosition | null = null;

    // Create a map of candles by timestamp for quick lookup
    const candleMap = new Map<string, Candle>();
    candles.forEach((candle) => {
      candleMap.set(candle.open_time, candle);
    });

    // Create a map of signals by timestamp
    const signalMap = new Map<string, Signal>();
    signals.forEach((signal) => {
      signalMap.set(signal.signal_time, signal);
    });

    for (const candle of candles) {
      // Check for new signal if no active position
      const signal = signalMap.get(candle.open_time);

      if (signal && !activePosition) {
        // Open new position
        const setup = this.riskManager.calculateTradeSetup(signal, config);
        activePosition = {
          signal,
          setup,
          entryTime: candle.open_time,
        };
      }

      // Check for exit if position is active
      if (activePosition) {
        const exitInfo = this.riskManager.getExitPrice(
          candle.high,
          candle.low,
          activePosition.signal.direction,
          activePosition.setup.stopLoss,
          activePosition.setup.takeProfit
        );

        // Check for opposite signal
        if (
          signal &&
          signal.direction !== activePosition.signal.direction
        ) {
          // Close position at current price due to opposite signal
          const trade = this.closeTrade(
            activePosition,
            candle.close,
            candle.open_time,
            'OPPOSITE_SIGNAL',
            config
          );
          trades.push(trade);
          activePosition = null;

          // Open new position with the opposite signal
          const setup = this.riskManager.calculateTradeSetup(signal, config);
          activePosition = {
            signal,
            setup,
            entryTime: candle.open_time,
          };
        } else if (exitInfo) {
          // Close position at SL or TP
          const trade = this.closeTrade(
            activePosition,
            exitInfo.price,
            candle.open_time,
            exitInfo.reason,
            config
          );
          trades.push(trade);
          activePosition = null;
        }
      }
    }

    return trades;
  }

  /**
   * Close a trade and calculate PnL
   */
  private closeTrade(
    position: ActivePosition,
    exitPrice: number,
    exitTime: string,
    exitReason: 'TP' | 'SL' | 'OPPOSITE_SIGNAL',
    config: BacktestConfig
  ): BacktestTrade {
    const { signal, setup, entryTime } = position;

    const { pnl, pnlPercent } = this.pnlCalculator.calculatePnL(
      setup.entryPrice,
      exitPrice,
      signal.direction,
      setup.positionSize,
      config.leverage
    );

    return {
      id: 0, // Will be assigned by database
      signal_id: signal.id,
      config_id: config.id,
      direction: signal.direction,
      entry_price: setup.entryPrice,
      entry_time: entryTime,
      exit_price: exitPrice,
      exit_time: exitTime,
      exit_reason: exitReason,
      leverage: config.leverage,
      position_size: setup.positionSize,
      stop_loss: setup.stopLoss,
      take_profit: setup.takeProfit,
      pnl,
      pnl_percent: pnlPercent,
      created_at: new Date().toISOString(),
    };
  }

  /**
   * Calculate backtest statistics
   * @param trades Array of trades
   * @returns Statistics object
   */
  calculateStatistics(trades: BacktestTrade[]) {
    if (trades.length === 0) {
      return {
        totalTrades: 0,
        winningTrades: 0,
        losingTrades: 0,
        winRate: 0,
        totalPnL: 0,
        avgPnL: 0,
        maxWin: 0,
        maxLoss: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        profitFactor: 0,
      };
    }

    const winningTrades = trades.filter((t) => t.pnl > 0);
    const losingTrades = trades.filter((t) => t.pnl <= 0);

    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    const pnls = trades.map((t) => t.pnl);
    const returns = trades.map((t) => t.pnl_percent);

    const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));

    // Calculate cumulative PnL for drawdown
    const cumulativePnL: number[] = [];
    let cumulative = 0;
    for (const trade of trades) {
      cumulative += trade.pnl;
      cumulativePnL.push(cumulative);
    }

    return {
      totalTrades: trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate: this.pnlCalculator.calculateWinRate(
        winningTrades.length,
        trades.length
      ),
      totalPnL,
      avgPnL: this.pnlCalculator.calculateAvgPnL(pnls),
      maxWin: this.pnlCalculator.findMaxWin(pnls),
      maxLoss: this.pnlCalculator.findMaxLoss(pnls),
      sharpeRatio: this.pnlCalculator.calculateSharpeRatio(returns),
      maxDrawdown: this.pnlCalculator.calculateMaxDrawdown(cumulativePnL),
      profitFactor: this.pnlCalculator.calculateProfitFactor(
        grossProfit,
        grossLoss
      ),
    };
  }

  /**
   * Analyze rate patterns
   * @param signals Array of signals
   * @param trades Array of trades
   * @returns Rate pattern statistics
   */
  analyzeRatePatterns(signals: Signal[], trades: BacktestTrade[]) {
    const patterns = new Map<
      string,
      {
        trades: number;
        wins: number;
        totalPnL: number;
        avgPnL: number;
        winRate: number;
      }
    >();

    for (const trade of trades) {
      const signal = signals.find((s) => s.id === trade.signal_id);
      if (!signal) continue;

      const patternKey = `${signal.rate_step1_2}|${signal.rate_step2_3}|${signal.rate_step3_4}|${signal.rate_step4_entry}`;

      if (!patterns.has(patternKey)) {
        patterns.set(patternKey, {
          trades: 0,
          wins: 0,
          totalPnL: 0,
          avgPnL: 0,
          winRate: 0,
        });
      }

      const pattern = patterns.get(patternKey)!;
      pattern.trades++;
      if (trade.pnl > 0) pattern.wins++;
      pattern.totalPnL += trade.pnl;
    }

    // Calculate averages and win rates
    for (const [key, pattern] of patterns) {
      pattern.avgPnL = pattern.totalPnL / pattern.trades;
      pattern.winRate = (pattern.wins / pattern.trades) * 100;
    }

    // Convert to array and sort by win rate
    const sortedPatterns = Array.from(patterns.entries())
      .map(([key, stats]) => {
        const [s1, s2, s3, s4] = key.split('|').map(Number);
        return {
          step1_2: s1,
          step2_3: s2,
          step3_4: s3,
          step4_entry: s4,
          ...stats,
        };
      })
      .sort((a, b) => b.winRate - a.winRate);

    return {
      patterns: sortedPatterns,
      bestPattern: sortedPatterns[0] || null,
      worstPattern: sortedPatterns[sortedPatterns.length - 1] || null,
    };
  }
}
