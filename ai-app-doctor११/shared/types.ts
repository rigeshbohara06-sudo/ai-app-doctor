export type Language = 'en' | 'ne';
export type ThemeMode = 'light' | 'dark';

export type AuthMode =
  | 'supabase'
  | 'local_setup_required'
  | 'local_claimed'
  | 'local_env_passcode';

export type UserRole = 'owner' | 'admin' | 'operator' | 'viewer';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  authProvider: 'supabase' | 'local';
}

export interface AuthConfigResponse {
  authMode: AuthMode;
  supabaseConfigured: boolean;
  setupRequired: boolean;
  stage: number;
}

export interface AuthSessionResponse {
  token: string;
  user: AuthUser;
  expiresAt: string;
}

export type IntegrationId = 'supabase' | 'github' | 'render' | 'gemini';

export interface IntegrationStatusItem {
  id: IntegrationId;
  name: string;
  connected: boolean;
  status: 'configured' | 'not_connected';
  requiredEnvVars: string[];
  presentEnvVars: string[];
  missingEnvVars: string[];
  leastPrivilegeScope: string;
  docsUrl: string;
  stageAvailable: number;
}

export interface SystemStatusResponse {
  stage: number;
  uptimeSeconds: number;
  timestamp: string;
  authMode: AuthMode;
  integrations: IntegrationStatusItem[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action:
    | 'operator_setup'
    | 'login_success'
    | 'login_failed'
    | 'signup_success'
    | 'logout'
    | 'unauthorized_access';
  actorEmail: string;
  outcome: 'success' | 'failure' | 'blocked';
  detail: string;
}
