import { dbReady, query } from '@/lib/server/db';
import { json } from '@/lib/server/http';
import { suggestUsernames, validateUsername } from '@/lib/username';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get('username') ?? url.searchParams.get('name') ?? '';
  const check = validateUsername(raw);

  if (!check.valid) {
    return json({
      ok: true,
      available: false,
      normalized: check.normalized,
      reason: check.error,
      suggestions: suggestUsernames(raw || 'syllabus-user', new Set()),
    });
  }

  const taken = new Set<string>();
  if (await dbReady()) {
    try {
      const rows = await query<{ username: string }>(
        `SELECT LOWER(username) AS username FROM student_profiles WHERE username IS NOT NULL AND LOWER(username) LIKE $1 LIMIT 50`,
        [`${check.normalized}%`]
      );
      for (const r of rows) {
        if (r.username) { taken.add(r.username); }
      }
    } catch {
      // Table may not be migrated yet; return format-valid availability check
    }
  }

  const available = !taken.has(check.normalized);
  return json({
    ok: true,
    available,
    normalized: check.normalized,
    reason: available ? undefined : `"${check.normalized}" is already taken.`,
    suggestions: available ? [] : suggestUsernames(check.normalized, taken),
  });
}
