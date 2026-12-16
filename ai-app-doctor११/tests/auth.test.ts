import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import type { AddressInfo } from 'node:net';
import { createApp } from '../server/app.ts';
import { inspectIntegrationStatuses } from '../server/config/env.ts';
import { AuditService } from '../server/services/auditService.ts';
import { AuthService } from '../server/services/authService.ts';

async function createTempAuthFixture(rateLimitMax = 50) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-app-doctor-test-'));
  const storePath = path.join(tempDir, 'operator.json');
  const authService = new AuthService(storePath);
  const auditService = new AuditService();
  const app = createApp({
    authService,
    auditService,
    authRateLimitMax: rateLimitMax,
  });

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', () => resolve());
    server.once('error', reject);
  });
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    tempDir,
    storePath,
    baseUrl,
    auditService,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => {
          fs.rmSync(tempDir, { recursive: true, force: true });
          resolve();
        });
      }),
  };
}

describe('Stage 1 Backend Auth, Security & Integration Readiness', () => {
  const closers: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (closers.length > 0) {
      const fn = closers.pop();
      if (fn) await fn();
    }
  });

  it('serves health check and requires authentication on protected routes', async () => {
    const fixture = await createTempAuthFixture();
    closers.push(fixture.close);

    const healthRes = await fetch(`${fixture.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { status: string; stage: number };
    assert.equal(health.status, 'ok');
    assert.equal(health.stage, 1);

    const meRes = await fetch(`${fixture.baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const statusRes = await fetch(`${fixture.baseUrl}/api/system/integrations-status`, {
      headers: { Authorization: 'Bearer forged.token' },
    });
    assert.equal(statusRes.status, 401);

    const logs = fixture.auditService.list();
    assert.equal(logs.length, 2);
    assert.equal(logs[0]?.action, 'unauthorized_access');
  });

  it('claims first-run operator account with scrypt hash, locks repeat setup, and supports login/logout', async () => {
    const fixture = await createTempAuthFixture();
    closers.push(fixture.close);

    const cfgRes = await fetch(`${fixture.baseUrl}/api/auth/config`);
    const cfg = (await cfgRes.json()) as { setupRequired: boolean; authMode: string };
    assert.equal(cfg.setupRequired, true);
    assert.equal(cfg.authMode, 'local_setup_required');

    // Reject weak password
    const weakRes = await fetch(`${fixture.baseUrl}/api/auth/setup-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        fullName: 'Owner',
        password: 'short',
      }),
    });
    assert.equal(weakRes.status, 400);

    // Valid first-run setup
    const setupRes = await fetch(`${fixture.baseUrl}/api/auth/setup-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        fullName: 'Platform Owner',
        password: 'StrongOperatorPassword#2026',
      }),
    });
    assert.equal(setupRes.status, 201);
    const setupData = (await setupRes.json()) as {
      token: string;
      user: { email: string; role: string };
    };
    assert.ok(setupData.token);
    assert.equal(setupData.user.email, 'owner@example.com');
    assert.equal(setupData.user.role, 'owner');

    // Ensure plaintext password is never persisted
    const storedFile = fs.readFileSync(fixture.storePath, 'utf8');
    assert.equal(storedFile.includes('StrongOperatorPassword#2026'), false);
    assert.ok(storedFile.includes(':'));

    // Second setup attempt must be locked with 409
    const duplicateSetup = await fetch(`${fixture.baseUrl}/api/auth/setup-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com',
        fullName: 'Attacker',
        password: 'AnotherStrongPassword123',
      }),
    });
    assert.equal(duplicateSetup.status, 409);

    // Wrong password rejected
    const badLogin = await fetch(`${fixture.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        password: 'WrongPassword123',
      }),
    });
    assert.equal(badLogin.status, 401);

    // Valid login
    const goodLogin = await fetch(`${fixture.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        password: 'StrongOperatorPassword#2026',
      }),
    });
    assert.equal(goodLogin.status, 200);
    const loginSession = (await goodLogin.json()) as { token: string };

    // Protected route works with valid token
    const integrationsRes = await fetch(
      `${fixture.baseUrl}/api/system/integrations-status`,
      {
        headers: { Authorization: `Bearer ${loginSession.token}` },
      }
    );
    assert.equal(integrationsRes.status, 200);
    const integrationsPayload = (await integrationsRes.json()) as {
      integrations: Array<{ id: string; connected: boolean; status: string }>;
    };
    assert.equal(integrationsPayload.integrations.length, 4);

    // Logout revokes token immediately
    const logoutRes = await fetch(`${fixture.baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginSession.token}` },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogoutMe = await fetch(`${fixture.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginSession.token}` },
    });
    assert.equal(afterLogoutMe.status, 401);
  });

  it('enforces rate limiting on auth endpoints', async () => {
    const fixture = await createTempAuthFixture(2);
    closers.push(fixture.close);

    for (let i = 0; i < 2; i += 1) {
      const res = await fetch(`${fixture.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.com', password: 'password1234' }),
      });
      assert.notEqual(res.status, 429);
    }

    const blocked = await fetch(`${fixture.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.com', password: 'password1234' }),
    });
    assert.equal(blocked.status, 429);
  });

  it('reports Not Connected honestly when integration env vars are absent', () => {
    const statuses = inspectIntegrationStatuses({
      port: 3000,
      nodeEnv: 'test',
      appUrl: '',
      adminPasscode: '',
      supabaseUrl: '',
      supabaseAnonKey: '',
      supabaseServiceRoleKey: '',
      githubAppId: '',
      githubPrivateKey: '',
      githubWebhookSecret: '',
      renderApiKey: '',
      geminiApiKey: '',
    });

    assert.equal(statuses.length, 4);
    for (const item of statuses) {
      assert.equal(item.connected, false);
      assert.equal(item.status, 'not_connected');
      assert.ok(item.missingEnvVars.length > 0);
    }
  });
});
