import { Router } from 'express';
import { z } from 'zod';
import {
  createRequireAuth,
  type AuthenticatedRequest,
} from '../middleware/authMiddleware.ts';
import { createRateLimiter } from '../middleware/security.ts';
import {
  auditService as defaultAuditService,
  type AuditService,
} from '../services/auditService.ts';
import {
  AuthError,
  authService as defaultAuthService,
  type AuthService,
} from '../services/authService.ts';

const setupOperatorSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be under 80 characters.'),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters.')
    .max(128, 'Password is too long.'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(128),
});

export function createAuthRouter(deps?: {
  authService?: AuthService;
  auditService?: AuditService;
  rateLimitMax?: number;
}): Router {
  const router = Router();
  const authSvc = deps?.authService ?? defaultAuthService;
  const auditSvc = deps?.auditService ?? defaultAuditService;
  const requireAuth = createRequireAuth({
    authService: authSvc,
    auditService: auditSvc,
  });

  const authRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: deps?.rateLimitMax ?? 20,
  });

  router.get('/config', (_req, res) => {
    res.json(authSvc.getAuthConfig());
  });

  router.post('/setup-admin', authRateLimit, async (req, res) => {
    const parsed = setupOperatorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid setup input.',
      });
      return;
    }

    try {
      const session = await authSvc.setupInitialOperator(parsed.data);
      auditSvc.record(
        'operator_setup',
        session.user.email,
        'success',
        'Initial operator account claimed with scrypt password hash.'
      );
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof AuthError) {
        const status = err.code === 'CONFLICT' ? 409 : 400;
        res.status(status).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Unable to complete operator setup.' });
    }
  });

  router.post('/login', authRateLimit, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid login input.',
      });
      return;
    }

    try {
      const session = await authSvc.login(parsed.data);
      auditSvc.record(
        'login_success',
        session.user.email,
        'success',
        `Authenticated via ${session.user.authProvider} provider.`
      );
      res.json(session);
    } catch (err) {
      if (err instanceof AuthError) {
        auditSvc.record(
          'login_failed',
          parsed.data.email,
          'failure',
          err.message
        );
        const status =
          err.code === 'SETUP_REQUIRED'
            ? 409
            : err.code === 'UNAUTHORIZED'
              ? 401
              : 400;
        res.status(status).json({ error: err.message, code: err.code });
        return;
      }
      res.status(500).json({ error: 'Authentication service error.' });
    }
  });

  router.post('/signup', authRateLimit, async (req, res) => {
    const parsed = setupOperatorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid registration input.',
      });
      return;
    }

    try {
      const result = await authSvc.signupWithSupabase(parsed.data);
      auditSvc.record(
        'signup_success',
        parsed.data.email,
        'success',
        result.requiresEmailConfirmation
          ? 'Supabase account created; email confirmation pending.'
          : 'Supabase account created and signed in.'
      );
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Registration service error.' });
    }
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  router.post('/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.authToken) {
      authSvc.revokeToken(req.authToken);
    }
    auditSvc.record(
      'logout',
      req.user?.email || 'unknown',
      'success',
      'Operator signed out and session token revoked.'
    );
    res.json({ ok: true });
  });

  router.get('/audit-logs', requireAuth, (_req: AuthenticatedRequest, res) => {
    res.json({ logs: auditSvc.list(50) });
  });

  return router;
}
