-- 144 · Balancete que não fecha não é publicado para o cliente (correção de 18/12/2026, pedido do Edvaldo).
-- Problema: a Greencore teve 06/2026 e 11/2026 publicados com débitos ≠ créditos e contas-mãe sem as filhas
-- (arquivo com linhas faltando). A tela só pedia "Publicar mesmo assim" e os índices iam errados para o Portal.
-- Agora a publicação é recusada quando falha uma das conferências que travam (mesmos nomes de
-- CONFERENCIAS_QUE_TRAVAM em web/src/dominios/demonstrativos/balancete/fragilidades.ts). Despublicar continua livre.

create or replace function public.portal_publicar_balancete(p_balancete uuid, p_publicar boolean default true)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare b portal_balancetes; u record; v_mes text; v_falhas text;
begin
  select * into b from portal_balancetes where id = p_balancete;
  if b.id is null then raise exception 'Balancete não encontrado'; end if;
  if not app.hub_pode(b.org_id, 'demonstrativos', 'gerir') then
    raise exception 'Apenas quem gere Demonstrativos pode publicar para o cliente';
  end if;
  if p_publicar then
    select string_agg((c->>'nome') || ' (' || coalesce(c->>'detalhe', '') || ')', '; ')
      into v_falhas
      from jsonb_array_elements(coalesce(b.conferencias, '[]'::jsonb)) c
     where coalesce((c->>'ok')::boolean, false) = false
       and c->>'nome' in ('Balancete fechado (débitos = créditos)',
                          'Ativo = passivo + PL + resultado do ano',
                          'Contas-mãe = soma das contas abaixo');
    if v_falhas is not null then
      raise exception 'Este balancete não pode ser publicado: %. Tire o balancete de novo no Domínio e importe outra vez.', v_falhas;
    end if;
  end if;
  perform set_config('app.publicando', '1', true);
  update portal_balancetes
     set status = case when p_publicar then 'publicado' else 'rascunho' end,
         publicado_por = case when p_publicar then auth.uid() end,
         publicado_em = case when p_publicar then now() end
   where id = p_balancete;
  perform set_config('app.publicando', '', true);
  perform app.registrar(b.org_id, 'demonstrativos', case when p_publicar then 'publicar' else 'despublicar' end,
                        p_balancete::text, null, null);
  if p_publicar then
    v_mes := to_char(b.competencia, 'MM/YYYY');
    for u in select user_id from portal_usuarios where cliente_id = b.cliente_id and ativo and 'demonstrativos' = any (permissoes) loop
      perform app.notificar(b.org_id, u.user_id, 'portal', 'Fechamento de ' || v_mes || ' publicado',
                            'Os demonstrativos do mês já estão no portal.', '/portal');
    end loop;
  end if;
end $function$;
