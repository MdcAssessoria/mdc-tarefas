-- 136 · Licenças só para consulta no HUB (02/12/2026, decisão do Edvaldo: "toda parametrização de licença que hoje temos
-- no HUB levar para o novo HUB Ledgra"). O servidor de licenças é o Ledgra (Ledgra 20261743/20261746): Ledgra, EXato e
-- Hub-Team conferem lá. Aqui fecham as funções que CADASTRAM ou MUDAM licença (contrato, chave, empresas e módulos,
-- bloqueio, reajuste, encerramento, uso, sistemas, produtos, pacotes e o "Criar acesso no Ledgra"): quem chama do
-- navegador recebe "sem permissão" e as telas escondem os botões. Mensalidades, baixas, cobranças e o contrato em PDF
-- continuam no HUB até o financeiro da MDC ir ao Ledgra (jan/2027). As funções públicas de conferência (lic_validar,
-- lic_ledgra_validar, lic_empresas, lic_uso_informar) ficam como estão, só para quem ainda não trocou o endereço.
revoke execute on function public.lic_salvar_contrato(jsonb) from authenticated, anon, public;
revoke execute on function public.lic_encerrar_contrato(uuid, date, text) from authenticated, anon, public;
revoke execute on function public.lic_reajustar_contrato(uuid, numeric, text) from authenticated, anon, public;
revoke execute on function public.lic_chave_gerar(uuid, text) from authenticated, anon, public;
revoke execute on function public.lic_ledgra_chave_gerar(uuid) from authenticated, anon, public;
revoke execute on function public.lic_ledgra_chave_revogar(uuid, text) from authenticated, anon, public;
revoke execute on function public.lic_ledgra_conta_preparar(uuid) from authenticated, anon, public;
revoke execute on function public.lic_bloquear(uuid, text) from authenticated, anon, public;
revoke execute on function public.lic_desbloquear(uuid, text) from authenticated, anon, public;
revoke execute on function public.lic_contrato_empresas_definir(uuid, uuid[]) from authenticated, anon, public;
revoke execute on function public.lic_contrato_empresa_modulos_definir(uuid, uuid, text[]) from authenticated, anon, public;
revoke execute on function public.lic_uso_confirmar(uuid, date, boolean, text) from authenticated, anon, public;
revoke execute on function public.lic_salvar_plano(jsonb) from authenticated, anon, public;
revoke execute on function public.lic_salvar_produto(jsonb) from authenticated, anon, public;
revoke execute on function public.lic_sistema_salvar(jsonb) from authenticated, anon, public;

comment on function public.lic_salvar_contrato(jsonb) is
  'Fechada na 136: licenças são cadastradas no Ledgra (Administração › Licenças).';
