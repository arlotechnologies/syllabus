import BlogShowcase from '@/components/blog/BlogShowcase';
import FeaturedBlog from '@/components/blog/FeaturedBlog';
import CTAV1 from '@/components/shared/cta/CTAV1';
import { DEFAULT_URL, generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = buildMetadata(
  'Blog | Campus Placements, Coding & Career Guides — Syllabus India',
  'Explore 20 practical guides for Indian college students covering campus placements, DSA, online compilers, internships, ATS resumes, interviews, AI, cloud, and cybersecurity.',
  `${DEFAULT_URL.replace(/\/$/, '')}/blog`,
);

const page = () => {
  return (
    <main className="bg-background-4 dark:bg-background-9">
      <FeaturedBlog />
      <BlogShowcase />
      <CTAV1
        className="dark:bg-background-7 bg-white"
        badgeClass="!badge-yellow-v2"
        badgeText="Syllabus India"
        ctaHeading="Start preparing smarter for your next opportunity"
        description="Write code online, check your resume ATS score, apply to internships, and rehearse mock interviews all in one place."
        ctaBtnText="Get started free"
      />
    </main>
  );
};

export default page;
