/**
 * Binance API client
 * Fetches historical candle data from Binance
 */

import { BinanceKline, Candle } from '../../types';

export class BinanceClient {
  private baseUrl = 'https://api.binance.com';

  /**
   * Fetch klines (candlestick data) from Binance
   * @param symbol Trading pair (e.g., 'BTCUSDT')
   * @param interval Timeframe (e.g., '5m', '15m', '1h', '4h')
   * @param startTime Start time in milliseconds
   * @param endTime End time in milliseconds
   * @param limit Maximum number of candles (default: 1000, max: 1500)
   * @returns Array of candles
   */
  async fetchKlines(
    symbol: string,
    interval: string,
    startTime?: number,
    endTime?: number,
    limit: number = 1000
  ): Promise<Candle[]> {
    const params = new URLSearchParams({
      symbol: symbol.toUpperCase(),
      interval: this.convertTimeframe(interval),
      limit: Math.min(limit, 1500).toString(),
    });

    if (startTime) {
      params.append('startTime', startTime.toString());
    }

    if (endTime) {
      params.append('endTime', endTime.toString());
    }

    const url = `${this.baseUrl}/api/v3/klines?${params.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseKlines(data, symbol, interval);
    } catch (error) {
      console.error('Error fetching Binance klines:', error);
      throw error;
    }
  }

  /**
   * Parse Binance kline data to Candle format
   */
  private parseKlines(data: any[], symbol: string, timeframe: string): Candle[] {
    return data.map((kline) => ({
      id: 0, // Will be assigned by database
      symbol: symbol.toUpperCase(),
      timeframe,
      open_time: new Date(kline[0]).toISOString(),
      open: parseFloat(kline[1]),
      high: parseFloat(kline[2]),
      low: parseFloat(kline[3]),
      close: parseFloat(kline[4]),
      volume: parseFloat(kline[5]),
      created_at: new Date().toISOString(),
    }));
  }

  /**
   * Convert timeframe to Binance format
   * @param timeframe Timeframe string (e.g., '5', '15', '60', '240')
   * @returns Binance interval (e.g., '5m', '15m', '1h', '4h')
   */
  private convertTimeframe(timeframe: string): string {
    const map: Record<string, string> = {
      '1': '1m',
      '3': '3m',
      '5': '5m',
      '15': '15m',
      '30': '30m',
      '60': '1h',
      '120': '2h',
      '240': '4h',
      '360': '6h',
      '480': '8h',
      '720': '12h',
      '1D': '1d',
      'D': '1d',
      '1W': '1w',
      'W': '1w',
      '1M': '1M',
      'M': '1M',
    };

    return map[timeframe] || timeframe;
  }

  /**
   * Fetch latest candles
   * @param symbol Trading pair
   * @param interval Timeframe
   * @param limit Number of candles
   * @returns Array of candles
   */
  async fetchLatestCandles(
    symbol: string,
    interval: string,
    limit: number = 500
  ): Promise<Candle[]> {
    return this.fetchKlines(symbol, interval, undefined, undefined, limit);
  }

  /**
   * Fetch historical candles in batches
   * @param symbol Trading pair
   * @param interval Timeframe
   * @param startDate Start date
   * @param endDate End date
   * @returns Array of candles
   */
  async fetchHistoricalCandles(
    symbol: string,
    interval: string,
    startDate: Date,
    endDate: Date
  ): Promise<Candle[]> {
    const allCandles: Candle[] = [];
    const batchSize = 1000;
    let currentStart = startDate.getTime();
    const endTime = endDate.getTime();

    // Calculate interval in milliseconds
    const intervalMs = this.getIntervalMs(interval);

    while (currentStart < endTime) {
      const candles = await this.fetchKlines(
        symbol,
        interval,
        currentStart,
        endTime,
        batchSize
      );

      if (candles.length === 0) break;

      allCandles.push(...candles);

      // Move to next batch
      const lastCandle = candles[candles.length - 1];
      currentStart = new Date(lastCandle.open_time).getTime() + intervalMs;

      // Respect rate limits
      await this.sleep(100);
    }

    return allCandles;
  }

  /**
   * Get interval in milliseconds
   */
  private getIntervalMs(interval: string): number {
    const map: Record<string, number> = {
      '1': 60 * 1000,
      '3': 3 * 60 * 1000,
      '5': 5 * 60 * 1000,
      '15': 15 * 60 * 1000,
      '30': 30 * 60 * 1000,
      '60': 60 * 60 * 1000,
      '120': 2 * 60 * 60 * 1000,
      '240': 4 * 60 * 60 * 1000,
      '360': 6 * 60 * 60 * 1000,
      '480': 8 * 60 * 60 * 1000,
      '720': 12 * 60 * 60 * 1000,
      '1D': 24 * 60 * 60 * 1000,
      'D': 24 * 60 * 60 * 1000,
    };

    return map[interval] || 60 * 1000;
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
