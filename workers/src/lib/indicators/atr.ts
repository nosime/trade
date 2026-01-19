/**
 * ATR (Average True Range) calculation
 * Formula:
 * tr = max(high - low, abs(high - prev_close), abs(low - prev_close))
 * atr = RMA(tr, length)
 */

import { Candle } from '../../types';

/**
 * Running Moving Average (RMA) - same as RSI implementation
 */
function rma(values: number[], length: number): number[] {
  if (values.length === 0) return [];

  const alpha = 1 / length;
  const result: number[] = [];

  // First value is simple average
  let sum = 0;
  for (let i = 0; i < Math.min(length, values.length); i++) {
    sum += values[i];
  }
  result[0] = sum / Math.min(length, values.length);

  // Subsequent values use RMA formula
  for (let i = 1; i < values.length; i++) {
    result[i] = alpha * values[i] + (1 - alpha) * result[i - 1];
  }

  return result;
}

/**
 * Calculate True Range for a single candle
 * @param high Current high
 * @param low Current low
 * @param prevClose Previous close
 * @returns True Range value
 */
export function calculateTrueRange(high: number, low: number, prevClose: number): number {
  const range1 = high - low;
  const range2 = Math.abs(high - prevClose);
  const range3 = Math.abs(low - prevClose);

  return Math.max(range1, range2, range3);
}

/**
 * Calculate ATR for a series of candles
 * @param candles Array of candles (with high, low, close)
 * @param length ATR period (default: 14)
 * @returns Array of ATR values (same length as input)
 */
export function calculateATR(candles: Candle[], length: number = 14): number[] {
  if (candles.length < 2) {
    return candles.map(c => c.high - c.low); // Simple range
  }

  // Calculate True Range for each candle
  const trValues: number[] = [candles[0].high - candles[0].low]; // First TR is just the range

  for (let i = 1; i < candles.length; i++) {
    const tr = calculateTrueRange(
      candles[i].high,
      candles[i].low,
      candles[i - 1].close
    );
    trValues.push(tr);
  }

  // Calculate RMA of True Range
  return rma(trValues, length);
}

/**
 * Calculate single ATR value for the latest candle
 * @param candles Array of candles (needs at least length + 1 candles)
 * @param length ATR period (default: 14)
 * @returns ATR value
 */
export function calculateATRSingle(candles: Candle[], length: number = 14): number {
  const atrValues = calculateATR(candles, length);
  return atrValues[atrValues.length - 1];
}

/**
 * Update ATR with a new candle (for real-time calculations)
 * @param prevATR Previous ATR value
 * @param newCandle New candle
 * @param prevClose Previous close price
 * @param length ATR period
 * @returns New ATR value
 */
export function updateATR(
  prevATR: number,
  newCandle: Candle,
  prevClose: number,
  length: number = 14
): number {
  const tr = calculateTrueRange(newCandle.high, newCandle.low, prevClose);
  const alpha = 1 / length;
  return alpha * tr + (1 - alpha) * prevATR;
}
