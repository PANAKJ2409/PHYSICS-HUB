import { useEffect, useRef, type RefObject } from 'react';

export type DrawFn = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dt: number,
  elapsed: number,
) => void;

interface UseCanvasOptions {
  running?: boolean;
  maxDelta?: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

/**
 * Sets up a devicePixelRatio-aware canvas with ResizeObserver and a stable
 * requestAnimationFrame loop. The latest draw callback is read from a ref so
 * changing React state never restarts the loop or causes stale closures.
 */
export function useCanvas(draw: DrawFn, options: UseCanvasOptions = {}): {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  sizeRef: RefObject<CanvasSize>;
} {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<CanvasSize>({ width: 0, height: 0 });
  const drawRef = useRef(draw);
  const runningRef = useRef(options.running ?? true);
  const maxDelta = options.maxDelta ?? 0.05;

  drawRef.current = draw;
  runningRef.current = options.running ?? true;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      sizeRef.current = { width: w, height: h };
      const bw = Math.round(w * dpr);
      const bh = Math.round(h * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const loop = (now: number) => {
      if (disposed) return;
      const rawDt = (now - last) / 1000;
      last = now;
      const dt = Math.min(Math.max(rawDt, 0), maxDelta);
      if (runningRef.current && !document.hidden) {
        elapsed += dt;
        const { width, height } = sizeRef.current;
        if (width > 1 && height > 1) {
          drawRef.current(ctx, width, height, dt, elapsed);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [maxDelta]);

  return { canvasRef, sizeRef };
}

export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = '100px') {
  const inViewRef = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, rootMargin]);

  return inViewRef;
}
