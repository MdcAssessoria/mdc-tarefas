-- Testes da 130 (Módulos do Ledgra escolhidos por pessoa). Rodam NA PRODUÇÃO dentro de begin…rollback; nada fica
-- gravado. Esperado: quem já tinha a ferramenta abre todos; analista não define módulos; o administrador define só XML
-- e Legislação para uma pessoa e ela passa a abrir só esses; módulo desconhecido é recusado; sem a ferramenta não abre
-- nada mesmo com o módulo marcado; anon não executa as funções; ninguém grava a tabela direto.
create temp table _r(k text, v text) on commit drop;
grant all on _r to authenticated;
create temp table _u on commit drop as
select '224d1feb-deb6-4fd1-a2c6-a63140d8426e'::uuid org,
       (select id from auth.users where email = 'dp@mdcassessoria.com') com_ferramenta,
       (select id from auth.users where email = 'cont01@mdcassessoria.com') sem_ferramenta,
       (select id from auth.users where email = 'edvaldo@mdcassessoria.com') admin;
grant select on _u to authenticated;

set local role authenticated;
-- quem já tinha a ferramenta: todos os 8
select set_config('request.jwt.claims', json_build_object('sub', (select com_ferramenta from _u), 'role', 'authenticated')::text, true);
insert into _r select 'ok_ja_tinha_todos', cardinality(public.ledgra_meus_modulos((select org from _u)))::text;
-- analista tenta definir (deve falhar)
do $$ begin
  perform public.hub_ledgra_definir((select org from _u), (select sem_ferramenta from _u), array['xml']);
exception when others then insert into _r values ('bloq_analista_define', sqlerrm); end $$;
-- gravação direta (deve falhar)
do $$ begin
  insert into public.hub_ledgra_acessos (org_id, user_id, modulo) values ((select org from _u), (select com_ferramenta from _u), 'xml');
exception when others then insert into _r values ('bloq_insert_direto', sqlerrm); end $$;

-- administrador escolhe XML e Legislação para quem tem a ferramenta
select set_config('request.jwt.claims', json_build_object('sub', (select admin from _u), 'role', 'authenticated')::text, true);
insert into _r select 'ok_admin_define', public.hub_ledgra_definir((select org from _u), (select com_ferramenta from _u), array['xml', 'legislacao', 'xml'])::text;
do $$ begin
  perform public.hub_ledgra_definir((select org from _u), (select com_ferramenta from _u), array['xml', 'planilha']);
exception when others then insert into _r values ('bloq_modulo_desconhecido', sqlerrm); end $$;
-- quem não tem a ferramenta recebe XML marcado, mas continua sem abrir
insert into _r select 'ok_admin_marca_sem_ferramenta', public.hub_ledgra_definir((select org from _u), (select sem_ferramenta from _u), array['xml'])::text;
insert into _r select 'ok_admin_abre_todos', cardinality(public.ledgra_meus_modulos((select org from _u)))::text;

select set_config('request.jwt.claims', json_build_object('sub', (select com_ferramenta from _u), 'role', 'authenticated')::text, true);
insert into _r select 'ok_agora_so', array_to_string(public.ledgra_meus_modulos((select org from _u)), ',');
insert into _r select 'ok_pode_xml', public.ledgra_entrada_pode((select org from _u), 'xml')::text;
insert into _r select 'bloq_pode_auditor', public.ledgra_entrada_pode((select org from _u), 'auditor')::text;

select set_config('request.jwt.claims', json_build_object('sub', (select sem_ferramenta from _u), 'role', 'authenticated')::text, true);
insert into _r select 'bloq_sem_ferramenta_xml', public.ledgra_entrada_pode((select org from _u), 'xml')::text;
reset role;
insert into _r select 'anon_definir', has_function_privilege('anon', 'public.hub_ledgra_definir(uuid,uuid,text[])', 'execute')::text;
insert into _r select 'anon_meus', has_function_privilege('anon', 'public.ledgra_meus_modulos(uuid)', 'execute')::text;
do $x$ begin raise exception E'RESULTADO\n%', (select string_agg(k || ' = ' || v, E'\n' order by k) from _r); end $x$;
