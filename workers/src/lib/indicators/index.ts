/**
 * Indicator calculations index
 */

export { calculateRSI, calculateRSISingle } from './rsi';
export { calculateWMA, calculateWMASingle } from './wma';
export { calculateEMA, calculateEMASingle, updateEMA } from './ema';
export { calculateATR, calculateATRSingle, calculateTrueRange, updateATR } from './atr';

import { Candle } from '../../types';
import { calculateRSI } from './rsi';
import { calculateWMA } from './wma';
import { calculateEMA } from './ema';
import { calculateATR } from './atr';

/**
 * Calculate all indicators for a series of candles
 * @param candles Array of candles
 * @param config Indicator configuration
 * @returns Candles with indicators calculated
 */
export function calculateAllIndicators(
  candles: Candle[],
  config: {
    rsiLength?: number;
    wmaLength?: number;
    emaLength?: number;
    atrLength?: number;
  } = {}
): Candle[] {
  const rsiLength = config.rsiLength || 14;
  const wmaLength = config.wmaLength || 45;
  const emaLength = config.emaLength || 9;
  const atrLength = config.atrLength || 14;

  // Extract close prices for RSI calculation
  const closes = candles.map(c => c.close);

  // Calculate RSI
  const rsiValues = calculateRSI(closes, rsiLength);

  // Calculate WMA on RSI values
  const wmaValues = calculateWMA(rsiValues, wmaLength);

  // Calculate EMA on RSI values
  const emaValues = calculateEMA(rsiValues, emaLength);

  // Calculate ATR
  const atrValues = calculateATR(candles, atrLength);

  // Combine all indicators into candles
  return candles.map((candle, i) => ({
    ...candle,
    rsi: rsiValues[i],
    wma: isNaN(wmaValues[i]) ? undefined : wmaValues[i],
    ema: emaValues[i],
    atr: atrValues[i],
  }));
}
