/**
 * Configs API routes
 */

import { Hono } from 'hono';
import { Context } from 'hono';
import { Env, BacktestConfig } from '../../types';
import { createDbClient } from '../../db/client';
import {
  getConfigs,
  getConfigById,
  insertConfig,
  updateConfig,
  deleteConfig,
} from '../../db/queries/configs';

const app = new Hono<{ Bindings: Env }>();

// List all configs
app.get('/', async (c: Context<{ Bindings: Env }>) => {
  try {
    const db = createDbClient(c.env);
    const configs = await getConfigs(db);

    return c.json(configs);
  } catch (error) {
    console.error('List configs error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to list configs',
      },
      500
    );
  }
});

// Get config by ID
app.get('/:id', async (c: Context<{ Bindings: Env }>) => {
  try {
    const id = c.req.param('id');

    const db = createDbClient(c.env);
    const config = await getConfigById(db, id);

    if (!config) {
      return c.json({ error: 'Config not found' }, 404);
    }

    return c.json(config);
  } catch (error) {
    console.error('Get config error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to get config',
      },
      500
    );
  }
});

// Create new config
app.post('/', async (c: Context<{ Bindings: Env }>) => {
  try {
    const body = await c.req.json<Partial<BacktestConfig>>();

    if (!body.name || !body.symbol || !body.timeframe) {
      return c.json(
        { error: 'Missing required fields: name, symbol, timeframe' },
        400
      );
    }

    const db = createDbClient(c.env);
    const config = await insertConfig(db, body);

    return c.json(config, 201);
  } catch (error) {
    console.error('Create config error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to create config',
      },
      500
    );
  }
});

// Update config
app.put('/:id', async (c: Context<{ Bindings: Env }>) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json<Partial<BacktestConfig>>();

    const db = createDbClient(c.env);
    const config = await updateConfig(db, id, body);

    return c.json(config);
  } catch (error) {
    console.error('Update config error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update config',
      },
      500
    );
  }
});

// Delete config
app.delete('/:id', async (c: Context<{ Bindings: Env }>) => {
  try {
    const id = c.req.param('id');

    const db = createDbClient(c.env);
    await deleteConfig(db, id);

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete config error:', error);
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete config',
      },
      500
    );
  }
});

export default app;
