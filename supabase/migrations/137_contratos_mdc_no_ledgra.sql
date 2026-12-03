-- Contratos recorrentes da MDC passaram para o Ledgra (Vendas › Contratos, migração 20261749 do Ledgra; decisão do Edvaldo
-- de 02/12/2026). Encerra aqui os três contratos levados, para a rotina do HUB não gerar janeiro/2027 em dobro.
-- Mesmo efeito de fin_recorrente_encerrar (que exige pessoa logada): fim no último mês gerado, títulos já lançados ficam.
do $$
declare k public.fin_recorrentes; v_motivo constant text := 'Levado para o Ledgra (Vendas › Contratos) em 03/12/2026';
begin
  for k in
    select * from public.fin_recorrentes
     where id in ('d9e1bc60-bae8-463c-a44e-a602e057104b', '3ec805e8-1281-45bc-93c0-27aa1b234a6b',
                  'b698d1d0-b4b9-49ec-a3d4-1b7d42dfe2f8')
       and situacao <> 'encerrado'
     for update
  loop
    update public.fin_recorrentes
       set situacao = 'encerrado', situacao_motivo = v_motivo, situacao_em = now(), encerrado_em = app.hoje(k.org_id),
           fim = greatest(gerar_desde, coalesce(ultima_competencia, gerar_desde)), atualizado_em = now()
     where id = k.id;
    perform app.registrar(k.org_id, 'contratos', 'contrato_encerrar', k.id::text, to_jsonb(k),
                          jsonb_build_object('motivo', v_motivo, 'por', 'migração 137'));
    perform app.fin_recorrente_evento(k.id, 'encerrado', 'Encerrado: ' || v_motivo);
  end loop;
end $$;
