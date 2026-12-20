import { completePrompt, createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const limited = createRateLimiter(20);

export async function POST(request: Request) {
  if (!(await requireSession())) { return fail('Sign in to use the AI explainer.', 401); }
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{ language?: string; code?: string; error?: string }>(request);
  if (!b || typeof b.code !== 'string' || typeof b.error !== 'string' || !b.error.trim()) { return fail('Send the code and the error.', 400); }
  const prompt = `A student ran this ${String(b.language ?? 'program').slice(0, 30)} code and got an error. Explain in plain words what went wrong and show the corrected lines. Be brief (under 120 words). Do not repeat the whole program.
CODE:
${b.code.slice(0, 6000)}
ERROR:
${b.error.slice(0, 2000)}`;
  try {
    const result = await completePrompt({ prompt, temperature: 0.2 });
    if (!result.ok) { return fail(result.error, 502); }
    return json({ text: result.text.slice(0, 2500), model: result.model });
  } catch {
    return fail('The AI helper is not running.', 502);
  }
}
