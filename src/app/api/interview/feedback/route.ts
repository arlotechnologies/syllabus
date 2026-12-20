import { AI_CONFIG, completePrompt, createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const limited = createRateLimiter(30);

/** Is the model server reachable, and is the model installed? */
export async function GET() {
  if (AI_CONFIG.baseUrl) {
    return json({ available: true, model: AI_CONFIG.remoteModel || 'gpt-4o-mini', reason: '' });
  }
  try {
    const res = await fetch(`${AI_CONFIG.ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) { return json({ available: false, model: AI_CONFIG.ollamaModel }); }
    const { models } = (await res.json()) as { models?: { name: string }[] };
    const installed = (models ?? []).some((m) => m.name === AI_CONFIG.ollamaModel || m.name.startsWith(`${AI_CONFIG.ollamaModel}:`));
    return json({ available: installed, model: AI_CONFIG.ollamaModel, reason: installed ? '' : `Run: ollama pull ${AI_CONFIG.ollamaModel}` });
  } catch {
    return json({ available: false, model: AI_CONFIG.ollamaModel, reason: 'Ollama is not running.' });
  }
}

const strs = (v: unknown, max = 4) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 240)).slice(0, max) : []);

export async function POST(request: Request) {
  if (!(await requireSession())) { return fail('Sign in to use the AI interview coach.', 401); }
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{ question?: string; answer?: string; role?: string; keywords?: string[] }>(request);
  if (!b || typeof b.question !== 'string' || typeof b.answer !== 'string' || b.answer.trim().length < 5) { return fail('Send a question and an answer.', 400); }
  const question = b.question.slice(0, 500); const answer = b.answer.slice(0, 4000); const role = (b.role ?? 'software').slice(0, 80);
  const prompt = `You are a strict but kind interviewer for a ${role} role at a campus placement. Judge the candidate's answer.
Question: ${question}
Key ideas a good answer mentions: ${(b.keywords ?? []).slice(0, 10).join(', ') || 'none given'}
Candidate answer: """${answer}"""
Reply with ONLY JSON: {"score": number 0-100, "strengths": [up to 3 short strings], "improvements": [up to 3 short, specific strings], "followUp": "one natural follow-up question"}`;
  try {
    const result = await completePrompt({ prompt, temperature: 0.3, jsonMode: true });
    if (!result.ok) { return fail(result.error, 502); }
    const parsed = JSON.parse(result.text) as { score?: unknown; strengths?: unknown; improvements?: unknown; followUp?: unknown };
    const score = typeof parsed.score === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.score))) : undefined;
    return json({ score, strengths: strs(parsed.strengths), improvements: strs(parsed.improvements), followUp: typeof parsed.followUp === 'string' ? parsed.followUp.slice(0, 300) : undefined, model: result.model });
  } catch {
    return fail('The AI coach did not answer. Using built-in scoring.', 502);
  }
}
