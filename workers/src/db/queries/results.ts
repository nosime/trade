/**
 * Backtest results database queries
 */

import { DbClient } from '../client';
import { BacktestResult } from '../../types';

export async function insertResult(
  db: DbClient,
  result: Omit<BacktestResult, 'id' | 'created_at'>
): Promise<BacktestResult> {
  const query = `
    INSERT INTO backtest_results (
      config_id, start_date, end_date, total_trades, winning_trades, losing_trades,
      win_rate, total_pnl, avg_pnl, max_win, max_loss, sharpe_ratio, max_drawdown,
      profit_factor, best_rate_pattern, worst_rate_pattern, rate_statistics
    )
    VALUES (
      '${result.config_id}', '${result.start_date}', '${result.end_date}',
      ${result.total_trades}, ${result.winning_trades}, ${result.losing_trades},
      ${result.win_rate}, ${result.total_pnl}, ${result.avg_pnl}, ${result.max_win}, ${result.max_loss},
      ${result.sharpe_ratio || 'NULL'}, ${result.max_drawdown || 'NULL'}, ${result.profit_factor || 'NULL'},
      ${result.best_rate_pattern ? `'${JSON.stringify(result.best_rate_pattern)}'` : 'NULL'},
      ${result.worst_rate_pattern ? `'${JSON.stringify(result.worst_rate_pattern)}'` : 'NULL'},
      ${result.rate_statistics ? `'${JSON.stringify(result.rate_statistics)}'` : 'NULL'}
    )
    RETURNING *
  `;

  const dbResult = await db(query);
  return dbResult[0] as BacktestResult;
}

export async function getResults(
  db: DbClient,
  configId: string
): Promise<BacktestResult[]> {
  const query = `
    SELECT * FROM backtest_results
    WHERE config_id = '${configId}'
    ORDER BY created_at DESC
  `;

  const result = await db(query);
  return result as BacktestResult[];
}

export async function getResultById(
  db: DbClient,
  id: string
): Promise<BacktestResult | null> {
  const query = `SELECT * FROM backtest_results WHERE id = '${id}'`;
  const result = await db(query);
  return result.length > 0 ? (result[0] as BacktestResult) : null;
}

export async function getLatestResult(
  db: DbClient,
  configId: string
): Promise<BacktestResult | null> {
  const query = `
    SELECT * FROM backtest_results
    WHERE config_id = '${configId}'
    ORDER BY created_at DESC
    LIMIT 1
  `;

  const result = await db(query);
  return result.length > 0 ? (result[0] as BacktestResult) : null;
}

export async function deleteResults(db: DbClient, configId: string): Promise<void> {
  const query = `DELETE FROM backtest_results WHERE config_id = '${configId}'`;
  await db(query);
}
