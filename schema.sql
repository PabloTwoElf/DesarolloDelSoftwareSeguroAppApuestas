-- ============================================================
--  Schema: ClickLoker + Apuestas
--  Ejecutar en Supabase SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- users (espejo del usuario de Keycloak) ----------
create table if not exists public.users (
  id         uuid primary key,           -- = kc.subject
  email      text unique not null,
  nombre     text not null,
  rol        text not null default 'user' check (rol in ('user','admin')),
  created_at timestamptz not null default now()
);

-- ---------- saldo_usuarios ----------
create table if not exists public.saldo_usuarios (
  id         bigserial primary key,
  user_id    uuid unique not null references public.users(id) on delete cascade,
  saldo      numeric(12,2) not null default 1000,
  updated_at timestamptz not null default now()
);

-- ---------- eventos ----------
create table if not exists public.eventos (
  id              bigserial primary key,
  nombre          text not null,
  descripcion     text,
  fecha           timestamptz not null,
  estado          text not null default 'activo' check (estado in ('activo','cerrado')),
  cuota_local     numeric(5,2) not null check (cuota_local >= 1),
  cuota_visitante numeric(5,2) not null check (cuota_visitante >= 1),
  resultado       text check (resultado in ('local','visitante','empate')),
  created_at      timestamptz not null default now()
);

-- ---------- apuestas ----------
create table if not exists public.apuestas (
  id         bigserial primary key,
  user_id    uuid not null references public.users(id) on delete cascade,
  evento_id  bigint not null references public.eventos(id) on delete cascade,
  tipo       text not null check (tipo in ('local','visitante')),
  monto      numeric(12,2) not null check (monto > 0),
  cuota      numeric(5,2) not null,
  resultado  text not null default 'pendiente' check (resultado in ('pendiente','ganada','perdida')),
  created_at timestamptz not null default now()
);

-- ---------- transacciones ----------
create table if not exists public.transacciones (
  id         bigserial primary key,
  user_id    uuid not null references public.users(id) on delete cascade,
  tipo       text not null check (tipo in ('deposito','retiro','apuesta','ganancia')),
  monto      numeric(12,2) not null,
  created_at timestamptz not null default now()
);

-- ---------- click_events ----------
create table if not exists public.click_events (
  id      bigserial primary key,
  user_id uuid references public.users(id) on delete cascade,
  element text not null,
  path    text not null,
  x       integer not null,
  y       integer not null,
  ts      timestamptz not null default now()
);

-- ---------- índices ----------
create index if not exists idx_apuestas_user      on public.apuestas(user_id, created_at desc);
create index if not exists idx_apuestas_evento    on public.apuestas(evento_id);
create index if not exists idx_eventos_estado     on public.eventos(estado, fecha);
create index if not exists idx_trans_user         on public.transacciones(user_id, created_at desc);
create index if not exists idx_click_element      on public.click_events(element);
create index if not exists idx_click_user_ts      on public.click_events(user_id, ts desc);

-- ---------- trigger de updated_at para saldo ----------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_saldo_updated_at on public.saldo_usuarios;
create trigger trg_saldo_updated_at
  before update on public.saldo_usuarios
  for each row execute function public.touch_updated_at();
