import { CheckCircle2, RefreshCw, Shield } from 'lucide-react';
import type { AuditLogEntry, Language } from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

interface SecurityAuditSectionProps {
  language: Language;
  logs: AuditLogEntry[];
  loading: boolean;
  onRefresh: () => void;
}

export function SecurityAuditSection({
  language,
  logs,
  loading,
  onRefresh,
}: SecurityAuditSectionProps) {
  const t = translations[language];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.security.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.security.subtitle}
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

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.security.safeguardsHeading}
        </h2>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {t.security.safeguards.slice(0, 2).map((item) => (
              <div key={item.title} className="p-5 space-y-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {t.security.safeguards.slice(2, 4).map((item) => (
              <div key={item.title} className="p-5 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Shield
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.security.auditLogHeading}
        </h2>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {logs.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
              {t.security.auditEmpty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">{t.security.colTimestamp}</th>
                    <th className="py-3 px-4">{t.security.colAction}</th>
                    <th className="py-3 px-4">{t.security.colActor}</th>
                    <th className="py-3 px-4">{t.security.colOutcome}</th>
                    <th className="py-3 px-4">{t.security.colDetail}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {logs.map((entry) => (
                    <tr
                      key={entry.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {entry.action}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {entry.actorEmail}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                        <span
                          className={
                            entry.outcome === 'success'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : entry.outcome === 'blocked'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-red-700 dark:text-red-400'
                          }
                        >
                          {entry.outcome}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {entry.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
