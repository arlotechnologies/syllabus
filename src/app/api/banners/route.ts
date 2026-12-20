import { DEFAULT_BANNERS, type BannerPlacement, type BannerSlide, type BannerStatus } from '@/lib/bannerStudio';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(30);

const g = globalThis as unknown as { __sylBanners?: BannerSlide[] };
function store(): BannerSlide[] {
  if (!g.__sylBanners) {
    g.__sylBanners = DEFAULT_BANNERS.map((b) => ({ ...b }));
  }
  return g.__sylBanners;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const placement = searchParams.get('placement');
  const includeAll = searchParams.get('all') === 'true';

  const banners = store()
    .filter((b) => {
      if (placement && b.placement !== placement) { return false; }
      if (!includeAll && b.status !== 'published') { return false; }
      return true;
    })
    .sort((a, b) => a.order - b.order);

  return json({ success: true, banners });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests.', 429); }
  const session = await requireSession();
  if (process.env.NODE_ENV === 'production' && session?.role !== 'admin') {
    return fail('Only admins can create banners.', 403);
  }
  const b = await readJson<Partial<BannerSlide>>(request);
  if (!b?.headline?.trim() || !b?.ctaPrimaryLabel?.trim() || !b?.ctaPrimaryHref?.trim()) {
    return fail('Headline and primary CTA are required.', 400);
  }
  const slide: BannerSlide = {
    id: `bn-${Date.now().toString(36)}`,
    title: (b.title || b.headline).slice(0, 80),
    headline: b.headline.trim().slice(0, 140),
    description: (b.description ?? '').trim().slice(0, 260),
    ctaPrimaryLabel: b.ctaPrimaryLabel.trim().slice(0, 40),
    ctaPrimaryHref: b.ctaPrimaryHref.trim().slice(0, 200),
    ctaSecondaryLabel: b.ctaSecondaryLabel?.trim().slice(0, 40) || undefined,
    ctaSecondaryHref: b.ctaSecondaryHref?.trim().slice(0, 200) || undefined,
    placement: (['internships', 'events', 'mentorship', 'homepage'].includes(String(b.placement)) ? b.placement : 'internships') as BannerPlacement,
    gradient: b.gradient?.trim() || 'from-[#075E63] via-[#0D9488] to-[#0f172a]',
    order: Number(b.order) || store().length + 1,
    status: (['draft', 'published', 'scheduled', 'archived'].includes(String(b.status)) ? b.status : 'published') as BannerStatus,
    badge: b.badge?.trim().slice(0, 40) || undefined,
    clicks: 0,
  };
  store().push(slide);
  return json({ success: true, banner: slide });
}

export async function PATCH(request: Request) {
  if (limited(request)) { return fail('Too many requests.', 429); }
  const b = await readJson<{ id?: string; status?: BannerStatus; click?: boolean }>(request);
  if (!b?.id) { return fail('Banner id required.', 400); }
  const found = store().find((x) => x.id === b.id);
  if (!found) { return fail('Banner not found.', 404); }
  if (b.click) {
    found.clicks += 1;
    return json({ success: true, banner: found });
  }
  const session = await requireSession();
  if (process.env.NODE_ENV === 'production' && session?.role !== 'admin') {
    return fail('Only admins can update banners.', 403);
  }
  if (b.status && ['draft', 'published', 'scheduled', 'archived'].includes(b.status)) {
    found.status = b.status;
  }
  return json({ success: true, banner: found });
}

export async function DELETE(request: Request) {
  const session = await requireSession();
  if (process.env.NODE_ENV === 'production' && session?.role !== 'admin') {
    return fail('Only admins can delete banners.', 403);
  }
  const id = new URL(request.url).searchParams.get('id');
  if (!id) { return fail('Banner id required.', 400); }
  const arr = store();
  const idx = arr.findIndex((x) => x.id === id);
  if (idx < 0) { return fail('Banner not found.', 404); }
  arr.splice(idx, 1);
  return json({ success: true });
}
