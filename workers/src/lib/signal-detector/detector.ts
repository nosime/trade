/**
 * Signal Detector
 * Processes candles and detects trading signals
 */

import { Candle, Signal, Indicators } from '../../types';
import { SignalStateMachine } from './state-machine';

export class SignalDetector {
  private stateMachine: SignalStateMachine;

  constructor() {
    this.stateMachine = new SignalStateMachine();
  }

  /**
   * Detect signals from a series of candles with indicators
   * @param candles Array of candles (must have indicators calculated)
   * @returns Array of detected signals
   */
  detectSignals(candles: Candle[]): Signal[] {
    const signals: Signal[] = [];

    for (let i = 0; i < candles.length; i++) {
      const candle = candles[i];
      const prevCandle = i > 0 ? candles[i - 1] : null;

      // Skip if indicators are not calculated
      if (
        candle.rsi === undefined ||
        candle.ema === undefined ||
        candle.wma === undefined ||
        candle.atr === undefined
      ) {
        continue;
      }

      const indicators: Indicators = {
        rsi: candle.rsi,
        ema: candle.ema,
        wma: candle.wma,
        atr: candle.atr,
      };

      const prevIndicators: Indicators | undefined = prevCandle
        ? {
            rsi: prevCandle.rsi!,
            ema: prevCandle.ema!,
            wma: prevCandle.wma!,
            atr: prevCandle.atr!,
            prevRsi: prevCandle.rsi,
            prevEma: prevCandle.ema,
            prevWma: prevCandle.wma,
          }
        : undefined;

      const signal = this.stateMachine.processCandle(
        candle,
        indicators,
        prevIndicators
      );

      if (signal) {
        signals.push(signal);
      }
    }

    return signals;
  }

  /**
   * Process a single candle and check for signal
   * @param candle Candle with indicators
   * @param prevCandle Previous candle with indicators
   * @returns Signal if detected, null otherwise
   */
  processCandle(candle: Candle, prevCandle?: Candle): Signal | null {
    if (
      candle.rsi === undefined ||
      candle.ema === undefined ||
      candle.wma === undefined ||
      candle.atr === undefined
    ) {
      return null;
    }

    const indicators: Indicators = {
      rsi: candle.rsi,
      ema: candle.ema,
      wma: candle.wma,
      atr: candle.atr,
    };

    const prevIndicators: Indicators | undefined = prevCandle
      ? {
          rsi: prevCandle.rsi!,
          ema: prevCandle.ema!,
          wma: prevCandle.wma!,
          atr: prevCandle.atr!,
          prevRsi: prevCandle.rsi,
          prevEma: prevCandle.ema,
          prevWma: prevCandle.wma,
        }
      : undefined;

    return this.stateMachine.processCandle(candle, indicators, prevIndicators);
  }

  /**
   * Reset the state machine
   */
  reset(): void {
    this.stateMachine.resetLongState();
    this.stateMachine.resetShortState();
  }

  /**
   * Get current state for debugging
   */
  getState() {
    return this.stateMachine.getState();
  }
}
