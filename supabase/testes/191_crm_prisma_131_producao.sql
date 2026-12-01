-- Testes da 131 (lead do Ledgra Prisma no CRM). Rodam NA PRODUÇÃO dentro de begin…rollback (no SQL Editor: cole entre
-- "begin;" e "rollback;"); nada fica gravado. Esperado: filial de cliente ativo volta "cliente" e não grava nada; lead
-- novo nasce com origem prisma, etapa novo e o resumo; repetir não duplica; valuation do mesmo contato vai para o mesmo
-- lead; outro e-mail = outro lead; sem aceite, ferramenta estranha e e-mail inválido são recusados; logado e anon não
-- executam; os quatro produtos ledgra-prisma-* existem.
create temp table _r(k text, v text) on commit drop;
create temp table _c on commit drop as
select regexp_replace(c.cnpj, '\D', '', 'g') cnpj from public.clientes c
 where c.org_id = app.org_mdc() and c.ativo and length(regexp_replace(coalesce(c.cnpj, ''), '\D', '', 'g')) = 14 limit 1;

grant insert, select on _r to service_role;
grant select on _c to service_role;
set local role service_role;
select set_config('request.jwt.claims', '{"role":"service_role"}', true);
insert into _r select 'ok_cliente_ativo', public.crm_prisma_registrar(jsonb_build_object(
  'cnpj', left((select cnpj from _c), 8) || '999901', 'email', 'teste131@exemplo.com', 'ferramenta', 'simulador',
  'consentimento', true))->>'tipo';
insert into _r select 'ok_lead_novo', public.crm_prisma_registrar('{"cnpj":"00131000000191","razao_social":"TESTE 131 LTDA","nome":"Ana","email":"Teste131@Exemplo.com","ferramenta":"simulador","origem_prisma":"mdc","consentimento":true,"resumo":{"regime_hoje_mais_barato":"presumido"}}')->>'tipo';
insert into _r select 'ok_repetido', public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"teste131@exemplo.com","ferramenta":"simulador","consentimento":true}')->>'tipo';
insert into _r select 'ok_valuation_mesmo', public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"teste131@exemplo.com","ferramenta":"valuation","consentimento":true}')->>'tipo';
insert into _r select 'ok_outro_email', public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"outro131@exemplo.com","ferramenta":"simulador","consentimento":true}')->>'tipo';
do $$ begin perform public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"x131@exemplo.com","ferramenta":"simulador"}');
exception when others then insert into _r values ('bloq_sem_aceite', sqlerrm); end $$;
do $$ begin perform public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"x131@exemplo.com","ferramenta":"raiox","consentimento":true}');
exception when others then insert into _r values ('bloq_ferramenta', sqlerrm); end $$;
do $$ begin perform public.crm_prisma_registrar('{"cnpj":"00131000000191","email":"x131","ferramenta":"simulador","consentimento":true}');
exception when others then insert into _r values ('bloq_email', sqlerrm); end $$;
reset role;
insert into _r select 'ok_oportunidades_do_teste (2)', count(*)::text from public.crm_oportunidades where cnpj = '00131000000191';
insert into _r select 'ok_chaves_prisma (simulador,valuation)', string_agg(k, ',' order by k)
  from public.crm_oportunidades o, jsonb_object_keys(o.dados_origem->'prisma') k
 where o.cnpj = '00131000000191' and o.email = 'teste131@exemplo.com';
insert into _r select 'ok_origem_etapa (prisma/novo)', min(origem) || '/' || min(etapa) from public.crm_oportunidades where cnpj = '00131000000191';
insert into _r select 'ok_cliente_nada_gravado (0)', count(*)::text from public.crm_oportunidades
 where cnpj = left((select cnpj from _c), 8) || '999901';
insert into _r select 'ok_produtos (4)', count(*)::text from public.lic_produtos where org_id = app.org_mdc() and slug like 'ledgra-prisma-%';
insert into _r select 'bloq_logado_executa', has_function_privilege('authenticated', 'public.crm_prisma_registrar(jsonb)', 'execute')::text;
insert into _r select 'bloq_anon_executa', has_function_privilege('anon', 'public.crm_prisma_registrar(jsonb)', 'execute')::text;
do $x$ begin raise exception E'RESULTADO\n%', (select string_agg(k || ' = ' || v, E'\n' order by k) from _r); end $x$;
