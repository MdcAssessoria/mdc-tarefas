-- 129 · BI de Gestão: as abas Pedidos em carteira e Centro de custo davam "Não foi possível concluir" (30/11/2026).
-- bi_carteira e bi_centro_custo (117–121) foram criadas como STABLE, mas gravam o registro de acesso do BI
-- (app.bi_registrar_acesso). O PostgREST roda função STABLE em transação só de leitura, então o insert do registro
-- falhava (405). As demais funções do BI já são VOLATILE; estas duas passam a ser também.
alter function public.bi_carteira(uuid[], date, date) volatile;
alter function public.bi_centro_custo(text, uuid[], date, date, boolean) volatile;

do $$
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.proname like 'bi\_%' and p.provolatile <> 'v'
                and pg_get_functiondef(p.oid) ilike '%bi_registrar_acesso%') then
    raise exception 'Ainda há função do BI que grava o acesso e não é VOLATILE';
  end if;
end $$;
