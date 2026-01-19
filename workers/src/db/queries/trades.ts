/**
 * Trade database queries
 */

import { DbClient } from '../client';
import { BacktestTrade } from '../../types';

export async function insertTrades(
  db: DbClient,
  trades: BacktestTrade[]
): Promise<void> {
  if (trades.length === 0) return;

  const values = trades
    .map(
      (t) =>
        `(${t.signal_id}, '${t.config_id}', '${t.direction}', ${t.entry_price}, '${t.entry_time}', ${t.exit_price}, '${t.exit_time}', '${t.exit_reason}', ${t.leverage}, ${t.position_size}, ${t.stop_loss}, ${t.take_profit}, ${t.pnl}, ${t.pnl_percent}, ${t.max_drawdown || 'NULL'})`
    )
    .join(',');

  const query = `
    INSERT INTO backtest_trades (
      signal_id, config_id, direction, entry_price, entry_time, exit_price, exit_time,
      exit_reason, leverage, position_size, stop_loss, take_profit, pnl, pnl_percent, max_drawdown
    )
    VALUES ${values}
  `;

  await db(query);
}

export async function getTrades(
  db: DbClient,
  configId: string,
  limit: number = 100,
  offset: number = 0
): Promise<{ trades: BacktestTrade[]; total: number }> {
  const countQuery = `SELECT COUNT(*) as count FROM backtest_trades WHERE config_id = '${configId}'`;
  const countResult = await db(countQuery);
  const total = parseInt(countResult[0].count);

  const query = `
    SELECT * FROM backtest_trades
    WHERE config_id = '${configId}'
    ORDER BY entry_time DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const trades = await db(query);

  return {
    trades: trades as BacktestTrade[],
    total,
  };
}

export async function getTradesBySignalId(
  db: DbClient,
  signalId: number
): Promise<BacktestTrade[]> {
  const query = `SELECT * FROM backtest_trades WHERE signal_id = ${signalId}`;
  const result = await db(query);
  return result as BacktestTrade[];
}

export async function deleteTrades(db: DbClient, configId: string): Promise<void> {
  const query = `DELETE FROM backtest_trades WHERE config_id = '${configId}'`;
  await db(query);
}
