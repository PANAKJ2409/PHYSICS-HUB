import { useCallback, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useCanvas } from '../hooks/useCanvas';
import { PillGroup, Slider, StatCard, Toggle } from '../components/ui/Controls';

type Preset = 'planets' | 'comet' | 'figure8' | 'sandbox';

interface Body {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Burst {
  x: number;
  y: number;
  t: number;
  color: string;
}

const PALETTE = ['#22d3ee', '#c084fc', '#34d399', '#fb7185', '#fbbf24', '#60a5fa', '#f472b6'];
const BASE_MU = 160000;
const FIG8_G = 60000;
const STAR_RADIUS = 13;

let nextId = 1;

function makeBody(
  x: number,
  y: number,
  vx: number,
  vy: number,
  color: string,
  radius = 4.5,
  mass = 1,
): Body {
  return { id: nextId++, x, y, vx, vy, mass, radius, color, trail: [{ x, y }] };
}

function buildPreset(preset: Preset): Body[] {
  if (preset === 'planets') {
    const r1 = 92;
    const r2 = 168;
    const v1 = Math.sqrt(BASE_MU / r1);
    const v2 = Math.sqrt((BASE_MU * (1 - 0.28)) / (r2 * (1 + 0.28)));
    return [
      makeBody(r1, 0, 0, v1, '#22d3ee', 4.2),
      makeBody(-r2, 0, 0, -v2, '#c084fc', 5.5),
    ];
  }
  if (preset === 'comet') {
    const rp = 165;
    const v = Math.sqrt(BASE_MU / rp);
    const e = 0.78;
    const ra = 48;
    const va = Math.sqrt((BASE_MU * (1 - e)) / (ra * (1 + e)));
    return [
      makeBody(0, rp, -v, 0, '#34d399', 4.5),
      makeBody(0, -ra, -va, 0, '#fbbf24', 4),
    ];
  }
  if (preset === 'figure8') {
    const L = 72;
    const vScale = Math.sqrt(FIG8_G / L);
    const px = 0.97000436 * L;
    const py = -0.24308753 * L;
    const vx = 0.466203685 * vScale;
    const vy = 0.43236573 * vScale;
    return [
      makeBody(px, py, vx, vy, '#22d3ee', 5, 1),
      makeBody(-px, -py, vx, vy, '#e879f9', 5, 1),
      makeBody(0, 0, -2 * vx, -2 * vy, '#fbbf24', 5, 1),
    ];
  }
  return [];
}

interface WorldConfig {
  hasStar: boolean;
  mu: number;
  mutual: boolean;
  gMutual: number;
}

function computeAccelerations(bodies: Body[], cfg: WorldConfig): { ax: number; ay: number }[] {
  const acc = bodies.map(() => ({ ax: 0, ay: 0 }));
  const eps2 = 9;

  if (cfg.hasStar && cfg.mu > 0) {
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const r2 = b.x * b.x + b.y * b.y + eps2;
      const inv = cfg.mu / (r2 * Math.sqrt(r2));
      acc[i].ax -= b.x * inv;
      acc[i].ay -= b.y * inv;
    }
  }

  if (cfg.mutual) {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const r2 = dx * dx + dy * dy + eps2;
        const inv = cfg.gMutual / (r2 * Math.sqrt(r2));
        acc[i].ax += dx * inv * b.mass;
        acc[i].ay += dy * inv * b.mass;
        acc[j].ax -= dx * inv * a.mass;
        acc[j].ay -= dy * inv * a.mass;
      }
    }
  }
  return acc;
}

interface StepResult {
  bodies: Body[];
  bursts: Burst[];
}

function stepBodies(bodies: Body[], dt: number, cfg: WorldConfig): StepResult {
  const a0 = computeAccelerations(bodies, cfg);
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    b.x += b.vx * dt + 0.5 * a0[i].ax * dt * dt;
    b.y += b.vy * dt + 0.5 * a0[i].ay * dt * dt;
  }
  const a1 = computeAccelerations(bodies, cfg);
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    b.vx += 0.5 * (a0[i].ax + a1[i].ax) * dt;
    b.vy += 0.5 * (a0[i].ay + a1[i].ay) * dt;
  }

  // Collisions / merging
  const bursts: Burst[] = [];
  const survivors: Body[] = [];
  const absorbed = new Set<number>();

  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    if (cfg.hasStar && Math.hypot(b.x, b.y) < STAR_RADIUS + b.radius * 0.7) {
      bursts.push({ x: b.x, y: b.y, t: 0, color: '#fbbf24' });
      continue;
    }
    if (Math.hypot(b.x, b.y) > 2400) continue; // escaped far away
    survivors.push(b);
  }

  if (cfg.mutual) {
    const merged: Body[] = [];
    for (let i = 0; i < survivors.length; i++) {
      if (absorbed.has(i)) continue;
      let a = survivors[i];
      for (let j = i + 1; j < survivors.length; j++) {
        if (absorbed.has(j)) continue;
        const b = survivors[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) < (a.radius + b.radius) * 0.85) {
          const m = a.mass + b.mass;
          a = {
            ...a,
            x: (a.x * a.mass + b.x * b.mass) / m,
            y: (a.y * a.mass + b.y * b.mass) / m,
            vx: (a.vx * a.mass + b.vx * b.mass) / m,
            vy: (a.vy * a.mass + b.vy * b.mass) / m,
            mass: m,
            radius: Math.min(11, Math.cbrt(a.radius ** 3 + b.radius ** 3)),
          };
          absorbed.add(j);
          bursts.push({ x: a.x, y: a.y, t: 0, color: a.color });
        }
      }
      merged.push(a);
    }
    return { bodies: merged, bursts };
  }

  return { bodies: survivors, bursts };
}

export function OrbitSim({ running = true }: { running?: boolean }) {
  const [preset, setPreset] = useState<Preset>('planets');
  const [paused, setPaused] = useState(false);
  const [starMass, setStarMass] = useState(1);
  const [mutual, setMutual] = useState(false);
  const [showTrails, setShowTrails] = useState(true);
  const [speed, setSpeed] = useState('1');
  const [zoom, setZoom] = useState(1);
  const [stats, setStats] = useState({ count: 2, time: 0, firstSpeed: 0, firstDist: 0 });
  const [aimInfo, setAimInfo] = useState<{ vCirc: number; vEsc: number; vLaunch: number } | null>(null);

  const stateRef = useRef<{
    bodies: Body[];
    bursts: Burst[];
    time: number;
    clock: number;
    lastSync: number;
    stepCounter: number;
    drag: null | { sx: number; sy: number; cx: number; cy: number };
    hover: null | { x: number; y: number };
  } | null>(null);
  if (!stateRef.current) {
    stateRef.current = {
      bodies: buildPreset('planets'),
      bursts: [],
      time: 0,
      clock: 0,
      lastSync: 0,
      stepCounter: 0,
      drag: null,
      hover: null,
    };
  }
  const state = stateRef.current;

  const cfgRef = useRef<WorldConfig>({ hasStar: true, mu: BASE_MU, mutual: false, gMutual: 180 });
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const speedRef = useRef(1);
  speedRef.current = Number(speed);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const trailsRef = useRef(true);
  trailsRef.current = showTrails;

  const applyConfig = useCallback(
    (p: Preset, sm: number, mu: boolean) => {
      const isFig8 = p === 'figure8';
      cfgRef.current = {
        hasStar: !isFig8,
        mu: BASE_MU * sm,
        mutual: isFig8 ? true : mu,
        gMutual: isFig8 ? FIG8_G : 180,
      };
    },
    [],
  );

  applyConfig(preset, starMass, mutual);

  const loadPreset = useCallback(
    (p: Preset) => {
      state.bodies = buildPreset(p);
      state.bursts = [];
      state.time = 0;
      state.drag = null;
      setPreset(p);
      setMutual(false);
      setZoom(1);
      if (p === 'figure8') setShowTrails(true);
    },
    [],
  );

  const getView = (W: number, H: number) => {
    const scale = ((Math.min(W, H) / 2 - 24) / 205) * zoomRef.current;
    return { cx: W / 2, cy: H / 2, scale };
  };

  const { canvasRef, sizeRef } = useCanvas(
    (ctx, W, H, dt) => {
      const st = state;
      const cfg = cfgRef.current;
      st.clock += dt;

      if (!pausedRef.current) {
        const totalDt = dt * speedRef.current * 2.4;
        const steps = Math.max(1, Math.ceil(totalDt / 0.006));
        const h = totalDt / steps;
        for (let i = 0; i < steps; i++) {
          const res = stepBodies(st.bodies, h, cfg);
          if (res.bursts.length > 0) st.bursts.push(...res.bursts);
          st.bodies = res.bodies;
          st.time += h;
        }
        st.stepCounter++;
        if (st.stepCounter % 2 === 0) {
          const maxTrail = preset === 'figure8' ? 520 : 240;
          for (const b of st.bodies) {
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > maxTrail) b.trail.shift();
          }
        }
      }

      for (const burst of st.bursts as Burst[]) burst.t += dt;
      st.bursts = (st.bursts as Burst[]).filter((b: Burst) => b.t < 0.8);

      if (st.clock - st.lastSync > 0.15) {
        st.lastSync = st.clock;
        const b0 = st.bodies[0];
        setStats({
          count: st.bodies.length,
          time: st.time,
          firstSpeed: b0 ? Math.hypot(b0.vx, b0.vy) : 0,
          firstDist: b0 ? Math.hypot(b0.x, b0.y) : 0,
        });
      }

      // --- Render ---
      ctx.clearRect(0, 0, W, H);
      const { cx, cy, scale } = getView(W, H);
      const toPx = (x: number, y: number) => ({ px: cx + x * scale, py: cy - y * scale });

      // Subtle radial grid rings
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (const r of [50, 100, 150, 200, 300]) {
        const { px, py } = toPx(0, 0);
        const pr = r * scale;
        if (pr > Math.max(W, H)) continue;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, H);
      ctx.moveTo(0, cy);
      ctx.lineTo(W, cy);
      ctx.stroke();
      ctx.restore();

      // Central star
      if (cfg.hasStar) {
        const sr = STAR_RADIUS * Math.max(0.8, Math.cbrt(starMass));
        const glowR = sr * (4.2 + 0.25 * Math.sin(st.clock * 2));
        const grad = ctx.createRadialGradient(cx, cy, sr * 0.4, cx, cy, glowR);
        grad.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
        grad.addColorStop(0.22, 'rgba(251, 191, 36, 0.45)');
        grad.addColorStop(0.6, 'rgba(249, 115, 22, 0.12)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(cx, cy, sr * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(cx - sr * 0.15, cy - sr * 0.15, sr * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Trails
      if (trailsRef.current) {
        for (const b of st.bodies) {
          if (b.trail.length < 2) continue;
          ctx.save();
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.38;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const startIdx = 0;
          const p0 = toPx(b.trail[startIdx].x, b.trail[startIdx].y);
          ctx.moveTo(p0.px, p0.py);
          for (let i = startIdx + 1; i < b.trail.length; i++) {
            const p = toPx(b.trail[i].x, b.trail[i].y);
            ctx.lineTo(p.px, p.py);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      // Bodies
      for (const b of st.bodies) {
        const { px, py } = toPx(b.x, b.y);
        const pr = Math.max(2.5, b.radius * Math.sqrt(scale));
        const g = ctx.createRadialGradient(px, py, pr * 0.3, px, py, pr * 3.2);
        g.addColorStop(0, b.color);
        g.addColorStop(0.35, `${b.color}44`);
        g.addColorStop(1, `${b.color}00`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pr * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Collision bursts
      for (const burst of st.bursts) {
        const { px, py } = toPx(burst.x, burst.y);
        const p = burst.t / 0.8;
        ctx.strokeStyle = burst.color;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 6 + p * 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Aim preview (drag to launch)
      if (st.drag) {
        const { sx, sy, cx: mx, cy: my } = st.drag;
        const dx = mx - sx;
        const dy = my - sy;
        const dragDist = Math.hypot(dx, dy);
        let vx: number;
        let vy: number;
        if (dragDist < 5 && cfg.hasStar) {
          const r = Math.max(18, Math.hypot(sx, sy));
          const vc = Math.sqrt(cfg.mu / r);
          vx = (-sy / r) * vc;
          vy = (sx / r) * vc;
        } else {
          vx = dx * 0.55;
          vy = dy * 0.55;
        }

        const ghost = makeBody(sx, sy, vx, vy, '#22d3ee');
        const previewCfg: WorldConfig = { ...cfg, mutual: false };
        const previewArr = [ghost];
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let cur = toPx(ghost.x, ghost.y);
        ctx.moveTo(cur.px, cur.py);
        for (let i = 0; i < 700; i++) {
          const res = stepBodies(previewArr, 0.025, previewCfg);
          if (res.bodies.length === 0) break;
          if (i % 3 === 0) {
            cur = toPx(ghost.x, ghost.y);
            ctx.lineTo(cur.px, cur.py);
          }
        }
        ctx.stroke();
        ctx.restore();

        const start = toPx(sx, sy);
        const end = toPx(sx + vx / 0.55, sy + vy / 0.55);
        if (dragDist >= 5) {
          ctx.strokeStyle = '#fbbf24';
          ctx.fillStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(start.px, start.py);
          ctx.lineTo(end.px, end.py);
          ctx.stroke();
          const ang = Math.atan2(end.py - start.py, end.px - start.px);
          ctx.beginPath();
          ctx.moveTo(end.px, end.py);
          ctx.lineTo(end.px - 9 * Math.cos(ang - 0.4), end.py - 9 * Math.sin(ang - 0.4));
          ctx.lineTo(end.px - 9 * Math.cos(ang + 0.4), end.py - 9 * Math.sin(ang + 0.4));
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(start.px, start.py, 6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (st.hover && !cfg.hasStar) {
        const p = toPx(st.hover.x, st.hover.y);
        ctx.strokeStyle = 'rgba(148,163,184,0.3)';
        ctx.beginPath();
        ctx.arc(p.px, p.py, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    { running },
  );

  const screenToWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const { cx, cy, scale } = getView(sizeRef.current.width, sizeRef.current.height);
    return {
      x: (clientX - rect.left - cx) / scale,
      y: -(clientY - rect.top - cy) / scale,
    };
  };

  const updateAimInfo = () => {
    const d = state.drag;
    if (!d) {
      setAimInfo(null);
      return;
    }
    const cfg = cfgRef.current;
    const r = Math.max(18, Math.hypot(d.sx, d.sy));
    const vCirc = cfg.hasStar ? Math.sqrt(cfg.mu / r) : 0;
    const dx = d.cx - d.sx;
    const dy = d.cy - d.sy;
    const vLaunch =
      Math.hypot(dx, dy) < 5 && cfg.hasStar ? vCirc : Math.hypot(dx, dy) * 0.55;
    setAimInfo({ vCirc, vEsc: vCirc * Math.SQRT2, vLaunch });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (state.bodies.length >= 30) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const w = screenToWorld(e.clientX, e.clientY);
    if (cfgRef.current.hasStar && Math.hypot(w.x, w.y) < STAR_RADIUS + 4) return;
    state.drag = { sx: w.x, sy: w.y, cx: w.x, cy: w.y };
    updateAimInfo();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = screenToWorld(e.clientX, e.clientY);
    state.hover = w;
    if (state.drag) {
      state.drag.cx = w.x;
      state.drag.cy = w.y;
      updateAimInfo();
    }
  };

  const handlePointerUp = () => {
    const st = state;
    const d = st.drag;
    if (!d) return;
    const cfg = cfgRef.current;
    const dx = d.cx - d.sx;
    const dy = d.cy - d.sy;
    let vx: number;
    let vy: number;
    if (Math.hypot(dx, dy) < 5 && cfg.hasStar) {
      const r = Math.max(18, Math.hypot(d.sx, d.sy));
      const vc = Math.sqrt(cfg.mu / r);
      vx = (-d.sy / r) * vc;
      vy = (d.sx / r) * vc;
    } else {
      vx = dx * 0.55;
      vy = dy * 0.55;
    }
    const color = PALETTE[st.bodies.length % PALETTE.length];
    st.bodies = [...st.bodies, makeBody(d.sx, d.sy, vx, vy, color, 4.5, 1)];
    st.drag = null;
    setAimInfo(null);
  };

  const clearBodies = () => {
    state.bodies = [];
    state.bursts = [];
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070b16]">
          <canvas
            ref={canvasRef}
            className="block h-[340px] w-full cursor-crosshair touch-none sm:h-[420px]"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              state.hover = null;
            }}
            aria-label="Orbital gravity sandbox. Click to place a body in a circular orbit, or drag to aim its launch velocity."
          />

          <div className="pointer-events-none absolute left-3 top-3 max-w-[72%] rounded-lg border border-white/[0.06] bg-slate-950/75 px-3 py-1.5 text-[11px] leading-relaxed text-slate-300 backdrop-blur">
            {aimInfo ? (
              <span className="font-mono text-cyan-300">
                v = {aimInfo.vLaunch.toFixed(1)}
                {aimInfo.vCirc > 0 &&
                  ` · circular ${aimInfo.vCirc.toFixed(1)} · escape ${aimInfo.vEsc.toFixed(1)}`}
              </span>
            ) : (
              <>
                <span className="font-semibold text-cyan-300">Click</span> for a circular orbit ·{' '}
                <span className="font-semibold text-amber-300">Drag</span> to aim velocity
              </>
            )}
          </div>

          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/80 p-1 backdrop-blur">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.2).toFixed(2))))}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-11 text-center font-mono text-[11px] text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => loadPreset(preset)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" />
            Restart
          </button>
          <button
            type="button"
            onClick={clearBodies}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-rose-400/30 hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
          <div className="ml-auto">
            <PillGroup
              ariaLabel="Time warp"
              options={[
                { value: '0.5', label: '0.5×' },
                { value: '1', label: '1×' },
                { value: '2', label: '2×' },
                { value: '4', label: '4×' },
              ]}
              value={speed}
              onChange={setSpeed}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatCard label="Active bodies" value={stats.count} />
          <StatCard label="Sim time" value={`${stats.time.toFixed(1)} s`} accentClass="text-violet-300" />
          <StatCard
            label="Lead body radius"
            value={stats.firstDist > 0 ? stats.firstDist.toFixed(1) : '—'}
            sub="world units"
            accentClass="text-emerald-300"
          />
          <StatCard
            label="Lead body speed"
            value={stats.firstSpeed > 0 ? stats.firstSpeed.toFixed(1) : '—'}
            sub="units / s"
            accentClass="text-amber-300"
          />
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Scenario
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'planets', label: 'Inner & Outer', desc: 'Compare periods' },
                { id: 'comet', label: 'Elliptic Comet', desc: 'Kepler’s 2nd law' },
                { id: 'figure8', label: 'Figure-Eight', desc: '3-body solution' },
                { id: 'sandbox', label: 'Empty Sandbox', desc: 'Build your own' },
              ] as const
            ).map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => loadPreset(item.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-400/10 text-white'
                      : 'border-white/[0.06] bg-slate-950/40 text-slate-300 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="text-xs font-semibold">{item.label}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {preset !== 'figure8' ? (
            <>
              <Slider
                label="Star mass"
                value={starMass}
                min={0.3}
                max={2.5}
                step={0.05}
                unit="M★"
                format={(v) => v.toFixed(2)}
                onChange={setStarMass}
              />
              <div className="space-y-2 border-t border-white/[0.06] pt-3">
                <Toggle label="Mutual body gravity" checked={mutual} onChange={setMutual} />
                <Toggle label="Show orbital trails" checked={showTrails} onChange={setShowTrails} />
              </div>
            </>
          ) : (
            <div className="space-y-2 border-t border-white/[0.06] pt-3">
              <Toggle label="Show orbital trails" checked={showTrails} onChange={setShowTrails} />
            </div>
          )}
        </div>

        <div className="mt-auto rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            {preset === 'figure8' ? 'A periodic 3-body orbit' : 'Orbital intuition'}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            {preset === 'figure8'
              ? 'Three equal masses chase one another along a single figure-eight curve — a remarkable exact solution discovered in 1993. Add a fourth body to perturb it!'
              : preset === 'comet'
                ? 'Watch the comet whip around the star at perihelion and slow near aphelion. Equal areas are swept in equal times.'
                : 'Launch faster than circular speed for an ellipse; exceed escape speed (√2 × circular) and the body never returns.'}
          </p>
        </div>
      </aside>
    </div>
  );
}
