/**
 * Candles API routes
 */

import { Hono } from 'hono';
import { Context } from 'hono';
import { Env } from '../../types';
import { createDbClient } from '../../db/client';
import { getCandles, insertCandles } from '../../db/queries/candles';
import { BinanceClient } from '../../lib/utils/binance';
import { calculateAllIndicators } from '../../lib/indicators';

const app = new Hono<{ Bindings: Env }>();

// Get candles with optional filters
app.get('/', async (c: Context<{ Bindings: Env }>) => {
  try {
    const symbol = c.req.query('symbol');
    const timeframe = c.req.query('timeframe');
    const startTime = c.req.query('startTime');
    const endTime = c.req.query('endTime');
    const limit = parseInt(c.req.query('limit') || '500');

    if (!symbol || !timeframe) {
      return c.json({ error: 'Missing required fields: symbol, timeframe' }, 400);
    }

    const db = createDbClient(c.env);
    const candles = await getCandles(
      db,
      symbol,
      timeframe,
      startTime,
      endTime,
      limit
    );

    return c.json({
      candles,
      count: candles.length,
      indicators: {
        hasRSI: candles.some((c) => c.rsi !== undefined),
        hasWMA: candles.some((c) => c.wma !== undefined),
        hasEMA: candles.some((c) => c.ema !== undefined),
        hasATR: candles.some((c) => c.atr !== undefined),
      },
    });
  } catch (error) {
    console.error('Get candles error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to get candles',
      },
      500
    );
  }
});

// Refresh candles from Binance
app.post('/refresh', async (c: Context<{ Bindings: Env }>) => {
  try {
    const body = await c.req.json();
    const { symbol, timeframe, limit = 500 } = body;

    if (!symbol || !timeframe) {
      return c.json({ error: 'Missing required fields: symbol, timeframe' }, 400);
    }

    const binance = new BinanceClient();
    const fetchedCandles = await binance.fetchLatestCandles(
      symbol,
      timeframe,
      limit
    );

    // Calculate indicators
    const candlesWithIndicators = calculateAllIndicators(fetchedCandles);

    // Save to database
    const db = createDbClient(c.env);
    await insertCandles(db, candlesWithIndicators);

    return c.json({
      success: true,
      candlesAdded: candlesWithIndicators.length,
    });
  } catch (error) {
    console.error('Refresh candles error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to refresh candles',
      },
      500
    );
  }
});

export default app;
