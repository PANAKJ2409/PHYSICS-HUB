import type { LucideIcon } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
  accent = 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
}: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <div
        className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${accent}`}
      >
        <Icon className="h-3.5 w-3.5" />
        {eyebrow}
      </div>
      <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">{description}</p>
    </div>
  );
}
