-- Stage 1 Migration: Profiles & Security Audit Logs
-- Run against the dedicated AI App Doctor Supabase PostgreSQL project.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'operator' check (role in ('owner', 'admin', 'operator', 'viewer')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'ne')),
  preferred_theme text not null default 'dark' check (preferred_theme in ('light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile preferences"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_email text not null,
  action text not null,
  outcome text not null check (outcome in ('success', 'failure', 'blocked')),
  detail text not null default '',
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Authenticated owners and admins can read audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role in ('owner', 'admin')
    )
  );

create index if not exists idx_audit_logs_created_at
  on public.audit_logs (created_at desc);
