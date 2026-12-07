import { useRef } from 'react';
import { ArrowRight, Atom, FlaskConical, Sigma, Sparkles } from 'lucide-react';
import { HeroCanvas } from './HeroCanvas';
import { TeX } from './TeX';
import { FORMULAS } from '../data/formulas';
import { CONSTANTS } from '../data/constants';

export function Hero({ onOpenLab }: { onOpenLab: () => void }) {
  const heroRef = useRef<HTMLElement | null>(null);

  return (
    <header
      ref={heroRef}
      className="grid-bg relative isolate overflow-hidden border-b border-white/[0.06] pt-28 sm:pt-32"
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-120px] top-24 h-[380px] w-[380px] rounded-full bg-violet-600/10 blur-[110px]" />
      <HeroCanvas containerRef={heroRef} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060913] to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center lg:mx-0 lg:max-w-xl xl:max-w-2xl lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3.5 py-1.5 text-xs font-medium text-cyan-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
            </span>
            Interactive physics playground — no setup required
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4.1rem]">
            The universe makes sense when you{' '}
            <span className="text-gradient">play with its laws.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg lg:mx-0">
            Launch projectiles on Mars, bend light with interference, sculpt electric fields, and
            solve real equations — all in one hands-on hub built for curious minds and students.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a href="#lab" onClick={onOpenLab} className="btn-primary w-full sm:w-auto">
              <FlaskConical className="h-4 w-4" />
              Launch Interactive Lab
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#formulas" className="btn-secondary w-full sm:w-auto">
              <Sigma className="h-4 w-4" />
              Explore Formula Solver
            </a>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-7 sm:grid-cols-4">
            {[
              { value: '4', label: 'Live simulations' },
              { value: `${FORMULAS.length}`, label: 'Formula calculators' },
              { value: '6', label: 'Physics branches' },
              { value: `${CONSTANTS.length}`, label: 'CODATA constants' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col text-center lg:text-left">
                <dt className="order-2 text-xs text-slate-400">{item.label}</dt>
                <dd className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Floating equation cards on large screens */}
        <div className="pointer-events-none absolute right-4 top-6 hidden h-[530px] w-[330px] xl:block 2xl:right-10">
          <div className="glass-panel animate-float-slow absolute right-0 top-0 w-64 p-4 shadow-2xl shadow-cyan-500/10">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
              <Atom className="h-3.5 w-3.5" /> Mass–Energy
            </div>
            <TeX math="E = mc^2" block className="py-2 text-center text-xl text-white" />
            <p className="text-[11px] leading-relaxed text-slate-400">
              1 gram of matter holds ≈ 9 × 10¹³ J — as much energy as 21 kilotons of TNT.
            </p>
          </div>

          <div
            className="glass-panel animate-float-slow absolute left-0 top-[186px] w-60 p-4 shadow-2xl shadow-violet-500/10"
            style={{ animationDelay: '-2.5s' }}
          >
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
              <Sparkles className="h-3.5 w-3.5" /> Gravitation
            </div>
            <TeX math={'F = G\\frac{m_1 m_2}{r^2}'} block className="py-2 text-center text-lg text-white" />
            <p className="text-[11px] leading-relaxed text-slate-400">
              The same inverse-square law guides falling apples and orbiting galaxies.
            </p>
          </div>

          <div
            className="glass-panel animate-float-slow absolute bottom-0 right-2 w-64 p-4 shadow-2xl shadow-sky-500/10"
            style={{ animationDelay: '-5s' }}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Quantum Wavefunction
            </div>
            <TeX
              math={'i\\hbar\\frac{\\partial}{\\partial t}\\Psi = \\hat{H}\\Psi'}
              block
              className="py-2 text-center text-base text-white"
            />
            <p className="text-[11px] leading-relaxed text-slate-400">
              Schrödinger’s equation governs how quantum probabilities evolve in time.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
