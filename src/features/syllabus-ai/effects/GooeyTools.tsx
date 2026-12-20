'use client';

import { Liquid } from 'liquid-gooey';
import type { ReactNode } from 'react';

export interface GooeyToolItem {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  x: number;
  y: number;
  active?: boolean;
}

export interface GooeyToolsProps {
  open: boolean;
  fill: string;
  trigger: ReactNode;
  items: GooeyToolItem[];
}

/** Expandable liquid-gooey quick-tools trigger keeping full keyboard accessibility. */
export function GooeyTools({ open, fill, trigger, items }: GooeyToolsProps) {
  return (
    <div className="relative inline-flex items-center justify-center">
      <Liquid blur={6} contrast={18} fill={fill}>
        {items.map((item) => (
          <Liquid.Item
            key={item.id}
            x={open ? item.x : 0}
            y={open ? item.y : 0}
            transition="bouncy"
          >
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              aria-label={item.label}
              title={item.label}
              aria-hidden={!open}
              onClick={item.onClick}
              className={`grid size-10 place-items-center rounded-full border shadow-sm transition ${
                open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
              } ${
                item.active
                  ? 'border-[#864FFE] bg-[#864FFE] text-white'
                  : 'border-[#DFE4EB] bg-white text-[#1A1A1C] hover:bg-[#F4F2FE] dark:border-white/15 dark:bg-[#181D26] dark:text-slate-100'
              }`}
            >
              {item.icon}
            </button>
          </Liquid.Item>
        ))}
        <div className="relative z-10">{trigger}</div>
      </Liquid>
    </div>
  );
}
