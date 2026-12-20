'use client';

import { VoiceBeam, useMicrophone } from 'voice-glow';
import type { ReactNode } from 'react';

export { useMicrophone };

export interface VoiceGlowComposerProps {
  children: ReactNode;
  stream: MediaStream | null;
  active: boolean;
  processing?: boolean;
  dark?: boolean;
  type?: 'default' | 'pill' | 'mobile';
  strength?: number;
}

export function VoiceGlowComposer({
  children,
  stream,
  active,
  processing = false,
  dark = false,
  type = 'default',
  strength = 0.65,
}: VoiceGlowComposerProps) {
  return (
    <VoiceBeam
      stream={stream}
      active={active || processing}
      type={type}
      colorVariant="colorful"
      theme={dark ? 'dark' : 'light'}
      strength={strength}
    >
      {children}
    </VoiceBeam>
  );
}
