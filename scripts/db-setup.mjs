#!/usr/bin/env node
/**
 * Sets up the Syllabus database on Neon: creates every table and index (safe to re-run) and prints
 * what is there. Reads DATABASE_URL from the environment, .env.local or .env, and never prints it.
 *
 *   npm run db:setup            create or update the tables
 *   npm run db:setup -- --sql   also rewrite db/schema.sql from the app's schema
 *   npm run db:setup -- --career-id   apply only the Career ID migration
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadEnv(file) {
  const full = path.join(root, file);
  if (!existsSync(full)) { return; }
  for (const line of readFileSync(full, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) { continue; }
    let value = m[2];
    if (/^(['"]).*\1$/.test(value)) { value = value.slice(1, -1); } else { value = value.replace(/\s+#.*$/, ''); }
    process.env[m[1]] = value;
  }
}
loadEnv('.env.local');
loadEnv('.env');

/** The statements in src/lib/server/schema.ts, so the app and this script never drift apart. */
function schemaStatements() {
  const source = readFileSync(path.join(root, 'src', 'lib', 'server', 'schema.ts'), 'utf8');
  const body = source.slice(source.indexOf('SCHEMA'));
  return [...body.matchAll(/`([^`]*)`/g)].map((m) => m[1].trim()).filter(Boolean);
}

const careerIdOnly = process.argv.includes('--career-id');
const statements = careerIdOnly ? [] : schemaStatements();
if (!careerIdOnly && process.argv.includes('--sql')) {
  mkdirSync(path.join(root, 'db'), { recursive: true });
  const text = '-- Syllabus database schema (generated from src/lib/server/schema.ts by `npm run db:setup -- --sql`).\n'
    + '-- Every statement is idempotent; the app also runs them on first use.\n\n'
    + statements.map((s) => s.replace(/;?\s*$/, ';')).join('\n\n') + '\n';
  writeFileSync(path.join(root, 'db', 'schema.sql'), text);
  console.log(`Wrote db/schema.sql (${statements.length} statements).`);
}

const MIGRATION_FILES = [
  'events-v2.sql',
  'test-arena.sql',
  'code-arena.sql',
  'career-id.sql',
  'syllabus-ai.sql',
  'startup-map-submissions.sql',
  'startup-map-alerts.sql',
];

function splitSqlStatements(sqlText) {
  const withoutComments = sqlText
    .split(/\r?\n/)
    .filter((line) => !/^\s*--/.test(line))
    .join('\n');
  return withoutComments
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Add it to .env.local in this folder (your Neon connection string), then run this again.');
  process.exit(1);
}

let host = 'your Neon database';
try { host = new URL(url).hostname; } catch { /* keep the generic name */ }

const sql = neon(url);
try {
  console.log(`Connecting to ${host} ...`);
  if (careerIdOnly) {
    const migration = splitSqlStatements(readFileSync(path.join(root, 'db', 'career-id.sql'), 'utf8'));
    await sql.transaction(migration.map(statement => sql.query(statement)));
    const [verified] = await sql.query(`SELECT count(*)::int AS total FROM student_career_directory`);
    console.log(`Career ID migration applied. Directory records: ${verified.total}.`);
    process.exit(0);
  }
  for (const statement of statements) { await sql.query(statement); }
  console.log(`Applied ${statements.length} core schema statements (src/lib/server/schema.ts).`);

  for (const file of MIGRATION_FILES) {
    const filePath = path.join(root, 'db', file);
    if (!existsSync(filePath)) { continue; }
    const fileStatements = splitSqlStatements(readFileSync(filePath, 'utf8'));
    for (const statement of fileStatements) { await sql.query(statement); }
    console.log(`Applied db/${file} (${fileStatements.length} statements).`);
  }

  const tables = [
    'users',
    'app_state',
    'applications',
    'saved_jobs',
    'notifications',
    'audit_log',
    'job_feed',
    'contact_submissions',
    'mentor_applications',
    'events_v2',
    'student_career_directory',
    'ai_conversations',
    'startup_map_submissions',
    'startup_alerts',
  ];
  for (const t of tables) {
    const [{ n }] = await sql.query(`SELECT count(*)::int AS n FROM ${t}`);
    console.log(`  ${t.padEnd(26)} ${n} row${n === 1 ? '' : 's'}`);
  }
  console.log('Database is ready.');
} catch (error) {
  // Driver errors can echo the connection string; print only the message with any URL removed.
  const message = (error instanceof Error ? error.message : String(error)).replace(/postgres(ql)?:\/\/\S+/gi, '[connection string]');
  console.error(`Setup failed: ${message}`);
  process.exit(1);
}
