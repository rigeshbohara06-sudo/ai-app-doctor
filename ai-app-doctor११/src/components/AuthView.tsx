import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Languages,
  Lock,
  Moon,
  ShieldCheck,
  Stethoscope,
  Sun,
} from 'lucide-react';
import type {
  AuthConfigResponse,
  AuthSessionResponse,
  Language,
  ThemeMode,
} from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';
import {
  loginOperator,
  setupInitialOperator,
  signupOperator,
} from '../services/api.ts';

interface AuthViewProps {
  authConfig: AuthConfigResponse;
  language: Language;
  theme: ThemeMode;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onAuthenticated: (session: AuthSessionResponse) => void;
}

export function AuthView({
  authConfig,
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
  onAuthenticated,
}: AuthViewProps) {
  const t = translations[language];
  const isSetupMode = authConfig.authMode === 'local_setup_required';
  const isSupabaseMode = authConfig.authMode === 'supabase';
  const isEnvPasscodeMode = authConfig.authMode === 'local_env_passcode';

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setNoticeMessage(null);

    if (isSetupMode || (isSupabaseMode && tab === 'signup')) {
      if (password !== confirmPassword) {
        setErrorMessage(t.auth.passwordMismatch);
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSetupMode) {
        const session = await setupInitialOperator({
          email,
          fullName,
          password,
        });
        onAuthenticated(session);
        return;
      }

      if (isSupabaseMode && tab === 'signup') {
        const result = await signupOperator({ email, fullName, password });
        if (result.requiresEmailConfirmation || !result.session) {
          setNoticeMessage(t.auth.emailConfirmNotice);
          setTab('signin');
          setPassword('');
          setConfirmPassword('');
          return;
        }
        onAuthenticated(result.session);
        return;
      }

      const session = await loginOperator({ email, password });
      onAuthenticated(session);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const heading = isSetupMode
    ? t.auth.setupTitle
    : isSupabaseMode && tab === 'signup'
      ? t.auth.signUpTitle
      : t.auth.signInTitle;

  const subtitle = isSetupMode
    ? t.auth.setupSubtitle
    : isSupabaseMode && tab === 'signup'
      ? t.auth.signUpSubtitle
      : t.auth.signInSubtitle;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight">
              {t.appName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.languageName}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? t.switchToLight : t.switchToDark}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-5 space-y-6 py-2">
            <div className="space-y-3">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {t.stageLabel}
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-balance">
                {t.appName}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.tagline}
              </p>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
              <div className="flex items-start gap-3">
                {isSupabaseMode ? (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {isSupabaseMode
                      ? t.auth.supabaseActiveTitle
                      : t.auth.supabaseNotConnectedTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {isSupabaseMode
                      ? t.auth.supabaseActiveBody
                      : t.auth.supabaseNotConnectedBody}
                  </p>
                </div>
              </div>

              {isEnvPasscodeMode && (
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {t.auth.envPasscodeNotice}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            {isSupabaseMode && (
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg mb-6 w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin');
                    setErrorMessage(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'signin'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.auth.signInTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setErrorMessage(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.auth.signUpTab}
                </button>
              </div>
            )}

            <div className="space-y-1.5 mb-6">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                {heading}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {subtitle}
              </p>
            </div>

            {noticeMessage && (
              <div
                role="status"
                className="mb-5 p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-200"
              >
                {noticeMessage}
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {(isSetupMode || (isSupabaseMode && tab === 'signup')) && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.auth.fullNameLabel}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.auth.passwordLabel}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={isSetupMode || (isSupabaseMode && tab === 'signup') ? 10 : 1}
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {(isSetupMode || (isSupabaseMode && tab === 'signup')) && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.auth.passwordHint}
                  </p>
                )}
              </div>

              {(isSetupMode || (isSupabaseMode && tab === 'signup')) && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.auth.confirmPasswordLabel}
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white transition-colors"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? t.auth.submitting
                    : isSetupMode
                      ? t.auth.claimSubmit
                      : isSupabaseMode && tab === 'signup'
                        ? t.auth.signUpSubmit
                        : t.auth.signInSubmit}
                </span>
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
