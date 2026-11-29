-- 128 · Desempenho e chave primária (varredura em 10 níveis de 29/11/2026, aprovada pelo Edvaldo na conversa).
-- 206 índices em chaves estrangeiras e 10 políticas com (select auth.uid()); as 3 tabelas de controle de
-- tentativas (app.convite_envios, app.pessoal_tentativas, app.pessoal_cadastros) ganham id como chave primária.
-- Nenhum dado muda; nenhuma política é apagada.
do $corrige$
declare r record; v_ind int := 0; v_pol int := 0;
begin
  for r in
    with fk as (
      select c.conrelid, c.conname, c.conkey, n.nspname esq, t.relname tab,
             (select array_agg(a.attname order by k.o) from unnest(c.conkey) with ordinality k(n, o)
                join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n) cols
        from pg_constraint c join pg_class t on t.oid = c.conrelid join pg_namespace n on n.oid = t.relnamespace
       where c.contype = 'f'
         and n.nspname not like 'pg\_%' and n.nspname not in ('information_schema','auth','storage','extensions','graphql','graphql_public','realtime','supabase_functions','supabase_migrations','vault','net','cron','pgbouncer','pgsodium','pgsodium_masks','_realtime','_analytics','pgmq')
         and not exists (select 1 from pg_index i where i.indrelid = c.conrelid
                           and (string_to_array(i.indkey::text, ' ')::smallint[])[1:array_length(c.conkey, 1)] @> c.conkey
                           and (string_to_array(i.indkey::text, ' ')::smallint[])[1:array_length(c.conkey, 1)] <@ c.conkey)
    )
    select distinct on (esq, tab, cols) esq, tab, cols from fk order by esq, tab, cols, conname
  loop
    execute format('create index if not exists %I on %I.%I (%s)',
      left('ix_' || r.tab || '_' || array_to_string(r.cols, '_'), 63), r.esq, r.tab,
      (select string_agg(format('%I', x), ', ') from unnest(r.cols) x));
    v_ind := v_ind + 1;
  end loop;

  for r in
    with p as (
      select n.nspname esq, c.relname tab, po.polname,
             pg_get_expr(po.polqual, po.polrelid) q, pg_get_expr(po.polwithcheck, po.polrelid) w
        from pg_policy po join pg_class c on c.oid = po.polrelid join pg_namespace n on n.oid = c.relnamespace
       where n.nspname not in ('auth','storage','realtime','supabase_functions','extensions','cron','vault')
    ), x as (
      select *, regexp_replace(q, '(?<!SELECT )auth\.(uid|jwt|role)\(\)', '(select auth.\1())', 'g') q2,
                regexp_replace(w, '(?<!SELECT )auth\.(uid|jwt|role)\(\)', '(select auth.\1())', 'g') w2
        from p
    )
    select * from x where (q is not null and q2 <> q) or (w is not null and w2 <> w)
  loop
    execute format('alter policy %I on %I.%I%s%s', r.polname, r.esq, r.tab,
      case when r.q is not null and r.q2 <> r.q then ' using (' || r.q2 || ')' else '' end,
      case when r.w is not null and r.w2 <> r.w then ' with check (' || r.w2 || ')' else '' end);
    v_pol := v_pol + 1;
  end loop;
  raise notice 'índices criados: %, políticas ajustadas: %', v_ind, v_pol;
end $corrige$;

alter table app.convite_envios add column if not exists id bigint generated always as identity primary key;
alter table app.pessoal_tentativas add column if not exists id bigint generated always as identity primary key;
alter table app.pessoal_cadastros add column if not exists id bigint generated always as identity primary key;
