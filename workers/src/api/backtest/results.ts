/**
 * Get backtest results endpoint
 */

import { Context } from 'hono';
import { Env } from '../../types';
import { createDbClient } from '../../db/client';
import { getResultById } from '../../db/queries/results';
import { getTrades } from '../../db/queries/trades';
import { getSignals } from '../../db/queries/signals';
import { getConfigById } from '../../db/queries/configs';

export async function getBacktestResults(c: Context<{ Bindings: Env }>) {
  try {
    const id = c.req.param('id');

    if (!id) {
      return c.json({ error: 'Missing backtest ID' }, 400);
    }

    const db = createDbClient(c.env);
    const result = await getResultById(db, id);

    if (!result) {
      return c.json({ error: 'Backtest not found' }, 404);
    }

    // Get associated data
    const config = await getConfigById(db, result.config_id);
    const { trades } = await getTrades(db, result.config_id, 1000);
    const { signals } = await getSignals(db, { configId: result.config_id });

    return c.json({
      summary: result,
      config,
      trades,
      signals,
    });
  } catch (error) {
    console.error('Get backtest results error:', error);
    return c.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to get backtest results',
      },
      500
    );
  }
}
