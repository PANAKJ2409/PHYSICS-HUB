import { useMemo, useState } from 'react';
import { Check, Copy, Hash, Search } from 'lucide-react';
import { CONSTANTS } from '../data/constants';
import { SectionHeading } from './SectionHeading';
import { TeX } from './TeX';

const EXACT_IDS = new Set(['c', 'h', 'e', 'NA', 'kB', 'g']);
const GROUPS = ['All', 'Universal', 'Electromagnetic', 'Atomic', 'Physicochemical'] as const;

export function ConstantsSection() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONSTANTS.filter((c) => {
      if (group !== 'All' && c.category !== group) return false;
      if (!q) return true;
      return `${c.name} ${c.tags} ${c.unit}`.toLowerCase().includes(q);
    });
  }, [group, query]);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="constants" className="relative scroll-mt-20 border-y border-white/[0.05] bg-white/[0.012] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Fundamental Constants"
          title="The numbers woven into reality"
          description="CODATA-recommended values of nature’s fundamental constants. Click any card to copy its numeric value straight into your calculations."
          icon={Hash}
          accent="text-amber-300 bg-amber-400/10 border-amber-400/20"
        />

        <div className="mb-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
          <div className="flex flex-wrap justify-center gap-1.5">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  group === g
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter constants…"
              aria-label="Filter physical constants"
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel py-12 text-center text-sm text-slate-400">
            No constants match “{query}”. Try “mass”, “quantum”, or “electric”.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((c) => {
              const copied = copiedId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleCopy(c.id, c.value)}
                  title={`Copy ${c.value}`}
                  className="group relative flex flex-col rounded-2xl border border-white/[0.07] bg-[#0b1020]/80 p-4 text-left transition hover:border-amber-400/35 hover:bg-[#0f1629]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-10 min-w-[40px] items-center justify-center rounded-xl bg-amber-400/10 px-2 text-lg text-amber-300">
                      <TeX math={c.symbol} />
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        copied
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'text-slate-500 group-hover:bg-white/[0.05] group-hover:text-amber-200'
                      }`}
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-white">{c.name}</h3>
                  <div className="mt-2 overflow-x-auto text-sm text-slate-200">
                    <TeX math={c.displayValue} />
                    <span className="ml-1.5 font-mono text-[11px] text-slate-400">{c.unit}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 pt-1 text-[10px]">
                    <span className="text-slate-500">{c.category}</span>
                    {EXACT_IDS.has(c.id) && (
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-1.5 py-0.5 font-medium text-emerald-300">
                        SI exact
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
