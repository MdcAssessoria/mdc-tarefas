-- =====================================================================================================
--  131 · Ledgra Prisma → HUB: lead do Simulador/Valuation do Ledgra no CRM e produtos ledgra-prisma-* na licença
--        (issue #297 do ledgra-mdc, segunda leva do épico #273; par no Ledgra: migração 20262205)
--
--  1  Origem 'prisma' no CRM (crm_oportunidades.origem).
--  2  crm_prisma_registrar(p) — chamada só pela Função hub-integracao (ação prisma_lead_registrar, só service_role),
--     no molde da crm_raiox_conferir:
--       • CNPJ com a mesma raiz de um cliente ATIVO da MDC → { tipo: 'cliente', cliente_id } e nada é gravado no CRM
--         (o Ledgra guarda o uso como histórico do cliente, não como lead);
--       • mesmo lead = mesma ferramenta + CNPJ + e-mail (origem_ref 'ferramenta:cnpj:email') ou oportunidade aberta
--         com o mesmo CNPJ e o mesmo e-mail (de qualquer origem) → atualiza dados_origem.prisma.<ferramenta> e
--         devolve { tipo: 'lead_existente', oportunidade_id } (a etapa não muda);
--       • senão cria o lead (origem 'prisma', etapa 'novo'; ferramenta, origem no Ledgra, termo aceito e resultado
--         resumido em dados_origem.prisma.<ferramenta>), avisa quem cuida do Comercial e devolve
--         { tipo: 'lead_novo', oportunidade_id }.
--     Repetir a mesma chamada não duplica (trava por CNPJ + e-mail + ferramenta e on conflict).
--  3  Produtos ledgra-prisma-simulador, -valuation, -auditoria-externa e -diagnostico em Produtos e planos (sem
--     preço: a MDC define em Produtos e planos / pacotes). lic_ledgra_validar devolve "prisma-simulador"…; o Ledgra
--     traduz para simulador, valuation, auditoria_externa e diagnostico (licenca_modulo_do_hub, 20262205).
--     Como todo produto do Ledgra, licença "full" passa a incluir os quatro.
-- =====================================================================================================

-- 1 ----------------------------------------------------------------------------------------- origem
alter table public.crm_oportunidades drop constraint if exists crm_oportunidades_origem_check;
alter table public.crm_oportunidades add constraint crm_oportunidades_origem_check
  check (origem in ('simulador', 'indicacao', 'site', 'whatsapp', 'instagram', 'evento', 'outro', 'raiox', 'pessoal', 'prisma'));
create index if not exists crm_op_prisma_recentes on public.crm_oportunidades (org_id, criado_em) where origem = 'prisma';

-- 2 ----------------------------------------------------------------------------------------- lead do Prisma
create or replace function public.crm_prisma_registrar(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_org uuid; v_cnpj text; v_raiz text; v_email text; v_ferr text; v_ref text; v_cli record; v_op uuid;
  v_dest uuid; v_info jsonb; v_empresa text; v_nome_ferr text;
begin
  v_cnpj := regexp_replace(coalesce(p->>'cnpj', ''), '\D', '', 'g');
  if v_cnpj !~ '^\d{14}$' then
    raise exception 'CNPJ inválido: informe os 14 dígitos.';
  end if;
  v_email := lower(btrim(coalesce(p->>'email', '')));
  if char_length(v_email) > 160 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'E-mail do lead inválido.';
  end if;
  v_ferr := coalesce(p->>'ferramenta', '');
  if v_ferr not in ('simulador', 'valuation') then
    raise exception 'Ferramenta do Ledgra Prisma inválida.';
  end if;
  v_nome_ferr := case v_ferr when 'simulador' then 'Simulador' else 'Valuation' end;
  v_raiz := left(v_cnpj, 8);
  v_org := app.org_mdc();
  if v_org is null then raise exception 'Organização da MDC não encontrada.'; end if;

  -- 1) Cliente ativo da MDC (mesma raiz de CNPJ = matriz ou filial): fica como histórico no Ledgra, não vira lead
  select c.id, c.razao_social, c.ativo, regexp_replace(c.cnpj, '\D', '', 'g') = v_cnpj as mesmo_cnpj
    into v_cli
    from clientes c
   where c.org_id = v_org and left(regexp_replace(coalesce(c.cnpj, ''), '\D', '', 'g'), 8) = v_raiz
   order by (regexp_replace(c.cnpj, '\D', '', 'g') = v_cnpj) desc, c.ativo desc
   limit 1;
  if found and v_cli.ativo then
    return jsonb_build_object('tipo', 'cliente', 'cliente_id', v_cli.id, 'mesmo_cnpj', v_cli.mesmo_cnpj);
  end if;

  -- Sem o aceite do termo não há lead (o Ledgra só manda quem aceitou)
  if coalesce((p->>'consentimento')::boolean, false) is not true then
    raise exception 'Lead do Prisma sem o aceite do termo.';
  end if;

  v_info := jsonb_strip_nulls(jsonb_build_object(
    'ledgra_lead_id', p->>'ledgra_lead_id', 'origem', left(p->>'origem_prisma', 20),
    'ja_cliente_informado', p->'ja_cliente', 'termo_versao', left(p->>'termo_versao', 40),
    'porte', left(p->>'porte', 60), 'cnae', left(p->>'cnae', 20),
    'resumo', case when jsonb_typeof(p->'resumo') = 'object' and pg_column_size(p->'resumo') <= 4000 then p->'resumo' end,
    'atualizado_em', now(), 'ex_cliente_id', v_cli.id));
  v_ref := v_ferr || ':' || v_cnpj || ':' || v_email;

  perform pg_advisory_xact_lock(hashtext('crm_prisma:' || v_ref));

  -- 2) Mesmo lead (mesma ferramenta + CNPJ + e-mail) ou oportunidade aberta da mesma empresa com o mesmo e-mail
  select o.id into v_op
    from crm_oportunidades o
   where o.org_id = v_org and o.arquivado_em is null
     and ((o.origem = 'prisma' and o.origem_ref = v_ref)
          or (regexp_replace(coalesce(o.cnpj, ''), '\D', '', 'g') = v_cnpj and lower(btrim(coalesce(o.email, ''))) = v_email))
   order by (o.origem = 'prisma' and o.origem_ref = v_ref) desc, o.atualizado_em desc nulls last
   limit 1;
  if v_op is not null then
    update crm_oportunidades
       set dados_origem = coalesce(dados_origem, '{}'::jsonb) || jsonb_build_object('prisma',
             coalesce(dados_origem->'prisma', '{}'::jsonb) || jsonb_build_object(v_ferr, v_info)),
           atualizado_em = now()
     where id = v_op;
    return jsonb_build_object('tipo', 'lead_existente', 'oportunidade_id', v_op);
  end if;

  -- 3) Lead novo
  if (select count(*) from crm_oportunidades
       where org_id = v_org and origem = 'prisma' and criado_em > now() - interval '1 minute') >= 60 then
    raise exception 'Muitos leads do Prisma em pouco tempo. Tente de novo em um minuto.';
  end if;
  v_empresa := coalesce(nullif(btrim(p->>'empresa'), ''), nullif(btrim(p->>'razao_social'), ''), 'CNPJ ' || v_cnpj);

  insert into crm_oportunidades (org_id, empresa, razao_social, cnpj, contato_nome, email, whatsapp, cidade, uf,
                                 origem, origem_ref, dados_origem)
  values (v_org, left(v_empresa, 160), left(p->>'razao_social', 200), v_cnpj, left(p->>'nome', 120), v_email,
          left(regexp_replace(coalesce(p->>'whatsapp', ''), '\D', '', 'g'), 20), left(p->>'cidade', 80),
          left(upper(p->>'uf'), 2), 'prisma', v_ref,
          jsonb_build_object('prisma', jsonb_build_object(v_ferr, v_info)))
  on conflict (org_id, origem, origem_ref) do update
     set dados_origem = coalesce(crm_oportunidades.dados_origem, '{}'::jsonb) || jsonb_build_object('prisma',
           coalesce(crm_oportunidades.dados_origem->'prisma', '{}'::jsonb) || jsonb_build_object(v_ferr, v_info)),
         atualizado_em = now()
  returning id into v_op;

  for v_dest in select m.user_id from membros m where m.org_id = v_org and m.ativo
                  and (m.papel::text = 'admin' or exists (select 1 from hub_acessos a where a.org_id = v_org and a.user_id = m.user_id and a.app = 'comercial'))
  loop
    perform app.notificar(v_org, v_dest, 'comercial', 'Novo lead do Ledgra Prisma (' || v_nome_ferr || '): ' || left(v_empresa, 80),
                          coalesce(p->>'nome', '') || coalesce(' · ' || (p->>'cidade'), ''), '/comercial/' || v_op);
  end loop;

  return jsonb_build_object('tipo', 'lead_novo', 'oportunidade_id', v_op);
end $$;
revoke all on function public.crm_prisma_registrar(jsonb) from public, anon, authenticated;
grant execute on function public.crm_prisma_registrar(jsonb) to service_role;
comment on function public.crm_prisma_registrar(jsonb) is
  'Ledgra Prisma (131): cliente ativo -> só devolve o cliente; mesmo lead (ferramenta+CNPJ+e-mail) -> atualiza dados_origem.prisma; senão cria lead origem prisma. Só service_role (Função hub-integracao).';

-- 3 ----------------------------------------------------------------------------------------- produtos
-- o código do produto passa de 30 para 40 letras: 'ledgra-prisma-auditoria-externa' tem 31 (o Ledgra lê o código
-- sem o 'ledgra-' e troca 'prisma-auditoria-externa' por auditoria_externa, então o nome não pode encurtar)
alter table public.lic_produtos drop constraint if exists lic_produtos_slug_check;
alter table public.lic_produtos add constraint lic_produtos_slug_check check (slug ~ '^[a-z0-9_-]{2,40}$');

create or replace function app.lic_semear_ledgra(p_org uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into lic_produtos (org_id, slug, nome, descricao, sistema, ordem)
  values
    (p_org, 'ledgra-financeiro', 'Ledgra · Financeiro', 'Contas a pagar e a receber, bancos, conciliação do extrato e resultados', 'ledgra', 200),
    (p_org, 'ledgra-compras', 'Ledgra · Compras e notas de entrada', 'Solicitação, cotação, pedido com aprovação, recebimento e XML das notas de compra', 'ledgra', 210),
    (p_org, 'ledgra-vendas', 'Ledgra · Vendas e notas de saída', 'Pedido de venda e emissão de NF-e e NFS-e', 'ledgra', 220),
    (p_org, 'ledgra-estoque', 'Ledgra · Estoque', 'Depósitos, lotes e validade, transferências e posição do estoque', 'ledgra', 230),
    (p_org, 'ledgra-producao', 'Ledgra · Produção', 'Estrutura de produto, ordens de produção e baixa da produção com IA', 'ledgra', 240),
    (p_org, 'ledgra-auditor', 'Ledgra · Auditor', 'Auditoria de SPED, conferência fiscal, recuperação de créditos e agenda de obrigações (inclui a Legislação)', 'ledgra', 250),
    (p_org, 'ledgra-legislacao', 'Ledgra · Legislação', 'Pesquisa de legislação, NCM/TIPI, tabelas de ICMS, códigos fiscais e consultas', 'ledgra', 255),
    (p_org, 'ledgra-xml', 'Ledgra · XML', 'Captura e guarda dos XML das notas fiscais de entrada e saída', 'ledgra', 260),
    (p_org, 'ledgra-ia', 'Ledgra · IA', 'Agente de IA que observa, cataloga e executa as rotinas do escritório com supervisão', 'ledgra', 270),
    (p_org, 'ledgra-link', 'Ledgra · Link', 'Integração bancária: cobranças por boleto e Pix, retorno e baixa automáticos', 'ledgra', 280),
    (p_org, 'ledgra-ponto', 'Ledgra · Ponto', 'Registro de ponto REP-P (Portaria 671): celular, navegador ou quiosque, comprovante e arquivo AFD; vendido também sem o DP', 'ledgra', 290),
    (p_org, 'ledgra-dp', 'Ledgra · DP', 'Departamento Pessoal operado pela empresa: ficha, admissão com eSocial e, nas próximas fases, folha e guias', 'ledgra', 300),
    (p_org, 'ledgra-juridico', 'Ledgra · Jurídico', 'Processos da empresa (ré ou autora), prazos e audiências, valores e provisões pelo CPC 25 na contabilidade', 'ledgra', 310),
    (p_org, 'ledgra-raiox', 'Ledgra · Raio-X', 'Diagnóstico tributário com os dados oficiais da Receita (Integra Contador): o que a empresa paga hoje e como fica com a reforma', 'ledgra', 320),
    (p_org, 'ledgra-entrega', 'Ledgra · Entrega', 'Agenda das obrigações, transmissão pelo Integra Contador, recibos e guias de cada empresa num lugar só', 'ledgra', 330),
    (p_org, 'ledgra-integracoes', 'Ledgra · Integrações', 'Traz os dados de outros sistemas (Domínio, SAP Business One) para o Ledgra, com o de-para guardado por sistema', 'ledgra', 340),
    (p_org, 'ledgra-varredura', 'Ledgra · Varredura', 'Confere na Receita (Integra Contador) o que cada cliente entregou e pagou, dá baixa na agenda de obrigações e avisa o que falta', 'ledgra', 350),
    (p_org, 'ledgra-cofre', 'Ledgra · Cofre', 'Senhas de portais, procurações e certificados digitais dos clientes, com registro de cada acesso', 'ledgra', 360),
    -- 131: Ledgra Prisma (o preço a MDC define em Produtos e planos)
    (p_org, 'ledgra-prisma-simulador', 'Ledgra Prisma · Simulador de Regime', 'Simples, Presumido e Real hoje e de 2027 a 2033 com a reforma (CBS e IBS), com memória de cálculo, dentro do Ledgra', 'ledgra', 400),
    (p_org, 'ledgra-prisma-valuation', 'Ledgra Prisma · Valuation', 'Quanto vale a empresa, com as premissas e a memória de cálculo', 'ledgra', 410),
    (p_org, 'ledgra-prisma-auditoria-externa', 'Ledgra Prisma · Auditoria externa', 'Lista de documentos da auditoria externa, envio de arquivos pelo cliente e acompanhamento', 'ledgra', 420),
    (p_org, 'ledgra-prisma-diagnostico', 'Ledgra Prisma · Diagnóstico', 'Diagnóstico tributário e financeiro da empresa com as ferramentas do Ledgra Prisma', 'ledgra', 430)
  on conflict (org_id, slug) do update set sistema = 'ledgra';
end $$;
revoke all on function app.lic_semear_ledgra(uuid) from public, anon, authenticated;

select app.lic_semear_ledgra(id) from public.organizacoes;
