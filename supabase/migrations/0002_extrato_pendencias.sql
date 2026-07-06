-- Extrato de horas & pendências: origem do registo + tabela de pendências.

alter table public.registros_ponto
  add column origem text not null default 'app' check (origem in ('app', 'manual'));

-- Dias com registo incompleto (1-3 das 4 batidas esperadas), detetados pelo
-- job diário (ver /api/cron/verificar-pendencias). O gestor corrige
-- lançando manualmente o registo em falta (ver admin/pendencias/actions.ts),
-- o que marca resolvida=true assim que o dia fica completo.
create table public.pendencias_ponto (
  id uuid primary key default gen_random_uuid(),
  funcionario_id uuid not null references public.profiles (id) on delete cascade,
  data date not null,
  tipos_faltantes text[] not null,
  resolvida boolean not null default false,
  created_at timestamptz not null default now(),
  unique (funcionario_id, data)
);

alter table public.pendencias_ponto enable row level security;

create policy "pendencias_ponto_select_admin"
  on public.pendencias_ponto for select
  using (public.is_admin());
