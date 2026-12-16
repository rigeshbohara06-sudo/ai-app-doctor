import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import type { AuthConfigResponse, AuthSessionResponse, AuthUser } from '../../shared/types.ts';
import {
  getServerConfig,
  isSupabaseAuthConfigured,
  resolveAuthMode,
} from '../config/env.ts';

interface StoredOperatorRecord {
  id: string;
  email: string;
  fullName: string;
  role: 'owner';
  passwordHash: string;
  createdAt: string;
}

interface LocalTokenPayload {
  jti: string;
  sub: string;
  email: string;
  fullName: string;
  role: AuthUser['role'];
  iat: number;
  exp: number;
}

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeCompareSecret(input: string, expected: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

export class AuthService {
  private readonly storeFilePath: string;
  private readonly signingKey: Buffer;
  private revokedTokens = new Map<string, number>();

  constructor(storeFilePath?: string) {
    this.storeFilePath =
      storeFilePath || path.resolve(process.cwd(), '.data', 'operator.json');
    const envSecret = process.env.SESSION_SIGNING_SECRET?.trim();
    this.signingKey = envSecret
      ? crypto.createHash('sha256').update(envSecret).digest()
      : crypto.randomBytes(32);
  }

  private readClaimedOperator(): StoredOperatorRecord | null {
    try {
      if (!fs.existsSync(this.storeFilePath)) return null;
      const raw = fs.readFileSync(this.storeFilePath, 'utf8');
      const parsed = JSON.parse(raw) as StoredOperatorRecord;
      if (!parsed?.email || !parsed?.passwordHash) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  private writeClaimedOperator(record: StoredOperatorRecord): void {
    const dir = path.dirname(this.storeFilePath);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(this.storeFilePath, JSON.stringify(record, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  }

  private createLocalToken(user: AuthUser): AuthSessionResponse {
    const now = Date.now();
    const exp = now + SESSION_TTL_MS;
    const payload: LocalTokenPayload = {
      jti: crypto.randomUUID(),
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      iat: now,
      exp,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.signingKey)
      .update(encoded)
      .digest('base64url');
    return {
      token: `${encoded}.${signature}`,
      user,
      expiresAt: new Date(exp).toISOString(),
    };
  }

  private pruneRevokedTokens(): void {
    const now = Date.now();
    for (const [jti, exp] of this.revokedTokens.entries()) {
      if (exp <= now) {
        this.revokedTokens.delete(jti);
      }
    }
  }

  private verifyLocalToken(token: string): AuthUser | null {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    if (!encoded || !signature) return null;

    const expectedSig = crypto
      .createHmac('sha256', this.signingKey)
      .update(encoded)
      .digest();
    let providedSig: Buffer;
    try {
      providedSig = Buffer.from(signature, 'base64url');
    } catch {
      return null;
    }
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    try {
      const payload = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf8')
      ) as LocalTokenPayload;
      if (!payload?.sub || !payload?.email || !payload?.exp) return null;
      if (Date.now() >= payload.exp) return null;
      this.pruneRevokedTokens();
      if (this.revokedTokens.has(payload.jti)) return null;
      return {
        id: payload.sub,
        email: payload.email,
        fullName: payload.fullName || 'Operator',
        role: payload.role || 'owner',
        authProvider: 'local',
      };
    } catch {
      return null;
    }
  }

  getAuthConfig(): AuthConfigResponse {
    const config = getServerConfig();
    const claimed = this.readClaimedOperator();
    const authMode = resolveAuthMode(Boolean(claimed), config);
    return {
      authMode,
      supabaseConfigured: isSupabaseAuthConfigured(config),
      setupRequired: authMode === 'local_setup_required',
      stage: 1,
    };
  }

  async setupInitialOperator(params: {
    email: string;
    fullName: string;
    password: string;
  }): Promise<AuthSessionResponse> {
    const config = getServerConfig();
    if (isSupabaseAuthConfigured(config)) {
      throw new AuthError(
        'CONFLICT',
        'Supabase Auth is active. Create accounts via Supabase sign-up.'
      );
    }
    if (config.adminPasscode.length > 0) {
      throw new AuthError(
        'CONFLICT',
        'Operator passcode is managed by environment configuration.'
      );
    }
    if (this.readClaimedOperator()) {
      throw new AuthError(
        'CONFLICT',
        'Initial operator account has already been claimed.'
      );
    }

    const record: StoredOperatorRecord = {
      id: crypto.randomUUID(),
      email: params.email.toLowerCase().trim(),
      fullName: params.fullName.trim(),
      role: 'owner',
      passwordHash: hashPassword(params.password),
      createdAt: new Date().toISOString(),
    };
    this.writeClaimedOperator(record);

    return this.createLocalToken({
      id: record.id,
      email: record.email,
      fullName: record.fullName,
      role: record.role,
      authProvider: 'local',
    });
  }

  async login(params: {
    email: string;
    password: string;
  }): Promise<AuthSessionResponse> {
    const config = getServerConfig();
    const normalizedEmail = params.email.toLowerCase().trim();

    if (isSupabaseAuthConfigured(config)) {
      const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: params.password,
      });
      if (error || !data.session || !data.user) {
        throw new AuthError(
          'UNAUTHORIZED',
          error?.message || 'Invalid email or password.'
        );
      }
      const metaName =
        typeof data.user.user_metadata?.full_name === 'string'
          ? data.user.user_metadata.full_name
          : normalizedEmail.split('@')[0];
      return {
        token: data.session.access_token,
        expiresAt: data.session.expires_at
          ? new Date(data.session.expires_at * 1000).toISOString()
          : new Date(Date.now() + SESSION_TTL_MS).toISOString(),
        user: {
          id: data.user.id,
          email: data.user.email || normalizedEmail,
          fullName: metaName,
          role: 'owner',
          authProvider: 'supabase',
        },
      };
    }

    if (config.adminPasscode.length > 0) {
      if (!safeCompareSecret(params.password, config.adminPasscode)) {
        throw new AuthError('UNAUTHORIZED', 'Invalid credentials.');
      }
      return this.createLocalToken({
        id: 'env-operator',
        email: normalizedEmail,
        fullName: 'Platform Operator',
        role: 'owner',
        authProvider: 'local',
      });
    }

    const claimed = this.readClaimedOperator();
    if (!claimed) {
      throw new AuthError(
        'SETUP_REQUIRED',
        'No operator account configured yet. Complete first-run setup.'
      );
    }

    if (
      claimed.email !== normalizedEmail ||
      !verifyScryptPassword(params.password, claimed.passwordHash)
    ) {
      throw new AuthError('UNAUTHORIZED', 'Invalid email or password.');
    }

    return this.createLocalToken({
      id: claimed.id,
      email: claimed.email,
      fullName: claimed.fullName,
      role: claimed.role,
      authProvider: 'local',
    });
  }

  async signupWithSupabase(params: {
    email: string;
    fullName: string;
    password: string;
  }): Promise<{
    requiresEmailConfirmation: boolean;
    session: AuthSessionResponse | null;
  }> {
    const config = getServerConfig();
    if (!isSupabaseAuthConfigured(config)) {
      throw new AuthError(
        'BAD_REQUEST',
        'Supabase Auth is not connected. Configure SUPABASE_URL and SUPABASE_ANON_KEY first.'
      );
    }

    const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.signUp({
      email: params.email.toLowerCase().trim(),
      password: params.password,
      options: {
        data: { full_name: params.fullName.trim() },
      },
    });
    if (error || !data.user) {
      throw new AuthError(
        'BAD_REQUEST',
        error?.message || 'Unable to register user.'
      );
    }

    if (!data.session) {
      return { requiresEmailConfirmation: true, session: null };
    }

    return {
      requiresEmailConfirmation: false,
      session: {
        token: data.session.access_token,
        expiresAt: data.session.expires_at
          ? new Date(data.session.expires_at * 1000).toISOString()
          : new Date(Date.now() + SESSION_TTL_MS).toISOString(),
        user: {
          id: data.user.id,
          email: data.user.email || params.email,
          fullName: params.fullName.trim(),
          role: 'owner',
          authProvider: 'supabase',
        },
      },
    };
  }

  async verifyToken(token: string): Promise<AuthUser | null> {
    if (!token) return null;
    const config = getServerConfig();

    if (isSupabaseAuthConfigured(config)) {
      const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user) return null;
      const metaName =
        typeof data.user.user_metadata?.full_name === 'string'
          ? data.user.user_metadata.full_name
          : data.user.email?.split('@')[0] || 'Operator';
      return {
        id: data.user.id,
        email: data.user.email || '',
        fullName: metaName,
        role: 'owner',
        authProvider: 'supabase',
      };
    }

    return this.verifyLocalToken(token);
  }

  revokeToken(token: string): void {
    const parts = token.split('.');
    if (parts.length !== 2) return;
    try {
      const payload = JSON.parse(
        Buffer.from(parts[0], 'base64url').toString('utf8')
      ) as LocalTokenPayload;
      if (payload?.jti && payload?.exp) {
        this.revokedTokens.set(payload.jti, payload.exp);
      }
    } catch {
      // Ignore malformed token on logout
    }
  }
}

export class AuthError extends Error {
  readonly code: 'UNAUTHORIZED' | 'CONFLICT' | 'BAD_REQUEST' | 'SETUP_REQUIRED';

  constructor(
    code: 'UNAUTHORIZED' | 'CONFLICT' | 'BAD_REQUEST' | 'SETUP_REQUIRED',
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

export const authService = new AuthService();
