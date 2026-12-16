import { Router } from 'express';
import type { SystemStatusResponse } from '../../shared/types.ts';
import { inspectIntegrationStatuses } from '../config/env.ts';
import { createRequireAuth } from '../middleware/authMiddleware.ts';
import type { AuthService } from '../services/authService.ts';
import type { AuditService } from '../services/auditService.ts';

export function createHealthRouter(deps?: {
  authService?: AuthService;
  auditService?: AuditService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const authSvc = deps?.authService;

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ai-app-doctor',
      stage: 1,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/system/integrations-status', requireAuth, (_req, res) => {
    const authConfig = authSvc
      ? authSvc.getAuthConfig()
      : { authMode: 'local_setup_required' as const };
    const payload: SystemStatusResponse = {
      stage: 1,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      authMode: authConfig.authMode,
      integrations: inspectIntegrationStatuses(),
    };
    res.json(payload);
  });

  return router;
}
