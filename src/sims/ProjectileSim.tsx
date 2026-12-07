import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Rocket, Wind } from 'lucide-react';
import { useCanvas } from '../hooks/useCanvas';
import { PillGroup, Slider, StatCard, Toggle } from '../components/ui/Controls';
import { TeX } from '../components/TeX';

type Planet = 'earth' | 'moon' | 'mars' | 'jupiter' | 'custom';
type Status = 'ready' | 'running' | 'paused' | 'landed';

const PLANETS: Record<Exclude<Planet, 'custom'>, { g: number; label: string }> = {
  earth: { g: 9.81, label: 'Earth' },
  moon: { g: 1.62, label: 'Moon' },
  mars: { g: 3.71, label: 'Mars' },
  jupiter: { g: 24.79, label: 'Jupiter' },
};

interface Pt {
  x: number;
  y: number;
}

function integratePath(
  v0: number,
  angleDeg: number,
  h0: number,
  g: number,
  drag: boolean,
  k: number,
) {
  const rad = (angleDeg * Math.PI) / 180;
  let x = 0;
  let y = h0;
  let vx = v0 * Math.cos(rad);
  let vy = v0 * Math.sin(rad);
  let t = 0;
  let maxH = h0;
  const dt = 1 / 120;
  const pts: Pt[] = [{ x, y }];
  let step = 0;

  while (t < 180) {
    const sp = Math.hypot(vx, vy);
    const ax = drag ? -k * sp * vx : 0;
    const ay = -g + (drag ? -k * sp * vy : 0);
    // Midpoint integration for accuracy
    const mvx = vx + ax * dt * 0.5;
    const mvy = vy + ay * dt * 0.5;
    const msp = Math.hypot(mvx, mvy);
    const max = drag ? -k * msp * mvx : 0;
    const may = -g + (drag ? -k * msp * mvy : 0);

    const px = x;
    const py = y;
    x += mvx * dt;
    y += mvy * dt;
    vx += max * dt;
    vy += may * dt;
    t += dt;
    step++;

    if (y <= 0 && t > dt) {
      const frac = py / (py - y);
      x = px + (x - px) * frac;
      t = t - dt + dt * frac;
      y = 0;
      pts.push({ x, y });
      break;
    }
    if (y > maxH) maxH = y;
    if (step % 4 === 0) pts.push({ x, y });
  }
  return { pts, range: x, maxH, time: t };
}

function niceGridStep(span: number, targetLines = 9): number {
  const raw = span / targetLines;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / pow;
  const mult = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  return mult * pow;
}

export function ProjectileSim({ running = true }: { running?: boolean }) {
  const [speed, setSpeed] = useState(32);
  const [angle, setAngle] = useState(48);
  const [height0, setHeight0] = useState(0);
  const [gravity, setGravity] = useState(9.81);
  const [planet, setPlanet] = useState<Planet>('earth');
  const [drag, setDrag] = useState(false);
  const [dragCoeff, setDragCoeff] = useState(0.012);
  const [showVectors, setShowVectors] = useState(true);
  const [timeScale, setTimeScale] = useState('1');
  const [status, setStatus] = useState<Status>('ready');

  const [telemetry, setTelemetry] = useState(() => ({ t: 0, x: 0, y: 0, speed: 32 }));

  const statusRef = useRef<Status>('ready');
  statusRef.current = status;

  const sim = useRef({
    x: 0,
    y: 0,
    vx: 32 * Math.cos((48 * Math.PI) / 180),
    vy: 32 * Math.sin((48 * Math.PI) / 180),
    t: 0,
    trail: [{ x: 0, y: 0 }] as Pt[],
    landedAt: -10,
    clock: 0,
    lastSync: 0,
  });

  const prediction = useMemo(
    () => integratePath(speed, angle, height0, gravity, drag, dragCoeff),
    [speed, angle, height0, gravity, drag, dragCoeff],
  );
  const vacuum = useMemo(
    () => (drag ? integratePath(speed, angle, height0, gravity, false, 0) : null),
    [drag, speed, angle, height0, gravity],
  );

  const resetSim = useCallback(
    (nextStatus: Status = 'ready') => {
      const rad = (angle * Math.PI) / 180;
      sim.current.x = 0;
      sim.current.y = height0;
      sim.current.vx = speed * Math.cos(rad);
      sim.current.vy = speed * Math.sin(rad);
      sim.current.t = 0;
      sim.current.trail = [{ x: 0, y: height0 }];
      sim.current.landedAt = -10;
      setTelemetry({ t: 0, x: 0, y: height0, speed });
      setStatus(nextStatus);
    },
    [speed, angle, height0],
  );

  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const keepRunning = statusRef.current === 'running';
    resetSim(keepRunning ? 'running' : 'ready');
  }, [speed, angle, height0, gravity, drag, dragCoeff, resetSim]);

  const handleLaunch = () => {
    if (status === 'running') {
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('running');
    } else {
      resetSim('running');
    }
  };

  const selectPlanet = (p: string) => {
    setPlanet(p as Planet);
    if (p !== 'custom') {
      setGravity(PLANETS[p as Exclude<Planet, 'custom'>].g);
    }
  };

  const { canvasRef } = useCanvas(
    (ctx, W, H, dt) => {
      const s = sim.current;
      s.clock += dt;

      if (statusRef.current === 'running') {
        const simDt = dt * Number(timeScale);
        const steps = Math.max(1, Math.ceil(simDt / (1 / 240)));
        const h = simDt / steps;
        for (let i = 0; i < steps; i++) {
          if (statusRef.current !== 'running') break;
          const sp = Math.hypot(s.vx, s.vy);
          const ax = drag ? -dragCoeff * sp * s.vx : 0;
          const ay = -gravity + (drag ? -dragCoeff * sp * s.vy : 0);
          const mvx = s.vx + ax * h * 0.5;
          const mvy = s.vy + ay * h * 0.5;
          const msp = Math.hypot(mvx, mvy);
          const max = drag ? -dragCoeff * msp * mvx : 0;
          const may = -gravity + (drag ? -dragCoeff * msp * mvy : 0);

          const px = s.x;
          const py = s.y;
          s.x += mvx * h;
          s.y += mvy * h;
          s.vx += max * h;
          s.vy += may * h;
          s.t += h;

          if (s.y <= 0 && s.t > h) {
            const frac = py / (py - s.y);
            s.x = px + (s.x - px) * frac;
            s.y = 0;
            s.landedAt = s.clock;
            s.trail.push({ x: s.x, y: 0 });
            setStatus('landed');
            break;
          }
        }
        const lastPt = s.trail[s.trail.length - 1];
        if (!lastPt || Math.hypot(s.x - lastPt.x, s.y - lastPt.y) > prediction.range / 350) {
          s.trail.push({ x: s.x, y: s.y });
        }
      }

      if (s.clock - s.lastSync > 0.08 || statusRef.current === 'landed') {
        s.lastSync = s.clock;
        setTelemetry({ t: s.t, x: s.x, y: s.y, speed: Math.hypot(s.vx, s.vy) });
      }

      // --- Render ---
      ctx.clearRect(0, 0, W, H);
      const padL = 46;
      const padR = 28;
      const padT = 42;
      const padB = 40;

      const maxXWorld = Math.max(prediction.range, vacuum?.range ?? 0, 15) * 1.1;
      const maxYWorld = Math.max(prediction.maxH, vacuum?.maxH ?? 0, height0 + 6, 10) * 1.22;
      const scale = Math.min((W - padL - padR) / maxXWorld, (H - padT - padB) / maxYWorld);
      const usedW = maxXWorld * scale;
      const originX = padL + Math.max(0, (W - padL - padR - usedW) * 0.25);
      const originY = H - padB;

      const toPx = (x: number, y: number) => ({ px: originX + x * scale, py: originY - y * scale });

      // Grid
      const stepX = niceGridStep(maxXWorld);
      const stepY = niceGridStep(maxYWorld);
      ctx.lineWidth = 1;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';

      for (let gx = 0; gx <= maxXWorld; gx += stepX) {
        const { px } = toPx(gx, 0);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(px, padT - 10);
        ctx.lineTo(px, originY);
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(gx)}`, px, originY + 16);
      }
      for (let gy = 0; gy <= maxYWorld; gy += stepY) {
        const { py } = toPx(0, gy);
        if (py < padT - 6) continue;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(originX, py);
        ctx.lineTo(originX + maxXWorld * scale, py);
        ctx.stroke();
        if (gy > 0) {
          ctx.textAlign = 'right';
          ctx.fillText(`${Math.round(gy)}`, originX - 7, py + 3);
        }
      }
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.fillText('x (m)', W - 12, originY + 28);
      ctx.fillText('y (m)', originX - 7, padT - 12);

      // Ground
      const groundGrad = ctx.createLinearGradient(0, originY, 0, H);
      groundGrad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      groundGrad.addColorStop(1, 'rgba(34, 211, 238, 0.01)');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, originY, W, H - originY);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, originY);
      ctx.lineTo(W, originY);
      ctx.stroke();

      // Platform if launched from height
      const launch = toPx(0, height0);
      if (height0 > 0) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.15)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 1;
        const platW = Math.min(26, originX - 4);
        ctx.beginPath();
        ctx.rect(launch.px - platW, launch.py, platW, originY - launch.py);
        ctx.fill();
        ctx.stroke();
      }

      // Predicted path (dashed)
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.beginPath();
      prediction.pts.forEach((p, i) => {
        const { px, py } = toPx(p.x, p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Vacuum comparison when drag is enabled
      if (vacuum) {
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        vacuum.pts.forEach((p, i) => {
          const { px, py } = toPx(p.x, p.y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
      ctx.restore();

      // Predicted range marker
      const landPx = toPx(prediction.range, 0);
      ctx.fillStyle = drag ? 'rgba(34,211,238,0.7)' : 'rgba(34,211,238,0.5)';
      ctx.beginPath();
      ctx.arc(landPx.px, landPx.py, 3, 0, Math.PI * 2);
      ctx.fill();

      // Actual trail
      if (s.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(34, 211, 238, 0.6)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        s.trail.forEach((p, i) => {
          const { px, py } = toPx(p.x, p.y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Launcher barrel
      const rad = (angle * Math.PI) / 180;
      ctx.save();
      ctx.translate(launch.px, launch.py);
      ctx.rotate(-rad);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-6, -4, 22, 8);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(10, -4, 4, 8);
      ctx.restore();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(launch.px, launch.py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Projectile + vectors
      const cur = toPx(s.x, s.y);
      if (showVectors && (statusRef.current === 'running' || statusRef.current === 'paused')) {
        const vScale = Math.min(2.2, 42 / speed);
        const drawArrow = (
          dx: number,
          dy: number,
          color: string,
          label: string,
          dashed = false,
        ) => {
          const ex = cur.px + dx * vScale;
          const ey = cur.py - dy * vScale;
          const len = Math.hypot(ex - cur.px, ey - cur.py);
          if (len < 2) return;
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 1.8;
          if (dashed) ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(cur.px, cur.py);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);
          const ang = Math.atan2(ey - cur.py, ex - cur.px);
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 7 * Math.cos(ang - 0.4), ey - 7 * Math.sin(ang - 0.4));
          ctx.lineTo(ex - 7 * Math.cos(ang + 0.4), ey - 7 * Math.sin(ang + 0.4));
          ctx.closePath();
          ctx.fill();
          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillText(label, ex + (dx >= 0 ? 6 : -20), ey + (dy >= 0 ? -6 : 14));
          ctx.restore();
        };
        drawArrow(s.vx, 0, '#34d399', 'vx', true);
        drawArrow(0, s.vy, '#e879f9', 'vy', true);
        drawArrow(s.vx, s.vy, '#38bdf8', 'v');
        drawArrow(0, -gravity * 1.6, '#fbbf24', 'g');
      }

      // Projectile glow
      ctx.save();
      const glow = ctx.createRadialGradient(cur.px, cur.py, 1, cur.px, cur.py, 16);
      glow.addColorStop(0, 'rgba(103, 232, 249, 0.8)');
      glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cur.px, cur.py, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfeff';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cur.px, cur.py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Landing pulse
      if (statusRef.current === 'landed') {
        const since = s.clock - s.landedAt;
        if (since < 1.2) {
          const r = 6 + since * 34;
          ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, 0.6 * (1 - since / 1.2))})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cur.px, originY, r, r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Legend / status chip
      ctx.font = '11px Inter, sans-serif';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.textAlign = 'left';
      if (drag) {
        ctx.fillStyle = '#22d3ee';
        ctx.fillText('— With air drag', 14, 18);
        ctx.fillStyle = '#c084fc';
        ctx.fillText('┄ Vacuum (no drag)', 14, 34);
      } else {
        ctx.fillText('Ideal trajectory (no air resistance)', 14, 18);
      }
    },
    { running },
  );

  const isActive = status === 'running';

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080d1a]">
          <canvas
            ref={canvasRef}
            className="block h-[340px] w-full touch-none sm:h-[420px]"
            aria-label="Projectile motion simulation canvas"
          />
          <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 backdrop-blur">
              g = {gravity.toFixed(2)} m/s²
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur ${
                status === 'running'
                  ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300'
                  : status === 'landed'
                    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                    : 'border-white/10 bg-slate-950/80 text-slate-400'
              }`}
            >
              {status === 'ready'
                ? 'Ready to launch'
                : status === 'running'
                  ? 'In flight'
                  : status === 'paused'
                    ? 'Paused'
                    : 'Landed'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLaunch}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300"
          >
            {isActive ? <Pause className="h-4 w-4" /> : status === 'paused' ? <Play className="h-4 w-4" /> : <Rocket className="h-4 w-4" />}
            {isActive ? 'Pause' : status === 'paused' ? 'Resume' : status === 'landed' ? 'Launch Again' : 'Launch'}
          </button>
          <button
            type="button"
            onClick={() => resetSim('ready')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-slate-400">Speed</span>
            <PillGroup
              ariaLabel="Simulation playback speed"
              options={[
                { value: '0.25', label: '0.25×' },
                { value: '0.5', label: '0.5×' },
                { value: '1', label: '1×' },
                { value: '2', label: '2×' },
              ]}
              value={timeScale}
              onChange={setTimeScale}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatCard label="Elapsed time (t)" value={`${telemetry.t.toFixed(2)} s`} />
          <StatCard label="Height (y)" value={`${telemetry.y.toFixed(1)} m`} accentClass="text-fuchsia-300" />
          <StatCard label="Distance (x)" value={`${telemetry.x.toFixed(1)} m`} accentClass="text-emerald-300" />
          <StatCard label="Speed (|v|)" value={`${telemetry.speed.toFixed(1)} m/s`} accentClass="text-sky-300" />
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Environment
          </h4>
          <PillGroup
            ariaLabel="Gravity preset"
            options={[
              { value: 'earth', label: 'Earth' },
              { value: 'moon', label: 'Moon' },
              { value: 'mars', label: 'Mars' },
              { value: 'jupiter', label: 'Jupiter' },
              ...(planet === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []),
            ]}
            value={planet}
            onChange={(p) => selectPlanet(p)}
          />
        </div>

        <div className="space-y-4">
          <Slider
            label="Launch speed"
            labelTex="v_0"
            value={speed}
            min={5}
            max={65}
            step={1}
            unit="m/s"
            onChange={(v) => setSpeed(v)}
          />
          <Slider
            label="Launch angle"
            labelTex={'\\theta'}
            value={angle}
            min={5}
            max={85}
            step={1}
            unit="°"
            onChange={(v) => setAngle(v)}
          />
          <Slider
            label="Platform height"
            labelTex="h_0"
            value={height0}
            min={0}
            max={30}
            step={0.5}
            unit="m"
            onChange={(v) => setHeight0(v)}
          />
          <Slider
            label="Gravity"
            labelTex="g"
            value={gravity}
            min={1}
            max={25}
            step={0.01}
            unit="m/s²"
            format={(v) => v.toFixed(2)}
            onChange={(v) => {
              setGravity(v);
              setPlanet('custom');
            }}
          />
          {drag && (
            <Slider
              label="Drag coefficient (k/m)"
              value={dragCoeff}
              min={0.002}
              max={0.04}
              step={0.001}
              unit="m⁻¹"
              accent="#c084fc"
              format={(v) => v.toFixed(3)}
              onChange={(v) => setDragCoeff(v)}
            />
          )}
        </div>

        <div className="space-y-2 border-t border-white/[0.06] pt-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Wind className="h-3.5 w-3.5" />
            <span>Options</span>
          </div>
          <Toggle
            label="Quadratic air resistance"
            checked={drag}
            onChange={(v) => setDrag(v)}
          />
          <Toggle label="Show velocity vectors" checked={showVectors} onChange={setShowVectors} />
        </div>

        <div className="mt-auto space-y-2 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-3 text-xs">
          <div className="font-semibold text-cyan-200">Predicted flight {drag ? '(with drag)' : ''}</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[10px] text-slate-400">
                <TeX math="H" /> max
              </div>
              <div className="font-mono text-sm font-semibold text-white">{prediction.maxH.toFixed(1)} m</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">
                <TeX math="R" /> range
              </div>
              <div className="font-mono text-sm font-semibold text-white">{prediction.range.toFixed(1)} m</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">
                <TeX math="T" /> time
              </div>
              <div className="font-mono text-sm font-semibold text-white">{prediction.time.toFixed(2)} s</div>
            </div>
          </div>
          {!drag && (
            <p className="pt-1 text-[11px] leading-relaxed text-slate-400">
              Try 30° vs 60° at the same speed — complementary angles share the exact same range!
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
