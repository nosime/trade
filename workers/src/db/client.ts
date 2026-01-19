/**
 * Database client for Neon PostgreSQL
 */

import { neon } from '@neondatabase/serverless';
import { Env } from '../types';

export function createDbClient(env: Env) {
  const sql = neon(env.DATABASE_URL);
  return sql;
}

export type DbClient = ReturnType<typeof createDbClient>;
