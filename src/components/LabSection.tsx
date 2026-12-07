import { lazy, Suspense } from 'react';
import { FlaskConical, Loader2, Orbit, Rocket, Waves, Zap } from 'lucide-react';
import type { LabId } from '../types';
import { SectionHeading } from './SectionHeading';
import { TeX } from './TeX';

const ProjectileSim = lazy(() =>
  import('../sims/ProjectileSim').then((m) => ({ default: m.ProjectileSim })),
);
const OrbitSim = lazy(() => import('../sims/OrbitSim').then((m) => ({ default: m.OrbitSim })));
const WaveSim = lazy(() => import('../sims/WaveSim').then((m) => ({ default: m.WaveSim })));
const ElectricFieldSim = lazy(() =>
  import('../sims/ElectricFieldSim').then((m) => ({ default: m.ElectricFieldSim })),
);

function LabFallback() {
  return (
    <div className="flex h-[420px] items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#080d1a] text-sm text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
      Loading simulation…
    </div>
  );
}

const LABS: {
  id: LabId;
  name: string;
  shortName: string;
  icon: typeof Rocket;
  topic: string;
  equation: string;
  blurb: string;
  activeClass: string;
}[] = [
  {
    id: 'projectile',
    name: 'Projectile Motion',
    shortName: 'Projectile',
    icon: Rocket,
    topic: 'Kinematics & Dynamics',
    equation: 'x = v_0\\cos\\theta\\,t, \\quad y = h_0 + v_0\\sin\\theta\\,t - \\tfrac{1}{2}gt^2',
    blurb: 'Launch across Earth, the Moon, Mars, or Jupiter and see how angle, speed, and air drag shape a trajectory.',
    activeClass: 'bg-cyan-400 text-slate-950 border-cyan-400',
  },
  {
    id: 'orbit',
    name: 'Orbital Gravity Sandbox',
    shortName: 'Orbits',
    icon: Orbit,
    topic: 'Gravitation & N-Body',
    equation: '\\vec{a} = -\\frac{GM}{r^2}\\hat{r}, \\quad v_{\\text{circ}} = \\sqrt{\\frac{GM}{r}}',
    blurb: 'Click to drop planets into orbit, drag to slingshot new bodies, or watch three stars trace a figure-eight.',
    activeClass: 'bg-sky-400 text-slate-950 border-sky-400',
  },
  {
    id: 'waves',
    name: 'Wave Interference',
    shortName: 'Waves',
    icon: Waves,
    topic: 'Superposition & Diffraction',
    equation: 'd\\sin\\theta = m\\lambda, \\quad \\Delta y \\approx \\frac{\\lambda L}{d}',
    blurb: 'Combine up to five coherent wave sources and watch bright and dark fringes emerge on the detector.',
    activeClass: 'bg-violet-400 text-slate-950 border-violet-400',
  },
  {
    id: 'electric',
    name: 'Electric Fields',
    shortName: 'Fields',
    icon: Zap,
    topic: 'Electrostatics',
    equation: '\\vec{E} = k_e \\sum_{i} \\frac{q_i}{r_i^2}\\hat{r}_i, \\qquad \\vec{E} = -\\nabla V',
    blurb: 'Place and drag charges to sculpt field lines, equipotentials, and the uniform field of a capacitor.',
    activeClass: 'bg-amber-400 text-slate-950 border-amber-400',
  },
];

interface LabSectionProps {
  activeLab: LabId;
  onLabChange: (lab: LabId) => void;
}

export function LabSection({ activeLab, onLabChange }: LabSectionProps) {
  const current = LABS.find((l) => l.id === activeLab) ?? LABS[0];

  return (
    <section id="lab" className="relative scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Interactive Laboratory"
          title="Don’t just read physics. Run it."
          description="Four real-time simulations powered by numerical integration and live wave superposition. Tweak a variable and watch the laws of nature respond instantly."
          icon={FlaskConical}
        />

        <div
          role="tablist"
          aria-label="Simulation labs"
          className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-1.5 sm:grid-cols-4"
        >
          {LABS.map((lab) => {
            const Icon = lab.icon;
            const active = lab.id === activeLab;
            return (
              <button
                key={lab.id}
                role="tab"
                id={`lab-tab-${lab.id}`}
                aria-selected={active}
                aria-controls="lab-panel"
                onClick={() => onLabChange(lab.id)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? lab.activeClass
                    : 'border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{lab.name}</span>
                <span className="sm:hidden">{lab.shortName}</span>
              </button>
            );
          })}
        </div>

        <div
          id="lab-panel"
          role="tabpanel"
          aria-labelledby={`lab-tab-${current.id}`}
          className="rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-4 shadow-2xl shadow-black/30 sm:p-6"
        >
          <div className="mb-5 flex flex-col gap-3 border-b border-white/[0.06] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {current.topic}
              </div>
              <h3 className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl">
                {current.name}
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                {current.blurb}
              </p>
            </div>
            <div className="shrink-0 self-start rounded-xl border border-white/[0.07] bg-slate-950/60 px-4 py-2.5 text-slate-200 lg:self-center">
              <TeX math={current.equation} block />
            </div>
          </div>

          <Suspense fallback={<LabFallback />}>
            {activeLab === 'projectile' && <ProjectileSim running={activeLab === 'projectile'} />}
            {activeLab === 'orbit' && <OrbitSim running={activeLab === 'orbit'} />}
            {activeLab === 'waves' && <WaveSim running={activeLab === 'waves'} />}
            {activeLab === 'electric' && <ElectricFieldSim running={activeLab === 'electric'} />}
          </Suspense>
        </div>
      </div>
    </section>
  );
}
