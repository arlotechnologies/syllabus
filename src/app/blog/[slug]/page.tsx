import BlogContent from '@/components/blog-details/BlogContent';
import CTAV1 from '@/components/shared/cta/CTAV1';
import type { IBlogFaq } from '@/interface';
import { DEFAULT_URL, generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import getMarkDownContent from '@/utils/getMarkDownContent';
import getMarkDownData from '@/utils/getMarkDownData';
import { Metadata } from 'next';

const BASE_URL = DEFAULT_URL.replace(/\/$/, '');

export async function generateStaticParams() {
  const blogs = getMarkDownData('src/data/blogs');
  return blogs.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const blog = getMarkDownContent('src/data/blogs/', slug);
  const title = (blog.data.title as string) || 'Blog Article';
  const description = (blog.data.description as string) || 'Career and coding guides from Syllabus India.';
  const canonicalUrl = `${BASE_URL}/blog/${slug}`;
  const thumbnail = (blog.data.thumbnail as string) || undefined;
  const imageUrl = thumbnail ? `${BASE_URL}${encodeURI(thumbnail)}` : undefined;
  const keywords = Array.isArray(blog.data.keywords) ? (blog.data.keywords as string[]) : undefined;
  const isoDate = (blog.data.isoDate as string) || undefined;

  const base = buildMetadata(`${title} | Syllabus India`, description, canonicalUrl, imageUrl);
  return {
    ...base,
    keywords,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: isoDate,
      authors: [(blog.data.author as string) || 'Syllabus India Editorial Team'],
    },
  };
}

const page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const blogContent = getMarkDownContent('src/data/blogs/', slug);
  const title = (blogContent.data.title as string) || 'Blog Article';
  const description = (blogContent.data.description as string) || '';
  const author = (blogContent.data.author as string) || 'Syllabus India Editorial Team';
  const isoDate = (blogContent.data.isoDate as string) || '2026-12-20';
  const thumbnail = (blogContent.data.thumbnail as string) || '';
  const canonicalUrl = `${BASE_URL}/blog/${slug}`;
  const faqs = Array.isArray(blogContent.data.faqs) ? (blogContent.data.faqs as IBlogFaq[]) : [];

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      image: thumbnail ? `${BASE_URL}${encodeURI(thumbnail)}` : undefined,
      datePublished: isoDate,
      dateModified: isoDate,
      author: {
        '@type': 'Organization',
        name: author,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Syllabus India',
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/images/syllabus-icon-192.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: title, item: canonicalUrl },
      ],
    },
  ];

  if (faqs.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return (
    <main className="bg-background-3 dark:bg-background-7">
      {jsonLd.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      ))}
      <BlogContent blog={blogContent} />
      <CTAV1
        className="dark:bg-background-7 bg-white"
        badgeClass="!badge-yellow-v2"
        badgeText="Syllabus India"
        ctaHeading="Turn reading into real placement readiness"
        description="Practise code in the browser, check your ATS resume score, and prepare for technical and HR rounds inside Syllabus."
        ctaBtnText="Get started free"
      />
    </main>
  );
};

export default page;
