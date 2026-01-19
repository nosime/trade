/**
 * Backtest API routes
 */

import { Hono } from 'hono';
import { Env } from '../../types';
import { runBacktest } from './run';
import { getBacktestStatus } from './status';
import { getBacktestResults } from './results';

const app = new Hono<{ Bindings: Env }>();

// Run a new backtest
app.post('/run', runBacktest);

// Get backtest status
app.get('/status/:id', getBacktestStatus);

// Get backtest results
app.get('/results/:id', getBacktestResults);

export default app;
