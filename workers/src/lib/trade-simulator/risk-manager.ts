/**
 * Risk Manager
 * Calculates stop loss, take profit, and position sizing
 */

import { Signal, BacktestConfig } from '../../types';

export interface TradeSetup {
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  positionSize: number;
  risk: number;
  reward: number;
}

export class RiskManager {
  /**
   * Calculate trade setup with SL and TP
   * @param signal Trading signal
   * @param config Backtest configuration
   * @param accountBalance Account balance for position sizing
   * @returns Trade setup with SL, TP, and position size
   */
  calculateTradeSetup(
    signal: Signal,
    config: BacktestConfig,
    accountBalance: number = 10000
  ): TradeSetup {
    const { direction, entry_price, atr } = signal;
    const { atr_multiplier, risk_reward_ratio, leverage } = config;

    // Calculate stop loss based on ATR
    const stopLoss =
      direction === 'LONG'
        ? entry_price - atr * atr_multiplier
        : entry_price + atr * atr_multiplier;

    // Calculate risk per trade (distance to stop loss)
    const risk = Math.abs(entry_price - stopLoss);

    // Calculate take profit based on risk-reward ratio
    const reward = risk * risk_reward_ratio;
    const takeProfit =
      direction === 'LONG' ? entry_price + reward : entry_price - reward;

    // Calculate position size (1% risk per trade by default)
    const accountRisk = accountBalance * 0.01; // 1% of account
    const riskPercent = (risk / entry_price) * 100;
    const positionSize = (accountRisk / riskPercent) * 100 * leverage;

    return {
      entryPrice: entry_price,
      stopLoss,
      takeProfit,
      positionSize,
      risk,
      reward,
    };
  }

  /**
   * Check if price hit stop loss
   * @param candle Current candle
   * @param direction Trade direction
   * @param stopLoss Stop loss price
   * @returns True if stop loss hit
   */
  isStopLossHit(
    high: number,
    low: number,
    direction: 'LONG' | 'SHORT',
    stopLoss: number
  ): boolean {
    if (direction === 'LONG') {
      return low <= stopLoss;
    } else {
      return high >= stopLoss;
    }
  }

  /**
   * Check if price hit take profit
   * @param candle Current candle
   * @param direction Trade direction
   * @param takeProfit Take profit price
   * @returns True if take profit hit
   */
  isTakeProfitHit(
    high: number,
    low: number,
    direction: 'LONG' | 'SHORT',
    takeProfit: number
  ): boolean {
    if (direction === 'LONG') {
      return high >= takeProfit;
    } else {
      return low <= takeProfit;
    }
  }

  /**
   * Get exit price when SL or TP is hit
   * @param candle Current candle
   * @param direction Trade direction
   * @param stopLoss Stop loss price
   * @param takeProfit Take profit price
   * @returns Exit info { price, reason } or null
   */
  getExitPrice(
    high: number,
    low: number,
    direction: 'LONG' | 'SHORT',
    stopLoss: number,
    takeProfit: number
  ): { price: number; reason: 'TP' | 'SL' } | null {
    // Check SL first (more conservative)
    if (this.isStopLossHit(high, low, direction, stopLoss)) {
      return { price: stopLoss, reason: 'SL' };
    }

    // Check TP
    if (this.isTakeProfitHit(high, low, direction, takeProfit)) {
      return { price: takeProfit, reason: 'TP' };
    }

    return null;
  }
}
