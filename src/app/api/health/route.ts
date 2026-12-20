import { AI_CONFIG } from '@/lib/server/ai';
import { arloConfigured } from '@/lib/server/arlo';
import { dbReady } from '@/lib/server/db';
import { json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await dbReady();
  return json({
    ok: true,
    services: {
      db,
      auth: arloConfigured,
      ai: Boolean(AI_CONFIG.baseUrl),
    },
    timestamp: new Date().toISOString(),
  });
}
