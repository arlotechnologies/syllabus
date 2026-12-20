'use client';

import { useEffect, useRef } from 'react';

export interface AeroShardsProps {
  shardColor?: string;
  accentColor?: string;
  placement?: 'full' | 'center' | 'edges';
  material?: 'glass' | 'solid' | 'wire';
  markers?: 'plus' | 'dot' | 'none';
  count?: number;
  depthOfField?: number;
  vignette?: number;
  mouseInteraction?: boolean;
  pulseOnClick?: boolean;
  holdToGather?: boolean;
  className?: string;
}

type Shard = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  z: number; // 0 (far) .. 1 (near)
  angle: number;
  spin: number;
  isAccent: boolean;
  shape: number; // 0=diamond, 1=triangle, 2=plus marker
};

type Pulse = {
  x: number;
  y: number;
  radius: number;
  life: number;
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) { return [137, 106, 189]; }
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function AeroShards({
  shardColor = '#896ABD',
  accentColor = '#A855F7',
  placement = 'full',
  material = 'glass',
  markers = 'plus',
  count = 1300,
  depthOfField = 0.75,
  vignette = 0.3,
  mouseInteraction = true,
  pulseOnClick = true,
  holdToGather = true,
  className = '',
}: AeroShardsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) { return; }
    const ctx = canvas.getContext('2d');
    if (!ctx) { return; }

    const baseRgb = hexToRgb(shardColor);
    const accentRgb = hexToRgb(accentColor);
    const safeCount = Math.max(80, Math.min(count, 1300));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = canvas.clientWidth || 800;
    let height = canvas.clientHeight || 600;

    const resize = () => {
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 600;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnShard = (): Shard => {
      const z = Math.random();
      let x = Math.random() * width;
      let y = Math.random() * height;
      if (placement === 'center') {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * Math.min(width, height) * 0.38;
        x = width / 2 + Math.cos(a) * r;
        y = height / 2 + Math.sin(a) * r;
      }
      const isMarker = markers === 'plus' && Math.random() < 0.08;
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * (0.28 + z * 0.45),
        vy: (Math.random() - 0.5) * (0.28 + z * 0.45) - 0.08,
        size: isMarker ? 4 + z * 5 : 2 + z * 9,
        z,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        isAccent: Math.random() < 0.28,
        shape: isMarker ? 2 : Math.random() < 0.55 ? 0 : 1,
      };
    };

    const shards: Shard[] = Array.from({ length: safeCount }, spawnShard);
    const pulses: Pulse[] = [];
    const pointer = { x: width / 2, y: height / 2, active: false, down: false };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.down = false;
    };
    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.down = true;
      pointer.active = true;
      if (pulseOnClick) {
        pulses.push({ x: pointer.x, y: pointer.y, radius: 10, life: 1 });
      }
    };
    const onUp = () => {
      pointer.down = false;
    };

    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    let frameTime = 0;
    const render = (now: number) => {
      if (!frameTime) { frameTime = now; }
      const t = (now - frameTime) * 0.001; // seconds elapsed for continuous loop

      // Rich deep-violet atmospheric base with slow breathing glow
      const glowX = width * (0.45 + Math.sin(t * 0.25) * 0.12);
      const glowY = height * (0.35 + Math.cos(t * 0.2) * 0.1);
      const bg = ctx.createRadialGradient(
        glowX,
        glowY,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bg.addColorStop(0, '#261442');
      bg.addColorStop(0.52, '#140B26');
      bg.addColorStop(1, '#090512');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Soft ambient glow following pointer
      if (mouseInteraction && pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        glow.addColorStop(0, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${pointer.down ? 0.32 : 0.16})`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Advance click shockwaves
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += 11;
        p.life -= 0.022;
        if (p.life <= 0) {
          pulses.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${p.life * 0.45})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Update & draw shards
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];

        if (mouseInteraction && pointer.active) {
          const dx = s.x - pointer.x;
          const dy = s.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (holdToGather && pointer.down) {
            const pull = Math.min(0.65, 95 / (dist + 60)) * (0.4 + s.z * 0.8);
            s.vx -= (dx / dist) * pull * 0.28;
            s.vy -= (dy / dist) * pull * 0.28;
          } else if (dist < 150) {
            const push = ((150 - dist) / 150) * 0.35 * (0.5 + s.z * 0.5);
            s.vx += (dx / dist) * push;
            s.vy += (dy / dist) * push;
          }
        }

        for (let k = 0; k < pulses.length; k++) {
          const p = pulses[k];
          const dx = s.x - p.x;
          const dy = s.y - p.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (Math.abs(dist - p.radius) < 38) {
            const kick = 0.55 * p.life * (0.4 + s.z * 0.6);
            s.vx += (dx / dist) * kick;
            s.vy += (dy / dist) * kick;
          }
        }

        // Continuous seamless flow-field current + damping + parallax wrap
        const flowAngle =
          Math.sin(s.y * 0.0045 + t * 0.55) * 1.4 +
          Math.cos(s.x * 0.0038 - t * 0.42) * 1.1;
        const speed = 0.28 + s.z * 0.72;
        s.vx *= 0.965;
        s.vy *= 0.965;
        s.x += s.vx + Math.cos(flowAngle) * speed * 0.55 + (0.18 + s.z * 0.35);
        s.y += s.vy + Math.sin(flowAngle) * speed * 0.45 - (0.08 + s.z * 0.16);
        s.angle += s.spin + Math.sin(t * 0.8 + i) * 0.003;

        if (s.x < -30) { s.x = width + 30; }
        if (s.x > width + 30) { s.x = -30; }
        if (s.y < -30) { s.y = height + 30; }
        if (s.y > height + 30) { s.y = -30; }

        const dofFade = 1 - Math.abs(s.z - 0.72) * depthOfField * 0.85;
        const shimmer = 0.82 + 0.18 * Math.sin(t * 1.6 + i * 0.7);
        const alpha = Math.max(0.08, Math.min(0.92, dofFade * shimmer * (s.isAccent ? 0.78 : 0.48)));
        const rgb = s.isAccent ? accentRgb : baseRgb;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        if (s.shape === 2) {
          // Crisp geometric plus marker
          const half = s.size;
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(0.85, alpha + 0.15)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-half, 0);
          ctx.lineTo(half, 0);
          ctx.moveTo(0, -half);
          ctx.lineTo(0, half);
          ctx.stroke();
        } else {
          ctx.beginPath();
          if (s.shape === 0) {
            // Elongated glass diamond shard
            ctx.moveTo(0, -s.size);
            ctx.lineTo(s.size * 0.42, 0);
            ctx.lineTo(0, s.size);
            ctx.lineTo(-s.size * 0.42, 0);
          } else {
            // Sharp glass triangle shard
            ctx.moveTo(0, -s.size);
            ctx.lineTo(s.size * 0.65, s.size * 0.65);
            ctx.lineTo(-s.size * 0.65, s.size * 0.65);
          }
          ctx.closePath();

          if (material === 'glass') {
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.55})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.28})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          } else if (material === 'wire') {
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Vignette overlay
      if (vignette > 0) {
        const vig = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * 0.28,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.78
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, `rgba(6, 3, 14, ${Math.min(0.85, vignette * 1.4)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [shardColor, accentColor, placement, material, markers, count, depthOfField, vignette, mouseInteraction, pulseOnClick, holdToGather]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full cursor-crosshair select-none ${className}`}
      aria-hidden="true"
    />
  );
}
