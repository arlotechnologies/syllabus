'use client';

import { MetalBadge, MetalFx } from 'metal-fx';
import type { ReactNode } from 'react';

export interface MetalActionProps {
  children: ReactNode;
  variant?: 'button' | 'circle';
  preset?: 'chromatic' | 'silver' | 'gold';
  dark?: boolean;
  strength?: number;
}

export function MetalAction({
  children,
  variant = 'circle',
  preset = 'chromatic',
  dark = false,
  strength = 0.78,
}: MetalActionProps) {
  return (
    <MetalFx
      preset={preset}
      variant={variant}
      strength={strength}
      theme={dark ? 'dark' : 'light'}
      innerShadow
    >
      {children}
    </MetalFx>
  );
}

export function StudioBadge({ children = 'Studio', dark = false }: { children?: string; dark?: boolean }) {
  return <MetalBadge theme={dark ? 'dark' : 'light'}>{children}</MetalBadge>;
}
