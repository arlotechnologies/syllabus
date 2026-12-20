'use client';

import { DistortionWave } from 'distortion-waves';
import { useEffect, useState, type ReactNode, type RefObject } from 'react';

export interface WaveTransitionProps {
  revealed: boolean;
  source?: RefObject<HTMLElement | null>;
  type?: 'center' | 'vertical' | 'horizontal';
  revealedContent: ReactNode;
  overlay?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Wraps `DistortionWave` with automatic fallback for reduced motion or missing WebGL2. */
export function WaveTransition({
  revealed,
  source,
  type = 'center',
  revealedContent,
  overlay,
  children,
  className = '',
}: WaveTransitionProps) {
  const [canWave, setCanWave] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let hasWebgl2 = false;
    try {
      const c = document.createElement('canvas');
      hasWebgl2 = Boolean(c.getContext('webgl2'));
    } catch {
      hasWebgl2 = false;
    }
    setCanWave(!reduced && hasWebgl2);
  }, []);

  if (!canWave) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className="h-full w-full">{revealed ? revealedContent : children}</div>
        {overlay}
      </div>
    );
  }

  return (
    <DistortionWave
      revealed={revealed}
      source={source}
      type={type}
      palette="colorful"
      revealedContent={revealedContent}
      overlay={overlay}
      className={className}
    >
      {children}
    </DistortionWave>
  );
}
