import { useRef, useState } from 'react';
import { Eraser, Minus, MousePointer2, Plus, RotateCcw, Zap } from 'lucide-react';
import { useCanvas } from '../hooks/useCanvas';
import { PillGroup, Slider, StatCard, Toggle } from '../components/ui/Controls';

type Preset = 'dipole' | 'like' | 'capacitor' | 'quadrupole' | 'single' | 'custom';
type Tool = 'positive' | 'negative' | 'erase';

interface Charge {
  id: number;
  x: number;
  y: number;
  q: number; // in nanocoulombs (nC)
}

// 1 px = 1 cm: k_e * 1e-9 * 100 = 898.8 V·px per nC
const V_UNIT = 898.8;
const SOFT_PX = 5;

let chargeId = 1;

function makePreset(p: Exclude<Preset, 'custom'>): Charge[] {
  if (p === 'dipole') {
    return [
      { id: chargeId++, x: -85, y: 0, q: 2 },
      { id: chargeId++, x: 85, y: 0, q: -2 },
    ];
  }
  if (p === 'like') {
    return [
      { id: chargeId++, x: -85, y: 0, q: 2 },
      { id: chargeId++, x: 85, y: 0, q: 2 },
    ];
  }
  if (p === 'capacitor') {
    const list: Charge[] = [];
    for (let i = 0; i < 6; i++) {
      const y = -105 + i * 42;
      list.push({ id: chargeId++, x: -85, y, q: 1 });
      list.push({ id: chargeId++, x: 85, y, q: -1 });
    }
    return list;
  }
  if (p === 'quadrupole') {
    return [
      { id: chargeId++, x: -80, y: -80, q: 2 },
      { id: chargeId++, x: 80, y: -80, q: -2 },
      { id: chargeId++, x: 80, y: 80, q: 2 },
      { id: chargeId++, x: -80, y: 80, q: -2 },
    ];
  }
  return [{ id: chargeId++, x: 0, y: 0, q: 3 }];
}

function fieldAt(x: number, y: number, charges: Charge[]): { ex: number; ey: number; v: number } {
  let ex = 0;
  let ey = 0;
  let v = 0;
  const soft2 = SOFT_PX * SOFT_PX;
  for (let i = 0; i < charges.length; i++) {
    const c = charges[i];
    const dx = x - c.x;
    const dy = y - c.y;
    const r2 = dx * dx + dy * dy + soft2;
    const r = Math.sqrt(r2);
    const w = V_UNIT * c.q;
    v += w / r;
    const f = w / (r2 * r);
    ex += dx * f;
    ey += dy * f;
  }
  return { ex, ey, v };
}

interface FlowParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  life: number;
}

export function ElectricFieldSim({ running = true }: { running?: boolean }) {
  const [preset, setPreset] = useState<Preset>('dipole');
  const [tool, setTool] = useState<Tool>('positive');
  const [magnitude, setMagnitude] = useState(2);
  const [showLines, setShowLines] = useState(true);
  const [showPotential, setShowPotential] = useState(true);
  const [showVectors, setShowVectors] = useState(false);
  const [showFlow, setShowFlow] = useState(true);
  const [probe, setProbe] = useState<{ e: number; v: number } | null>(null);
  const [counts, setCounts] = useState({ pos: 1, neg: 1, net: 0 });

  const stateRef = useRef<{
    charges: Charge[];
    dragId: number | null;
    dragOffset: { x: number; y: number };
    hover: { x: number; y: number } | null;
    flow: FlowParticle[];
    staticCanvas: HTMLCanvasElement | null;
    staticKey: string;
  } | null>(null);

  if (!stateRef.current) {
    stateRef.current = {
      charges: makePreset('dipole'),
      dragId: null,
      dragOffset: { x: 0, y: 0 },
      hover: null,
      flow: [],
      staticCanvas: null,
      staticKey: '',
    };
  }
  const st = stateRef.current;

  const toolRef = useRef(tool);
  toolRef.current = tool;
  const magRef = useRef(magnitude);
  magRef.current = magnitude;
  const flowRef = useRef(showFlow);
  flowRef.current = showFlow;

  const syncCounts = () => {
    const pos = st.charges.filter((c) => c.q > 0).length;
    const neg = st.charges.filter((c) => c.q < 0).length;
    const net = st.charges.reduce((s, c) => s + c.q, 0);
    setCounts({ pos, neg, net });
  };

  const invalidateStatic = () => {
    st.staticKey = '';
  };

  const applyPreset = (p: Preset) => {
    if (p === 'custom') return;
    st.charges = makePreset(p);
    st.flow = [];
    setPreset(p);
    invalidateStatic();
    syncCounts();
  };

  const renderStaticLayer = (W: number, H: number) => {
    const charges = st.charges;
    const key = `${W}x${H}:${showLines}:${showPotential}:${showVectors}:${charges
      .map((c) => `${c.id}:${c.x.toFixed(1)},${c.y.toFixed(1)},${c.q}`)
      .join('|')}`;
    if (st.staticKey === key && st.staticCanvas) return;

    if (!st.staticCanvas) st.staticCanvas = document.createElement('canvas');
    const off = st.staticCanvas;
    off.width = Math.max(1, Math.round(W));
    off.height = Math.max(1, Math.round(H));
    const ctx = off.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const toWorld = (px: number, py: number) => ({ x: px - cx, y: -(py - cy) });

    // Potential heatmap + marching-squares equipotentials on coarse grid
    if (showPotential && charges.length > 0) {
      const cell = 6;
      const gw = Math.ceil(W / cell) + 1;
      const gh = Math.ceil(H / cell) + 1;
      const pot = new Float32Array(gw * gh);
      const potCanvas = document.createElement('canvas');
      potCanvas.width = gw;
      potCanvas.height = gh;
      const pctx = potCanvas.getContext('2d')!;
      const img = pctx.createImageData(gw, gh);

      for (let gy = 0; gy < gh; gy++) {
        for (let gx = 0; gx < gw; gx++) {
          const w = toWorld(gx * cell, gy * cell);
          const { v } = fieldAt(w.x, w.y, charges);
          const idx = gy * gw + gx;
          pot[idx] = v;
          const t = Math.tanh(v / 220);
          const p = idx * 4;
          if (t > 0) {
            img.data[p] = 251 * t * 0.55;
            img.data[p + 1] = 146 * t * 0.22;
            img.data[p + 2] = 60 * t * 0.12;
          } else {
            const nt = -t;
            img.data[p] = 56 * nt * 0.22;
            img.data[p + 1] = 189 * nt * 0.42;
            img.data[p + 2] = 248 * nt * 0.55;
          }
          img.data[p + 3] = 180;
        }
      }
      pctx.putImageData(img, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 0.75;
      ctx.drawImage(potCanvas, 0, 0, gw * cell, gh * cell);
      ctx.restore();

      // Marching squares isolines
      const levels = [-360, -180, -90, -45, 45, 90, 180, 360];
      ctx.lineWidth = 1;
      for (const level of levels) {
        ctx.strokeStyle =
          level > 0 ? 'rgba(251, 191, 36, 0.22)' : 'rgba(56, 189, 248, 0.22)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        for (let gy = 0; gy < gh - 1; gy++) {
          for (let gx = 0; gx < gw - 1; gx++) {
            const v0 = pot[gy * gw + gx] - level;
            const v1 = pot[gy * gw + gx + 1] - level;
            const v2 = pot[(gy + 1) * gw + gx + 1] - level;
            const v3 = pot[(gy + 1) * gw + gx] - level;
            let mask = 0;
            if (v0 > 0) mask |= 1;
            if (v1 > 0) mask |= 2;
            if (v2 > 0) mask |= 4;
            if (v3 > 0) mask |= 8;
            if (mask === 0 || mask === 15) continue;

            const x0 = gx * cell;
            const y0 = gy * cell;
            const top = { x: x0 + cell * (v0 / (v0 - v1)), y: y0 };
            const right = { x: x0 + cell, y: y0 + cell * (v1 / (v1 - v2)) };
            const bottom = { x: x0 + cell * (v3 / (v3 - v2)), y: y0 + cell };
            const left = { x: x0, y: y0 + cell * (v0 / (v0 - v3)) };

            const seg = (a: { x: number; y: number }, b: { x: number; y: number }) => {
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
            };
            switch (mask) {
              case 1:
              case 14:
                seg(left, top);
                break;
              case 2:
              case 13:
                seg(top, right);
                break;
              case 3:
              case 12:
                seg(left, right);
                break;
              case 4:
              case 11:
                seg(right, bottom);
                break;
              case 6:
              case 9:
                seg(top, bottom);
                break;
              case 7:
              case 8:
                seg(left, bottom);
                break;
              case 5:
                seg(left, top);
                seg(right, bottom);
                break;
              case 10:
                seg(top, right);
                seg(left, bottom);
                break;
            }
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Vector grid
    if (showVectors && charges.length > 0) {
      const gridStep = 30;
      for (let py = gridStep / 2; py < H; py += gridStep) {
        for (let px = gridStep / 2; px < W; px += gridStep) {
          const w = toWorld(px, py);
          const { ex, ey } = fieldAt(w.x, w.y, charges);
          const mag = Math.hypot(ex, ey);
          if (mag < 1e-4) continue;
          const ux = ex / mag;
          const uy = -ey / mag;
          const len = Math.min(13, 4 + Math.log10(1 + mag * 100) * 3);
          const alpha = Math.min(0.85, 0.25 + Math.log10(1 + mag * 100) * 0.2);
          ctx.strokeStyle = `rgba(226, 232, 240, ${alpha})`;
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
          ctx.lineWidth = 1.2;
          const x2 = px + ux * len;
          const y2 = py + uy * len;
          ctx.beginPath();
          ctx.moveTo(px - ux * len * 0.4, py - uy * len * 0.4);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const a = Math.atan2(uy, ux);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 4.5 * Math.cos(a - 0.45), y2 - 4.5 * Math.sin(a - 0.45));
          ctx.lineTo(x2 - 4.5 * Math.cos(a + 0.45), y2 - 4.5 * Math.sin(a + 0.45));
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Field lines (midpoint RK2 streamline tracing)
    if (showLines && charges.length > 0) {
      const positives = charges.filter((c) => c.q > 0);
      const negatives = charges.filter((c) => c.q < 0);
      const hasBoth = positives.length > 0 && negatives.length > 0;

      const trace = (startX: number, startY: number, dirSign: 1 | -1) => {
        let x = startX;
        let y = startY;
        const pts: { px: number; py: number }[] = [{ px: cx + x, py: cy - y }];
        const stepSize = 4;
        for (let step = 0; step < 380; step++) {
          const f1 = fieldAt(x, y, charges);
          const m1 = Math.hypot(f1.ex, f1.ey);
          if (m1 < 1e-5) break;
          const mx = x + (dirSign * f1.ex * stepSize * 0.5) / m1;
          const my = y + (dirSign * f1.ey * stepSize * 0.5) / m1;
          const f2 = fieldAt(mx, my, charges);
          const m2 = Math.hypot(f2.ex, f2.ey);
          if (m2 < 1e-6) break;
          x += (dirSign * f2.ex * stepSize) / m2;
          y += (dirSign * f2.ey * stepSize) / m2;

          const px = cx + x;
          const py = cy - y;
          if (px < -10 || px > W + 10 || py < -10 || py > H + 10) break;

          let hit = false;
          for (const c of charges) {
            const d = Math.hypot(x - c.x, y - c.y);
            if (step > 4 && d < 12) {
              hit = true;
              break;
            }
            if (step > 8 && dirSign === 1 && c.q < 0 && d < 14) {
              hit = true;
              break;
            }
          }
          pts.push({ px, py });
          if (hit) break;
        }
        return pts;
      };

      const drawLinesFrom = (sourceCharges: Charge[], dirSign: 1 | -1) => {
        for (const c of sourceCharges) {
          const seeds = Math.min(24, 8 + Math.abs(c.q) * 4);
          for (let s = 0; s < seeds; s++) {
            const ang = (s / seeds) * Math.PI * 2;
            const sx = c.x + Math.cos(ang) * 13;
            const sy = c.y + Math.sin(ang) * 13;
            const pts = trace(sx, sy, dirSign);
            if (pts.length < 4) continue;
            ctx.beginPath();
            ctx.moveTo(pts[0].px, pts[0].py);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].px, pts[i].py);
            ctx.stroke();

            // Arrowhead midway
            const mid = Math.floor(pts.length * 0.55);
            if (mid > 1 && mid < pts.length - 1) {
              const a = pts[mid - 1];
              const b = pts[mid + 1];
              const theta = Math.atan2(b.py - a.py, b.px - a.px);
              ctx.beginPath();
              ctx.moveTo(b.px, b.py);
              ctx.lineTo(b.px - 6 * Math.cos(theta - 0.42), b.py - 6 * Math.sin(theta - 0.42));
              ctx.lineTo(b.px - 6 * Math.cos(theta + 0.42), b.py - 6 * Math.sin(theta + 0.42));
              ctx.closePath();
              ctx.fill();
            }
          }
        }
      };

      ctx.strokeStyle = hasBoth ? 'rgba(226, 232, 240, 0.5)' : 'rgba(226, 232, 240, 0.45)';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 1.15;
      if (positives.length > 0) drawLinesFrom(positives, 1);
      if (negatives.length > 0 && positives.length === 0) drawLinesFrom(negatives, -1);
    }

    st.staticKey = key;
  };

  const spawnFlowParticle = (W: number, H: number): FlowParticle => {
    const positives = st.charges.filter((c) => c.q > 0);
    if (positives.length > 0) {
      const c = positives[Math.floor(Math.random() * positives.length)];
      const a = Math.random() * Math.PI * 2;
      const x = W / 2 + c.x + Math.cos(a) * 15;
      const y = H / 2 - c.y - Math.sin(a) * 15;
      return { x, y, px: x, py: y, life: 1 };
    }
    // Only negative charges: spawn at edges and flow inward
    const edge = Math.floor(Math.random() * 4);
    const x = edge === 0 ? 0 : edge === 1 ? W : Math.random() * W;
    const y = edge === 2 ? 0 : edge === 3 ? H : Math.random() * H;
    return { x, y, px: x, py: y, life: 1 };
  };

  const { canvasRef, sizeRef } = useCanvas(
    (ctx, W, H, dt) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, W, H);

      // Subtle dot grid
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
      for (let y = 15; y < H; y += 30) {
        for (let x = 15; x < W; x += 30) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      if (st.charges.length > 0) {
        renderStaticLayer(W, H);
        if (st.staticCanvas) ctx.drawImage(st.staticCanvas, 0, 0, W, H);
      }

      const cx = W / 2;
      const cy = H / 2;

      // Flow particles
      if (flowRef.current && st.charges.length > 0) {
        const target = Math.min(110, 45 + st.charges.length * 8);
        while (st.flow.length < target) st.flow.push(spawnFlowParticle(W, H));
        if (st.flow.length > target) st.flow.length = target;

        ctx.strokeStyle = 'rgba(240, 249, 255, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let i = 0; i < st.flow.length; i++) {
          const p = st.flow[i];
          p.px = p.x;
          p.py = p.y;
          const wx = p.x - cx;
          const wy = -(p.y - cy);
          const { ex, ey } = fieldAt(wx, wy, st.charges);
          const mag = Math.hypot(ex, ey);
          p.life -= dt * 0.12;

          let absorbed = mag < 1e-5 || p.life <= 0;
          for (const c of st.charges) {
            if (c.q < 0 && Math.hypot(wx - c.x, wy - c.y) < 12) absorbed = true;
          }
          if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) absorbed = true;

          if (absorbed || mag < 1e-5) {
            st.flow[i] = spawnFlowParticle(W, H);
            continue;
          }
          const speed = 42;
          p.x += (ex / mag) * speed * dt;
          p.y -= (ey / mag) * speed * dt;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      } else if (st.flow.length > 0) {
        st.flow = [];
      }

      // Charges
      for (const c of st.charges) {
        const px = cx + c.x;
        const py = cy - c.y;
        const positive = c.q > 0;
        const r = Math.min(18, 10 + Math.abs(c.q) * 1.4);
        const color = positive ? '#fb923c' : '#38bdf8';
        const grad = ctx.createRadialGradient(px, py, r * 0.5, px, py, r * 2.4);
        grad.addColorStop(0, positive ? 'rgba(251,146,60,0.45)' : 'rgba(56,189,248,0.45)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = positive ? '#9a3412' : '#075985';
        ctx.strokeStyle = color;
        ctx.lineWidth = st.dragId === c.id ? 3 : 2;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // + or − symbol
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - r * 0.42, py);
        ctx.lineTo(px + r * 0.42, py);
        if (positive) {
          ctx.moveTo(px, py - r * 0.42);
          ctx.lineTo(px, py + r * 0.42);
        }
        ctx.stroke();
      }

      // Hover probe vector
      if (st.hover && st.dragId === null) {
        const px = cx + st.hover.x;
        const py = cy - st.hover.y;
        const { ex, ey } = fieldAt(st.hover.x, st.hover.y, st.charges);
        const mag = Math.hypot(ex, ey);
        if (mag > 1e-5) {
          const len = 26;
          const ux = ex / mag;
          const uy = -ey / mag;
          ctx.strokeStyle = '#fde047';
          ctx.fillStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + ux * len, py + uy * len);
          ctx.stroke();
          const a = Math.atan2(uy, ux);
          const tx = px + ux * len;
          const ty = py + uy * len;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx - 7 * Math.cos(a - 0.4), ty - 7 * Math.sin(a - 0.4));
          ctx.lineTo(tx - 7 * Math.cos(a + 0.4), ty - 7 * Math.sin(a + 0.4));
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    { running },
  );

  const toWorldCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left - sizeRef.current.width / 2,
      y: -(clientY - rect.top - sizeRef.current.height / 2),
    };
  };

  const updateProbeAt = (w: { x: number; y: number }) => {
    const { ex, ey, v } = fieldAt(w.x, w.y, st.charges);
    setProbe({ e: Math.hypot(ex, ey) * 100, v });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = toWorldCoords(e.clientX, e.clientY);
    const hit = [...st.charges]
      .reverse()
      .find((c) => Math.hypot(w.x - c.x, w.y - c.y) < 16);

    if (hit) {
      if (toolRef.current === 'erase') {
        st.charges = st.charges.filter((c) => c.id !== hit.id);
        setPreset('custom');
        invalidateStatic();
        syncCounts();
        updateProbeAt(w);
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      st.dragId = hit.id;
      st.dragOffset = { x: hit.x - w.x, y: hit.y - w.y };
      return;
    }

    if (toolRef.current === 'erase') return;
    if (st.charges.length >= 28) return;
    const q = toolRef.current === 'positive' ? magRef.current : -magRef.current;
    st.charges = [...st.charges, { id: chargeId++, x: w.x, y: w.y, q }];
    setPreset('custom');
    invalidateStatic();
    syncCounts();
    updateProbeAt(w);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = toWorldCoords(e.clientX, e.clientY);
    st.hover = w;
    if (st.dragId !== null) {
      const c = st.charges.find((ch) => ch.id === st.dragId);
      if (c) {
        c.x = w.x + st.dragOffset.x;
        c.y = w.y + st.dragOffset.y;
        invalidateStatic();
      }
    }
    updateProbeAt(w);
  };

  const handlePointerUp = () => {
    st.dragId = null;
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080d1a]">
          <canvas
            ref={canvasRef}
            className="block h-[340px] w-full touch-none sm:h-[420px]"
            style={{ cursor: tool === 'erase' ? 'not-allowed' : 'crosshair' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              st.hover = null;
              st.dragId = null;
              setProbe(null);
            }}
            aria-label="Electric field visualizer. Click to place charges or drag existing charges."
          />

          <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-white/[0.06] bg-slate-950/75 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
            <span className="font-semibold text-amber-300">Click</span> to add charge ·{' '}
            <span className="font-semibold text-sky-300">Drag</span> charges ·{' '}
            <span className="font-semibold text-yellow-300">Hover</span> to probe
          </div>

          <div className="pointer-events-none absolute right-3 top-3 rounded-lg border border-white/[0.08] bg-slate-950/85 px-3 py-2 font-mono text-[11px] leading-relaxed backdrop-blur">
            {probe ? (
              <>
                <div className="text-yellow-200">|E| = {probe.e.toFixed(0)} N/C</div>
                <div className={probe.v >= 0 ? 'text-amber-300' : 'text-sky-300'}>
                  V = {probe.v >= 0 ? '+' : ''}
                  {probe.v.toFixed(1)} V
                </div>
              </>
            ) : (
              <div className="text-slate-400">Hover canvas to probe E & V</div>
            )}
            <div className="mt-0.5 text-[9px] text-slate-500">Scale: 100 px = 1 m</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/50 p-1">
            <button
              type="button"
              aria-pressed={tool === 'positive'}
              onClick={() => setTool('positive')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                tool === 'positive'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-amber-300 hover:bg-white/[0.06]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" /> Positive
            </button>
            <button
              type="button"
              aria-pressed={tool === 'negative'}
              onClick={() => setTool('negative')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                tool === 'negative'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-sky-300 hover:bg-white/[0.06]'
              }`}
            >
              <Minus className="h-3.5 w-3.5" /> Negative
            </button>
            <button
              type="button"
              aria-pressed={tool === 'erase'}
              onClick={() => setTool('erase')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                tool === 'erase'
                  ? 'bg-rose-400 text-slate-950'
                  : 'text-rose-300 hover:bg-white/[0.06]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" /> Erase
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              st.charges = [];
              st.flow = [];
              setPreset('custom');
              invalidateStatic();
              syncCounts();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" />
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatCard label="Positive charges" value={counts.pos} accentClass="text-amber-300" />
          <StatCard label="Negative charges" value={counts.neg} accentClass="text-sky-300" />
          <StatCard
            label="Net charge"
            value={`${counts.net > 0 ? '+' : ''}${counts.net} nC`}
            accentClass="text-slate-100"
          />
          <StatCard
            label="Dipole moment (p)"
            value={
              counts.pos === 1 && counts.neg === 1
                ? `${(
                    Math.hypot(
                      st.charges.find((c) => c.q > 0)!.x - st.charges.find((c) => c.q < 0)!.x,
                      st.charges.find((c) => c.q > 0)!.y - st.charges.find((c) => c.q < 0)!.y,
                    ) /
                    100 *
                    Math.abs(st.charges.find((c) => c.q > 0)!.q)
                  ).toFixed(2)} nC·m`
                : '—'
            }
            accentClass="text-violet-300"
          />
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Charge configuration
          </h4>
          <PillGroup
            ariaLabel="Charge presets"
            accent="#fbbf24"
            options={[
              { value: 'dipole', label: 'Dipole' },
              { value: 'like', label: 'Like +' },
              { value: 'capacitor', label: 'Plates' },
              { value: 'quadrupole', label: 'Quad' },
              { value: 'single', label: 'Single' },
              ...(preset === 'custom' ? [{ value: 'custom' as Preset, label: 'Custom' }] : []),
            ]}
            value={preset}
            onChange={(p) => applyPreset(p as Preset)}
          />
        </div>

        <Slider
          label="New charge magnitude"
          labelTex="|q|"
          value={magnitude}
          min={1}
          max={5}
          step={1}
          unit="nC"
          accent="#fbbf24"
          onChange={setMagnitude}
        />

        <div className="space-y-2 border-t border-white/[0.06] pt-3">
          <Toggle label="Electric field lines" checked={showLines} onChange={setShowLines} accent="#fbbf24" />
          <Toggle
            label="Potential & equipotentials"
            checked={showPotential}
            onChange={setShowPotential}
            accent="#fbbf24"
          />
          <Toggle label="Vector arrow grid" checked={showVectors} onChange={setShowVectors} accent="#fbbf24" />
          <Toggle label="Animated flow tracers" checked={showFlow} onChange={setShowFlow} accent="#fbbf24" />
        </div>

        <div className="mt-auto rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
            {preset === 'capacitor' ? <Zap className="h-3.5 w-3.5" /> : <MousePointer2 className="h-3.5 w-3.5" />}
            {preset === 'capacitor' ? 'Uniform field between plates' : 'Reading the field'}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            {preset === 'capacitor'
              ? 'Between oppositely charged plates the field lines are parallel and evenly spaced: E ≈ σ/ε₀ is nearly uniform, while edge fields fringe outward.'
              : 'Field lines leave + charges and enter − charges. Closer spacing means stronger E. Dashed contours connect points of equal electric potential — E is always perpendicular to them!'}
          </p>
        </div>
      </aside>
    </div>
  );
}
