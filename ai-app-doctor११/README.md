# AI App Doctor

Independent AI-powered software maintenance platform that monitors, diagnoses, tests, and proposes verified code fixes for web applications across GitHub, Render, and Supabase.

## Architecture (Stage 1 Foundation)

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4 (Light & Dark themes, English & Nepali bilingual UI), Lucide icons.
- **Backend**: Node.js, Express, TypeScript (`server.ts`, `server/`), Zod input validation, sliding-window rate limiting, security headers, and strict origin CORS.
- **Authentication**:
  - **Supabase Auth mode**: Verifies JWTs against your Supabase project when `SUPABASE_URL` and `SUPABASE_ANON_KEY` are configured.
  - **First-run Operator Setup / Passcode mode**: Uses `APP_ADMIN_PASSCODE` or a one-time scrypt-hashed owner claim stored server-side when Supabase credentials are not yet configured. Session tokens are held strictly in React memory.
- **Database Migrations**: `supabase/migrations/0001_profiles_and_audit_logs.sql` defines `profiles` and `audit_logs` with Row Level Security (RLS).

## Local Development

```bash
npm install
npm run dev
```

## Verification & Tests

```bash
npm run lint
npm test
npm run build
```
