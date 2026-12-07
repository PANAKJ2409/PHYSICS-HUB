import type { CSSProperties, ReactNode } from 'react';
import { TeX } from '../TeX';

interface SliderProps {
  label: string;
  labelTex?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  accent?: string;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}

export function Slider({
  label,
  labelTex,
  value,
  min,
  max,
  step = 1,
  unit,
  accent = '#22d3ee',
  format,
  onChange,
}: SliderProps) {
  const progress = ((value - min) / (max - min)) * 100;
  return (
    <label className="block select-none">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-300">
          {labelTex ? <TeX math={labelTex} /> : label}
        </span>
        <span className="rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-100 tabular-nums">
          {format ? format(value) : value}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        type="range"
        className="lab-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={
          {
            '--range-progress': `${Math.min(100, Math.max(0, progress))}%`,
            '--range-accent': accent,
          } as CSSProperties
        }
      />
    </label>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: string;
}

export function Toggle({ label, checked, onChange, accent = '#22d3ee' }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-1 text-left text-xs font-medium text-slate-300 transition hover:text-white"
    >
      <span>{label}</span>
      <span
        className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors"
        style={{ backgroundColor: checked ? accent : 'rgba(255,255,255,0.12)' }}
      >
        <span
          className="inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(18px)' : 'translateX(3px)' }}
        />
      </span>
    </button>
  );
}

interface PillGroupProps<T extends string> {
  options: { value: T; label: ReactNode; title?: string }[];
  value: T;
  onChange: (value: T) => void;
  accent?: string;
  className?: string;
  ariaLabel?: string;
}

export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  accent = '#22d3ee',
  className = '',
  ariaLabel,
}: PillGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-slate-950/50 p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            title={opt.title}
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              active ? 'text-slate-950 shadow-sm' : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
            }`}
            style={active ? { backgroundColor: accent } : undefined}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  accentClass = 'text-cyan-300',
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: string;
  accentClass?: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-slate-950/50 px-3 py-2.5">
      <div className="text-[11px] font-medium text-slate-400">{label}</div>
      <div className={`mt-0.5 font-mono text-base font-semibold tabular-nums sm:text-lg ${accentClass}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] text-slate-500">{sub}</div>}
    </div>
  );
}
