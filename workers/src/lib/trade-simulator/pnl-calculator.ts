/**
 * PnL Calculator
 * Calculates profit and loss for trades
 */

export class PnLCalculator {
  /**
   * Calculate PnL for a trade
   * @param entryPrice Entry price
   * @param exitPrice Exit price
   * @param direction Trade direction
   * @param positionSize Position size
   * @param leverage Leverage used
   * @returns Object with PnL and PnL percentage
   */
  calculatePnL(
    entryPrice: number,
    exitPrice: number,
    direction: 'LONG' | 'SHORT',
    positionSize: number,
    leverage: number
  ): { pnl: number; pnlPercent: number } {
    let priceChange: number;

    if (direction === 'LONG') {
      priceChange = exitPrice - entryPrice;
    } else {
      priceChange = entryPrice - exitPrice;
    }

    const pnlPercent = (priceChange / entryPrice) * 100 * leverage;
    const pnl = (positionSize * pnlPercent) / 100;

    return {
      pnl,
      pnlPercent,
    };
  }

  /**
   * Calculate win rate
   * @param winningTrades Number of winning trades
   * @param totalTrades Total number of trades
   * @returns Win rate as percentage
   */
  calculateWinRate(winningTrades: number, totalTrades: number): number {
    if (totalTrades === 0) return 0;
    return (winningTrades / totalTrades) * 100;
  }

  /**
   * Calculate Sharpe ratio
   * @param returns Array of trade returns (as percentages)
   * @param riskFreeRate Risk-free rate (default: 0)
   * @returns Sharpe ratio
   */
  calculateSharpeRatio(returns: number[], riskFreeRate: number = 0): number {
    if (returns.length === 0) return 0;

    // Calculate average return
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;

    // Calculate standard deviation
    const squaredDiffs = returns.map((r) => Math.pow(r - avgReturn, 2));
    const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / returns.length;
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) return 0;

    // Sharpe ratio = (Average Return - Risk Free Rate) / Standard Deviation
    return (avgReturn - riskFreeRate) / stdDev;
  }

  /**
   * Calculate maximum drawdown
   * @param pnls Array of cumulative PnL values
   * @returns Maximum drawdown as percentage
   */
  calculateMaxDrawdown(pnls: number[]): number {
    if (pnls.length === 0) return 0;

    let maxDrawdown = 0;
    let peak = pnls[0];

    for (const pnl of pnls) {
      if (pnl > peak) {
        peak = pnl;
      }

      const drawdown = ((peak - pnl) / peak) * 100;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    return maxDrawdown;
  }

  /**
   * Calculate profit factor
   * @param grossProfit Total profit from winning trades
   * @param grossLoss Total loss from losing trades (absolute value)
   * @returns Profit factor
   */
  calculateProfitFactor(grossProfit: number, grossLoss: number): number {
    if (grossLoss === 0) return grossProfit > 0 ? Infinity : 0;
    return grossProfit / grossLoss;
  }

  /**
   * Calculate average PnL
   * @param pnls Array of PnL values
   * @returns Average PnL
   */
  calculateAvgPnL(pnls: number[]): number {
    if (pnls.length === 0) return 0;
    return pnls.reduce((sum, pnl) => sum + pnl, 0) / pnls.length;
  }

  /**
   * Find maximum win
   * @param pnls Array of PnL values
   * @returns Maximum win
   */
  findMaxWin(pnls: number[]): number {
    if (pnls.length === 0) return 0;
    return Math.max(...pnls);
  }

  /**
   * Find maximum loss
   * @param pnls Array of PnL values
   * @returns Maximum loss (negative value)
   */
  findMaxLoss(pnls: number[]): number {
    if (pnls.length === 0) return 0;
    return Math.min(...pnls);
  }
}
