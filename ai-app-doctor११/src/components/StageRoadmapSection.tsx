import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import type { Language } from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

interface StageRoadmapSectionProps {
  language: Language;
  stage: number;
  moduleLabelKey: keyof typeof translations.en.nav;
  onBackToOverview: () => void;
}

export function StageRoadmapSection({
  language,
  stage,
  moduleLabelKey,
  onBackToOverview,
}: StageRoadmapSectionProps) {
  const t = translations[language];
  const stageMeta = t.roadmap.stages[stage] || t.roadmap.stages[2];

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-mono tabular-nums text-blue-600 dark:text-blue-400">
          {t.roadmap.headingPrefix} {stage} · {t.nav[moduleLabelKey]}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {stageMeta.name}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {stageMeta.summary}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-5 flex items-start gap-3">
          <Clock
            className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.roadmap.notBuiltYet}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.roadmap.confirmPrompt}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-2.5">
          {stageMeta.deliverables.map((item) => (
            <div key={item} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle2
                className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
                aria-hidden="true"
              />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onBackToOverview}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.roadmap.backToOverview}</span>
      </button>
    </div>
  );
}
