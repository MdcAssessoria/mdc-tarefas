-- =====================================================================================================
--  130 · Módulos do Ledgra escolhidos por pessoa (30/11/2026, pedido do Edvaldo: "precisa estar disponível para
--        selecionar por usuário o que acessa" — XML, Auditor, Legislação etc.)
--
--  1  hub_ledgra_acessos: quais módulos do Ledgra cada pessoa abre pelo HUB (além da ferramenta Módulos do Ledgra
--     liberada em Pessoas e acessos). Sem política de escrita: grava só hub_ledgra_definir (administrador).
--  2  ledgra_meus_modulos(org): os módulos que a pessoa logada abre (administrador: todos).
--  3  ledgra_entrada_pode(org, modulo): a Função ledgra-entrar passa a conferir o módulo pedido. A versão antiga
--     (só org) fica até a Função nova estar publicada; sai numa migração seguinte.
--  4  Quem já tinha Módulos do Ledgra continua abrindo todos (nada muda para ele até o administrador ajustar).
-- =====================================================================================================

create table if not exists public.hub_ledgra_acessos (
  org_id uuid not null references public.organizacoes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  modulo text not null check (modulo in ('xml', 'auditor', 'legislacao', 'varredura', 'raiox', 'entrega', 'integracoes', 'cofre')),
  liberado_por uuid references auth.users (id) on delete set null,
  liberado_em timestamptz not null default now(),
  primary key (org_id, user_id, modulo)
);
create index if not exists hub_ledgra_acessos_user on public.hub_ledgra_acessos (user_id);
comment on table public.hub_ledgra_acessos is
  'Módulos do Ledgra (XML, Auditor, Legislação…) que cada pessoa abre pelo HUB; grava só hub_ledgra_definir (130).';

alter table public.hub_ledgra_acessos enable row level security;
drop policy if exists "ler hub_ledgra_acessos" on public.hub_ledgra_acessos;
create policy "ler hub_ledgra_acessos" on public.hub_ledgra_acessos for select to authenticated
  using (user_id = (select auth.uid()) or (select app.papel(org_id)) = 'admin');
revoke insert, update, delete on public.hub_ledgra_acessos from anon, authenticated;

create or replace function app.ledgra_modulos_lista()
returns text[] language sql immutable set search_path = '' as $$
  select array['xml', 'auditor', 'legislacao', 'varredura', 'raiox', 'entrega', 'integracoes', 'cofre']
$$;
revoke all on function app.ledgra_modulos_lista() from public, anon, authenticated;

-- quem já tinha a ferramenta continua com todos os módulos
insert into public.hub_ledgra_acessos (org_id, user_id, modulo, liberado_por)
select a.org_id, a.user_id, m, a.liberado_por
  from public.hub_acessos a cross join unnest(app.ledgra_modulos_lista()) m
 where a.app = 'ledgra_modulos'
on conflict do nothing;

create or replace function public.hub_ledgra_definir(p_org uuid, p_user uuid, p_modulos text[])
returns int language plpgsql security definer set search_path = '' as $$
declare v_novos text[]; v_antes text[];
begin
  if app.papel(p_org) is distinct from 'admin' then raise exception 'Apenas administradores liberam os módulos do Ledgra'; end if;
  perform 1 from public.membros where org_id = p_org and user_id = p_user;
  if not found then raise exception 'Pessoa não pertence à organização'; end if;
  select coalesce(array_agg(distinct m order by m), '{}') into v_novos from unnest(coalesce(p_modulos, '{}')) m;
  if exists (select 1 from unnest(v_novos) m where m <> all (app.ledgra_modulos_lista())) then
    raise exception 'Módulo do Ledgra desconhecido';
  end if;
  select coalesce(array_agg(modulo order by modulo), '{}') into v_antes
    from public.hub_ledgra_acessos where org_id = p_org and user_id = p_user;
  if v_antes = v_novos then return cardinality(v_novos); end if;

  delete from public.hub_ledgra_acessos where org_id = p_org and user_id = p_user and modulo <> all (v_novos);
  insert into public.hub_ledgra_acessos (org_id, user_id, modulo, liberado_por)
  select p_org, p_user, m, auth.uid() from unnest(v_novos) m
  on conflict do nothing;
  perform app.registrar(p_org, 'hub', 'ledgra_modulos', p_user::text, to_jsonb(v_antes), to_jsonb(v_novos));
  return cardinality(v_novos);
end $$;
revoke all on function public.hub_ledgra_definir(uuid, uuid, text[]) from public, anon;
grant execute on function public.hub_ledgra_definir(uuid, uuid, text[]) to authenticated;
comment on function public.hub_ledgra_definir(uuid, uuid, text[]) is
  'Administrador escolhe quais módulos do Ledgra (XML, Auditor, Legislação…) a pessoa abre pelo HUB (130).';

create or replace function public.ledgra_meus_modulos(p_org uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select case
    when auth.uid() is null or not app.hub_pode(p_org, 'ledgra_modulos', 'ver') then '{}'::text[]
    when app.papel(p_org) = 'admin' then app.ledgra_modulos_lista()
    else coalesce((select array_agg(modulo order by modulo) from public.hub_ledgra_acessos
                    where org_id = p_org and user_id = auth.uid()), '{}')
  end
$$;
revoke all on function public.ledgra_meus_modulos(uuid) from public, anon;
grant execute on function public.ledgra_meus_modulos(uuid) to authenticated;
comment on function public.ledgra_meus_modulos(uuid) is
  'Módulos do Ledgra que a pessoa logada abre pelo HUB (administrador: todos; 130).';

create or replace function public.ledgra_entrada_pode(p_org uuid, p_modulo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_modulo = any (public.ledgra_meus_modulos(p_org))
$$;
revoke all on function public.ledgra_entrada_pode(uuid, text) from public, anon;
grant execute on function public.ledgra_entrada_pode(uuid, text) to authenticated;
comment on function public.ledgra_entrada_pode(uuid, text) is
  'A Função ledgra-entrar confere se quem chamou pode abrir ESTE módulo do Ledgra pelo HUB (130).';
