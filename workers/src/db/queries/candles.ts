/**
 * Candle database queries
 */

import { DbClient } from '../client';
import { Candle } from '../../types';

export async function insertCandles(
  db: DbClient,
  candles: Candle[]
): Promise<void> {
  if (candles.length === 0) return;

  const values = candles
    .map(
      (c) =>
        `('${c.symbol}', '${c.timeframe}', '${c.open_time}', ${c.open}, ${c.high}, ${c.low}, ${c.close}, ${c.volume}, ${c.rsi || 'NULL'}, ${c.wma || 'NULL'}, ${c.ema || 'NULL'}, ${c.atr || 'NULL'})`
    )
    .join(',');

  const query = `
    INSERT INTO candles (symbol, timeframe, open_time, open, high, low, close, volume, rsi, wma, ema, atr)
    VALUES ${values}
    ON CONFLICT (symbol, timeframe, open_time) DO UPDATE SET
      open = EXCLUDED.open,
      high = EXCLUDED.high,
      low = EXCLUDED.low,
      close = EXCLUDED.close,
      volume = EXCLUDED.volume,
      rsi = EXCLUDED.rsi,
      wma = EXCLUDED.wma,
      ema = EXCLUDED.ema,
      atr = EXCLUDED.atr
  `;

  await db(query);
}

export async function getCandles(
  db: DbClient,
  symbol: string,
  timeframe: string,
  startTime?: string,
  endTime?: string,
  limit: number = 1000
): Promise<Candle[]> {
  let query = `
    SELECT * FROM candles
    WHERE symbol = '${symbol}' AND timeframe = '${timeframe}'
  `;

  if (startTime) {
    query += ` AND open_time >= '${startTime}'`;
  }

  if (endTime) {
    query += ` AND open_time <= '${endTime}'`;
  }

  query += ` ORDER BY open_time ASC LIMIT ${limit}`;

  const result = await db(query);
  return result as Candle[];
}

export async function getCandlesCount(
  db: DbClient,
  symbol: string,
  timeframe: string
): Promise<number> {
  const query = `
    SELECT COUNT(*) as count FROM candles
    WHERE symbol = '${symbol}' AND timeframe = '${timeframe}'
  `;

  const result = await db(query);
  return parseInt(result[0].count);
}

export async function getLatestCandle(
  db: DbClient,
  symbol: string,
  timeframe: string
): Promise<Candle | null> {
  const query = `
    SELECT * FROM candles
    WHERE symbol = '${symbol}' AND timeframe = '${timeframe}'
    ORDER BY open_time DESC
    LIMIT 1
  `;

  const result = await db(query);
  return result.length > 0 ? (result[0] as Candle) : null;
}

export async function deleteOldCandles(
  db: DbClient,
  symbol: string,
  timeframe: string,
  beforeDate: string
): Promise<void> {
  const query = `
    DELETE FROM candles
    WHERE symbol = '${symbol}' AND timeframe = '${timeframe}' AND open_time < '${beforeDate}'
  `;

  await db(query);
}
