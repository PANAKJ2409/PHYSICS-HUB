import { useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Waves } from 'lucide-react';
import { useCanvas } from '../hooks/useCanvas';
import { PillGroup, Slider, StatCard } from '../components/ui/Controls';

type ViewMode = 'ripples' | 'intensity';

interface FieldCache {
  key: string;
  gw: number;
  gh: number;
  step: number;
  srcX: number;
  screenX: number;
  sourcesY: number[];
  dists: Float32Array[];
  attens: Float32Array[];
  offscreen: HTMLCanvasElement | null;
  intensityKey: string;
  intensityPixels: Uint8ClampedArray | null;
  screenIntensity: Float32Array;
}

const STEP = 3;

export function WaveSim({ running = true }: { running?: boolean }) {
  const [sourceCount, setSourceCount] = useState('2');
  const [wavelength, setWavelength] = useState(18);
  const [separation, setSeparation] = useState(64);
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [waveSpeed, setWaveSpeed] = useState(52);
  const [paused, setPaused] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('ripples');
  const [stats, setStats] = useState({ freq: 2.89, fringe: 0, centralMax: true });

  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const simTime = useRef(0);
  const cacheRef = useRef<FieldCache | null>(null);
  const lastSync = useRef(0);
  const wallClock = useRef(0);

  const { canvasRef } = useCanvas(
    (ctx, W, H, dt) => {
      wallClock.current += dt;
      if (!pausedRef.current && viewMode === 'ripples') {
        simTime.current += dt;
      }
      const t = simTime.current;
      const N = Number(sourceCount);
      const k = (2 * Math.PI) / wavelength;
      const omega = 2 * Math.PI * (waveSpeed / wavelength);
      const phaseStep = (phaseDeg * Math.PI) / 180;

      const srcX = Math.max(42, W * 0.18);
      const screenX = W - Math.max(48, W * 0.085);
      const tankW = screenX + 6;
      const gw = Math.max(1, Math.ceil(tankW / STEP));
      const gh = Math.max(1, Math.ceil(H / STEP));

      const spacing = N === 1 ? 0 : separation;
      const sourcesY: number[] = [];
      for (let i = 0; i < N; i++) {
        sourcesY.push(H / 2 + (i - (N - 1) / 2) * spacing);
      }

      const geomKey = `${gw}x${gh}:${srcX.toFixed(1)}:${sourcesY.map((y) => y.toFixed(1)).join(',')}`;
      let cache = cacheRef.current;
      if (!cache || cache.key !== geomKey) {
        const dists: Float32Array[] = [];
        const attens: Float32Array[] = [];
        for (let s = 0; s < N; s++) {
          const dArr = new Float32Array(gw * gh);
          const aArr = new Float32Array(gw * gh);
          const sy = sourcesY[s];
          let idx = 0;
          for (let gy = 0; gy < gh; gy++) {
            const y = gy * STEP;
            const dy2 = (y - sy) * (y - sy);
            for (let gx = 0; gx < gw; gx++) {
              const x = gx * STEP;
              const dx = x - srcX;
              const d = Math.sqrt(dx * dx + dy2);
              dArr[idx] = d;
              // Circular 2D wave spreading ~ 1/sqrt(r), softened near source
              aArr[idx] = 1 / Math.sqrt(1 + d / 38);
              idx++;
            }
          }
          dists.push(dArr);
          attens.push(aArr);
        }
        const offscreen = document.createElement('canvas');
        offscreen.width = gw;
        offscreen.height = gh;
        cache = {
          key: geomKey,
          gw,
          gh,
          step: STEP,
          srcX,
          screenX,
          sourcesY,
          dists,
          attens,
          offscreen,
          intensityKey: '',
          intensityPixels: null,
          screenIntensity: new Float32Array(Math.max(1, Math.floor(H))),
        };
        cacheRef.current = cache;
      }

      // Compute screen intensity (always needed for detector + fringe readout)
      const screenH = cache.screenIntensity.length;
      let maxScreenI = 1e-6;
      for (let y = 0; y < screenH; y++) {
        let re = 0;
        let im = 0;
        for (let s = 0; s < N; s++) {
          const dx = screenX - srcX;
          const dy = y - sourcesY[s];
          const d = Math.sqrt(dx * dx + dy * dy);
          const a = 1 / Math.sqrt(1 + d / 38);
          const ph = k * d + s * phaseStep;
          re += a * Math.cos(ph);
          im += a * Math.sin(ph);
        }
        const I = (re * re + im * im) / (N * N);
        cache.screenIntensity[y] = I;
        if (I > maxScreenI) maxScreenI = I;
      }
      for (let y = 0; y < screenH; y++) {
        cache.screenIntensity[y] /= maxScreenI;
      }

      // Measure fringe spacing & central character
      const cy = Math.floor(screenH / 2);
      const peaks: number[] = [];
      for (let y = cy + 4; y < screenH - 2; y++) {
        const v = cache.screenIntensity[y];
        if (
          v > 0.25 &&
          v >= cache.screenIntensity[y - 1] &&
          v > cache.screenIntensity[y + 1]
        ) {
          if (peaks.length === 0 || y - peaks[peaks.length - 1] > 5) peaks.push(y);
          if (peaks.length >= 2) break;
        }
      }
      const fringe =
        peaks.length >= 2
          ? peaks[1] - peaks[0]
          : peaks.length === 1 && cache.screenIntensity[cy] > 0.6
            ? (peaks[0] - cy) * 2
            : 0;
      const centralMax = cache.screenIntensity[cy] >= 0.5;

      if (wallClock.current - lastSync.current > 0.2) {
        lastSync.current = wallClock.current;
        setStats({ freq: waveSpeed / wavelength, fringe, centralMax });
      }

      // Render wave field into offscreen pixel buffer
      const off = cache.offscreen!;
      const octx = off.getContext('2d')!;
      const img = octx.createImageData(gw, gh);
      const data = img.data;

      if (viewMode === 'intensity') {
        const iKey = `${geomKey}:${wavelength}:${phaseDeg}`;
        if (cache.intensityKey !== iKey || !cache.intensityPixels) {
          const pixels = new Uint8ClampedArray(gw * gh * 4);
          const phases = sourcesY.map((_, s) => s * phaseStep);
          for (let i = 0; i < gw * gh; i++) {
            let re = 0;
            let im = 0;
            for (let s = 0; s < N; s++) {
              const ph = k * cache.dists[s][i] + phases[s];
              const a = cache.attens[s][i];
              re += a * Math.cos(ph);
              im += a * Math.sin(ph);
            }
            const inten = Math.min(1, (re * re + im * im) / (N * N * 0.55));
            const v = Math.pow(inten, 0.65);
            const p = i * 4;
            pixels[p] = 8 + v * 95;
            pixels[p + 1] = 13 + v * 218;
            pixels[p + 2] = 26 + v * 212;
            pixels[p + 3] = 255;
          }
          cache.intensityPixels = pixels;
          cache.intensityKey = iKey;
        }
        data.set(cache.intensityPixels);
      } else {
        const phases = sourcesY.map((_, s) => s * phaseStep - omega * t);
        const norm = 1 / Math.sqrt(N);
        for (let i = 0; i < gw * gh; i++) {
          let u = 0;
          for (let s = 0; s < N; s++) {
            u += cache.attens[s][i] * Math.sin(k * cache.dists[s][i] + phases[s]);
          }
          let v = Math.tanh(u * norm * 1.15);
          const p = i * 4;
          if (v >= 0) {
            data[p] = 8 + v * 26;
            data[p + 1] = 13 + v * 198;
            data[p + 2] = 26 + v * 212;
          } else {
            v = -v;
            data[p] = 8 + v * 224;
            data[p + 1] = 13 + v * 108;
            data[p + 2] = 26 + v * 223;
          }
          data[p + 3] = 255;
        }
      }

      octx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, gw * STEP, gh * STEP);
      ctx.restore();

      // Mask area beyond detector screen
      ctx.fillStyle = '#0b1020';
      ctx.fillRect(screenX + 4, 0, W - screenX - 4, H);

      // Barrier / source rail
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(srcX, 0);
      ctx.lineTo(srcX, H);
      ctx.stroke();

      // Sources
      sourcesY.forEach((sy, s) => {
        const pulse = viewMode === 'ripples' ? Math.sin(s * phaseStep - omega * t) : 0;
        ctx.fillStyle = pulse >= 0 ? '#67e8f9' : '#f0abfc';
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(srcX, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Detector screen fringes
      for (let y = 0; y < screenH; y++) {
        const I = cache.screenIntensity[y];
        ctx.fillStyle = `rgba(103, 232, 249, ${0.04 + I * 0.96})`;
        ctx.fillRect(screenX + 5, y, 6, 1);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.strokeRect(screenX + 4.5, 0, 7, H);

      // Intensity profile curve to the left of screen
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const curveW = Math.min(58, (screenX - srcX) * 0.18);
      for (let y = 0; y < screenH; y += 2) {
        const x = screenX - 2 - cache.screenIntensity[y] * curveW;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Central axis marker
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(srcX, H / 2);
      ctx.lineTo(screenX, H / 2);
      ctx.stroke();
      ctx.restore();

      // Labels
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
      ctx.textAlign = 'left';
      ctx.fillText('Sources', 10, 16);
      ctx.save();
      ctx.translate(W - 12, H / 2);
      ctx.rotate(Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
      ctx.fillText('Detector screen', 0, 0);
      ctx.restore();
    },
    { running },
  );

  const resetWaves = () => {
    simTime.current = 0;
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080d1a]">
          <canvas
            ref={canvasRef}
            className="block h-[340px] w-full sm:h-[420px]"
            aria-label="Two-dimensional wave interference ripple tank with detector screen"
          />
          <div className="pointer-events-none absolute bottom-3 left-3 flex gap-3 rounded-lg border border-white/[0.06] bg-slate-950/80 px-3 py-1.5 text-[11px] backdrop-blur">
            {viewMode === 'ripples' ? (
              <>
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" /> Crest (+)
                </span>
                <span className="flex items-center gap-1.5 text-fuchsia-300">
                  <span className="h-2 w-2 rounded-full bg-fuchsia-400" /> Trough (−)
                </span>
              </>
            ) : (
              <span className="text-cyan-200">Bright bands = constructive interference (antinodes)</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(192,132,252,0.25)] transition hover:bg-violet-300"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={resetWaves}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset phase
          </button>
          <div className="ml-auto w-full sm:w-auto sm:min-w-[230px]">
            <PillGroup
              ariaLabel="Visualization mode"
              accent="#c084fc"
              options={[
                { value: 'ripples', label: 'Live ripples' },
                { value: 'intensity', label: 'Intensity map' },
              ]}
              value={viewMode}
              onChange={(v) => setViewMode(v as ViewMode)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatCard label="Wavelength (λ)" value={`${wavelength} px`} accentClass="text-violet-300" />
          <StatCard label="Frequency (f)" value={`${stats.freq.toFixed(2)} Hz`} accentClass="text-cyan-300" />
          <StatCard label="Wave speed (v)" value={`${waveSpeed} px/s`} accentClass="text-sky-300" />
          <StatCard
            label="Fringe spacing"
            value={stats.fringe > 0 ? `${stats.fringe} px` : '—'}
            sub={stats.centralMax ? 'Central maximum' : 'Central minimum'}
            accentClass="text-emerald-300"
          />
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Coherent sources
          </h4>
          <PillGroup
            ariaLabel="Number of wave sources"
            accent="#c084fc"
            options={[
              { value: '1', label: '1' },
              { value: '2', label: '2' },
              { value: '3', label: '3' },
              { value: '5', label: '5' },
            ]}
            value={sourceCount}
            onChange={setSourceCount}
          />
        </div>

        <div className="space-y-4">
          <Slider
            label="Wavelength"
            labelTex={'\\lambda'}
            value={wavelength}
            min={8}
            max={38}
            step={1}
            unit="px"
            accent="#c084fc"
            onChange={setWavelength}
          />
          <Slider
            label="Source separation"
            labelTex="d"
            value={separation}
            min={16}
            max={160}
            step={2}
            unit="px"
            accent="#c084fc"
            onChange={setSeparation}
          />
          <Slider
            label="Phase shift per source"
            labelTex={'\\Delta\\phi'}
            value={phaseDeg}
            min={0}
            max={360}
            step={5}
            unit="°"
            accent="#c084fc"
            onChange={setPhaseDeg}
          />
          <Slider
            label="Propagation speed"
            labelTex="v"
            value={waveSpeed}
            min={20}
            max={110}
            step={1}
            unit="px/s"
            accent="#c084fc"
            onChange={setWaveSpeed}
          />
        </div>

        <div className="mt-auto rounded-xl border border-violet-400/15 bg-violet-400/[0.04] p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-violet-200">
            <Waves className="h-3.5 w-3.5" />
            Try this experiment
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            {Number(sourceCount) === 2
              ? 'Set phase shift to 180°: the center line flips from a bright maximum to a dark nodal line. Then halve d and watch fringes double in width (Δy = λL/d).'
              : Number(sourceCount) === 1
                ? 'A single source emits circular waves. Switch to 2 or more sources to see superposition carve stationary nodal lines.'
                : 'With 3 or 5 slits, principal maxima become sharper and narrower — the principle behind diffraction gratings and phased-array radar.'}
          </p>
        </div>
      </aside>
    </div>
  );
}
