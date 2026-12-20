import CompilerWorkbench from '@/components/compiler/CompilerWorkbench';
import Link from 'next/link';

/** The online compiler, embedded on the home page. */
const CompilerSection = () => (
  <section id="compiler" className="py-16 md:py-20">
    <div className="main-container space-y-8">
      <div className="mx-auto max-w-[720px] space-y-3 text-center">
        <span className="badge badge-cyan">Free tool</span>
        <h2 className="font-medium">Try code in 35+ languages, right here</h2>
        <p>Write, run and debug with input, output, errors and compiler messages. Python and JavaScript run in your browser; the rest run on an open-source code engine.</p>
      </div>
      <CompilerWorkbench compact />
      <p className="text-center">
        <Link href="/compiler" className="text-primary-600 font-medium underline">Open the full-page compiler</Link>
      </p>
    </div>
  </section>
);
export default CompilerSection;
