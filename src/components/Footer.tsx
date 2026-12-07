import { ArrowUp } from 'lucide-react';
import { AtomLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#050810]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <a href="#top" className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-white">
              <AtomLogo />
              <span>
                Physics<span className="text-cyan-300">Hub</span>
              </span>
            </a>
            <p className="mt-3 text-sm italic leading-relaxed text-slate-400">
              “What I cannot create, I do not understand.”
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">— Richard P. Feynman</p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Built for students, educators, and curious minds. All simulations run locally in your
              browser — free, fast, and distraction-free.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-14">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Explore</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li><a href="#lab" className="transition hover:text-cyan-300">Interactive Lab</a></li>
                <li><a href="#topics" className="transition hover:text-cyan-300">Topic Guides</a></li>
                <li><a href="#formulas" className="transition hover:text-cyan-300">Formula Solver</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Practice</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li><a href="#constants" className="transition hover:text-cyan-300">Physical Constants</a></li>
                <li><a href="#quiz" className="transition hover:text-cyan-300">Concept Quiz</a></li>
                <li><a href="#top" className="transition hover:text-cyan-300">Back to top</a></li>
              </ul>
            </div>
          </div>

          <a
            href="#top"
            aria-label="Back to top"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-300 md:inline-flex"
          >
            <ArrowUp className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} Physics Hub. Learn by experimenting.</span>
          <span className="font-mono text-[11px]">React · TypeScript · HTML5 Canvas · KaTeX</span>
        </div>
      </div>
    </footer>
  );
}
