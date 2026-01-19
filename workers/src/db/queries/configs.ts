/**
 * Config database queries
 */

import { DbClient } from '../client';
import { BacktestConfig } from '../../types';

export async function insertConfig(
  db: DbClient,
  config: Partial<BacktestConfig>
): Promise<BacktestConfig> {
  const query = `
    INSERT INTO backtest_configs (
      name, symbol, timeframe, rsi_length, wma_length, ema_length, atr_length,
      leverage, atr_multiplier, risk_reward_ratio, telegram_enabled, telegram_chat_id
    )
    VALUES (
      '${config.name}', '${config.symbol}', '${config.timeframe}',
      ${config.rsi_length || 14}, ${config.wma_length || 45}, ${config.ema_length || 9}, ${config.atr_length || 14},
      ${config.leverage || 10}, ${config.atr_multiplier || 2.0}, ${config.risk_reward_ratio || 2.0},
      ${config.telegram_enabled || false}, ${config.telegram_chat_id ? `'${config.telegram_chat_id}'` : 'NULL'}
    )
    RETURNING *
  `;

  const result = await db(query);
  return result[0] as BacktestConfig;
}

export async function getConfigs(db: DbClient): Promise<BacktestConfig[]> {
  const query = `SELECT * FROM backtest_configs ORDER BY created_at DESC`;
  const result = await db(query);
  return result as BacktestConfig[];
}

export async function getConfigById(
  db: DbClient,
  id: string
): Promise<BacktestConfig | null> {
  const query = `SELECT * FROM backtest_configs WHERE id = '${id}'`;
  const result = await db(query);
  return result.length > 0 ? (result[0] as BacktestConfig) : null;
}

export async function updateConfig(
  db: DbClient,
  id: string,
  config: Partial<BacktestConfig>
): Promise<BacktestConfig> {
  const updates: string[] = [];

  if (config.name !== undefined) updates.push(`name = '${config.name}'`);
  if (config.symbol !== undefined) updates.push(`symbol = '${config.symbol}'`);
  if (config.timeframe !== undefined)
    updates.push(`timeframe = '${config.timeframe}'`);
  if (config.rsi_length !== undefined)
    updates.push(`rsi_length = ${config.rsi_length}`);
  if (config.wma_length !== undefined)
    updates.push(`wma_length = ${config.wma_length}`);
  if (config.ema_length !== undefined)
    updates.push(`ema_length = ${config.ema_length}`);
  if (config.atr_length !== undefined)
    updates.push(`atr_length = ${config.atr_length}`);
  if (config.leverage !== undefined) updates.push(`leverage = ${config.leverage}`);
  if (config.atr_multiplier !== undefined)
    updates.push(`atr_multiplier = ${config.atr_multiplier}`);
  if (config.risk_reward_ratio !== undefined)
    updates.push(`risk_reward_ratio = ${config.risk_reward_ratio}`);
  if (config.telegram_enabled !== undefined)
    updates.push(`telegram_enabled = ${config.telegram_enabled}`);
  if (config.telegram_chat_id !== undefined)
    updates.push(
      `telegram_chat_id = ${config.telegram_chat_id ? `'${config.telegram_chat_id}'` : 'NULL'}`
    );

  updates.push(`updated_at = NOW()`);

  const query = `
    UPDATE backtest_configs
    SET ${updates.join(', ')}
    WHERE id = '${id}'
    RETURNING *
  `;

  const result = await db(query);
  return result[0] as BacktestConfig;
}

export async function deleteConfig(db: DbClient, id: string): Promise<void> {
  const query = `DELETE FROM backtest_configs WHERE id = '${id}'`;
  await db(query);
}
