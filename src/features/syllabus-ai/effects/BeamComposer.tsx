'use client';

import { BorderBeam, type BorderBeamColorVariant } from 'border-beam';
import type { ReactNode } from 'react';

export interface BeamComposerProps {
  children: ReactNode;
  active?: boolean;
  dark?: boolean;
  size?: 'sm' | 'md' | 'line' | 'pulse-inner' | 'pulse-outside';
  colorVariant?: BorderBeamColorVariant;
  strength?: number;
  className?: string;
}

export function BeamComposer({
  children,
  active = false,
  dark = false,
  size = 'md',
  colorVariant = 'ocean',
  strength = 0.65,
  className,
}: BeamComposerProps) {
  return (
    <BorderBeam
      size={size}
      colorVariant={colorVariant}
      strength={strength}
      active={active}
      theme={dark ? 'dark' : 'light'}
      className={className}
    >
      {children}
    </BorderBeam>
  );
}
