/**
 * Cloudflare Workers API Entry Point
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env } from './types';

// Import API routes
import backtestRoutes from './api/backtest';
import signalsRoutes from './api/signals';
import candlesRoutes from './api/candles';
import configsRoutes from './api/configs';

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use('/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.route('/api/backtest', backtestRoutes);
app.route('/api/signals', signalsRoutes);
app.route('/api/candles', candlesRoutes);
app.route('/api/configs', configsRoutes);

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json(
    {
      error: err.message || 'Internal server error',
    },
    500
  );
});

export default app;
