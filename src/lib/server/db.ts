import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { SCHEMA } from './schema';

/**
 * Neon Postgres access for route handlers. Reads DATABASE_URL from the environment.
 * When it is missing, `dbReady()` resolves to false and callers fall back to browser storage.
 */
const url = process.env.DATABASE_URL;
export const dbConfigured = Boolean(url);

type Sql = NeonQueryFunction<false, false>;
const g = globalThis as unknown as { __sylSql?: Sql; __sylSchema?: Promise<boolean> };
const sql: Sql | null = url ? (g.__sylSql ??= neon(url)) : null;

/** Run a parameterised query and return its rows. */
export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!sql) { throw new DbUnavailable(); }
  return (await sql.query(text, params)) as T[];
}

/** Run several statements atomically. */
export async function transaction(statements: { text: string; params?: unknown[] }[]) {
  if (!sql) { throw new DbUnavailable(); }
  const db = sql;
  return db.transaction(statements.map((s) => db.query(s.text, s.params ?? [])));
}

export class DbUnavailable extends Error {
  constructor() { super('The database is not configured.'); }
}

/** Create tables on first use, once per server process. Resolves false when the database cannot be used. */
export function dbReady(): Promise<boolean> {
  if (!sql) { return Promise.resolve(false); }
  g.__sylSchema ??= (async () => {
    try {
      for (const statement of SCHEMA) { await sql.query(statement); }
      return true;
    } catch (error) {
      console.error('[db] Could not prepare the database schema:', error instanceof Error ? error.message : error);
      g.__sylSchema = undefined; // try again on the next request
      return false;
    }
  })();
  return g.__sylSchema;
}
