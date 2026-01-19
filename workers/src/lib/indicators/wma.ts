/**
 * WMA (Weighted Moving Average) calculation
 * Applied to RSI values in this system
 * Formula: WMA = (price1 * n + price2 * (n-1) + ... + priceN * 1) / (n + (n-1) + ... + 1)
 * Where n is the length and the divisor is the triangular number: n * (n + 1) / 2
 */

/**
 * Calculate WMA for a series of values
 * @param values Array of values (typically RSI values)
 * @param length WMA period (default: 45)
 * @returns Array of WMA values (same length as input, with NaN for insufficient data)
 */
export function calculateWMA(values: number[], length: number = 45): number[] {
  if (values.length === 0) return [];

  const result: number[] = [];
  const divisor = (length * (length + 1)) / 2;

  for (let i = 0; i < values.length; i++) {
    if (i < length - 1) {
      // Not enough data points yet
      result.push(NaN);
    } else {
      // Calculate weighted sum
      let weightedSum = 0;
      for (let j = 0; j < length; j++) {
        const weight = length - j;
        const index = i - j;
        weightedSum += values[index] * weight;
      }
      result.push(weightedSum / divisor);
    }
  }

  return result;
}

/**
 * Calculate single WMA value for the latest data point
 * @param values Array of values (needs at least length values)
 * @param length WMA period (default: 45)
 * @returns WMA value or NaN if insufficient data
 */
export function calculateWMASingle(values: number[], length: number = 45): number {
  if (values.length < length) return NaN;

  const divisor = (length * (length + 1)) / 2;
  let weightedSum = 0;

  for (let i = 0; i < length; i++) {
    const weight = length - i;
    const index = values.length - 1 - i;
    weightedSum += values[index] * weight;
  }

  return weightedSum / divisor;
}
