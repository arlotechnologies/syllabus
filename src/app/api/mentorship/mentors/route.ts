import { fail, json } from '@/lib/server/http';
import { listPublicMentors } from '@/lib/server/mentorshipStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') ?? '').trim().toLowerCase();
    const category = searchParams.get('category') ?? 'All';
    const price = searchParams.get('price') ?? 'all';
    const industry = searchParams.get('industry') ?? 'all';
    const language = searchParams.get('language') ?? 'all';
    const exp = searchParams.get('experience') ?? 'all';
    const avail = searchParams.get('availability') ?? 'all';
    const sort = searchParams.get('sort') ?? 'recommended';

    const all = await listPublicMentors();
    const mentors = all.filter((m) => {
      if (category !== 'All' && !m.categories.includes(category as never)) { return false; }
      if (industry !== 'all' && m.industry.toLowerCase() !== industry.toLowerCase()) { return false; }
      if (language !== 'all' && !m.languages.some((l) => l.toLowerCase() === language.toLowerCase())) { return false; }
      if (exp !== 'all' && m.experienceBand !== exp) { return false; }
      if (avail !== 'all' && m.availabilityBucket !== avail) { return false; }
      const minPrice = Math.min(...m.services.map((s) => s.priceMinor));
      if (price === 'free' && minPrice > 0) { return false; }
      if (price === 'paid' && minPrice === 0) { return false; }
      if (price === 'under500' && minPrice > 50000) { return false; }
      if (!q) { return true; }
      return `${m.name} ${m.headline} ${m.designation} ${m.organization} ${m.industry} ${m.expertise.join(' ')}`.toLowerCase().includes(q);
    });

    if (sort === 'price_asc') {
      mentors.sort((a, b) => Math.min(...a.services.map((s) => s.priceMinor)) - Math.min(...b.services.map((s) => s.priceMinor)));
    } else if (sort === 'rating') {
      mentors.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (sort === 'experience') {
      mentors.sort((a, b) => b.yearsExperience - a.yearsExperience);
    } else {
      mentors.sort((a, b) => b.completedSessions - a.completedSessions || b.rating - a.rating);
    }

    return json({ success: true, mentors, total: mentors.length });
  } catch {
    return fail('Could not load mentors.', 500);
  }
}
