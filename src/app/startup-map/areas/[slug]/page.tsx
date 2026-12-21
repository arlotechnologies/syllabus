import type { Metadata } from 'next';
import { DirectoryCollection } from '@/components/startup-map/DirectoryPages';
import { directorySlug, directoryValue, neighbourhoods } from '@/components/startup-map/directory';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return neighbourhoods.map((value) => ({ slug: directorySlug(value) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = directoryValue(neighbourhoods, slug);
  return label ? { title: label + ' startup directory | Syllabus', alternates: { canonical: '/startup-map/areas/' + directorySlug(label) } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <DirectoryCollection kind="areas" slug={slug} />;
}
