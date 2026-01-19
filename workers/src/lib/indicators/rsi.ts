/**
 * RSI (Relative Strength Index) calculation
 * Formula:
 * up = RMA(max(change(close), 0), length)
 * down = RMA(-min(change(close), 0), length)
 * rsi = down === 0 ? 100 : up === 0 ? 0 : 100 - (100 / (1 + up / down))
 */

/**
 * Running Moving Average (RMA) - also known as Wilder's Smoothing
 * Same as Exponential Moving Average with alpha = 1/length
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
 * Calculate RSI for a series of close prices
 * @param closes Array of closing prices
 * @param length RSI period (default: 14)
 * @returns Array of RSI values (same length as input)
 */
export function calculateRSI(closes: number[], length: number = 14): number[] {
  if (closes.length < 2) {
    return closes.map(() => 50); // Neutral RSI
  }

  // Calculate price changes
  const changes: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    changes.push(closes[i] - closes[i - 1]);
  }

  // Separate gains and losses
  const gains = changes.map(change => Math.max(change, 0));
  const losses = changes.map(change => -Math.min(change, 0));

  // Calculate RMA of gains and losses
  const avgGains = rma(gains, length);
  const avgLosses = rma(losses, length);

  // Calculate RSI
  const rsi: number[] = [50]; // First value is neutral
  for (let i = 0; i < avgGains.length; i++) {
    if (avgLosses[i] === 0) {
      rsi.push(100);
    } else if (avgGains[i] === 0) {
      rsi.push(0);
    } else {
      const rs = avgGains[i] / avgLosses[i];
      rsi.push(100 - (100 / (1 + rs)));
    }
  }

  return rsi;
}

/**
 * Calculate single RSI value for the latest close
 * @param closes Array of closing prices (needs at least length + 1 values)
 * @param length RSI period (default: 14)
 * @returns RSI value
 */
export function calculateRSISingle(closes: number[], length: number = 14): number {
  const rsiValues = calculateRSI(closes, length);
  return rsiValues[rsiValues.length - 1];
}
