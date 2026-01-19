/**
 * Signal Detection State Machine
 * Implements the 4-step system for LONG and SHORT signals
 */

import { Candle, Indicators, SignalState, Signal } from '../../types';

export class SignalStateMachine {
  private longState: SignalState;
  private shortState: SignalState;

  constructor() {
    this.longState = this.createInitialState();
    this.shortState = this.createInitialState();
  }

  private createInitialState(): SignalState {
    return {
      step1: false,
      step2: false,
      step3: false,
      step4: false,
      barsSinceStep1: 0,
      barsSinceStep2: 0,
      barsSinceStep3: 0,
      barsSinceStep4: 0,
      rate_step1_2: 0,
      rate_step2_3: 0,
      rate_step3_4: 0,
      rate_step4_entry: 0,
    };
  }

  /**
   * Reset the long signal state
   */
  resetLongState(): void {
    this.longState = this.createInitialState();
  }

  /**
   * Reset the short signal state
   */
  resetShortState(): void {
    this.shortState = this.createInitialState();
  }

  /**
   * Process a new candle and check for signals
   * @param candle Current candle
   * @param indicators Current indicators
   * @param prevIndicators Previous candle indicators
   * @returns Signal if detected, null otherwise
   */
  processCandle(
    candle: Candle,
    indicators: Indicators,
    prevIndicators?: Indicators
  ): Signal | null {
    // Update both states
    this.updateLongState(indicators, prevIndicators);
    this.updateShortState(indicators, prevIndicators);

    // Check for entry signals
    const longSignal = this.checkLongEntry(candle, indicators);
    if (longSignal) {
      this.resetLongState();
      return longSignal;
    }

    const shortSignal = this.checkShortEntry(candle, indicators);
    if (shortSignal) {
      this.resetShortState();
      return shortSignal;
    }

    return null;
  }

  /**
   * Update LONG signal state
   * Step 1: RSI >= 70
   * Step 2: RSI crosses under EMA OR WMA
   * Step 3: EMA crosses under WMA
   * Step 4: RSI < 50 AND EMA < 50 AND WMA < 50
   */
  private updateLongState(indicators: Indicators, prevIndicators?: Indicators): void {
    const { rsi, ema, wma } = indicators;

    // Step 1: RSI >= 70 (overbought)
    if (rsi >= 70 && !this.longState.step1) {
      this.longState.step1 = true;
      this.longState.barsSinceStep1 = 0;
    }

    if (this.longState.step1) {
      this.longState.barsSinceStep1++;
    }

    // Step 2: RSI crosses under EMA or WMA
    if (this.longState.step1 && !this.longState.step2 && prevIndicators) {
      const crossUnderEma =
        prevIndicators.rsi >= prevIndicators.ema && rsi < ema;
      const crossUnderWma =
        prevIndicators.rsi >= prevIndicators.wma && rsi < wma;

      if (crossUnderEma || crossUnderWma) {
        this.longState.step2 = true;
        this.longState.rate_step1_2 = this.longState.barsSinceStep1;
        this.longState.barsSinceStep2 = 0;
      }
    }

    if (this.longState.step2) {
      this.longState.barsSinceStep2++;
    }

    // Step 3: EMA crosses under WMA
    if (this.longState.step2 && !this.longState.step3 && prevIndicators) {
      const crossUnder = prevIndicators.ema >= prevIndicators.wma && ema < wma;

      if (crossUnder) {
        this.longState.step3 = true;
        this.longState.rate_step2_3 = this.longState.barsSinceStep2;
        this.longState.barsSinceStep3 = 0;
      }
    }

    if (this.longState.step3) {
      this.longState.barsSinceStep3++;
    }

    // Step 4: All indicators < 50
    if (this.longState.step3 && !this.longState.step4) {
      if (rsi < 50 && ema < 50 && wma < 50) {
        this.longState.step4 = true;
        this.longState.rate_step3_4 = this.longState.barsSinceStep3;
        this.longState.barsSinceStep4 = 0;
      }
    }

    if (this.longState.step4) {
      this.longState.barsSinceStep4++;
    }
  }

  /**
   * Check for LONG entry signal
   * Entry: All 4 steps completed + RSI > WMA
   */
  private checkLongEntry(candle: Candle, indicators: Indicators): Signal | null {
    if (!this.longState.step4) return null;

    const { rsi, ema, wma, atr } = indicators;

    // Entry condition: RSI crosses above WMA (bullish divergence)
    if (rsi > wma) {
      return {
        id: 0, // Will be assigned by database
        symbol: candle.symbol,
        timeframe: candle.timeframe,
        direction: 'LONG',
        signal_time: candle.open_time,
        entry_price: candle.close,
        rsi,
        ema,
        wma,
        atr,
        rate_step1_2: this.longState.rate_step1_2,
        rate_step2_3: this.longState.rate_step2_3,
        rate_step3_4: this.longState.rate_step3_4,
        rate_step4_entry: this.longState.barsSinceStep4,
        volume_current: candle.volume,
        telegram_sent: false,
        created_at: new Date().toISOString(),
      };
    }

    return null;
  }

  /**
   * Update SHORT signal state
   * Step 1: RSI <= 40
   * Step 2: RSI crosses over EMA OR WMA
   * Step 3: EMA crosses over WMA
   * Step 4: RSI > 50 AND EMA > 50 AND WMA > 50
   */
  private updateShortState(indicators: Indicators, prevIndicators?: Indicators): void {
    const { rsi, ema, wma } = indicators;

    // Step 1: RSI <= 40 (oversold)
    if (rsi <= 40 && !this.shortState.step1) {
      this.shortState.step1 = true;
      this.shortState.barsSinceStep1 = 0;
    }

    if (this.shortState.step1) {
      this.shortState.barsSinceStep1++;
    }

    // Step 2: RSI crosses over EMA or WMA
    if (this.shortState.step1 && !this.shortState.step2 && prevIndicators) {
      const crossOverEma =
        prevIndicators.rsi <= prevIndicators.ema && rsi > ema;
      const crossOverWma =
        prevIndicators.rsi <= prevIndicators.wma && rsi > wma;

      if (crossOverEma || crossOverWma) {
        this.shortState.step2 = true;
        this.shortState.rate_step1_2 = this.shortState.barsSinceStep1;
        this.shortState.barsSinceStep2 = 0;
      }
    }

    if (this.shortState.step2) {
      this.shortState.barsSinceStep2++;
    }

    // Step 3: EMA crosses over WMA
    if (this.shortState.step2 && !this.shortState.step3 && prevIndicators) {
      const crossOver = prevIndicators.ema <= prevIndicators.wma && ema > wma;

      if (crossOver) {
        this.shortState.step3 = true;
        this.shortState.rate_step2_3 = this.shortState.barsSinceStep2;
        this.shortState.barsSinceStep3 = 0;
      }
    }

    if (this.shortState.step3) {
      this.shortState.barsSinceStep3++;
    }

    // Step 4: All indicators > 50
    if (this.shortState.step3 && !this.shortState.step4) {
      if (rsi > 50 && ema > 50 && wma > 50) {
        this.shortState.step4 = true;
        this.shortState.rate_step3_4 = this.shortState.barsSinceStep3;
        this.shortState.barsSinceStep4 = 0;
      }
    }

    if (this.shortState.step4) {
      this.shortState.barsSinceStep4++;
    }
  }

  /**
   * Check for SHORT entry signal
   * Entry: All 4 steps completed + RSI < WMA
   */
  private checkShortEntry(candle: Candle, indicators: Indicators): Signal | null {
    if (!this.shortState.step4) return null;

    const { rsi, ema, wma, atr } = indicators;

    // Entry condition: RSI crosses below WMA (bearish divergence)
    if (rsi < wma) {
      return {
        id: 0, // Will be assigned by database
        symbol: candle.symbol,
        timeframe: candle.timeframe,
        direction: 'SHORT',
        signal_time: candle.open_time,
        entry_price: candle.close,
        rsi,
        ema,
        wma,
        atr,
        rate_step1_2: this.shortState.rate_step1_2,
        rate_step2_3: this.shortState.rate_step2_3,
        rate_step3_4: this.shortState.rate_step3_4,
        rate_step4_entry: this.shortState.barsSinceStep4,
        volume_current: candle.volume,
        telegram_sent: false,
        created_at: new Date().toISOString(),
      };
    }

    return null;
  }

  /**
   * Get current state for debugging
   */
  getState() {
    return {
      long: { ...this.longState },
      short: { ...this.shortState },
    };
  }
}
