'use client';

import { BotAvatar, type BotAvatarState, type BotAvatarType } from 'bot-avatars';

export type { BotAvatarState, BotAvatarType };

export interface AgentAvatarProps {
  type: BotAvatarType;
  state?: BotAvatarState;
  size?: number;
  dark?: boolean;
  interactive?: boolean;
  paused?: boolean;
  label?: string;
}

export function AgentAvatar({
  type,
  state = 'default',
  size = 44,
  dark = false,
  interactive = true,
  label,
}: AgentAvatarProps) {
  return (
    <BotAvatar
      type={type}
      state={state}
      size={size}
      shading="smooth"
      theme={dark ? 'dark' : 'light'}
      interactive={interactive}
      aria-label={label ?? `${type} assistant`}
    />
  );
}
