import { LogOut, Moon, Sun } from 'lucide-react';
import type { AuthUser, Language, ThemeMode } from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

interface AccountSectionProps {
  user: AuthUser;
  language: Language;
  theme: ThemeMode;
  onSetLanguage: (lang: Language) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSignOut: () => void;
}

export function AccountSection({
  user,
  language,
  theme,
  onSetLanguage,
  onSetTheme,
  onSignOut,
}: AccountSectionProps) {
  const t = translations[language];

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {t.account.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t.account.subtitle}
        </p>
      </div>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.account.profileHeading}
          </h2>
        </div>

        <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          <div className="px-6 py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500 dark:text-slate-400">
              {t.account.nameLabel}
            </dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {user.fullName}
            </dd>
          </div>
          <div className="px-6 py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500 dark:text-slate-400">
              {t.account.emailLabel}
            </dt>
            <dd className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">
              {user.email}
            </dd>
          </div>
          <div className="px-6 py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500 dark:text-slate-400">
              {t.account.roleLabel}
            </dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {user.role}
            </dd>
          </div>
          <div className="px-6 py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500 dark:text-slate-400">
              {t.account.providerLabel}
            </dt>
            <dd className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">
              {user.authProvider}
            </dd>
          </div>
        </dl>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.account.preferencesHeading}
          </h2>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {t.account.languageLabel}
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => onSetLanguage('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSetLanguage('ne')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  language === 'ne'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                नेपाली
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {t.account.themeLabel}
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'light'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.account.lightLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'dark'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.account.darkLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.account.sessionHeading}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t.account.sessionNote}
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.signOut}</span>
        </button>
      </section>
    </div>
  );
}
