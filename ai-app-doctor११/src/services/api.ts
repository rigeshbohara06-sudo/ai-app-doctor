import type {
  AuditLogEntry,
  AuthConfigResponse,
  AuthSessionResponse,
  AuthUser,
  SystemStatusResponse,
} from '../../shared/types.ts';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchAuthConfig(): Promise<AuthConfigResponse> {
  const res = await fetch('/api/auth/config');
  return parseJsonResponse<AuthConfigResponse>(res);
}

export async function setupInitialOperator(payload: {
  email: string;
  fullName: string;
  password: string;
}): Promise<AuthSessionResponse> {
  const res = await fetch('/api/auth/setup-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<AuthSessionResponse>(res);
}

export async function loginOperator(payload: {
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<AuthSessionResponse>(res);
}

export async function signupOperator(payload: {
  email: string;
  fullName: string;
  password: string;
}): Promise<{
  requiresEmailConfirmation: boolean;
  session: AuthSessionResponse | null;
}> {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonResponse<{ user: AuthUser }>(res);
  return data.user;
}

export async function logoutOperator(token: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}

export async function fetchSystemStatus(
  token: string
): Promise<SystemStatusResponse> {
  const res = await fetch('/api/system/integrations-status', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse<SystemStatusResponse>(res);
}

export async function fetchAuditLogs(token: string): Promise<AuditLogEntry[]> {
  const res = await fetch('/api/auth/audit-logs', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonResponse<{ logs: AuditLogEntry[] }>(res);
  return data.logs;
}
