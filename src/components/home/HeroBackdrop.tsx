'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// WebGL is loaded only in the browser, after the page paints.
const PrismGradient = dynamic(() => import('@/components/ui/prism-gradient'), { ssr: false });

/** Prism gradient behind the home hero, softened so the headline stays readable. Honors reduced motion. */
const HeroBackdrop = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-100 via-white to-ns-cyan-light" />
      <div className="absolute inset-0 opacity-80">
        <PrismGradient palette="light" speed={reduced ? 0 : 0.45} noise={{ opacity: 0.1 }} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/45 to-white/90" />
    </div>
  );
};

export default HeroBackdrop;
