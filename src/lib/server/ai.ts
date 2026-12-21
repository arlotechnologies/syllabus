import { isSarvamConfigured, requestSarvamStream, SARVAM_CONFIG, toVisibleTextStream } from '@/features/syllabus-ai/providers/sarvam';

/** Extract the most trustworthy client IP header available (Vercel header first). */
export function clientIp(request: Request): string {
  const vercelIp = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelIp) { return vercelIp; }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) { return realIp; }
  const fwd = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return fwd || 'local';
}

/** Create a sliding-window per-IP rate limiter (60s window) with bounded LRU eviction. */
export function createRateLimiter(maxPerMinute: number) {
  const hits = new Map<string, number[]>();
  return (request: Request): boolean => {
    const ip = clientIp(request);
    const now = Date.now();
    const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
    list.push(now);
    hits.delete(ip);
    hits.set(ip, list);
    while (hits.size > 5000) {
      const oldest = hits.keys().next().value;
      if (oldest === undefined) { break; }
      hits.delete(oldest);
    }
    return list.length > maxPerMinute;
  };
}

/** Reuse the chat provider for server-side interview feedback and code explanations. */
export async function completePrompt(opts: {
  prompt: string;
  temperature?: number;
  jsonMode?: boolean;
  timeoutMs?: number;
}): Promise<{ ok: true; text: string; model: string } | { ok: false; error: string }> {
  if (!isSarvamConfigured()) {
    return { ok: false, error: 'AI assistance is not configured.' };
  }
  const model = SARVAM_CONFIG.advancedModel;
  const response = await requestSarvamStream({
    model,
    messages: [{ role: 'user', content: opts.prompt }],
    temperature: opts.temperature ?? 0.3,
    signal: AbortSignal.timeout(opts.timeoutMs ?? 50_000),
  });
  if (!response.ok || !response.body) {
    return { ok: false, error: 'AI assistance is temporarily unavailable.' };
  }
  const answer = (await new Response(toVisibleTextStream(response.body)).text()).trim();
  const text = opts.jsonMode ? answer.replace(/^```(?:json)?\s*|\s*```$/gi, '') : answer;
  if (!text) { return { ok: false, error: 'The model gave no answer.' }; }
  return { ok: true, text, model };
}
