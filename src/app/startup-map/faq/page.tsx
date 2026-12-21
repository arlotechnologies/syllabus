import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionHeading } from '@/components/startup-map/DirectoryPages';

export const metadata: Metadata = { title: 'Startup Map FAQ | Syllabus', alternates: { canonical: '/startup-map/faq' } };

export default function Page() {
  const questions = [
    ['What does a map pin represent?', 'A pin marks a neighbourhood where the directory places a company. Several companies can share one approximate pin.'],
    ['How do I know which teams are hiring?', 'Hiring now includes Hyderabad roles from connected employer boards. Companies without a connected board may list openings on their own careers pages.'],
    ['Where do I apply?', 'Each Apply link opens the original employer job listing or application form.'],
    ['Can I browse without an account?', 'Yes. The map, public profiles and jobs can be browsed without a Syllabus account. Company bookmarks are saved in this browser.'],
  ];
  return <>
    <SectionHeading label="Help" title="Startup Map FAQ">Answers about coverage, map pins and applying to employers.</SectionHeading>
    <div className="startup-content">
      {questions.map(([question, answer]) => <details className="startup-content-card startup-question" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      <section className="startup-content-card"><h2>Need a correction?</h2><p>Use <Link href="/startup-map/submit">List a startup</Link> to share a source for a missing or outdated company listing.</p></section>
    </div>
  </>;
}
