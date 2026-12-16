import {
  Activity,
  Bot,
  CheckSquare,
  Cloud,
  Database,
  FolderGit2,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Rocket,
  Shield,
  Stethoscope,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import type { Language } from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

export type NavSection =
  | { kind: 'active'; id: 'overview' | 'integrations' | 'security' | 'account' }
  | { kind: 'roadmap'; stage: number; labelKey: keyof typeof translations.en.nav };

interface SidebarProps {
  language: Language;
  activeNav: NavSection;
  mobileOpen: boolean;
  onSelectNav: (nav: NavSection) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  language,
  activeNav,
  mobileOpen,
  onSelectNav,
  onCloseMobile,
}: SidebarProps) {
  const t = translations[language];

  const activeItems: Array<{
    id: 'overview' | 'integrations' | 'security' | 'account';
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'integrations', label: t.nav.integrations, icon: KeyRound },
    { id: 'security', label: t.nav.security, icon: Shield },
    { id: 'account', label: t.nav.account, icon: UserCheck },
  ];

  const roadmapItems: Array<{
    stage: number;
    labelKey: keyof typeof translations.en.nav;
    icon: typeof FolderGit2;
  }> = [
    { stage: 2, labelKey: 'projects', icon: FolderGit2 },
    { stage: 3, labelKey: 'github', icon: GitBranch },
    { stage: 4, labelKey: 'render', icon: Cloud },
    { stage: 5, labelKey: 'supabase', icon: Database },
    { stage: 6, labelKey: 'diagnostics', icon: Activity },
    { stage: 6, labelKey: 'assistant', icon: Bot },
    { stage: 7, labelKey: 'repairs', icon: Wrench },
    { stage: 8, labelKey: 'approvals', icon: CheckSquare },
    { stage: 9, labelKey: 'deployments', icon: Rocket },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Stethoscope
            className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0"
            aria-hidden="true"
          />
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
            {t.appName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.close}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.nav.foundationGroup}
          </p>
          {activeItems.map((item) => {
            const Icon = item.icon;
            const isSelected =
              activeNav.kind === 'active' && activeNav.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav({ kind: 'active', id: item.id });
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-medium'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1 border-t border-slate-200 dark:border-slate-800 pt-4">
          <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.nav.roadmapGroup}
          </p>
          {roadmapItems.map((item) => {
            const Icon = item.icon;
            const isSelected =
              activeNav.kind === 'roadmap' &&
              activeNav.labelKey === item.labelKey;
            return (
              <button
                key={item.labelKey}
                type="button"
                onClick={() => {
                  onSelectNav({
                    kind: 'roadmap',
                    stage: item.stage,
                    labelKey: item.labelKey,
                  });
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.nav[item.labelKey]}</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                  {t.roadmap.badgePrefix} {item.stage}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-68 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
