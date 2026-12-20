import { isValidKey } from '@/lib/roles';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, withDb } from '@/lib/server/http';
import { readDocs, writeDoc } from '@/lib/server/stateStore';

export const dynamic = 'force-dynamic';

const writeLimited = createRateLimiter(60);

/** GET /api/state?keys=a,b — the caller's copies of these page documents. */
export async function GET(request: Request) {
  const keys = (new URL(request.url).searchParams.get('keys') ?? '').split(',').map((k) => k.trim()).filter(Boolean);
  if (!keys.length || keys.length > 50 || !keys.every(isValidKey)) { return fail('Give 1 to 50 valid keys.', 400); }
  return withDb(async (caller) => json({ mode: 'db', caller: caller.kind, values: await readDocs(caller, keys) }));
}

/** PUT /api/state { key, value, baseVersion } — save one document. 409 returns the current copy. */
export async function PUT(request: Request) {
  if (writeLimited(request)) { return fail('Too many state updates. Wait a minute.', 429); }
  const body = await readJson<{ key?: string; value?: unknown; baseVersion?: number }>(request);
  if (!body?.key || !isValidKey(body.key) || body.value === undefined || !Number.isInteger(body.baseVersion) || (body.baseVersion as number) < 0) {
    return fail('Send key, value and baseVersion.', 400);
  }
  const { key, value, baseVersion } = body as { key: string; value: unknown; baseVersion: number };
  return withDb(async (caller) => {
    const result = await writeDoc(caller, key, value, baseVersion);
    return result.ok ? json({ version: result.version }) : json({ error: result.error, current: result.current ?? null }, result.status);
  });
}
