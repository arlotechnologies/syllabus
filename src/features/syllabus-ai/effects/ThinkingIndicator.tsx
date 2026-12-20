'use client';

import { ThinkingOrb, type OrbSize, type OrbState } from 'thinking-orbs';

export type { OrbState };

export interface ThinkingIndicatorProps {
  state?: OrbState;
  size?: OrbSize;
  dark?: boolean;
  label?: string;
  paused?: boolean;
  className?: string;
}

export function ThinkingIndicator({
  state = 'working',
  size = 20,
  dark = false,
  label,
  paused = false,
  className = '',
}: ThinkingIndicatorProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} role="status" aria-live="polite">
      <ThinkingOrb
        state={state}
        size={size}
        speed={1}
        theme={dark ? 'dark' : 'light'}
        paused={paused}
      />
      {label && <span className="text-sm text-[#5F636B] dark:text-slate-300">{label}</span>}
    </span>
  );
}
