-- =====================================================================================================
--  133 · Módulos do Ledgra marcados no HUB chegam ao Ledgra (02/12/2026, pedido do Edvaldo: "mudei as permissões dos
--        colaboradores da MDC no HUB e elas não estão sendo vinculadas ao LEDGRA")
--
--  O HUB só escondia os botões; dentro do Ledgra valia a Equipe MDC do próprio Ledgra. Agora, depois de salvar em
--  Pessoas e acessos › Editar, a Função ledgra-equipe manda ao Ledgra (rota /api/public/hub/equipe-modulos, código de
--  integração) a lista de módulos que VALEM para a pessoa, lida aqui:
--  ledgra_equipe_para_enviar(org, user|null): só administrador; user nulo = toda a equipe ativa (botão "Atualizar no
--  Ledgra"). Vale a ferramenta Módulos do Ledgra liberada (sem expirar) + os módulos marcados; administrador = todos;
--  sem a ferramenta = lista vazia (o Ledgra tira Auditor e Legislação). Par no Ledgra: migração 20261740.
-- =====================================================================================================

create or replace function public.ledgra_equipe_para_enviar(p_org uuid, p_user uuid default null)
returns table (user_id uuid, email text, modulos text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  if app.papel(p_org) is distinct from 'admin' then
    raise exception 'Apenas administradores atualizam os módulos do Ledgra';
  end if;
  return query
  select m.user_id, lower(u.email::text),
         case
           when m.papel = 'admin' then app.ledgra_modulos_lista()
           when exists (select 1 from public.hub_acessos a
                         where a.org_id = p_org and a.user_id = m.user_id and a.app = 'ledgra_modulos'
                           and (a.expira_em is null or a.expira_em >= app.hoje(p_org)))
             then coalesce((select array_agg(l.modulo order by l.modulo) from public.hub_ledgra_acessos l
                             where l.org_id = p_org and l.user_id = m.user_id), '{}')
           else '{}'::text[]
         end
    from public.membros m join auth.users u on u.id = m.user_id
   where m.org_id = p_org and m.ativo and u.email is not null
     and (p_user is null or m.user_id = p_user);
end $$;
revoke all on function public.ledgra_equipe_para_enviar(uuid, uuid) from public, anon;
grant execute on function public.ledgra_equipe_para_enviar(uuid, uuid) to authenticated;
comment on function public.ledgra_equipe_para_enviar(uuid, uuid) is
  'Módulos do Ledgra que valem para cada pessoa (ou uma) da organização, para a Função ledgra-equipe mandar ao Ledgra (133).';
