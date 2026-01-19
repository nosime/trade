/**
 * Signal Validator
 * Validates signals against additional criteria
 */

import { Signal, Candle } from '../../types';

export interface ValidationCriteria {
  minVolume?: number;
  minRatePattern?: number; // Minimum total bars across all steps
  maxRatePattern?: number; // Maximum total bars across all steps
  minATR?: number;
  maxATR?: number;
}

export class SignalValidator {
  /**
   * Validate a signal against criteria
   * @param signal Signal to validate
   * @param criteria Validation criteria
   * @returns True if signal is valid, false otherwise
   */
  validateSignal(signal: Signal, criteria: ValidationCriteria = {}): boolean {
    // Check volume
    if (criteria.minVolume && signal.volume_current) {
      if (signal.volume_current < criteria.minVolume) {
        return false;
      }
    }

    // Check rate pattern (total bars)
    const totalBars =
      signal.rate_step1_2 +
      signal.rate_step2_3 +
      signal.rate_step3_4 +
      signal.rate_step4_entry;

    if (criteria.minRatePattern && totalBars < criteria.minRatePattern) {
      return false;
    }

    if (criteria.maxRatePattern && totalBars > criteria.maxRatePattern) {
      return false;
    }

    // Check ATR
    if (criteria.minATR && signal.atr < criteria.minATR) {
      return false;
    }

    if (criteria.maxATR && signal.atr > criteria.maxATR) {
      return false;
    }

    return true;
  }

  /**
   * Filter signals by validation criteria
   * @param signals Array of signals
   * @param criteria Validation criteria
   * @returns Filtered array of valid signals
   */
  filterSignals(signals: Signal[], criteria: ValidationCriteria = {}): Signal[] {
    return signals.filter((signal) => this.validateSignal(signal, criteria));
  }

  /**
   * Check if indicators are valid for signal detection
   * @param candle Candle with indicators
   * @returns True if indicators are valid
   */
  hasValidIndicators(candle: Candle): boolean {
    return (
      candle.rsi !== undefined &&
      candle.ema !== undefined &&
      candle.wma !== undefined &&
      candle.atr !== undefined &&
      !isNaN(candle.rsi) &&
      !isNaN(candle.ema) &&
      !isNaN(candle.wma) &&
      !isNaN(candle.atr)
    );
  }
}
