import QRCode from '@/lib/vendor/qrcode';
import { getPublicStudentProfile } from '@/lib/server/careerIdStore';
import { careerIdPublicUrl } from '@/lib/server/careerIdUrl';

export const dynamic = 'force-dynamic';

function xml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char] ?? char);
}

function shorten(value: string, max: number) {
  const letters = Array.from(value);
  return xml(letters.length > max ? letters.slice(0, max - 1).join('') + '…' : value);
}

export async function GET(request: Request, context: { params: Promise<{ username: string }> }) {
  const {username} = await context.params;
  const profile = await getPublicStudentProfile(username);
  if (!profile) {return new Response('Public Career ID not found', {status: 404, headers: {'Cache-Control': 'no-store'}});}

  const requestUrl = new URL(request.url);
  const publicUrl = careerIdPublicUrl(profile.username, requestUrl.origin);
  const qr = QRCode(0, 'M');
  qr.addData(publicUrl);
  qr.make();
  const size = qr.getModuleCount();
  const step = 180 / (size + 8);
  const path: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.isDark(y,x)) {path.push('M' + x + ' ' + y + 'h1v1h-1z');}
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="790" height="390" viewBox="0 0 790 390" role="img" aria-labelledby="title">
    <title id="title">Syllabus Career ID for ${xml(profile.fullName)}</title>
    <defs><linearGradient id="cover"><stop stop-color="#111b32"/><stop offset="1" stop-color="#263763"/></linearGradient></defs>
    <rect width="790" height="390" rx="28" fill="url(#cover)"/>
    <rect x="29" y="29" width="732" height="332" rx="21" fill="none" stroke="#7282ad" stroke-opacity=".55"/>
    <text x="56" y="90" font-family="sans-serif" font-weight="700" font-size="24" fill="#d9e5ff">Syllabus Career ID</text>
    <text x="56" y="149" font-family="sans-serif" font-weight="700" font-size="32" fill="#fff">${shorten(profile.fullName, 29)}</text>
    <text x="56" y="183" font-family="sans-serif" font-size="19" fill="#dbe5ff">${shorten(profile.headline, 41)}</text>
    <text x="56" y="215" font-family="sans-serif" font-size="17" fill="#c6d2f1">${shorten(profile.education[0]?.institution || profile.experiences[0]?.organization || '', 45)}</text>
    <text x="56" y="284" font-family="monospace" font-size="17" fill="#dce6ff">${xml(profile.careerId)}</text>
    <text x="56" y="313" font-family="sans-serif" font-size="16" fill="#c6d2f1">@${xml(profile.username)}</text>
    <rect x="540" y="100" width="180" height="180" rx="12" fill="white"/>
    <g transform="translate(${540+step*4} ${100+step*4}) scale(${step})"><path d="${path.join('')}" fill="#0e1628" shape-rendering="crispEdges"/></g>
    <text x="630" y="316" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#eaf0ff">Scan to view profile</text>
  </svg>`;
  const headers = new Headers({'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; sandbox"});
  if (requestUrl.searchParams.has('download')) {headers.set('Content-Disposition', 'attachment; filename="syllabus-career-id.svg"');}
  return new Response(svg, {headers});
}
