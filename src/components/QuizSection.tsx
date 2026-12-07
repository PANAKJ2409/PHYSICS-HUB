import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { CATEGORY_LABELS } from '../types';
import { SectionHeading } from './SectionHeading';
import { TeX } from './TeX';

export function QuizSection() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUIZ_QUESTIONS.length).fill(null));
  const [finished, setFinished] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[index];
  const score = answers.reduce<number>(
    (acc, ans, i) => acc + (ans === QUIZ_QUESTIONS[i].answerIndex ? 1 : 0),
    0,
  );

  const choose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optIdx;
      return next;
    });
  };

  const next = () => {
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(answers[index + 1]);
    }
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setAnswers(Array(total).fill(null));
    setFinished(false);
  };

  const reviewQuestion = (i: number) => {
    setFinished(false);
    setIndex(i);
    setSelected(answers[i]);
  };

  const progress = finished ? 100 : ((index + (selected !== null ? 1 : 0)) / total) * 100;
  const pct = Math.round((score / total) * 100);
  const resultTitle =
    pct === 100
      ? 'Flawless — Nobel vibes!'
      : pct >= 75
        ? 'Excellent physical intuition!'
        : pct >= 50
          ? 'Solid foundation — keep experimenting!'
          : 'Every great physicist starts with curiosity.';

  return (
    <section id="quiz" className="relative scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Concept Check"
          title="Test your physics intuition"
          description="Eight conceptual questions across mechanics, waves, electromagnetism, thermodynamics, relativity, and astrophysics — with instant explanations."
          icon={Brain}
          accent="text-rose-300 bg-rose-400/10 border-rose-400/20"
        />

        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] shadow-2xl shadow-black/30">
          <div className="h-1.5 w-full bg-slate-900">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-violet-400 to-rose-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {!finished ? (
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-400">
                  Question <span className="font-semibold text-white">{index + 1}</span> / {total}
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300">
                    {CATEGORY_LABELS[question.category]}
                  </span>
                  <span className="font-mono text-xs text-cyan-300">Score: {score}</span>
                </div>
              </div>

              <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                {question.question}
              </h3>

              {question.formula && (
                <div className="mt-4 inline-block rounded-xl border border-white/[0.06] bg-slate-950/60 px-4 py-2 text-slate-200">
                  <TeX math={question.formula} />
                </div>
              )}

              <div className="mt-6 space-y-2.5">
                {question.options.map((opt, i) => {
                  const isAnswer = i === question.answerIndex;
                  const isPicked = selected === i;
                  const answered = selected !== null;
                  let cls =
                    'border-white/[0.08] bg-slate-950/40 text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.05]';
                  let letterCls = 'border-white/10 bg-white/[0.04] text-slate-400';
                  if (answered) {
                    if (isAnswer) {
                      cls = 'border-emerald-400/50 bg-emerald-400/[0.1] text-emerald-100';
                      letterCls = 'border-emerald-400 bg-emerald-400 text-slate-950';
                    } else if (isPicked) {
                      cls = 'border-rose-400/50 bg-rose-400/[0.1] text-rose-100';
                      letterCls = 'border-rose-400 bg-rose-400 text-slate-950';
                    } else {
                      cls = 'border-white/[0.05] bg-slate-950/30 text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => choose(i)}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm transition ${cls} ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${letterCls}`}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {answered && isAnswer && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />}
                      {answered && isPicked && !isAnswer && <XCircle className="h-5 w-5 shrink-0 text-rose-400" />}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4 sm:p-5">
                  <div
                    className={`flex items-center gap-2 text-sm font-semibold ${
                      selected === question.answerIndex ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {selected === question.answerIndex ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Correct!
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4" /> Not quite — here’s why
                      </>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{question.explanation}</p>
                  <div className="mt-4 flex justify-end">
                    <button type="button" onClick={next} className="btn-primary px-4 py-2.5">
                      {index + 1 === total ? 'See results' : 'Next question'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center sm:p-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 shadow-[0_0_40px_rgba(34,211,238,0.15)]">
                <Award className="h-10 w-10" />
              </div>
              <div className="mt-5 font-display text-5xl font-bold text-white">
                {score}
                <span className="text-2xl text-slate-500">/{total}</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-cyan-300">{resultTitle}</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                You scored {pct}%. Tap any question below to review its explanation, or jump into the
                lab to test the ideas hands-on.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {QUIZ_QUESTIONS.map((q, i) => {
                  const correct = answers[i] === q.answerIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => reviewQuestion(i)}
                      title={`Review question ${i + 1}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border font-mono text-xs font-semibold transition hover:scale-105 ${
                        correct
                          ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                          : 'border-rose-400/40 bg-rose-400/15 text-rose-300'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button type="button" onClick={restart} className="btn-secondary">
                  <RotateCcw className="h-4 w-4" />
                  Retake quiz
                </button>
                <a href="#lab" className="btn-primary">
                  <FlaskConical className="h-4 w-4" />
                  Experiment in the Lab
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
