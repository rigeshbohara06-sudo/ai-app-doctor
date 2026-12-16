import crypto from 'node:crypto';
import type { AuditLogEntry } from '../../shared/types.ts';

const MAX_AUDIT_ENTRIES = 200;

export class AuditService {
  private entries: AuditLogEntry[] = [];

  record(
    action: AuditLogEntry['action'],
    actorEmail: string,
    outcome: AuditLogEntry['outcome'],
    detail: string
  ): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action,
      actorEmail: actorEmail || 'anonymous',
      outcome,
      detail,
    };
    this.entries.unshift(entry);
    if (this.entries.length > MAX_AUDIT_ENTRIES) {
      this.entries.length = MAX_AUDIT_ENTRIES;
    }
    return entry;
  }

  list(limit = 50): AuditLogEntry[] {
    return this.entries.slice(0, Math.max(1, Math.min(limit, MAX_AUDIT_ENTRIES)));
  }

  clear(): void {
    this.entries = [];
  }
}

export const auditService = new AuditService();
