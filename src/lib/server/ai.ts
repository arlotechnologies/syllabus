/**
 * Shared server-side AI configuration, completion helper, and rate limiter.
 * Supports any OpenAI-compatible endpoint (AI_BASE_URL, AI_API_KEY, AI_MODEL)
 * as well as local Ollama (OLLAMA_URL, OLLAMA_MODEL).
 */

export const AI_CONFIG = {
  ollamaUrl: (process.env.OLLAMA_URL ?? 'http://localhost:11434').replace(/\/+$/, ''),
  ollamaModel: process.env.OLLAMA_MODEL ?? 'llama3.2',
  ollamaVisionModel: process.env.OLLAMA_VISION_MODEL ?? 'llama3.2-vision',
  baseUrl: (process.env.AI_BASE_URL ?? '').replace(/\/+$/, ''),
  apiKey: process.env.AI_API_KEY ?? '',
  remoteModel: process.env.AI_MODEL ?? '',
};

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

/** Non-streaming single-prompt completion across OpenAI-compatible or Ollama backends. */
export async function completePrompt(opts: {
  prompt: string;
  temperature?: number;
  jsonMode?: boolean;
  timeoutMs?: number;
}): Promise<{ ok: true; text: string; model: string } | { ok: false; error: string }> {
  const { prompt, temperature = 0.3, jsonMode = false, timeoutMs = 50_000 } = opts;

  if (AI_CONFIG.baseUrl) {
    const model = AI_CONFIG.remoteModel || 'gpt-4o-mini';
    const res = await fetch(`${AI_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'Content-Type': 'application/json',
        ...(AI_CONFIG.apiKey ? { Authorization: `Bearer ${AI_CONFIG.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        stream: false,
        temperature,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) { return { ok: false, error: `The AI service answered ${res.status}.` }; }
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) { return { ok: false, error: 'The model gave no answer.' }; }
    return { ok: true, text, model };
  }

  const res = await fetch(`${AI_CONFIG.ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model: AI_CONFIG.ollamaModel,
      stream: false,
      ...(jsonMode ? { format: 'json' } : {}),
      options: { temperature },
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) { return { ok: false, error: `The model server answered ${res.status}.` }; }
  const data = (await res.json()) as { message?: { content?: string } };
  const text = data.message?.content?.trim();
  if (!text) { return { ok: false, error: 'The model gave no answer.' }; }
  return { ok: true, text, model: AI_CONFIG.ollamaModel };
}
