import { AI_CONFIG } from '@/lib/server/ai';
import { arloConfigured } from '@/lib/server/arlo';
import { dbReady } from '@/lib/server/db';
import { activeEmailProvider } from '@/lib/server/email';
import { json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await dbReady();
  const email = activeEmailProvider();
  return json({
    ok: true,
    services: {
      db,
      auth: arloConfigured,
      ai: Boolean(AI_CONFIG.baseUrl),
      email,
    },
    timestamp: new Date().toISOString(),
  });
}
