import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import type {
  IntegrationStatusItem,
  Language,
  SystemStatusResponse,
} from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

interface OverviewSectionProps {
  language: Language;
  systemStatus: SystemStatusResponse | null;
  loading: boolean;
  error: string | null;
  focusIntegrationsOnly?: boolean;
  onRefresh: () => void;
  onOpenGuide: (item: IntegrationStatusItem) => void;
}

export function OverviewSection({
  language,
  systemStatus,
  loading,
  error,
  focusIntegrationsOnly = false,
  onRefresh,
  onOpenGuide,
}: OverviewSectionProps) {
  const t = translations[language];
  const connectedCount = systemStatus
    ? systemStatus.integrations.filter((i) => i.connected).length
    : 0;
  const totalCount = systemStatus?.integrations.length ?? 4;

  const authModeLabel =
    systemStatus?.authMode === 'supabase'
      ? 'Supabase Auth'
      : systemStatus?.authMode === 'local_env_passcode'
        ? 'Env Passcode'
        : 'Local Scrypt';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {focusIntegrationsOnly
              ? t.overview.integrationsHeading
              : t.overview.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {focusIntegrationsOnly
              ? t.overview.integrationsSubheading
              : t.overview.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{t.overview.refreshStatus}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 flex items-center justify-between gap-4 text-sm text-red-700 dark:text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 whitespace-nowrap shrink-0"
          >
            {t.retry}
          </button>
        </div>
      )}

      {!focusIntegrationsOnly && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5 space-y-1.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.serverStatusLabel}
            </p>
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.overview.serverOnline}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-1.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.authProviderLabel}
            </p>
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {loading && !systemStatus ? '—' : authModeLabel}
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.configuredIntegrationsLabel}
            </p>
            <p className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {loading && !systemStatus
                ? '—'
                : `${connectedCount} / ${totalCount}`}
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.currentStageLabel}
            </p>
            <p className="font-display text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {t.overview.stageValue}
            </p>
          </div>
        </section>
      )}

      <section className="space-y-4">
        {!focusIntegrationsOnly && (
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.overview.integrationsHeading}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.overview.integrationsSubheading}
            </p>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {(systemStatus?.integrations || []).map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </h3>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  {item.connected ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.overview.configured}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.overview.notConnected}</span>
                    </span>
                  )}
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {t.roadmap.badgePrefix} {item.stageAvailable}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t.overview.scopeLabel}: {item.leastPrivilegeScope}
                </p>

                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {item.missingEnvVars.length > 0
                    ? `${t.overview.missingVars}: ${item.missingEnvVars.join(', ')}`
                    : t.overview.allVarsPresent}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenGuide(item)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.overview.viewSetupGuide}</span>
              </button>
            </div>
          ))}

          {loading && !systemStatus && (
            <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
              {t.loading}
            </div>
          )}
        </div>
      </section>

      {!focusIntegrationsOnly && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.overview.stageBuildProgressHeading}
          </h2>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {Object.entries(t.roadmap.stages).map(([stageNum, stage]) => {
                    const num = Number(stageNum);
                    const done = num === 1;
                    return (
                      <tr
                        key={num}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap w-24">
                          {t.roadmap.badgePrefix} {num}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {stage.name}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 hidden md:table-cell">
                          {stage.summary}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span
                            className={`text-xs font-medium ${
                              done
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {done ? t.overview.stageCompleted : t.overview.stagePending}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
