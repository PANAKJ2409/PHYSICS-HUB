import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Compass,
  Flame,
  FlaskConical,
  Layers,
  Sigma,
  Telescope,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { TOPICS, type Topic } from '../data/topics';
import type { CategoryId, LabId } from '../types';
import { SectionHeading } from './SectionHeading';
import { TeX } from './TeX';

const TOPIC_ICONS: Record<CategoryId, LucideIcon> = {
  mechanics: Compass,
  electromagnetism: Zap,
  waves: Waves,
  thermodynamics: Flame,
  modern: Atom,
  astro: Telescope,
};

interface TopicsSectionProps {
  onOpenLab: (lab: LabId) => void;
  onPracticeFormulas: (category: CategoryId) => void;
}

export function TopicsSection({ onOpenLab, onPracticeFormulas }: TopicsSectionProps) {
  const [selected, setSelected] = useState<Topic | null>(null);

  return (
    <section id="topics" className="relative scroll-mt-20 border-y border-white/[0.05] bg-white/[0.012] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Concept Library"
          title="Six branches. One connected universe."
          description="From everyday forces to quantum probabilities and cosmic expansion — explore core ideas, governing equations, and real-world applications."
          icon={BookOpen}
          accent="text-emerald-300 bg-emerald-400/10 border-emerald-400/20"
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => {
            const Icon = TOPIC_ICONS[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelected(topic)}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b1020]/80 p-6 text-left transition duration-300 hover:-translate-y-1 hover:bg-[#0e1528] ${topic.accent.border}`}
              >
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${topic.accent.glow} to-transparent opacity-0 blur-2xl transition duration-300 group-hover:opacity-100`}
                />
                <div className="relative flex items-center justify-between">
                  <span className={`inline-flex rounded-2xl p-3 ${topic.accent.bg} ${topic.accent.text}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-xs font-medium text-slate-500 transition group-hover:text-slate-300">
                    {topic.concepts.length} core ideas
                  </span>
                </div>

                <h3 className="relative mt-5 font-display text-xl font-bold text-white">
                  {topic.title}
                </h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-slate-400">
                  {topic.tagline}
                </p>

                <div className="relative my-5 rounded-2xl border border-white/[0.05] bg-slate-950/60 px-4 py-3 text-center text-slate-100">
                  <TeX math={topic.previewEquation} />
                </div>

                <ul className="relative mb-6 space-y-1.5">
                  {topic.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs text-slate-300">
                      <span className={`h-1 w-1 rounded-full bg-gradient-to-r ${topic.accent.gradient}`} />
                      {h}
                    </li>
                  ))}
                </ul>

                <span
                  className={`relative mt-auto inline-flex items-center gap-1.5 text-sm font-semibold ${topic.accent.text}`}
                >
                  Explore branch
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <TopicModal
          topic={selected}
          onClose={() => setSelected(null)}
          onOpenLab={(lab) => {
            setSelected(null);
            onOpenLab(lab);
          }}
          onPracticeFormulas={(cat) => {
            setSelected(null);
            onPracticeFormulas(cat);
          }}
        />
      )}
    </section>
  );
}

function TopicModal({
  topic,
  onClose,
  onOpenLab,
  onPracticeFormulas,
}: {
  topic: Topic;
  onClose: () => void;
  onOpenLab: (lab: LabId) => void;
  onPracticeFormulas: (category: CategoryId) => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const Icon = TOPIC_ICONS[topic.id];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="topic-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0b1020] shadow-2xl sm:rounded-3xl"
      >
        <div className={`h-1.5 w-full bg-gradient-to-r ${topic.accent.gradient}`} />
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-6">
          <div className="flex items-start gap-4">
            <span className={`hidden rounded-2xl p-3 sm:inline-flex ${topic.accent.bg} ${topic.accent.text}`}>
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <h2 id="topic-modal-title" className="font-display text-2xl font-bold text-white">
                {topic.title}
              </h2>
              <p className="mt-1 text-sm text-slate-400">{topic.tagline}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close topic guide"
            className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto p-6">
          <p className="text-sm leading-relaxed text-slate-300">{topic.overview}</p>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Layers className="h-3.5 w-3.5" /> Core Concepts
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {topic.concepts.map((c) => (
                <div key={c.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <div className="text-sm font-semibold text-white">{c.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Sigma className="h-3.5 w-3.5" /> Governing Equations
            </h3>
            <div className="space-y-2.5">
              {topic.equations.map((eq) => (
                <div
                  key={eq.name}
                  className="grid items-center gap-2 rounded-2xl border border-white/[0.06] bg-slate-950/50 p-4 sm:grid-cols-[1fr_auto]"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{eq.name}</div>
                    <p className="mt-0.5 text-xs text-slate-400">{eq.meaning}</p>
                  </div>
                  <div className="overflow-x-auto rounded-xl bg-white/[0.03] px-4 py-2 text-center text-slate-100 sm:text-right">
                    <TeX math={eq.tex} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Where you see it in the real world
            </h3>
            <div className="flex flex-wrap gap-2">
              {topic.applications.map((app) => (
                <span
                  key={app}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300"
                >
                  {app}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-white/[0.07] bg-slate-950/50 p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => onPracticeFormulas(topic.formulaCategory)}
            className="btn-secondary py-2.5"
          >
            <Sigma className="h-4 w-4" />
            Practice formulas
          </button>
          {topic.labId && (
            <button type="button" onClick={() => onOpenLab(topic.labId!)} className="btn-primary py-2.5">
              <FlaskConical className="h-4 w-4" />
              {topic.labLabel ?? 'Open related lab'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
