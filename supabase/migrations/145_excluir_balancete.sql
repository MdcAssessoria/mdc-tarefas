-- 145 · Excluir balancete importado para importar de novo (pedido do Edvaldo, 18/12/2026).
-- Só rascunho: balancete publicado precisa ser despublicado antes (o cliente deixa de ver o mês).
-- Quem gere Demonstrativos exclui com motivo; o histórico (hub_auditoria) guarda cliente, mês, arquivo e motivo.
-- As contas (portal_balancete_linhas) e o parecer saem junto pela chave estrangeira (on delete cascade, 010).

create or replace function public.portal_balancete_excluir(p_balancete uuid, p_motivo text)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare b public.portal_balancetes;
begin
  select * into b from public.portal_balancetes where id = p_balancete;
  if b.id is null then raise exception 'Balancete não encontrado'; end if;
  if not coalesce(app.hub_pode(b.org_id, 'demonstrativos', 'gerir'), false) then
    raise exception 'Apenas quem gere Demonstrativos pode excluir um balancete';
  end if;
  if b.status = 'publicado' then
    raise exception 'Despublique o balancete antes de excluir: o cliente ainda vê este mês no Portal.';
  end if;
  if length(trim(coalesce(p_motivo, ''))) < 5 then
    raise exception 'Escreva o motivo da exclusão (pelo menos 5 letras). Ele fica guardado no histórico.';
  end if;
  perform app.registrar(b.org_id, 'demonstrativos', 'excluir_balancete', p_balancete::text,
    jsonb_build_object('cliente_id', b.cliente_id, 'competencia', b.competencia, 'arquivo', b.arquivo_nome,
                       'importado_por', b.importado_por, 'importado_em', b.importado_em),
    jsonb_build_object('motivo', trim(p_motivo)));
  delete from public.portal_balancetes where id = p_balancete;
end $function$;

revoke all on function public.portal_balancete_excluir(uuid, text) from public, anon;
grant execute on function public.portal_balancete_excluir(uuid, text) to authenticated;

-- excluir direto pela API também só vale para rascunho (publicado: despublicar antes)
drop policy if exists bal_equipe_delete on public.portal_balancetes;
create policy bal_equipe_delete on public.portal_balancetes for delete to authenticated
  using ((select app.hub_pode(org_id, 'demonstrativos', 'gerir')) and status = 'rascunho');
