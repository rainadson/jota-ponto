-- Registo de Ponto: schema inicial
-- Todas as escritas de negócio (registar ponto, criar local, criar funcionário)
-- passam pelo backend Next.js usando a service role key, nunca diretamente
-- do browser. RLS aqui é uma camada extra de defesa (leitura restrita ao
-- próprio utilizador ou ao admin).

create extension if not exists "pgcrypto";

-- Perfis: estende auth.users com papel e dados básicos.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  papel text not null check (papel in ('funcionario', 'admin')),
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Locais de trabalho com raio de geofencing.
create table public.locais_trabalho (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  latitude double precision not null,
  longitude double precision not null,
  raio_metros integer not null check (raio_metros > 0),
  created_at timestamptz not null default now()
);

-- Vínculo muitos-para-muitos entre funcionário e locais permitidos.
create table public.funcionario_locais (
  funcionario_id uuid not null references public.profiles (id) on delete cascade,
  local_id uuid not null references public.locais_trabalho (id) on delete cascade,
  primary key (funcionario_id, local_id)
);

-- Registos de ponto. Inserção só acontece via service role (backend),
-- depois de validar sequência, precisão de GPS e distância ao local.
create table public.registros_ponto (
  id uuid primary key default gen_random_uuid(),
  funcionario_id uuid not null references public.profiles (id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'saida_almoco', 'volta_almoco', 'saida')),
  registado_em timestamptz not null default now(),
  latitude double precision not null,
  longitude double precision not null,
  accuracy_metros double precision not null,
  local_id uuid not null references public.locais_trabalho (id)
);

create index registros_ponto_funcionario_dia_idx
  on public.registros_ponto (funcionario_id, registado_em desc);

-- Aceite do aviso de RGPD sobre uso de localização.
create table public.consentimentos (
  funcionario_id uuid primary key references public.profiles (id) on delete cascade,
  aceite_em timestamptz not null default now()
);

-- Helper: o utilizador autenticado é admin?
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and papel = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.locais_trabalho enable row level security;
alter table public.funcionario_locais enable row level security;
alter table public.registros_ponto enable row level security;
alter table public.consentimentos enable row level security;

-- Leitura: cada um vê o seu próprio registo; admin vê tudo.
-- Não há políticas de INSERT/UPDATE/DELETE para authenticated/anon:
-- todas as escritas de negócio passam pelo backend com a service role,
-- que ignora RLS por definição.

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "locais_trabalho_select_own_or_admin"
  on public.locais_trabalho for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.funcionario_locais fl
      where fl.local_id = locais_trabalho.id and fl.funcionario_id = auth.uid()
    )
  );

create policy "funcionario_locais_select_own_or_admin"
  on public.funcionario_locais for select
  using (funcionario_id = auth.uid() or public.is_admin());

create policy "registros_ponto_select_own_or_admin"
  on public.registros_ponto for select
  using (funcionario_id = auth.uid() or public.is_admin());

create policy "consentimentos_select_own_or_admin"
  on public.consentimentos for select
  using (funcionario_id = auth.uid() or public.is_admin());
