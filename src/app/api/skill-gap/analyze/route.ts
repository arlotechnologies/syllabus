import { analyzeSkillGap, type CompetencyLevel } from '@/lib/skillIntelligence';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(25);

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{
    roleId?: string;
    resumeText?: string;
    dailyHours?: number;
    assessedLevels?: Record<string, CompetencyLevel>;
  }>(request);

  if (!b?.roleId) { return fail('Select a target career role.', 400); }
  const result = analyzeSkillGap({
    roleId: b.roleId,
    resumeText: String(b.resumeText ?? '').slice(0, 40_000),
    dailyHours: Number(b.dailyHours) || 1.5,
    assessedLevels: b.assessedLevels,
  });
  return json({ success: true, analysis: result });
}
