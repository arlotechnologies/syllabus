import { DEFAULT_URL } from '@/utils/generateMetaData';

export function careerIdPublicUrl(username: string, developmentOrigin?: string) {
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origin = (process.env.NODE_ENV === 'development' && developmentOrigin)
    || process.env.NEXT_PUBLIC_SITE_URL
    || (vercelDomain ? 'https://' + vercelDomain : DEFAULT_URL);
  return new URL('/in/' + encodeURIComponent(username), origin).href;
}
