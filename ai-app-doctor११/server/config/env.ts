import type { AuthMode, IntegrationStatusItem } from '../../shared/types.ts';

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  appUrl: string;
  adminPasscode: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  githubAppId: string;
  githubPrivateKey: string;
  githubWebhookSecret: string;
  renderApiKey: string;
  geminiApiKey: string;
}

function cleanEnv(name: string): string {
  const raw = process.env[name];
  return typeof raw === 'string' ? raw.trim() : '';
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getServerConfig(): ServerConfig {
  const portRaw = Number.parseInt(cleanEnv('PORT') || '3000', 10);
  return {
    port: Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 3000,
    nodeEnv: cleanEnv('NODE_ENV') || 'development',
    appUrl: cleanEnv('APP_URL'),
    adminPasscode: cleanEnv('APP_ADMIN_PASSCODE'),
    supabaseUrl: cleanEnv('SUPABASE_URL'),
    supabaseAnonKey: cleanEnv('SUPABASE_ANON_KEY'),
    supabaseServiceRoleKey: cleanEnv('SUPABASE_SERVICE_ROLE_KEY'),
    githubAppId: cleanEnv('GITHUB_APP_ID'),
    githubPrivateKey: cleanEnv('GITHUB_PRIVATE_KEY'),
    githubWebhookSecret: cleanEnv('GITHUB_WEBHOOK_SECRET'),
    renderApiKey: cleanEnv('RENDER_API_KEY'),
    geminiApiKey: cleanEnv('GEMINI_API_KEY'),
  };
}

export function isSupabaseAuthConfigured(config = getServerConfig()): boolean {
  return (
    isValidHttpUrl(config.supabaseUrl) &&
    config.supabaseAnonKey.length > 0
  );
}

export function resolveAuthMode(
  hasClaimedOperator: boolean,
  config = getServerConfig()
): AuthMode {
  if (isSupabaseAuthConfigured(config)) {
    return 'supabase';
  }
  if (config.adminPasscode.length > 0) {
    return 'local_env_passcode';
  }
  if (hasClaimedOperator) {
    return 'local_claimed';
  }
  return 'local_setup_required';
}

export function inspectIntegrationStatuses(
  config = getServerConfig()
): IntegrationStatusItem[] {
  const checks: Array<{
    id: IntegrationStatusItem['id'];
    name: string;
    requiredEnvVars: string[];
    isVarPresent: Record<string, boolean>;
    leastPrivilegeScope: string;
    docsUrl: string;
    stageAvailable: number;
  }> = [
    {
      id: 'supabase',
      name: 'Supabase PostgreSQL & Auth',
      requiredEnvVars: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
      isVarPresent: {
        SUPABASE_URL: isValidHttpUrl(config.supabaseUrl),
        SUPABASE_ANON_KEY: config.supabaseAnonKey.length > 0,
        SUPABASE_SERVICE_ROLE_KEY: config.supabaseServiceRoleKey.length > 0,
      },
      leastPrivilegeScope: 'Auth JWT verification, Row Level Security tables, read-only target DB diagnostics',
      docsUrl: 'https://supabase.com/docs/guides/api',
      stageAvailable: 1,
    },
    {
      id: 'github',
      name: 'GitHub App & Webhooks',
      requiredEnvVars: ['GITHUB_APP_ID', 'GITHUB_PRIVATE_KEY', 'GITHUB_WEBHOOK_SECRET'],
      isVarPresent: {
        GITHUB_APP_ID: config.githubAppId.length > 0,
        GITHUB_PRIVATE_KEY: config.githubPrivateKey.length > 0,
        GITHUB_WEBHOOK_SECRET: config.githubWebhookSecret.length > 0,
      },
      leastPrivilegeScope: 'Contents (read/write fix branches), Pull Requests (write), Metadata (read), never direct push to main',
      docsUrl: 'https://docs.github.com/en/apps/creating-github-apps',
      stageAvailable: 3,
    },
    {
      id: 'render',
      name: 'Render REST API',
      requiredEnvVars: ['RENDER_API_KEY'],
      isVarPresent: {
        RENDER_API_KEY: config.renderApiKey.length > 0,
      },
      leastPrivilegeScope: 'Read services, deployment history, build & runtime logs; deploy observation after PR merge',
      docsUrl: 'https://api-docs.render.com/reference/introduction',
      stageAvailable: 4,
    },
    {
      id: 'gemini',
      name: 'Google Gemini Diagnostic Engine',
      requiredEnvVars: ['GEMINI_API_KEY'],
      isVarPresent: {
        GEMINI_API_KEY: config.geminiApiKey.length > 0,
      },
      leastPrivilegeScope: 'Server-side AI root-cause diagnosis, structured JSON fix plans, and bilingual explanations',
      docsUrl: 'https://ai.google.dev/gemini-api/docs',
      stageAvailable: 6,
    },
  ];

  return checks.map((item) => {
    const presentEnvVars = item.requiredEnvVars.filter((key) => item.isVarPresent[key]);
    const missingEnvVars = item.requiredEnvVars.filter((key) => !item.isVarPresent[key]);
    const connected = missingEnvVars.length === 0;
    return {
      id: item.id,
      name: item.name,
      connected,
      status: connected ? 'configured' : 'not_connected',
      requiredEnvVars: item.requiredEnvVars,
      presentEnvVars,
      missingEnvVars,
      leastPrivilegeScope: item.leastPrivilegeScope,
      docsUrl: item.docsUrl,
      stageAvailable: item.stageAvailable,
    };
  });
}
