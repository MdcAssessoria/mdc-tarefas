-- 140 — Financeiro sai do HUB da MDC (decisão do Edvaldo, 11/12/2026: "Desligar agora").
-- Plano "HUB só para o escritório", fase 6 adiantada: Financeiro, Notas fiscais, Centros de custo, Plano de contas e
-- Relatórios somem do HUB das organizações do tipo empresa (MDC); a MDC lança dezembro em diante no Ledgra.
-- O app pessoal (organização tipo 'pessoal', Família Carvalho) usa os MESMOS módulos para as finanças da família, por
-- isso não dá para desligar em hub_apps.status (vale para todas as organizações): o app ganha a lista de tipos de
-- organização em que aparece (tipos_org; vazio = todas) e hub_meus_apps passa a respeitá-la.
-- Nada é apagado: os dados de 2026 continuam no banco; voltar = tipos_org = null.

alter table public.hub_apps add column if not exists tipos_org text[];
comment on column public.hub_apps.tipos_org is
  'Tipos de organização (organizacoes.tipo) em que o app aparece; null = em todas. Financeiro e afins: só pessoal (140).';

update public.hub_apps set tipos_org = array['pessoal']
 where slug in ('financeiro', 'entradas', 'centros_custo', 'plano_contas', 'relatorios');

create or replace function public.hub_meus_apps(p_org uuid)
returns table (slug text, nome text, descricao text, icone text, rota text, status text, externo boolean, ordem int, papel text)
language sql stable security definer set search_path = public as $$
  select a.slug, a.nome, a.descricao, a.icone, a.rota, a.status, a.externo, a.ordem,
         case when app.papel(p_org) = 'admin' then 'gerir' else x.papel end
    from public.hub_apps a
    left join public.hub_acessos x
      on x.org_id = p_org and x.user_id = auth.uid() and x.app = a.slug
     and (x.expira_em is null or x.expira_em >= app.hoje(p_org))
   where a.status <> 'desligado'
     and (a.tipos_org is null
          or (select o.tipo from public.organizacoes o where o.id = p_org) = any (a.tipos_org))
     and app.papel(p_org) is not null
     and (app.papel(p_org) = 'admin' or (x.papel is not null and a.status <> 'em_breve'))
   order by a.ordem
$$;
