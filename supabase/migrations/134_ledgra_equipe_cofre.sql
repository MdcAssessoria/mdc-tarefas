-- =====================================================================================================
--  134 · HUB = cadastro mestre da Equipe MDC no Ledgra, com Cofre (02/12/2026, pedido do Edvaldo: "os meninos da MDC
--        que acessam o hub e ledgra estão sem acesso ao cofre" + "desenhar melhor as permissões"; decisões: o HUB manda
--        em tudo e o colaborador vê só as senhas dos clientes da carteira)
--
--  1  Além dos módulos que abrem pelo HUB, a pessoa ganha as marcas do trabalho dentro do Ledgra:
--     contabil | fiscal | dp (áreas da Equipe MDC) e cofre_gestor (gestor do Cofre da MDC; sem ela, o Cofre mostra só
--     as senhas dos clientes da carteira). Gravam pela mesma hub_ledgra_definir.
--  2  ledgra_equipe_para_enviar passa a devolver nome e perfil (pelo setor do HUB: Contábil, Fiscal, DP) para o Ledgra
--     incluir na Equipe MDC quem ainda não está. Administrador manda tudo marcado.
--  Par no Ledgra: migração 20261741 (equipe_mdc_pelo_hub, Cofre para a equipe).
-- =====================================================================================================

alter table public.hub_ledgra_acessos drop constraint if exists hub_ledgra_acessos_modulo_check;
alter table public.hub_ledgra_acessos add constraint hub_ledgra_acessos_modulo_check
  check (modulo in ('xml', 'auditor', 'legislacao', 'varredura', 'raiox', 'entrega', 'integracoes', 'cofre', 'prisma',
                    'contabil', 'fiscal', 'dp', 'cofre_gestor'));

-- Tudo o que pode ser marcado: os módulos (botões) + as marcas do trabalho no Ledgra
create or replace function app.ledgra_marcas_lista()
returns text[] language sql immutable set search_path = '' as $$
  select app.ledgra_modulos_lista() || array['contabil', 'fiscal', 'dp', 'cofre_gestor']
$$;
revoke all on function app.ledgra_marcas_lista() from public, anon, authenticated;

create or replace function public.hub_ledgra_definir(p_org uuid, p_user uuid, p_modulos text[])
returns int language plpgsql security definer set search_path = '' as $$
declare v_novos text[]; v_antes text[];
begin
  if app.papel(p_org) is distinct from 'admin' then raise exception 'Apenas administradores liberam os módulos do Ledgra'; end if;
  perform 1 from public.membros where org_id = p_org and user_id = p_user;
  if not found then raise exception 'Pessoa não pertence à organização'; end if;
  select coalesce(array_agg(distinct m order by m), '{}') into v_novos from unnest(coalesce(p_modulos, '{}')) m;
  if exists (select 1 from unnest(v_novos) m where m <> all (app.ledgra_marcas_lista())) then
    raise exception 'Módulo do Ledgra desconhecido';
  end if;
  if 'cofre_gestor' = any (v_novos) and not ('cofre' = any (v_novos)) then
    raise exception 'Para ser gestor do Cofre, marque também o Ledgra Cofre';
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

drop function if exists public.ledgra_equipe_para_enviar(uuid, uuid);
create function public.ledgra_equipe_para_enviar(p_org uuid, p_user uuid default null)
returns table (user_id uuid, email text, nome text, perfil text, modulos text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  if app.papel(p_org) is distinct from 'admin' then
    raise exception 'Apenas administradores atualizam os módulos do Ledgra';
  end if;
  return query
  select m.user_id, lower(u.email::text), m.nome::text,
         case
           when s.nome ilike 'cont%' then 'contabil'
           when s.nome ilike 'fiscal%' then 'fiscal'
           when s.nome ilike 'dp' or s.nome ilike 'departamento pessoal%' then 'dp'
         end,
         case
           when m.papel = 'admin' then app.ledgra_marcas_lista()
           when exists (select 1 from public.hub_acessos a
                         where a.org_id = p_org and a.user_id = m.user_id and a.app = 'ledgra_modulos'
                           and (a.expira_em is null or a.expira_em >= app.hoje(p_org)))
             then coalesce((select array_agg(l.modulo order by l.modulo) from public.hub_ledgra_acessos l
                             where l.org_id = p_org and l.user_id = m.user_id), '{}')
           else '{}'::text[]
         end
    from public.membros m
    join auth.users u on u.id = m.user_id
    left join public.setores s on s.id = m.setor_id
   where m.org_id = p_org and m.ativo and u.email is not null
     and (p_user is null or m.user_id = p_user);
end $$;
revoke all on function public.ledgra_equipe_para_enviar(uuid, uuid) from public, anon;
grant execute on function public.ledgra_equipe_para_enviar(uuid, uuid) to authenticated;
comment on function public.ledgra_equipe_para_enviar(uuid, uuid) is
  'O que vale de cada pessoa (ou uma) para o Ledgra: nome, perfil pelo setor e módulos/marcas; a Função ledgra-equipe manda (133, 134).';

-- 3  Carga inicial (02/12/2026): as áreas que cada colaborador já tinha na Equipe MDC do Ledgra passam a ficar marcadas
--    no HUB, para o primeiro envio não tirar Fiscal/Contabilidade de ninguém.
insert into public.hub_ledgra_acessos (org_id, user_id, modulo, liberado_por)
select m.org_id, m.user_id, v.area, null
  from (values ('alessandro.mazzafiori@mdcassessoria.com', 'fiscal'), ('jean.mazzola@mdcassessoria.com', 'fiscal'),
               ('fiscal03@mdcassessoria.com', 'fiscal'), ('cont01@mdcassessoria.com', 'contabil')) v(email, area)
  join auth.users u on lower(u.email) = v.email
  join public.membros m on m.user_id = u.id and m.org_id = '224d1feb-deb6-4fd1-a2c6-a63140d8426e'
on conflict do nothing;
