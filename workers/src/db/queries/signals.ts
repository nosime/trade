/**
 * Signal database queries
 */

import { DbClient } from '../client';
import { Signal } from '../../types';

export async function insertSignal(db: DbClient, signal: Signal): Promise<Signal> {
  const query = `
    INSERT INTO signals (
      config_id, symbol, timeframe, direction, signal_time, entry_price,
      rsi, ema, wma, atr, rate_step1_2, rate_step2_3, rate_step3_4, rate_step4_entry,
      volume_current, volume_1h, volume_24h, telegram_sent
    )
    VALUES (
      ${signal.config_id ? `'${signal.config_id}'` : 'NULL'},
      '${signal.symbol}', '${signal.timeframe}', '${signal.direction}', '${signal.signal_time}',
      ${signal.entry_price}, ${signal.rsi}, ${signal.ema}, ${signal.wma}, ${signal.atr},
      ${signal.rate_step1_2}, ${signal.rate_step2_3}, ${signal.rate_step3_4}, ${signal.rate_step4_entry},
      ${signal.volume_current || 'NULL'}, ${signal.volume_1h || 'NULL'}, ${signal.volume_24h || 'NULL'},
      ${signal.telegram_sent}
    )
    RETURNING *
  `;

  const result = await db(query);
  return result[0] as Signal;
}

export async function getSignals(
  db: DbClient,
  filters: {
    symbol?: string;
    timeframe?: string;
    direction?: string;
    configId?: string;
    limit?: number;
    offset?: number;
  } = {}
): Promise<{ signals: Signal[]; total: number }> {
  let whereConditions: string[] = [];

  if (filters.symbol) {
    whereConditions.push(`symbol = '${filters.symbol}'`);
  }

  if (filters.timeframe) {
    whereConditions.push(`timeframe = '${filters.timeframe}'`);
  }

  if (filters.direction) {
    whereConditions.push(`direction = '${filters.direction}'`);
  }

  if (filters.configId) {
    whereConditions.push(`config_id = '${filters.configId}'`);
  }

  const whereClause =
    whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const countQuery = `SELECT COUNT(*) as count FROM signals ${whereClause}`;
  const countResult = await db(countQuery);
  const total = parseInt(countResult[0].count);

  // Get signals
  const limit = filters.limit || 50;
  const offset = filters.offset || 0;

  const query = `
    SELECT * FROM signals
    ${whereClause}
    ORDER BY signal_time DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const signals = await db(query);

  return {
    signals: signals as Signal[],
    total,
  };
}

export async function getSignalById(db: DbClient, id: number): Promise<Signal | null> {
  const query = `SELECT * FROM signals WHERE id = ${id}`;
  const result = await db(query);
  return result.length > 0 ? (result[0] as Signal) : null;
}

export async function updateSignalTelegramSent(
  db: DbClient,
  id: number,
  sent: boolean = true
): Promise<void> {
  const query = `UPDATE signals SET telegram_sent = ${sent} WHERE id = ${id}`;
  await db(query);
}

export async function deleteSignal(db: DbClient, id: number): Promise<void> {
  const query = `DELETE FROM signals WHERE id = ${id}`;
  await db(query);
}
