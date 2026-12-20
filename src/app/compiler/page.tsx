import CompilerWorkbench from '@/components/compiler/CompilerWorkbench';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Code2, Cpu, Play, Sparkles } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Online compiler | Syllabus',
  description: 'Write, run and debug code in more than 35 languages. Python and JavaScript run in your browser; everything else runs on an open-source code engine.',
};

const HIGHLIGHTS = [
  { icon: Code2, label: '35+ Languages' },
  { icon: Cpu, label: 'In-browser Python & JS' },
  { icon: Play, label: 'Test case runner' },
  { icon: Sparkles, label: 'AI error explain' },
];

const CompilerPage = () => (
  <main className="relative overflow-hidden bg-gradient-to-b from-[#eff6ff] via-[#f8fafc] to-white pt-28 pb-24">
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(37,99,235,0.12),transparent)]" />
    <div className="main-container relative space-y-8">
      <div className="mx-auto max-w-[760px] space-y-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-blue-700 uppercase">
          <Code2 className="size-3.5" /> Free Cloud &amp; Browser IDE
        </span>
        <h1 className="text-heading-4 md:text-heading-3 text-secondary font-medium tracking-tight">Online compiler</h1>
        <p className="text-secondary/75 mx-auto max-w-[620px]">
          Write, run and debug code in more than 35 languages with instant console output, custom test cases, and AI error explanations. No sign-in needed.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <span key={label} className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3 py-1 text-xs font-medium text-secondary/80 shadow-1">
              <Icon className="size-3.5 text-blue-600" />
              {label}
            </span>
          ))}
        </div>
      </div>
      <CompilerWorkbench />
    </div>
  </main>
);
export default CompilerPage;
