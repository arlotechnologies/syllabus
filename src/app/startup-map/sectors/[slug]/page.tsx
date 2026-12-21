import type { Metadata } from 'next';
import { DirectoryCollection } from '@/components/startup-map/DirectoryPages';
import { directorySlug, directoryValue, sectors } from '@/components/startup-map/directory';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return sectors.map((value) => ({ slug: directorySlug(value) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = directoryValue(sectors, slug);
  return label ? { title: label + ' startup directory | Syllabus', alternates: { canonical: '/startup-map/sectors/' + directorySlug(label) } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <DirectoryCollection kind="sectors" slug={slug} />;
}
