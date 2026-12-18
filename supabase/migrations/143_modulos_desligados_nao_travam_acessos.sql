-- 143 · Módulo desligado não trava mais a edição nem o convite de pessoas (correção de 18/12/2026, pedido do Edvaldo).
-- Problema: com Licenças, Auditoria fiscal, Módulos do Ledgra, Vencimentos etc. desligados no catálogo (138, 2.29), os
-- acessos e perfis antigos continuavam com esses módulos. A tela devolvia a lista ao salvar e app.validar_apps_equipe
-- barrava tudo ("Módulo desconhecido ou desligado: licencas"). Agora:
--   1) cópia de segurança do que é limpo (schema app, fora da API);
--   2) a regra ignora módulo desligado e só recusa slug que não existe no catálogo;
--   3) perfis perdem os módulos desligados (o gatilho hub_perfis_propagar ressincroniza quem usa o perfil);
--   4) liberações individuais de módulos desligados saem de hub_acessos.
-- Se um módulo for religado, as liberações antigas não voltam sozinhas: restaurar pela cópia ou liberar pela tela.
-- Já aplicada no projeto "Hub - MDC" em 18/12/2026 (18 liberações e 11 perfis limpos).

-- 1) Cópia de segurança do que será limpo
create table if not exists app.bkp_20261218_hub_acessos as
  select a.* from public.hub_acessos a join public.hub_apps h on h.slug = a.app where h.status = 'desligado';
create table if not exists app.bkp_20261218_hub_perfis as
  select p.id, p.org_id, p.nome, p.apps from public.hub_perfis p
  where exists (select 1 from jsonb_object_keys(coalesce(p.apps,'{}'::jsonb)) k join public.hub_apps h on h.slug = k where h.status = 'desligado');
revoke all on app.bkp_20261218_hub_acessos, app.bkp_20261218_hub_perfis from public, anon, authenticated;

-- 2) Regra: módulo desligado é ignorado; só módulo inexistente gera erro
create or replace function app.validar_apps_equipe(p_apps jsonb)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare k text; v text; v_status text; r jsonb := '{}'::jsonb;
begin
  if p_apps is null then return '{}'::jsonb; end if;
  if jsonb_typeof(p_apps) <> 'object' then raise exception 'Lista de módulos inválida'; end if;
  for k, v in select * from jsonb_each_text(p_apps) loop
    continue when coalesce(v, '') = '';
    select status into v_status from hub_apps where slug = k;
    if not found then
      raise exception 'Módulo desconhecido: %', k;
    end if;
    continue when v_status = 'desligado';  -- módulo desligado: ignora sem travar o restante
    if v not in ('ver', 'operar', 'gerir') then raise exception 'Nível inválido para %: %', k, v; end if;
    r := r || jsonb_build_object(k, v);
  end loop;
  return r;
end $function$;

-- 3) Limpeza: perfis (o gatilho de propagação ressincroniza quem usa o perfil)
update public.hub_perfis p
   set apps = (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                 from jsonb_each(p.apps) e
                where not exists (select 1 from public.hub_apps h where h.slug = e.key and h.status = 'desligado'))
 where p.id in (select id from app.bkp_20261218_hub_perfis);

-- 4) Limpeza: liberações individuais de módulos desligados
delete from public.hub_acessos a
 using public.hub_apps h
 where h.slug = a.app and h.status = 'desligado';
