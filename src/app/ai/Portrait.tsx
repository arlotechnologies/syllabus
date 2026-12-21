'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function Portrait() {
  const pageRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const page = pageRef.current;
    if (!page) { return; }
    let dispose: (() => void) | undefined;
    let active = true;
    void import('./dot-renderer').then(({mountPortrait}) => {
      if (active) { dispose = mountPortrait(page); }
    }).catch(() => {
      if (active) {
        page.dataset.phase = 'ready';
        page.dataset.fallback = 'true';
      }
    });
    return () => { active = false; dispose?.(); };
  }, []);
  return <div className="portrait-shell">
    <main className="page" ref={pageRef} data-phase="loading">
      <div className="stage" id="stage" aria-hidden="true" />
      <div className="loader" id="loader" role="progressbar" aria-label="Loading the portrait" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <svg viewBox="-110 -110 220 220" className="ring" id="ring" />
        <span className="count" id="count">000</span>
        <span className="label" id="label">66,000 dots</span>
      </div>
      <Link className="home" href="/">Syllabus.</Link>
      <h1 className="name">Syllabus AI</h1>
      <p className="role">Your study and career assistant</p>
      <p className="hint">Move the light</p>
      <Link className="made-how" href="/ai/chat">Try now <ArrowUpRight size={18} aria-hidden /></Link>
    </main>
  </div>;
}
