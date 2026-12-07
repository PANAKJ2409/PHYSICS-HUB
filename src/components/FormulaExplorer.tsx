import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AlertTriangle, Calculator, Check, Copy, RotateCcw, Search, Sigma, X } from 'lucide-react';
import { FORMULAS, formatNumber, type Formula } from '../data/formulas';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import { SectionHeading } from './SectionHeading';
import { TeX } from './TeX';

type Filter = CategoryId | 'all';

const CATEGORY_PILL_COLORS: Record<CategoryId, string> = {
  mechanics: 'text-cyan-300 bg-cyan-400/10 border-cyan-400/20',
  electromagnetism: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
  waves: 'text-violet-300 bg-violet-400/10 border-violet-400/20',
  thermodynamics: 'text-rose-300 bg-rose-400/10 border-rose-400/20',
  modern: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
  astro: 'text-sky-300 bg-sky-400/10 border-sky-400/20',
};

interface FormulaExplorerProps {
  searchRef: RefObject<HTMLInputElement | null>;
  categoryFilter: Filter;
  onCategoryFilterChange: (c: Filter) => void;
  selectedId: string;
  onSelectFormula: (id: string) => void;
}

function defaultInputs(f: Formula): Record<string, string> {
  const out: Record<string, string> = {};
  for (const v of f.variables) out[v.key] = String(v.defaultValue);
  return out;
}

export function FormulaExplorer({
  searchRef,
  categoryFilter,
  onCategoryFilterChange,
  selectedId,
  onSelectFormula,
}: FormulaExplorerProps) {
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<string>(
    FORMULAS.find((f) => f.id === selectedId)?.defaultTarget ?? 'F',
  );
  const [inputsMap, setInputsMap] = useState<Record<string, Record<string, string>>>({});
  const [copied, setCopied] = useState(false);
  const solverRef = useRef<HTMLElement | null>(null);

  const selected = useMemo(
    () => FORMULAS.find((f) => f.id === selectedId) ?? FORMULAS[0],
    [selectedId],
  );

  useEffect(() => {
    if (!selected.variables.some((v) => v.key === target)) {
      setTarget(selected.defaultTarget);
    }
  }, [selected, target]);

  const inputs = inputsMap[selected.id] ?? defaultInputs(selected);
  const activeTarget = selected.variables.some((v) => v.key === target)
    ? target
    : selected.defaultTarget;

  const numericValues: Record<string, number> = {};
  for (const v of selected.variables) {
    numericValues[v.key] = Number(inputs[v.key]);
  }

  const rawResult = useMemo(() => {
    try {
      return selected.solve(activeTarget, numericValues);
    } catch {
      return NaN;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, activeTarget, JSON.stringify(inputs)]);

  const targetVar = selected.variables.find((v) => v.key === activeTarget)!;
  const targetDef = targetVar.min !== undefined && rawResult < targetVar.min;
  const invalid = !Number.isFinite(rawResult) || targetDef;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (!q) return true;
      const hay = `${f.name} ${f.description} ${CATEGORY_LABELS[f.category]} ${f.tags.join(' ')} ${f.variables
        .map((v) => `${v.name} ${v.symbol}`)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, categoryFilter]);

  const selectFormula = (f: Formula, scrollOnMobile = false) => {
    onSelectFormula(f.id);
    setTarget(f.defaultTarget);
    setCopied(false);
    if (scrollOnMobile && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        solverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const setInput = (key: string, value: string) => {
    setCopied(false);
    setInputsMap((prev) => ({
      ...prev,
      [selected.id]: {
        ...(prev[selected.id] ?? defaultInputs(selected)),
        [key]: value,
      },
    }));
  };

  const resetInputs = () => {
    setInputsMap((prev) => {
      const next = { ...prev };
      delete next[selected.id];
      return next;
    });
    setCopied(false);
  };

  const copyResult = async () => {
    if (invalid) return;
    const text = `${formatNumber(rawResult)}${targetVar.unit ? ` ${targetVar.unit}` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="formulas" className="relative scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Formula Explorer"
          title="Every equation is a working calculator"
          description="Search essential physics equations, pick any variable to solve for, and plug in your numbers in SI units — results update instantly."
          icon={Sigma}
          accent="text-violet-300 bg-violet-400/10 border-violet-400/20"
        />

        {/* Search + category filters */}
        <div className="mb-6 flex flex-col gap-4">
          <div className="relative mx-auto w-full max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search formulas, e.g. kinetic, ohm, refraction, orbit…"
              aria-label="Search physics formulas"
              className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3.5 pl-11 pr-11 text-sm text-white placeholder:text-slate-500 transition focus:border-violet-400/50 focus:bg-white/[0.06] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:block">
                ⌘K
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => onCategoryFilterChange('all')}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                categoryFilter === 'all'
                  ? 'border-violet-400 bg-violet-400 text-slate-950'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              All ({FORMULAS.length})
            </button>
            {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => {
              const count = FORMULAS.filter((f) => f.category === cat).length;
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryFilterChange(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-violet-400 bg-violet-400 text-slate-950'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_390px]">
          {/* Formula list */}
          <div>
            {filtered.length === 0 ? (
              <div className="glass-panel flex flex-col items-center justify-center px-6 py-16 text-center">
                <Search className="mb-3 h-8 w-8 text-slate-500" />
                <h3 className="font-display text-lg font-semibold text-white">No formulas found</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  Try a different keyword like “energy”, “force”, “wave”, or reset the branch filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    onCategoryFilterChange('all');
                  }}
                  className="btn-secondary mt-5 px-4 py-2 text-xs"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filtered.map((f) => {
                  const active = f.id === selected.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => selectFormula(f, true)}
                      aria-pressed={active}
                      className={`group flex flex-col rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-violet-400/60 bg-violet-400/[0.08] shadow-[0_0_24px_rgba(167,139,250,0.08)]'
                          : 'border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${CATEGORY_PILL_COLORS[f.category]}`}
                        >
                          {CATEGORY_LABELS[f.category]}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            active ? 'text-violet-300' : 'text-slate-500 group-hover:text-violet-300'
                          }`}
                        >
                          <Calculator className="h-3 w-3" />
                          {active ? 'In calculator' : 'Calculate'}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-sm font-semibold text-white">{f.name}</h3>
                      <div className="my-3 overflow-x-auto rounded-xl bg-slate-950/50 px-3 py-2.5 text-center text-slate-100">
                        <TeX math={f.equation} />
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {f.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky interactive solver */}
          <aside
            ref={solverRef}
            aria-live="polite"
            className="scroll-mt-24 rounded-3xl border border-violet-400/25 bg-gradient-to-b from-violet-500/[0.09] to-white/[0.02] p-5 shadow-2xl shadow-violet-950/20 lg:sticky lg:top-24"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                  <Calculator className="h-3.5 w-3.5" /> Interactive Solver
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white">{selected.name}</h3>
              </div>
              <button
                type="button"
                onClick={resetInputs}
                title="Reset to sample values"
                className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="my-4 rounded-2xl border border-white/[0.06] bg-slate-950/70 px-3 py-4 text-center text-lg text-white">
              <TeX math={selected.equation} block />
            </div>

            <div className="mb-4">
              <div className="mb-2 text-xs font-medium text-slate-300">Solve for</div>
              <div className="flex flex-wrap gap-1.5">
                {selected.variables.map((v) => {
                  const active = v.key === activeTarget;
                  return (
                    <button
                      key={v.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setTarget(v.key);
                        setCopied(false);
                      }}
                      className={`min-w-[48px] rounded-lg border px-3 py-1.5 text-sm transition ${
                        active
                          ? 'border-violet-400 bg-violet-400 font-semibold text-slate-950'
                          : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <TeX math={v.symbol} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {selected.variables
                .filter((v) => v.key !== activeTarget)
                .map((v) => (
                  <label key={v.key} className="block">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-slate-300">
                        <span className="w-9 text-violet-200">
                          <TeX math={v.symbol} />
                        </span>
                        {v.name}
                      </span>
                      {v.hint && <span className="text-[10px] text-slate-500">{v.hint}</span>}
                    </div>
                    <div className="flex items-center rounded-xl border border-white/10 bg-slate-950/70 transition focus-within:border-violet-400/60">
                      <input
                        type="number"
                        inputMode="decimal"
                        step="any"
                        value={inputs[v.key] ?? String(v.defaultValue)}
                        onChange={(e) => setInput(v.key, e.target.value)}
                        className="no-spinner w-full bg-transparent px-3.5 py-2.5 font-mono text-sm text-white focus:outline-none"
                      />
                      {v.unit && (
                        <span className="shrink-0 border-l border-white/[0.08] px-3 font-mono text-xs text-slate-400">
                          {v.unit}
                        </span>
                      )}
                    </div>
                  </label>
                ))}
            </div>

            <div
              className={`mt-5 rounded-2xl border p-4 ${
                invalid
                  ? 'border-amber-400/30 bg-amber-400/[0.06]'
                  : 'border-emerald-400/25 bg-emerald-400/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <TeX math={targetVar.symbol} />
                  <span className="text-slate-500">=</span>
                  <span className="text-slate-400">{targetVar.name}</span>
                </span>
                {!invalid && (
                  <button
                    type="button"
                    onClick={copyResult}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-400/10"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
              {invalid ? (
                <div className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    No valid real result for these inputs. Check for zero denominators
                    {selected.id === 'snells-law' ? ' or total internal reflection (sin θ > 1)' : ''}
                    {selected.id === 'time-dilation' ? ' or speeds ≥ c (β ≥ 1)' : ''}.
                  </span>
                </div>
              ) : (
                <>
                  <div className="mt-1 break-words font-mono text-xl font-bold text-emerald-300">
                    {formatNumber(rawResult)}
                    {targetVar.unit && (
                      <span className="ml-1.5 text-sm font-medium text-emerald-200/80">
                        {targetVar.unit}
                      </span>
                    )}
                  </div>
                  {(Math.abs(rawResult) >= 1e5 || (Math.abs(rawResult) < 1e-3 && rawResult !== 0)) && (
                    <div className="mt-1 font-mono text-[11px] text-slate-400">
                      ≈ {rawResult.toPrecision(7)}
                      {targetVar.unit ? ` ${targetVar.unit}` : ''}
                    </div>
                  )}
                </>
              )}
            </div>

            {selected.constantsNote && (
              <div className="mt-4 space-y-1.5 rounded-xl border border-white/[0.06] bg-slate-950/40 p-3">
                {selected.constantsNote.map((c) => (
                  <div key={c.text}>
                    <div className="text-[10px] text-slate-400">{c.text}</div>
                    <div className="text-xs text-slate-200">
                      <TeX math={c.tex} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
