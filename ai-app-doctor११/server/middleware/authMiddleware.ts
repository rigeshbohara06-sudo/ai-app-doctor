import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../../shared/types.ts';
import { auditService as defaultAuditService, type AuditService } from '../services/auditService.ts';
import { authService as defaultAuthService, type AuthService } from '../services/authService.ts';

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  authToken?: string;
}

export function createRequireAuth(deps?: {
  authService?: AuthService;
  auditService?: AuditService;
}) {
  const authSvc = deps?.authService ?? defaultAuthService;
  const auditSvc = deps?.auditService ?? defaultAuditService;

  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      auditSvc.record(
        'unauthorized_access',
        'anonymous',
        'blocked',
        `Missing Bearer token on ${req.method} ${req.path}`
      );
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const user = await authSvc.verifyToken(token);
    if (!user) {
      auditSvc.record(
        'unauthorized_access',
        'anonymous',
        'blocked',
        `Invalid or expired token on ${req.method} ${req.path}`
      );
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    req.user = user;
    req.authToken = token;
    next();
  };
}
