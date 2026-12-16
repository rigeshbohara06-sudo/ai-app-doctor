import { ExternalLink, ShieldAlert, X } from 'lucide-react';
import type { IntegrationStatusItem, Language } from '../../shared/types.ts';
import { translations } from '../i18n/translations.ts';

interface IntegrationGuideModalProps {
  integration: IntegrationStatusItem | null;
  language: Language;
  onClose: () => void;
}

const GUIDE_STEPS: Record<
  IntegrationStatusItem['id'],
  { en: string[]; ne: string[] }
> = {
  supabase: {
    en: [
      'Create a dedicated Supabase project for AI App Doctor (separate from your monitored apps).',
      'In Project Settings -> API, copy the Project URL (SUPABASE_URL), anon key (SUPABASE_ANON_KEY), and service_role key (SUPABASE_SERVICE_ROLE_KEY).',
      'Run the SQL migration file supabase/migrations/0001_profiles_and_audit_logs.sql in the Supabase SQL Editor.',
      'Add the variables to your server environment secrets and restart the server.',
    ],
    ne: [
      'AI App Doctor का लागि छुट्टै Supabase प्रोजेक्ट बनाउनुहोस्।',
      'Project Settings -> API बाट SUPABASE_URL, SUPABASE_ANON_KEY र SUPABASE_SERVICE_ROLE_KEY प्रतिलिपि गर्नुहोस्।',
      'Supabase SQL Editor मा supabase/migrations/0001_profiles_and_audit_logs.sql चलाउनुहोस्।',
      'सर्भर वातावरण Secrets मा रिएबलहरू थपेर सर्भर पुनः सुरु गर्नुहोस्।',
    ],
  },
  github: {
    en: [
      'Create a GitHub App with Contents (Read & Write for fix branches), Pull Requests (Read & Write), and Metadata (Read-only).',
      'Generate a private key (.pem) and note your App ID (GITHUB_APP_ID).',
      'Configure a strong webhook secret (GITHUB_WEBHOOK_SECRET) for HMAC-SHA256 verification.',
      'Store GITHUB_APP_ID, GITHUB_PRIVATE_KEY, and GITHUB_WEBHOOK_SECRET in server environment secrets.',
    ],
    ne: [
      'Contents (Read & Write), Pull Requests (Read & Write) र Metadata अनुमतिसहित GitHub App बनाउनुहोस्।',
      'Private Key (.pem) र App ID (GITHUB_APP_ID) सुरक्षित राख्नुहोस्।',
      'HMAC-SHA256 जाँचको लागि GITHUB_WEBHOOK_SECRET सेट गर्नुहोस्।',
      'ती सबै मानहरू सर्भर वातावरण Secrets मा मात्र राख्नुहोस्।',
    ],
  },
  render: {
    en: [
      'Open Render Dashboard -> Account Settings -> API Keys.',
      'Create a scoped API key dedicated to AI App Doctor read-only inspection and deploy verification.',
      'Set RENDER_API_KEY in server environment secrets.',
      'In Stage 4, you can map each monitored project to its Render service ID.',
    ],
    ne: [
      'Render Dashboard -> Account Settings -> API Keys खोल्नुहोस्।',
      'निरीक्षण र डिप्लोय जाँचका लागि API कुञ्जी बनाउनुहोस्।',
      'सर्भर वातावरण Secrets मा RENDER_API_KEY राख्नुहोस्।',
      'चरण ४ मा प्रत्येक प्रोजेक्टलाई Render service ID सँग जोड्न सकिन्छ।',
    ],
  },
  gemini: {
    en: [
      'Generate a Gemini API key in Google AI Studio or Google Cloud.',
      'Set GEMINI_API_KEY in the AI Studio Secrets panel or server environment.',
      'All Gemini requests execute strictly on the server via @google/genai.',
    ],
    ne: [
      'Google AI Studio बाट GEMINI_API_KEY प्राप्त गर्नुहोस्।',
      'AI Studio Secrets वा सर्भर वातावरणमा GEMINI_API_KEY सेट गर्नुहोस्।',
      'सबै एआई अनुरोधहरू सर्भरबाट मात्र सञ्चालन हुनेछन्।',
    ],
  },
};

export function IntegrationGuideModal({
  integration,
  language,
  onClose,
}: IntegrationGuideModalProps) {
  if (!integration) return null;
  const t = translations[language];
  const steps = GUIDE_STEPS[integration.id][language];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3
            id="guide-modal-title"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.guide.titlePrefix} {integration.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.guide.requiredEnvVars}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-800 dark:text-slate-200">
              {integration.requiredEnvVars.map((envVar) => {
                const isSet = integration.presentEnvVars.includes(envVar);
                return (
                  <span key={envVar}>
                    {envVar}:{' '}
                    <span
                      className={
                        isSet
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {isSet ? 'set' : 'missing'}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.guide.leastPrivilege}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {integration.leastPrivilegeScope}
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.guide.stepsHeading}
            </p>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {steps.map((step, index) => (
                <li key={index} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-300">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.guide.securityNote}</span>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <a
            href={integration.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t.guide.officialDocs}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
