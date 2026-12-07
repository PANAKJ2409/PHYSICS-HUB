import { useEffect, useState } from 'react';
import { FlaskConical, Menu, Search, X } from 'lucide-react';

const NAV_LINKS = [
  { id: 'lab', label: 'Lab' },
  { id: 'topics', label: 'Topics' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'constants', label: 'Constants' },
  { id: 'quiz', label: 'Quiz' },
];

export function AtomLogo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nav-atom-g" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="32" rx="26" ry="10" stroke="url(#nav-atom-g)" strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)" stroke="url(#nav-atom-g)" strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)" stroke="url(#nav-atom-g)" strokeWidth="3" />
      <circle cx="32" cy="32" r="5" fill="#22d3ee" />
    </svg>
  );
}

export function Navbar({ onSearchClick }: { onSearchClick: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.1, 0.25] },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  return (
    <nav
      aria-label="Main navigation"
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/[0.07] bg-[#060913]/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white"
          onClick={() => setMobileOpen(false)}
        >
          <AtomLogo />
          <span>
            Physics<span className="text-cyan-300">Hub</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={active === link.id ? 'location' : undefined}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                active === link.id
                  ? 'bg-white/[0.07] text-cyan-300'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSearchClick}
            className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400 transition hover:border-white/20 hover:text-slate-200 sm:inline-flex"
            title="Search formulas (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search formulas</span>
            <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              ⌘K
            </kbd>
          </button>
          <a href="#lab" className="hidden items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300 lg:inline-flex">
            <FlaskConical className="h-3.5 w-3.5" />
            Open Lab
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:bg-white/[0.06] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.06] bg-[#060913]/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active === link.id ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'
                }`}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSearchClick();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm font-medium text-slate-200"
            >
              <Search className="h-4 w-4" /> Search formulas
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
