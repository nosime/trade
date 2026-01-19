/**
 * Get backtest status endpoint
 */

import { Context } from 'hono';
import { Env } from '../../types';
import { createDbClient } from '../../db/client';
import { getResultById } from '../../db/queries/results';

export async function getBacktestStatus(c: Context<{ Bindings: Env }>) {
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

    return c.json({
      status: 'completed',
      progress: 100,
      results: result,
    });
  } catch (error) {
    console.error('Get backtest status error:', error);
    return c.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to get backtest status',
      },
      500
    );
  }
}
