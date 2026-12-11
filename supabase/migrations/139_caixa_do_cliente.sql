-- =====================================================================================================
--  139 · Caixa do cliente no Portal (10/12/2026, pedido do Edvaldo; plano "HUB só para o escritório", fase 7)
--
--  Tudo o que a equipe deixa VISÍVEL ao cliente (anexo de tarefa, documento do societário, vencimento, balancete
--  publicado ou arquivo subido direto na caixa) vira um documento PUBLICADO na Caixa do cliente, separado por área
--  (fiscal, dp, contábil, societário, financeiro, outros) e competência. Decisões do Edvaldo:
--    · recebe TODA pessoa ativa do Portal daquele cliente (não só quem tem a área "documentos");
--    · aviso por e-mail e por WhatsApp, com link que abre o documento no Portal (sem anexo: sigilo);
--    · cada pessoa marca o que viu (protocolo para a equipe).
--
--  1  hub_arquivos ganha caixa_area, competencia, publicado_em/_por (publicado_* só pelo gatilho).
--  2  app = 'caixa': arquivo subido direto na caixa pela equipe (pasta <org>/caixa/<cliente>/…), quem opera
--     Atendimento ou Tarefas.
--  3  portal_usuarios/portal_convites ganham celular e as escolhas de aviso; portal_contato_salvar grava (equipe ou a
--     própria pessoa).
--  4  portal_arquivo_vistos (quem viu e quando) só por caixa_arquivo_visto.
--  5  portal_avisos: fila (pessoa × documento). A Função portal-avisar junta o que chegou para cada pessoa numa só
--     mensagem (espera 3 min para juntar um lote) e marca o que saiu. Agendador a cada 5 min (token no Vault).
--  O que já estava visível antes desta migração entra como publicado na data do envio, SEM aviso.
-- =====================================================================================================

-- ------------------------------------------------------------------------------------------- 1 colunas
alter table public.hub_arquivos
  add column if not exists caixa_area text
    check (caixa_area is null or caixa_area in ('fiscal', 'dp', 'contabil', 'societario', 'financeiro', 'outros')),
  add column if not exists competencia date check (competencia is null or extract(day from competencia) = 1),
  add column if not exists publicado_em timestamptz,
  add column if not exists publicado_por uuid;

comment on column public.hub_arquivos.caixa_area is 'Pasta da Caixa do cliente no Portal (139). Preenchida pelo gatilho quando o arquivo é publicado.';
comment on column public.hub_arquivos.publicado_em is 'Quando o documento foi publicado na Caixa do cliente (139); só o gatilho grava.';

/** Área padrão da Caixa pelo módulo de origem; tarefa usa o setor (Fiscal, DP/Pessoal, Contábil, Societário). */
create or replace function app.caixa_area_padrao(p_app text, p_ref uuid)
returns text language plpgsql stable security definer set search_path = '' as $$
declare v_setor text;
begin
  if p_app = 'societario' then return 'societario'; end if;
  if p_app = 'demonstrativos' then return 'contabil'; end if;
  if p_app = 'financeiro' then return 'financeiro'; end if;
  if p_app = 'tarefas' and p_ref is not null then
    select lower(s.nome) into v_setor
      from public.tarefas t join public.setores s on s.id = t.setor_id where t.id = p_ref;
    return case
      when v_setor ~ 'fiscal' then 'fiscal'
      when v_setor ~ '(dp|pessoal|folha)' then 'dp'
      when v_setor ~ 'cont[aá]b' then 'contabil'
      when v_setor ~ 'societ|legal' then 'societario'
      when v_setor ~ 'financ' then 'financeiro'
      else 'outros' end;
  end if;
  return 'outros';
end $$;

-- competência padrão: a da tarefa (ou o mês do prazo), senão nenhuma
create or replace function app.caixa_competencia_padrao(p_app text, p_ref uuid)
returns date language sql stable security definer set search_path = '' as $$
  select coalesce(t.competencia, date_trunc('month', t.prazo)::date)
    from public.tarefas t where p_app = 'tarefas' and t.id = p_ref
$$;

-- O que já estava visível entra publicado na data do envio (sem aviso: os gatilhos ainda não existem aqui)
update public.hub_arquivos a
   set publicado_em = a.enviado_em,
       publicado_por = a.enviado_por,
       caixa_area = app.caixa_area_padrao(a.app, a.ref_id),
       competencia = app.caixa_competencia_padrao(a.app, a.ref_id)
 where a.visivel_cliente and a.cliente_id is not null and a.retirado_em is null and a.app <> 'portal'
   and a.publicado_em is null;

-- ------------------------------------------------------------------------------------------- 2 app 'caixa'
create or replace function app.arquivo_pode(p_org uuid, p_app text, p_min text DEFAULT 'ver'::text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select app.papel(p_org) is not null and app.papel(p_org) <> 'tv' and case p_app
    when 'chat' then app.hub_pode(p_org, 'atendimento', p_min)
    when 'portal' then app.hub_pode(p_org, 'atendimento', p_min) or app.hub_pode(p_org, 'tarefas', p_min)
    -- Caixa do cliente (139): documento subido direto pela equipe
    when 'caixa' then app.hub_pode(p_org, 'atendimento', p_min) or app.hub_pode(p_org, 'tarefas', p_min)
    -- contrato de licença assinado (086): traz o preço, então só com a permissão de valores das licenças
    when 'licencas-contrato' then app.hub_pode(p_org, 'licencas', 'gerir')
    else app.hub_pode(p_org, p_app, p_min)
  end
$function$;

create or replace function app.tg_arquivo_equipe()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare p text[] := storage.foldername(new.caminho);
begin
  if auth.uid() is null or not exists (select 1 from membros where org_id = new.org_id and user_id = auth.uid()) then
    return new;
  end if;
  new.enviado_por := auth.uid();
  if p[1] is distinct from new.org_id::text or p[2] is distinct from new.app then
    raise exception 'Anexo fora da pasta do módulo: envie o arquivo de novo pela tela';
  end if;
  if new.cliente_id is not null and not app.cliente_da_org(new.cliente_id, new.org_id) then
    raise exception 'Cliente não encontrado nesta organização';
  end if;
  if new.app in ('portal', 'caixa') and (new.cliente_id is null or p[3] is distinct from new.cliente_id::text) then
    raise exception 'Documento da Caixa precisa estar na pasta do próprio cliente';
  end if;
  if new.app = 'caixa' and (not new.visivel_cliente or new.caixa_area is null) then
    raise exception 'Documento da Caixa precisa da área (fiscal, DP, contábil…) e vai sempre ao cliente';
  end if;
  if not exists (select 1 from storage.objects o
                  where o.bucket_id = 'hub-arquivos' and o.name = new.caminho and o.owner_id = auth.uid()::text) then
    raise exception 'Arquivo não encontrado entre os enviados por você: envie de novo pela tela';
  end if;
  return new;
end $function$;

-- ------------------------------------------------------------------------------------------- 3 contato e avisos
alter table public.portal_usuarios
  add column if not exists celular text check (celular is null or celular ~ '^[0-9]{10,13}$'),
  add column if not exists avisar_email boolean not null default true,
  add column if not exists avisar_whatsapp boolean not null default true;
alter table public.portal_convites
  add column if not exists celular text check (celular is null or celular ~ '^[0-9]{10,13}$');

create or replace function app.aplicar_convites_portal()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.raw_app_meta_data ->> 'origem' = 'pessoal' then return new; end if;
  begin
    insert into public.portal_usuarios (org_id, user_id, cliente_id, nome, email, permissoes, celular)
    select c.org_id, new.id, c.cliente_id,
           coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), c.nome, split_part(c.email, '@', 1)),
           c.email, c.permissoes, c.celular
      from public.portal_convites c where c.email = lower(new.email) and c.cancelado_em is null
    on conflict do nothing;
    perform set_config('app.pode_apagar', '1', true);
    delete from public.portal_convites where email = lower(new.email) and cancelado_em is null;
    perform set_config('app.pode_apagar', '', true);
  exception when others then
    raise warning 'aplicar_convites_portal: %', sqlerrm;
  end;
  return new;
end $function$;

/**
 * Celular e escolhas de aviso de uma pessoa do Portal (ou do convite ainda não aceito), pelo e-mail.
 * Grava quem gere o Portal na equipe (gestor ou Atendimento › gerir) ou a própria pessoa no Portal.
 */
create or replace function public.portal_contato_salvar(p_cliente uuid, p_email text, p_celular text,
  p_avisar_email boolean default true, p_avisar_whatsapp boolean default true)
returns void language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_email text := lower(trim(p_email)); v_cel text := nullif(regexp_replace(coalesce(p_celular, ''), '\D', '', 'g'), '');
  v_proprio boolean; v_n int;
begin
  select org_id into v_org from public.clientes where id = p_cliente;
  if v_org is null then raise exception 'Cliente não encontrado'; end if;
  v_proprio := exists (select 1 from public.portal_usuarios u
                        where u.cliente_id = p_cliente and u.user_id = auth.uid() and lower(u.email) = v_email and u.ativo);
  if not (v_proprio or app.eh_gestor(v_org) or app.hub_pode(v_org, 'atendimento', 'gerir')) then
    raise exception 'Sem permissão para mudar o contato desta pessoa';
  end if;
  if v_cel is not null and v_cel !~ '^[0-9]{10,13}$' then
    raise exception 'Celular com DDD: de 10 a 13 números (ex.: 11 99999-9999)';
  end if;
  if v_cel is not null and length(v_cel) in (10, 11) then v_cel := '55' || v_cel; end if;
  update public.portal_usuarios
     set celular = v_cel, avisar_email = coalesce(p_avisar_email, true), avisar_whatsapp = coalesce(p_avisar_whatsapp, true)
   where cliente_id = p_cliente and lower(email) = v_email;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    update public.portal_convites set celular = v_cel
     where cliente_id = p_cliente and email = v_email and cancelado_em is null;
    get diagnostics v_n = row_count;
  end if;
  if v_n = 0 then raise exception 'Pessoa não encontrada no Portal deste cliente'; end if;
  perform app.registrar(v_org, 'portal', 'contato', p_cliente::text, null,
                        jsonb_build_object('email', v_email, 'celular', v_cel is not null,
                                           'avisar_email', p_avisar_email, 'avisar_whatsapp', p_avisar_whatsapp));
end $$;

-- ------------------------------------------------------------------------------------------- 4 vistos
create table if not exists public.portal_arquivo_vistos (
  arquivo_id uuid not null references public.hub_arquivos(id) on delete cascade,
  user_id uuid not null,
  org_id uuid not null,
  cliente_id uuid not null,
  visto_em timestamptz not null default now(),
  primary key (arquivo_id, user_id)
);
create index if not exists ix_portal_arquivo_vistos_cliente on public.portal_arquivo_vistos (cliente_id, visto_em desc);
alter table public.portal_arquivo_vistos enable row level security;
create policy portal_arquivo_vistos_select on public.portal_arquivo_vistos for select to authenticated
  using (user_id = (select auth.uid())
         or app.hub_pode(org_id, 'atendimento', 'ver') or app.hub_pode(org_id, 'tarefas', 'ver'));
grant select on public.portal_arquivo_vistos to authenticated;

/** A pessoa do Portal abriu o documento: guarda o primeiro "visto" (protocolo de entrega para a equipe). */
create or replace function public.caixa_arquivo_visto(p_arquivo uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.hub_arquivos;
begin
  select * into a from public.hub_arquivos where id = p_arquivo;
  if a.id is null or a.cliente_id is null or not a.visivel_cliente or a.retirado_em is not null
     or not app.portal_pode(a.cliente_id) then
    raise exception 'Documento não encontrado';
  end if;
  insert into public.portal_arquivo_vistos (arquivo_id, user_id, org_id, cliente_id)
  values (a.id, auth.uid(), a.org_id, a.cliente_id)
  on conflict (arquivo_id, user_id) do nothing;
end $$;

-- ------------------------------------------------------------------------------------------- 5 avisos
create table if not exists public.portal_avisos (
  id bigint generated always as identity primary key,
  org_id uuid not null,
  cliente_id uuid not null,
  user_id uuid not null,
  arquivo_id uuid not null references public.hub_arquivos(id) on delete cascade,
  criado_em timestamptz not null default now(),
  email_em timestamptz,
  whatsapp_em timestamptz,
  processado_em timestamptz,
  tentativas smallint not null default 0,
  erro text,
  unique (arquivo_id, user_id)
);
create index if not exists ix_portal_avisos_pendentes on public.portal_avisos (criado_em) where processado_em is null;
create index if not exists ix_portal_avisos_cliente on public.portal_avisos (cliente_id, criado_em desc);
alter table public.portal_avisos enable row level security;
create policy portal_avisos_select on public.portal_avisos for select to authenticated
  using (app.hub_pode(org_id, 'atendimento', 'ver') or app.hub_pode(org_id, 'tarefas', 'ver'));
grant select on public.portal_avisos to authenticated;

-- Publicar: quando o arquivo da equipe passa a ser visível ao cliente, ganha área, competência e a data de publicação
create or replace function app.tg_caixa_publicar()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.cliente_id is not null and new.visivel_cliente and new.retirado_em is null and new.app <> 'portal' then
    if new.publicado_em is null then
      new.publicado_em := now();
      new.publicado_por := coalesce(auth.uid(), new.enviado_por);
    end if;
    new.caixa_area := coalesce(new.caixa_area, app.caixa_area_padrao(new.app, new.ref_id));
    new.competencia := coalesce(new.competencia, app.caixa_competencia_padrao(new.app, new.ref_id));
  end if;
  if tg_op = 'UPDATE' and current_user in ('authenticated', 'anon')
     and (new.publicado_em is distinct from old.publicado_em or new.publicado_por is distinct from old.publicado_por) then
    raise exception 'A data de publicação na Caixa não muda pela tela';
  end if;
  return new;
end $$;

-- Avisar: todo usuário ativo do Portal daquele cliente entra na fila e recebe o sino na hora
create or replace function app.tg_caixa_avisar()
returns trigger language plpgsql security definer set search_path = '' as $$
declare u record; v_link text;
begin
  if new.publicado_em is null or (tg_op = 'UPDATE' and old.publicado_em is not null) then return new; end if;
  v_link := '/portal?empresa=' || new.cliente_id || '&aba=documentos&arquivo=' || new.id;
  for u in select user_id from public.portal_usuarios where cliente_id = new.cliente_id and ativo loop
    insert into public.portal_avisos (org_id, cliente_id, user_id, arquivo_id)
    values (new.org_id, new.cliente_id, u.user_id, new.id)
    on conflict (arquivo_id, user_id) do nothing;
    perform app.notificar(new.org_id, u.user_id, 'portal', 'Novo documento na sua caixa', new.nome, v_link);
  end loop;
  return new;
end $$;

drop trigger if exists zz_caixa_publicar on public.hub_arquivos;
create trigger zz_caixa_publicar before insert or update on public.hub_arquivos
  for each row execute function app.tg_caixa_publicar();
drop trigger if exists zz_caixa_avisar on public.hub_arquivos;
create trigger zz_caixa_avisar after insert or update of visivel_cliente, publicado_em on public.hub_arquivos
  for each row execute function app.tg_caixa_avisar();

-- Leitura pelo cliente: documento publicado na Caixa vale para TODA pessoa ativa do Portal do cliente
create policy hub_arquivos_caixa_select on public.hub_arquivos for select to authenticated
  using (visivel_cliente and retirado_em is null and cliente_id is not null and publicado_em is not null
         and app.portal_pode(cliente_id));
create policy hub_storage_caixa_select on storage.objects for select to authenticated
  using (bucket_id = 'hub-arquivos' and exists (
    select 1 from public.hub_arquivos a
     where a.caminho = objects.name and a.visivel_cliente and a.retirado_em is null and a.publicado_em is not null
       and app.portal_pode(a.cliente_id)));

-- ------------------------------------------------------------------------------------------- 6 servidor (Função)
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'portal_aviso_token') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'portal_aviso_token',
      'Token do agendador para a Função portal-avisar (Caixa do cliente, 139)');
  end if;
end $$;

create or replace function public.portal_aviso_token_confere(p_token text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(length(p_token) between 32 and 200, false)
     and exists (select 1 from vault.decrypted_secrets
                  where name = 'portal_aviso_token'
                    and sha256(convert_to(decrypted_secret, 'UTF8')) = sha256(convert_to(p_token, 'UTF8'))) $$;

/**
 * Avisos prontos para sair: pendentes há 3 min ou mais (junta um lote), no máximo 5 tentativas. Uma linha por aviso
 * com o necessário para a mensagem; a Função agrupa por pessoa. Documento retirado antes do envio sai da fila.
 */
create or replace function public.portal_avisos_proximos(p_limite int default 300)
returns table (id bigint, org_id uuid, cliente_id uuid, cliente text, user_id uuid, pessoa text, email text, celular text,
               avisar_email boolean, avisar_whatsapp boolean, arquivo_id uuid, arquivo text, area text, competencia date)
language plpgsql security definer set search_path = '' as $$
begin
  update public.portal_avisos v set processado_em = now(), erro = 'Documento retirado antes do aviso'
    from public.hub_arquivos a
   where a.id = v.arquivo_id and v.processado_em is null and (a.retirado_em is not null or not a.visivel_cliente);
  return query
  select v.id, v.org_id, v.cliente_id, coalesce(c.nome_fantasia, c.razao_social), v.user_id, u.nome, u.email, u.celular,
         u.avisar_email, u.avisar_whatsapp, a.id, a.nome, a.caixa_area, a.competencia
    from public.portal_avisos v
    join public.hub_arquivos a on a.id = v.arquivo_id
    join public.clientes c on c.id = v.cliente_id
    join public.portal_usuarios u on u.user_id = v.user_id and u.cliente_id = v.cliente_id and u.ativo
   where v.processado_em is null and v.tentativas < 5 and v.criado_em <= now() - interval '3 minutes'
   order by v.criado_em
   limit greatest(1, least(coalesce(p_limite, 300), 1000));
end $$;

/** Resultado do envio de um grupo de avisos da mesma pessoa. Erro só de um canal não repete o outro. */
create or replace function public.portal_avisos_marcar(p_ids bigint[], p_email boolean, p_whatsapp boolean,
  p_erro text default null, p_definitivo boolean default true)
returns void language sql security definer set search_path = '' as $$
  update public.portal_avisos
     set email_em = case when p_email then coalesce(email_em, now()) else email_em end,
         whatsapp_em = case when p_whatsapp then coalesce(whatsapp_em, now()) else whatsapp_em end,
         tentativas = tentativas + 1,
         erro = left(p_erro, 300),
         processado_em = case when p_definitivo then now() end
   where id = any (p_ids)
$$;

-- ------------------------------------------------------------------------------------------- permissões
revoke all on function app.caixa_area_padrao(text, uuid), app.caixa_competencia_padrao(text, uuid),
  app.tg_caixa_publicar(), app.tg_caixa_avisar() from public, anon, authenticated;
revoke all on function public.portal_contato_salvar(uuid, text, text, boolean, boolean), public.caixa_arquivo_visto(uuid),
  public.portal_aviso_token_confere(text), public.portal_avisos_proximos(int),
  public.portal_avisos_marcar(bigint[], boolean, boolean, text, boolean) from public, anon;
revoke execute on function public.portal_aviso_token_confere(text), public.portal_avisos_proximos(int),
  public.portal_avisos_marcar(bigint[], boolean, boolean, text, boolean) from authenticated;
grant execute on function public.portal_contato_salvar(uuid, text, text, boolean, boolean), public.caixa_arquivo_visto(uuid)
  to authenticated;
grant execute on function public.portal_aviso_token_confere(text), public.portal_avisos_proximos(int),
  public.portal_avisos_marcar(bigint[], boolean, boolean, text, boolean) to service_role;

-- agendador: a cada 5 min, só quando há aviso esperando
do $$ begin
  if exists (select 1 from cron.job where jobname = 'portal-avisar') then perform cron.unschedule('portal-avisar'); end if;
  perform cron.schedule('portal-avisar', '*/5 * * * *', $c$
    select net.http_post(
      url := 'https://bulqqdgfrrpqquqvjjfa.supabase.co/functions/v1/portal-avisar',
      headers := jsonb_build_object('Content-Type', 'application/json',
        'x-agente-token', (select decrypted_secret from vault.decrypted_secrets where name = 'portal_aviso_token')),
      body := '{"acao":"rodar"}'::jsonb,
      timeout_milliseconds := 60000)
    where exists (select 1 from public.portal_avisos
                   where processado_em is null and tentativas < 5 and criado_em <= now() - interval '3 minutes');
  $c$);
end $$;
