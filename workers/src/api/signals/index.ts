/**
 * Signals API routes
 */

import { Hono } from 'hono';
import { Context } from 'hono';
import { Env } from '../../types';
import { createDbClient } from '../../db/client';
import { getSignals, getSignalById, deleteSignal, updateSignalTelegramSent } from '../../db/queries/signals';
import { TelegramClient } from '../../lib/utils/telegram';

const app = new Hono<{ Bindings: Env }>();

// List signals with filters
app.get('/', async (c: Context<{ Bindings: Env }>) => {
  try {
    const symbol = c.req.query('symbol');
    const timeframe = c.req.query('timeframe');
    const direction = c.req.query('direction');
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = parseInt(c.req.query('offset') || '0');

    const db = createDbClient(c.env);
    const result = await getSignals(db, {
      symbol,
      timeframe,
      direction,
      limit,
      offset,
    });

    return c.json({
      signals: result.signals,
      total: result.total,
      hasMore: result.total > offset + limit,
    });
  } catch (error) {
    console.error('List signals error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to list signals',
      },
      500
    );
  }
});

// Get signal by ID
app.get('/:id', async (c: Context<{ Bindings: Env }>) => {
  try {
    const id = parseInt(c.req.param('id'));

    if (isNaN(id)) {
      return c.json({ error: 'Invalid signal ID' }, 400);
    }

    const db = createDbClient(c.env);
    const signal = await getSignalById(db, id);

    if (!signal) {
      return c.json({ error: 'Signal not found' }, 404);
    }

    return c.json(signal);
  } catch (error) {
    console.error('Get signal error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to get signal',
      },
      500
    );
  }
});

// Send signal notification via Telegram
app.post('/notify', async (c: Context<{ Bindings: Env }>) => {
  try {
    const body = await c.req.json();
    const { signalId, telegramChatId } = body;

    if (!signalId || !telegramChatId) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const db = createDbClient(c.env);
    const signal = await getSignalById(db, signalId);

    if (!signal) {
      return c.json({ error: 'Signal not found' }, 404);
    }

    // Send Telegram notification
    if (c.env.TELEGRAM_BOT_TOKEN) {
      const telegram = new TelegramClient(c.env.TELEGRAM_BOT_TOKEN);
      await telegram.sendSignalNotification(signal, telegramChatId);

      // Mark as sent
      await updateSignalTelegramSent(db, signalId, true);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Send notification error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to send notification',
      },
      500
    );
  }
});

// Delete signal
app.delete('/:id', async (c: Context<{ Bindings: Env }>) => {
  try {
    const id = parseInt(c.req.param('id'));

    if (isNaN(id)) {
      return c.json({ error: 'Invalid signal ID' }, 400);
    }

    const db = createDbClient(c.env);
    await deleteSignal(db, id);

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete signal error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete signal',
      },
      500
    );
  }
});

export default app;
