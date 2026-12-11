-- =====================================================================================================
--  138 · HUB só para o escritório (10/12/2026, pedido do Edvaldo): Sistemas (licenças) e Contratos foram para o
--        Ledgra (servidor de licenças e Vendas › Contratos) e saem do HUB como na 135: DESLIGADOS no catálogo, somem
--        do menu, dos cartões e da busca, e a Guarda barra o endereço (desde a 138 também para o administrador: o pode()
--        da tela só aceita ferramenta que hub_meus_apps devolve). Nada é apagado: religar = status 'ativo' de novo.
--  As consultas antigas (licenças, contratos encerrados, faturas) ficam no banco; o Financeiro, as Notas fiscais e os
--  cadastros de apoio continuam no HUB até a MDC passar ao Financeiro do Ledgra (jan/2027, fase 5 do plano).
-- =====================================================================================================

update public.hub_apps set status = 'desligado' where slug in ('licencas', 'contratos');

-- Rotinas que só serviam a Contratos e Sistemas param (os contratos do HUB estão todos encerrados e as licenças são
-- conferidas no Ledgra): gerar o mês dos contratos, ler índices de reajuste, emitir a NFS-e e enviar as faturas, e a
-- rotina diária das licenças (mensalidade, bloqueio). Religar = cron.schedule de novo com o mesmo comando (095/046/053).
do $$
declare j text;
begin
  foreach j in array array['financeiro-recorrentes', 'fin-indices-buscar', 'nfse-automatica', 'fatura-enviar', 'licencas-diaria'] loop
    if exists (select 1 from cron.job where jobname = j) then
      perform cron.unschedule(j);
    end if;
  end loop;
end $$;
