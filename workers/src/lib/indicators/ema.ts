/**
 * EMA (Exponential Moving Average) calculation
 * Applied to RSI values in this system
 * Formula: EMA = (close - prevEMA) * multiplier + prevEMA
 * Where multiplier = 2 / (length + 1)
 */

/**
 * Calculate EMA for a series of values
 * @param values Array of values (typically RSI values)
 * @param length EMA period (default: 9)
 * @returns Array of EMA values (same length as input)
 */
export function calculateEMA(values: number[], length: number = 9): number[] {
  if (values.length === 0) return [];

  const result: number[] = [];
  const multiplier = 2 / (length + 1);

  // First EMA is the simple average
  let sum = 0;
  const startLength = Math.min(length, values.length);
  for (let i = 0; i < startLength; i++) {
    sum += values[i];
  }
  result[0] = sum / startLength;

  // Subsequent EMAs use the formula
  for (let i = 1; i < values.length; i++) {
    const ema = (values[i] - result[i - 1]) * multiplier + result[i - 1];
    result.push(ema);
  }

  return result;
}

/**
 * Calculate single EMA value for the latest data point
 * @param values Array of values (needs at least 1 value)
 * @param length EMA period (default: 9)
 * @returns EMA value
 */
export function calculateEMASingle(values: number[], length: number = 9): number {
  const emaValues = calculateEMA(values, length);
  return emaValues[emaValues.length - 1];
}

/**
 * Update EMA with a new value (for real-time calculations)
 * @param prevEMA Previous EMA value
 * @param newValue New value to add
 * @param length EMA period
 * @returns New EMA value
 */
export function updateEMA(prevEMA: number, newValue: number, length: number = 9): number {
  const multiplier = 2 / (length + 1);
  return (newValue - prevEMA) * multiplier + prevEMA;
}
