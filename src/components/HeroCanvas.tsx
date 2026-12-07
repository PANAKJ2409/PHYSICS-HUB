import { useEffect, useRef, type RefObject } from 'react';
import { useCanvas, useInView } from '../hooks/useCanvas';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
}

export function HeroCanvas({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const inViewRef = useInView(containerRef, '50px');
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const reducedRef = useRef(false);
  const drewStaticRef = useRef(false);

  const { canvasRef } = useCanvas(
    (ctx, W, H, dt, elapsed) => {
      if (!inViewRef.current) return;
      if (reducedRef.current && drewStaticRef.current) return;

      const targetCount = Math.min(90, Math.max(36, Math.floor((W * H) / 16000)));
      const particles = particlesRef.current;
      if (particles.length === 0) {
        reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
      while (particles.length < targetCount) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 24,
          r: 1 + Math.random() * 1.8,
          hue: Math.random() > 0.65 ? 265 : 190,
        });
      }
      if (particles.length > targetCount) particles.length = targetCount;

      const m = mouseRef.current;
      for (const p of particles) {
        // Gentle curl drift
        p.vx += Math.sin(p.y * 0.006 + elapsed * 0.25) * 2.5 * dt;
        p.vy += Math.cos(p.x * 0.006 + elapsed * 0.2) * 2.5 * dt;

        if (m.active) {
          const dx = m.x - p.x;
          const dy = m.y - p.y;
          const d2 = dx * dx + dy * dy + 900;
          if (d2 < 42000) {
            const f = 900 / d2;
            // Tangential swirl + slight pull = gravitational lens feel
            p.vx += (dx * f * 0.35 - dy * f * 0.55) * dt * 18;
            p.vy += (dy * f * 0.35 + dx * f * 0.55) * dt * 18;
          }
        }

        // Damping & speed clamp
        p.vx *= 0.992;
        p.vy *= 0.992;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 55) {
          p.vx = (p.vx / sp) * 55;
          p.vy = (p.vy / sp) * 55;
        }
        if (sp < 8) {
          p.vx += (Math.random() - 0.5) * 6;
          p.vy += (Math.random() - 0.5) * 6;
        }

        if (!reducedRef.current) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }

        if (p.x < -20) p.x = W + 20;
        if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20;
        if (p.y > H + 20) p.y = -20;
      }

      ctx.clearRect(0, 0, W, H);

      // Connections
      const maxDist = W < 640 ? 95 : 125;
      const maxDist2 = maxDist * maxDist;
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxDist2) {
            const alpha = (1 - d2 / maxDist2) * 0.16;
            ctx.strokeStyle = `rgba(103, 232, 249, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Particles
      for (const p of particles) {
        ctx.fillStyle =
          p.hue === 190 ? 'rgba(103, 232, 249, 0.75)' : 'rgba(192, 132, 252, 0.75)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cursor aura
      if (m.active) {
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 150);
        g.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
        g.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 150, 0, Math.PI * 2);
        ctx.fill();
      }

      drewStaticRef.current = true;
    },
    { running: true },
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
    };
    const leave = () => {
      mouseRef.current.active = false;
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
