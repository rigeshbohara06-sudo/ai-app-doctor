import { useCallback, useEffect, useState } from 'react';
import { Languages, LogOut, Menu, Moon, Sun } from 'lucide-react';
import type {
  AuditLogEntry,
  AuthConfigResponse,
  AuthSessionResponse,
  AuthUser,
  IntegrationStatusItem,
  Language,
  SystemStatusResponse,
  ThemeMode,
} from '../shared/types.ts';
import { AccountSection } from './components/AccountSection.tsx';
import { AuthView } from './components/AuthView.tsx';
import { IntegrationGuideModal } from './components/IntegrationGuideModal.tsx';
import { OverviewSection } from './components/OverviewSection.tsx';
import { SecurityAuditSection } from './components/SecurityAuditSection.tsx';
import { Sidebar, type NavSection } from './components/Sidebar.tsx';
import { StageRoadmapSection } from './components/StageRoadmapSection.tsx';
import { translations } from './i18n/translations.ts';
import {
  fetchAuditLogs,
  fetchAuthConfig,
  fetchSystemStatus,
  logoutOperator,
} from './services/api.ts';

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('ai_app_doctor_lang');
    return saved === 'ne' ? 'ne' : 'en';
  } catch {
    return 'en';
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('ai_app_doctor_theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(readInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  const [authConfig, setAuthConfig] = useState<AuthConfigResponse | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  // Session token held strictly in React memory (never persisted to browser storage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>({
    kind: 'active',
    id: 'overview',
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(
    null
  );
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const [guideIntegration, setGuideIntegration] =
    useState<IntegrationStatusItem | null>(null);

  const t = translations[language];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('ai_app_doctor_theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem('ai_app_doctor_lang', language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  const loadAuthConfig = useCallback(async () => {
    setConfigLoading(true);
    setConfigError(null);
    try {
      const cfg = await fetchAuthConfig();
      setAuthConfig(cfg);
    } catch (err) {
      setConfigError(
        err instanceof Error ? err.message : 'Unable to reach server.'
      );
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAuthConfig();
  }, [loadAuthConfig]);

  const loadWorkspaceData = useCallback(async (activeToken: string) => {
    setStatusLoading(true);
    setAuditLoading(true);
    setStatusError(null);
    try {
      const [statusData, logsData] = await Promise.all([
        fetchSystemStatus(activeToken),
        fetchAuditLogs(activeToken),
      ]);
      setSystemStatus(statusData);
      setAuditLogs(logsData);
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Failed to load system status.'
      );
    } finally {
      setStatusLoading(false);
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadWorkspaceData(token);
    }
  }, [token, loadWorkspaceData]);

  function handleAuthenticated(session: AuthSessionResponse) {
    setToken(session.token);
    setUser(session.user);
    setActiveNav({ kind: 'active', id: 'overview' });
  }

  async function handleSignOut() {
    const currentToken = token;
    setToken(null);
    setUser(null);
    setSystemStatus(null);
    setAuditLogs([]);
    if (currentToken) {
      await logoutOperator(currentToken);
    }
    await loadAuthConfig();
  }

  function toggleLanguage() {
    setLanguage((prev) => (prev === 'en' ? 'ne' : 'en'));
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  if (configLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 flex items-center justify-center px-6 text-sm">
        {t.loading}
      </div>
    );
  }

  if (configError || !authConfig) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <p className="text-sm text-red-600 dark:text-red-400">
            {configError || 'Configuration unavailable.'}
          </p>
          <button
            type="button"
            onClick={() => void loadAuthConfig()}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return (
      <AuthView
        authConfig={authConfig}
        language={language}
        theme={theme}
        onToggleLanguage={toggleLanguage}
        onToggleTheme={toggleTheme}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const breadcrumbLabel =
    activeNav.kind === 'active'
      ? t.nav[activeNav.id]
      : `${t.nav[activeNav.labelKey]} (${t.roadmap.badgePrefix} ${activeNav.stage})`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      <Sidebar
        language={language}
        activeNav={activeNav}
        mobileOpen={mobileMenuOpen}
        onSelectNav={setActiveNav}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                {t.appName}
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-700 hidden sm:inline"
              >
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.languageName}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'dark' ? t.switchToLight : t.switchToDark}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.signOut}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeNav.kind === 'active' && activeNav.id === 'overview' && (
            <OverviewSection
              language={language}
              systemStatus={systemStatus}
              loading={statusLoading}
              error={statusError}
              onRefresh={() => void loadWorkspaceData(token)}
              onOpenGuide={(item) => setGuideIntegration(item)}
            />
          )}

          {activeNav.kind === 'active' && activeNav.id === 'integrations' && (
            <OverviewSection
              language={language}
              systemStatus={systemStatus}
              loading={statusLoading}
              error={statusError}
              focusIntegrationsOnly
              onRefresh={() => void loadWorkspaceData(token)}
              onOpenGuide={(item) => setGuideIntegration(item)}
            />
          )}

          {activeNav.kind === 'active' && activeNav.id === 'security' && (
            <SecurityAuditSection
              language={language}
              logs={auditLogs}
              loading={auditLoading}
              onRefresh={() => void loadWorkspaceData(token)}
            />
          )}

          {activeNav.kind === 'active' && activeNav.id === 'account' && (
            <AccountSection
              user={user}
              language={language}
              theme={theme}
              onSetLanguage={setLanguage}
              onSetTheme={setTheme}
              onSignOut={() => void handleSignOut()}
            />
          )}

          {activeNav.kind === 'roadmap' && (
            <StageRoadmapSection
              language={language}
              stage={activeNav.stage}
              moduleLabelKey={activeNav.labelKey}
              onBackToOverview={() =>
                setActiveNav({ kind: 'active', id: 'overview' })
              }
            />
          )}
        </main>
      </div>

      <IntegrationGuideModal
        integration={guideIntegration}
        language={language}
        onClose={() => setGuideIntegration(null)}
      />
    </div>
  );
}
