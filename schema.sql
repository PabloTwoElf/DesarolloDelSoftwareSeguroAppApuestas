-- ClickLoker + Auth schema for Supabase (PostgreSQL)

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id            uuid primary key default gen_random_uuid(),
  email         text unique not null,
  password_hash text not null,
  nombre        text not null,
  rol           text not null default 'user' check (rol in ('user','admin')),
  created_at    timestamptz not null default now()
);

create table if not exists public.click_events (
  id      bigserial primary key,
  user_id uuid references public.users(id) on delete cascade,
  element text not null,
  path    text not null,
  x       integer not null,
  y       integer not null,
  ts      timestamptz not null default now()
);

create index if not exists idx_click_events_element on public.click_events(element);
create index if not exists idx_click_events_user_ts on public.click_events(user_id, ts desc);

alter table public.users        enable row level security;
alter table public.click_events enable row level security;

drop policy if exists "users self read" on public.users;
create policy "users self read" on public.users
  for select using (auth.uid() = id or exists (
    select 1 from public.users u where u.id = auth.uid() and u.rol = 'admin'
  ));

drop policy if exists "clicks self read" on public.click_events;
create policy "clicks self read" on public.click_events
  for select using (user_id = auth.uid() or exists (
    select 1 from public.users u where u.id = auth.uid() and u.rol = 'admin'
  ));

drop policy if exists "clicks self insert" on public.click_events;
create policy "clicks self insert" on public.click_events
  for insert with check (user_id = auth.uid());
