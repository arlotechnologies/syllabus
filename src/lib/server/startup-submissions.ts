import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { dbConfigured, query } from './db';

const local = !dbConfigured && process.env.NODE_ENV !== 'production';
export const canAcceptStartupSubmissions = () => process.env.STARTUP_SUBMISSIONS_ENABLED !== '0' &&
  (local || (dbConfigured && process.env.STARTUP_SUBMISSIONS_ENABLED === '1'));

export function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) { return false; }
  const target = new URL(request.url);
  if (origin === target.origin || origin === process.env.STARTUP_PUBLIC_ORIGIN) { return true; }
  if (process.env.NODE_ENV !== 'development') { return false; }

  // Next can use localhost internally even when the browser opens 127.0.0.1.
  try {
    const source = new URL(origin);
    const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);
    return loopback.has(target.hostname) && loopback.has(source.hostname) &&
      source.protocol === target.protocol && source.port === target.port;
  } catch {
    return false;
  }
}

// Development has no external database by default. Keep private data outside public assets.
function localDatabase() {
  const sqlite = process.getBuiltinModule('node:sqlite') as unknown as {
    DatabaseSync: new (path: string) => {
      exec(sql: string): void;
      prepare(sql: string): { all(...args: (string | number | null)[]): unknown[] };
      close(): void;
    };
  };
  const directory = join(process.cwd(), '.data');
  mkdirSync(directory, { recursive: true });
  const db = new sqlite.DatabaseSync(join(directory, 'startup-map.sqlite'));
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS startup_map_submissions (
      id TEXT PRIMARY KEY, company TEXT, website TEXT, area TEXT, description TEXT,
      contact_email TEXT, consent_version TEXT, status TEXT DEFAULT 'new',
      version INTEGER DEFAULT 1, latitude REAL, longitude REAL, reviewed_by TEXT,
      reviewed_at TEXT, published INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS startup_alerts (
      email TEXT PRIMARY KEY, preferences TEXT, confirmation TEXT, expires INTEGER,
      pending TEXT, unsubscribe TEXT UNIQUE, confirmed_at INTEGER, requested_at INTEGER,
      consent_version TEXT, last_day TEXT, lease INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS startup_alert_sent (
      email TEXT, job TEXT, PRIMARY KEY(email,job)
    );
  `);
  const columns = db.prepare('PRAGMA table_info(startup_map_submissions)').all() as {name:string}[];
  if (!columns.some(column => column.name === 'venture_details')) {
    db.exec("ALTER TABLE startup_map_submissions ADD COLUMN venture_details TEXT NOT NULL DEFAULT '{}'");
  }
  return db;
}

export async function startupQuery<T = Record<string, unknown>>(sql: string, args: (string | number | null)[] = []): Promise<T[]> {
  if (!local) { return query<T>(sql, args); }
  const db = localDatabase();
  try {
    const params: (string | number | null)[] = [];
    const statement = sql.replaceAll('::double precision', '').replaceAll('now()', 'CURRENT_TIMESTAMP')
      .replace(/\$(\d+)/g, (_, index) => {
        params.push(args[Number(index) - 1]);
        return '?';
      });
    return db.prepare(statement).all(...params) as T[];
  } finally {
    db.close();
  }
}
