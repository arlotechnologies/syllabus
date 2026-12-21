import { directorySlug, neighbourhoods, sectors, startups } from '@/components/startup-map/directory';
import { jobCollections } from '@/components/startup-map/job-types';
import { DEFAULT_URL } from '@/utils/generateMetaData';
import getMarkDownData from '@/utils/getMarkDownData';
import type { MetadataRoute } from 'next';

const BASE_URL = DEFAULT_URL.replace(/\/$/, '');

const STATIC_ROUTES = [
  '/',
  '/blog',
  '/ai',
  '/ai-resume-builder',
  '/ats-checker',
  '/career-id',
  '/compiler',
  '/courses',
  '/daily-challenge',
  '/events',
  '/hiring-simulator',
  '/internships',
  '/jobs',
  '/mentors',
  '/mock-interview',
  '/mock-tests',
  '/organizations',
  '/services',
  '/skill-gap-analyzer',
  '/students',
  '/documentation',
  '/tutorial',
  '/team',
  '/about',
  '/features',
  '/pricing',
  '/faq',
  '/contact-us',
  '/startup-map',
  '/startup-map/discover',
  '/startup-map/jobs',
  '/startup-map/ecosystem',
  '/startup-map/stats',
  '/startup-map/faq',
  '/startup-map/about',
  '/startup-map/submit',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getMarkDownData<{ slug: string; content: string; isoDate?: string; [key: string]: unknown }>(
    'src/data/blogs',
  );
  const services = getMarkDownData<{ slug: string; content: string; [key: string]: unknown }>('src/data/services');
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route === '/' ? '' : route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/blog' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : route === '/blog' ? 0.9 : 0.7,
  }));

  const blogEntries: MetadataRoute.Sitemap = blogs.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: post.isoDate ? new Date(post.isoDate) : now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const serviceEntries: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${BASE_URL}/services/${service.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const startupEntries = [
    ...startups.map((company) => '/startup-map/' + company.slug),
    ...neighbourhoods.map((label) => '/startup-map/areas/' + directorySlug(label)),
    ...sectors.map((label) => '/startup-map/sectors/' + directorySlug(label)),
    ...Object.keys(jobCollections).map((slug) => '/startup-map/jobs/category/' + slug),
  ].map((pathname) => ({ url: BASE_URL + pathname }));

  return [...staticEntries, ...blogEntries, ...serviceEntries, ...startupEntries];
}
