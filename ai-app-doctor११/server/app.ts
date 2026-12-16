import express, { type Express } from 'express';
import { createAuthRouter } from './routes/auth.ts';
import { createHealthRouter } from './routes/health.ts';
import { createRateLimiter, securityHeaders, strictCors } from './middleware/security.ts';
import { auditService as defaultAuditService, type AuditService } from './services/auditService.ts';
import { authService as defaultAuthService, type AuthService } from './services/authService.ts';

export interface CreateAppOptions {
  authService?: AuthService;
  auditService?: AuditService;
  authRateLimitMax?: number;
}

export function createApp(options?: CreateAppOptions): Express {
  const app = express();
  app.set('trust proxy', 1);

  app.use(securityHeaders);
  app.use(strictCors);
  app.use(express.json({ limit: '256kb' }));

  const apiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
  });

  const authSvc = options?.authService ?? defaultAuthService;
  const auditSvc = options?.auditService ?? defaultAuditService;

  app.use('/api', apiLimiter);
  app.use('/api', createHealthRouter({ authService: authSvc, auditService: auditSvc }));
  app.use(
    '/api/auth',
    createAuthRouter({
      authService: authSvc,
      auditService: auditSvc,
      rateLimitMax: options?.authRateLimitMax,
    })
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
