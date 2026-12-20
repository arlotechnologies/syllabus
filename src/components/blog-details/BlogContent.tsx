import type { IBlogFaq } from '@/interface';
import matter from 'gray-matter';
import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import RevealAnimation from '../animation/RevealAnimation';
import Comment from './Comment';
import ShareLink from './ShareLink';

const QUICK_LINKS = [
  { href: '/compiler', label: 'Online Compiler' },
  { href: '/courses', label: 'Courses' },
  { href: '/ai-resume-builder', label: 'Resume Builder' },
  { href: '/ats-checker', label: 'ATS Checker' },
  { href: '/mock-interview', label: 'AI Mock Interview' },
  { href: '/internships', label: 'Internships' },
];

const BlogContent = ({ blog }: { blog: matter.GrayMatterFile<string> }) => {
  const author = (blog.data.author as string) || 'Syllabus India Editorial Team';
  const title = (blog.data.title as string) || 'Syllabus Blog Article';
  const tag = (blog.data.tag as string) || 'Career Development';
  const keywords = Array.isArray(blog.data.keywords) ? (blog.data.keywords as string[]) : [];
  const faqs = Array.isArray(blog.data.faqs) ? (blog.data.faqs as IBlogFaq[]) : [];

  return (
    <section className="pt-32 pb-14 sm:pt-36 md:pt-42 md:pb-16 lg:pb-[88px] xl:pt-[180px] xl:pb-[200px]">
      <div className="main-container">
        <div className="mx-auto max-w-[1209px] space-y-4">
          <nav aria-label="Breadcrumb" className="text-tagline-2 text-secondary/60 dark:text-accent/60 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-[#2563eb]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-[#2563eb]">
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-secondary dark:text-accent line-clamp-1">{title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-cyan">{tag}</span>
          </div>
          <RevealAnimation delay={0.1}>
            <h1 className="text-heading-4 md:text-heading-2 max-w-[920px]">{title}</h1>
          </RevealAnimation>
          {blog.data.description && (
            <p className="text-tagline-1 text-secondary/75 dark:text-accent/75 max-w-[820px]">
              {blog.data.description as string}
            </p>
          )}
          <div className="flex items-center gap-3 pt-1">
            <RevealAnimation delay={0.2}>
              <figure className="size-12 overflow-hidden rounded-full bg-[#ECEAED]">
                <Image
                  src={(blog.data.authorImage as string | StaticImageData) || '/images/syllabus-icon-192.png'}
                  className="h-full w-full object-cover object-center"
                  alt={author}
                  width={48}
                  height={48}
                  loading="lazy"
                />
              </figure>
            </RevealAnimation>
            <div>
              <RevealAnimation delay={0.3}>
                <p className="text-tagline-1 font-medium text-secondary dark:text-accent">{author}</p>
              </RevealAnimation>
              <RevealAnimation delay={0.4}>
                <div className="text-tagline-2 text-secondary/60 dark:text-accent/60 flex items-center gap-2 font-normal">
                  <time dateTime={(blog.data.isoDate as string) || (blog.data.publishDate as string)}>
                    {blog.data.publishDate as string}
                  </time>
                  <span aria-hidden="true">•</span>
                  <span>{blog.data.readTime as string}</span>
                </div>
              </RevealAnimation>
            </div>
          </div>
        </div>
        <RevealAnimation delay={0.4}>
          <figure className="mx-auto my-10 max-w-[1209px] overflow-hidden rounded-lg md:my-[60px] md:rounded-4xl">
            <Image
              src={blog.data.thumbnail as string | StaticImageData}
              className="aspect-[1200/630] h-auto w-full object-cover object-center"
              alt={(blog.data.thumbnailAlt as string) || title}
              width={1200}
              height={630}
            />
          </figure>
        </RevealAnimation>

        {/* Blog details-body */}
        <RevealAnimation delay={0.5}>
          <article className="details-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[[rehypeSlug]]}
              components={{
                table: ({ children }) => (
                  <div className="my-6 overflow-x-auto">
                    <table className="my-0 min-w-[480px]">{children}</table>
                  </div>
                ),
              }}>
              {blog.content}
            </ReactMarkdown>
          </article>
        </RevealAnimation>

        {/* Internal resources */}
        <div className="mx-auto mt-12 max-w-[950px] rounded-2xl border border-stroke-4 bg-white p-6 dark:border-stroke-7 dark:bg-background-6">
          <h3 className="text-heading-6 text-secondary dark:text-accent mb-3 font-medium">
            Practice on Syllabus India
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-blue-200 bg-blue-50/70 px-4 py-1.5 text-sm font-medium text-[#1d4ed8] transition-colors hover:bg-[#2563eb] hover:text-white dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                {item.label}
              </Link>
            ))}
          </div>
          {keywords.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stroke-4/70 pt-4 dark:border-stroke-7/70">
              <span className="text-tagline-3 font-medium text-secondary/60 dark:text-accent/60">Topics:</span>
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs text-secondary/75 dark:bg-background-7 dark:text-accent/75">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Frequently Asked Questions */}
        {faqs.length > 0 && (
          <section aria-labelledby="article-faq-heading" className="mx-auto mt-10 max-w-[950px] space-y-4">
            <h2 id="article-faq-heading" className="text-heading-4 text-secondary dark:text-accent font-medium">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-stroke-4 bg-white p-5 dark:border-stroke-7 dark:bg-background-6">
                  <summary className="text-tagline-1 cursor-pointer list-none font-medium text-secondary dark:text-accent">
                    {item.question}
                  </summary>
                  <p className="text-tagline-2 mt-2.5 leading-relaxed text-secondary/75 dark:text-accent/75">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* details-footer */}
        <ShareLink />
        <Comment />
      </div>
    </section>
  );
};

export default BlogContent;
