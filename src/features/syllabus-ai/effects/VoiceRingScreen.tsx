'use client';

import { VoiceOrb, type VoiceOrbState } from 'voice-ring';

export type { VoiceOrbState };

export interface VoiceRingScreenProps {
  state: VoiceOrbState;
  stream?: MediaStream | null;
  level?: number;
  size?: number;
  dark?: boolean;
  className?: string;
}

/** Wraps `VoiceOrb` from `voice-ring` with `type="ring"` for full-screen voice mode. */
export function VoiceRingScreen({
  state,
  stream = null,
  level,
  size = 240,
  dark = false,
  className = '',
}: VoiceRingScreenProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <VoiceOrb
        type="orbit"
        state={state}
        size={size}
        stream={stream}
        level={level}
        theme={dark ? 'dark' : 'light'}
        sensitivity={0.85}
        hoverBend={0.55}
        aria-label={`Syllabus AI voice state: ${state}`}
      />
    </div>
  );
}
