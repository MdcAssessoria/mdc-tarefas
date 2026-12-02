-- =====================================================================================================
--  135 · HUB só para o escritório, fase 1 (02/12/2026, decisão do Edvaldo): saem do HUB os módulos que o Ledgra
--        já substitui. Plano completo no projeto SISTEMA ("Plano: HUB só para o escritório").
--
--  1  Auditoria fiscal (SAP), Vencimentos e Módulos do Ledgra ficam DESLIGADOS (somem do menu, dos cartões e da busca;
--     a Guarda barra o endereço). Nada é apagado: religar = status 'ativo' de novo.
--  2  O aviso diário de vencimentos (cron avisar-vencimentos) para; o Ledgra Cofre avisa os certificados.
--  3  A ponte HUB → Ledgra (130, 133, 134) sai: a equipe entra direto no Ledgra e as permissões dela (módulos, áreas,
--     Cofre e gestor do Cofre) voltam a ser marcadas em Equipe MDC, no Ledgra. As funções ficam sem execução para o
--     navegador; a tabela hub_ledgra_acessos fica só como histórico.
-- =====================================================================================================

update public.hub_apps set status = 'desligado'
 where slug in ('auditoria_fiscal', 'vencimentos', 'ledgra_modulos');

do $$
begin
  if exists (select 1 from cron.job where jobname = 'avisar-vencimentos') then
    perform cron.unschedule('avisar-vencimentos');
  end if;
end $$;

-- entrada pelo HUB encerrada: a Função ledgra-entrar passa a recusar sempre
create or replace function public.ledgra_entrada_pode(p_org uuid, p_modulo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select false
$$;

revoke execute on function public.hub_ledgra_definir(uuid, uuid, text[]) from authenticated;
revoke execute on function public.ledgra_equipe_para_enviar(uuid, uuid) from authenticated;
revoke execute on function public.ledgra_meus_modulos(uuid) from authenticated;
comment on table public.hub_ledgra_acessos is
  'Histórico: módulos do Ledgra marcados no HUB entre 30/11 e 02/12/2026 (130–134). Desde a 135 as permissões ficam na Equipe MDC do Ledgra.';
