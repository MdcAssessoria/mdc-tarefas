-- Testes da 132 (Prisma em Módulos do Ledgra). Rodam NA PRODUÇÃO dentro de begin…rollback; nada fica gravado.
-- Esperado: o administrador abre os 9 (com o Prisma); marca o Prisma para uma pessoa e ela passa a poder entrar;
-- módulo desconhecido continua recusado.
create temp table _r(k text, v text) on commit drop;
grant all on _r to authenticated;
create temp table _u on commit drop as
select '224d1feb-deb6-4fd1-a2c6-a63140d8426e'::uuid org,
       (select id from auth.users where email = 'dp@mdcassessoria.com') pessoa,
       (select id from auth.users where email = 'edvaldo@mdcassessoria.com') admin;
grant select on _u to authenticated;

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', (select admin from _u), 'role', 'authenticated')::text, true);
insert into _r select 'ok_admin_9', cardinality(public.ledgra_meus_modulos((select org from _u)))::text;
insert into _r select 'ok_admin_prisma', public.ledgra_entrada_pode((select org from _u), 'prisma')::text;
insert into _r select 'ok_define_prisma', public.hub_ledgra_definir((select org from _u), (select pessoa from _u), array['xml', 'prisma'])::text;
do $$ begin
  perform public.hub_ledgra_definir((select org from _u), (select pessoa from _u), array['planilha']);
exception when others then insert into _r values ('bloq_desconhecido', sqlerrm); end $$;
select set_config('request.jwt.claims', json_build_object('sub', (select pessoa from _u), 'role', 'authenticated')::text, true);
insert into _r select 'ok_pessoa_prisma', public.ledgra_entrada_pode((select org from _u), 'prisma')::text;
insert into _r select 'bloq_pessoa_auditor', public.ledgra_entrada_pode((select org from _u), 'auditor')::text;
reset role;
do $x$ begin raise exception E'RESULTADO\n%', (select string_agg(k || ' = ' || v, E'\n' order by k) from _r); end $x$;
