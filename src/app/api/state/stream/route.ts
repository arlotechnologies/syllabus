import { subscribe } from '@/lib/server/bus';
import { dbReady } from '@/lib/server/db';
import { currentCaller, offline } from '@/lib/server/http';
import { streamFilter } from '@/lib/server/stateStore';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** GET /api/state/stream — server-sent events with every change the caller is allowed to see. */
export async function GET(request: Request) {
  if (!(await dbReady())) { return offline(); }
  const caller = await currentCaller();
  const allowed = streamFilter(caller);
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => { try { controller.enqueue(encoder.encode(text)); } catch { cleanup(); } };
      send('retry: 2000\n: connected\n\n');
      const unsubscribe = subscribe((change) => {
        if (!allowed(change)) { return; }
        send(`data: ${JSON.stringify({ key: change.key, version: change.version, value: change.value, by: change.by })}\n\n`);
      });
      const ping = setInterval(() => send(': ping\n\n'), 25_000);
      cleanup = () => {
        clearInterval(ping);
        unsubscribe();
        try { controller.close(); } catch { /* already closed */ }
        cleanup = () => {};
      };
      request.signal.addEventListener('abort', () => cleanup());
    },
    cancel() { cleanup(); },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' },
  });
}
