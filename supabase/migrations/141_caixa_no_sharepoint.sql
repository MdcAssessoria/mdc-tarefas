-- 141 — Caixa do cliente também no SharePoint (decisão do Edvaldo, 11/12/2026: "Arquivo do Ledgra").
-- Todo documento publicado na caixa do cliente (139) ganha uma cópia em
--   LedgraArquivoFiscal › Documentos Compartilhados › Clientes › <RAZÃO - CNPJ> › Portal › <Área> › <AAAA-MM>
-- A pasta do cliente é achada pelo CNPJ no fim do nome ("… - 26255288000139"); se faltar, a Função cria.
-- Quem grava é a Função caixa-sharepoint (Microsoft Graph, chave de serviço), chamada pelo agendador a cada 10 min só
-- quando há cópia esperando. A tela mostra o link da cópia ou o motivo da falha; a equipe não mexe nessas colunas.

alter table public.hub_arquivos
  add column if not exists sharepoint_url text,
  add column if not exists sharepoint_em timestamptz,
  add column if not exists sharepoint_erro text,
  add column if not exists sharepoint_tentativas int not null default 0;
comment on column public.hub_arquivos.sharepoint_url is 'Link da cópia no SharePoint (Arquivo do Ledgra), gravado pela Função caixa-sharepoint (141).';

-- só o servidor grava as colunas da cópia (o navegador da equipe pode atualizar a linha, mas não estas colunas)
create or replace function app.tg_arquivo_sharepoint()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.sharepoint_url is distinct from old.sharepoint_url or new.sharepoint_em is distinct from old.sharepoint_em
          or new.sharepoint_erro is distinct from old.sharepoint_erro
          or new.sharepoint_tentativas is distinct from old.sharepoint_tentativas) then
    raise exception 'A cópia no SharePoint é gravada pelo sistema.';
  end if;
  return new;
end $$;
drop trigger if exists zz_arquivo_sharepoint on public.hub_arquivos;
create trigger zz_arquivo_sharepoint before update on public.hub_arquivos
  for each row execute function app.tg_arquivo_sharepoint();

-- onde gravar (uma linha por organização; a MDC nasce apontando para o Arquivo do Ledgra)
create table if not exists public.caixa_sharepoint (
  org_id uuid primary key references public.organizacoes(id) on delete cascade,
  site text not null,
  biblioteca text not null default 'Documentos Compartilhados',
  pasta text not null default 'Clientes',
  subpasta text not null default 'Portal',
  ativo boolean not null default true,
  ultima_execucao timestamptz,
  ultimo_resultado text,
  atualizado_por uuid,
  atualizado_em timestamptz not null default now()
);
alter table public.caixa_sharepoint enable row level security;
drop policy if exists caixa_sharepoint_select on public.caixa_sharepoint;
create policy caixa_sharepoint_select on public.caixa_sharepoint for select to authenticated
  using (org_id in (select app.minhas_orgs()) and (select app.papel(org_id)) = 'admin');
grant select on public.caixa_sharepoint to authenticated;

insert into public.caixa_sharepoint (org_id, site)
select id, 'https://mdcassessoriabp.sharepoint.com/sites/LedgraArquivoFiscal'
  from public.organizacoes where slug = 'mdc'
on conflict (org_id) do nothing;

/** O administrador ajusta o destino (site, biblioteca, pasta dos clientes, subpasta) ou desliga a cópia. */
create or replace function public.caixa_sharepoint_salvar(p_org uuid, p_site text, p_biblioteca text, p_pasta text,
  p_subpasta text, p_ativo boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.papel(p_org) is distinct from 'admin' then raise exception 'Só o administrador muda a pasta do SharePoint.'; end if;
  if coalesce(trim(p_site), '') !~ '^https://[a-z0-9-]+\.sharepoint\.com(/.*)?$' then
    raise exception 'Informe o endereço do site do SharePoint (ex.: https://mdcassessoriabp.sharepoint.com/sites/LedgraArquivoFiscal).';
  end if;
  if coalesce(trim(p_biblioteca), '') = '' or coalesce(trim(p_pasta), '') = '' then
    raise exception 'Informe a biblioteca e a pasta dos clientes.';
  end if;
  insert into public.caixa_sharepoint (org_id, site, biblioteca, pasta, subpasta, ativo, atualizado_por, atualizado_em)
  values (p_org, trim(p_site), trim(p_biblioteca), trim(both '/' from trim(p_pasta)), coalesce(nullif(trim(p_subpasta), ''), 'Portal'),
          coalesce(p_ativo, true), auth.uid(), now())
  on conflict (org_id) do update set site = excluded.site, biblioteca = excluded.biblioteca, pasta = excluded.pasta,
    subpasta = excluded.subpasta, ativo = excluded.ativo, atualizado_por = excluded.atualizado_por,
    atualizado_em = excluded.atualizado_em;
  perform app.registrar(p_org, 'atendimento', 'caixa_sharepoint', p_org::text, null,
    jsonb_build_object('site', p_site, 'biblioteca', p_biblioteca, 'pasta', p_pasta, 'subpasta', p_subpasta, 'ativo', p_ativo));
end $$;

/** Pede de novo a cópia de um documento que falhou (zera as tentativas). */
create or replace function public.caixa_sharepoint_reenviar(p_arquivo uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.hub_arquivos;
begin
  select * into a from public.hub_arquivos where id = p_arquivo;
  if a.id is null then raise exception 'Documento não encontrado.'; end if;
  if not (app.arquivo_pode(a.org_id, 'caixa', 'operar')) then raise exception 'Sem permissão para este documento.'; end if;
  update public.hub_arquivos set sharepoint_tentativas = 0, sharepoint_erro = null, sharepoint_em = null
   where id = p_arquivo and sharepoint_url is null;
end $$;

-- ------------------------------------------------------------------------------------------- servidor (Função)
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'caixa_sharepoint_token') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'caixa_sharepoint_token',
      'Token do agendador para a Função caixa-sharepoint (141)');
  end if;
end $$;

create or replace function public.caixa_sharepoint_token_confere(p_token text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(length(p_token) between 32 and 200, false)
     and exists (select 1 from vault.decrypted_secrets
                  where name = 'caixa_sharepoint_token'
                    and sha256(convert_to(decrypted_secret, 'UTF8')) = sha256(convert_to(p_token, 'UTF8'))) $$;

/** Cópias esperando: documento publicado, ainda na caixa, sem cópia, até 5 tentativas, organização com destino ligado. */
create or replace function public.caixa_sharepoint_pendentes(p_limite int default 50)
returns table (id uuid, org_id uuid, site text, biblioteca text, pasta text, subpasta text, cliente_id uuid, cnpj text,
               razao_social text, nome text, caminho text, tamanho bigint, tipo text, area text, competencia date,
               publicado_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.id, a.org_id, s.site, s.biblioteca, s.pasta, s.subpasta, a.cliente_id, regexp_replace(coalesce(c.cnpj, ''), '\D', '', 'g'),
         c.razao_social, a.nome, a.caminho, a.tamanho::bigint, a.tipo, a.caixa_area, a.competencia, a.publicado_em
    from public.hub_arquivos a
    join public.caixa_sharepoint s on s.org_id = a.org_id and s.ativo
    join public.clientes c on c.id = a.cliente_id
   where a.publicado_em is not null and a.visivel_cliente and a.retirado_em is null
     and a.sharepoint_url is null and a.sharepoint_tentativas < 5
   order by a.publicado_em
   limit greatest(1, least(coalesce(p_limite, 50), 200))
$$;

/** Resultado da cópia de um documento (url = deu certo; erro = tenta de novo na próxima rodada, até 5 vezes). */
create or replace function public.caixa_sharepoint_marcar(p_arquivo uuid, p_url text, p_erro text default null)
returns void language sql security definer set search_path = '' as $$
  update public.hub_arquivos
     set sharepoint_url = coalesce(p_url, sharepoint_url),
         sharepoint_em = case when p_url is not null then now() else sharepoint_em end,
         sharepoint_erro = case when p_url is not null then null else left(p_erro, 300) end,
         sharepoint_tentativas = sharepoint_tentativas + 1
   where id = p_arquivo
$$;

create or replace function public.caixa_sharepoint_execucao(p_org uuid, p_resultado text)
returns void language sql security definer set search_path = '' as $$
  update public.caixa_sharepoint set ultima_execucao = now(), ultimo_resultado = left(p_resultado, 500) where org_id = p_org
$$;

-- ------------------------------------------------------------------------------------------- permissões
revoke all on function app.tg_arquivo_sharepoint() from public, anon, authenticated;
revoke all on function public.caixa_sharepoint_salvar(uuid, text, text, text, text, boolean), public.caixa_sharepoint_reenviar(uuid),
  public.caixa_sharepoint_token_confere(text), public.caixa_sharepoint_pendentes(int), public.caixa_sharepoint_marcar(uuid, text, text),
  public.caixa_sharepoint_execucao(uuid, text) from public, anon, authenticated;
grant execute on function public.caixa_sharepoint_salvar(uuid, text, text, text, text, boolean), public.caixa_sharepoint_reenviar(uuid)
  to authenticated;
grant execute on function public.caixa_sharepoint_token_confere(text), public.caixa_sharepoint_pendentes(int),
  public.caixa_sharepoint_marcar(uuid, text, text), public.caixa_sharepoint_execucao(uuid, text) to service_role;

-- agendador: a cada 10 min, só quando há cópia esperando
do $$ begin
  if exists (select 1 from cron.job where jobname = 'caixa-sharepoint') then perform cron.unschedule('caixa-sharepoint'); end if;
  perform cron.schedule('caixa-sharepoint', '*/10 * * * *', $c$
    select net.http_post(
      url := 'https://bulqqdgfrrpqquqvjjfa.supabase.co/functions/v1/caixa-sharepoint',
      headers := jsonb_build_object('Content-Type', 'application/json',
        'x-agente-token', (select decrypted_secret from vault.decrypted_secrets where name = 'caixa_sharepoint_token')),
      body := '{"acao":"rodar"}'::jsonb,
      timeout_milliseconds := 120000)
    where exists (select 1 from public.hub_arquivos a join public.caixa_sharepoint s on s.org_id = a.org_id and s.ativo
                   where a.publicado_em is not null and a.visivel_cliente and a.retirado_em is null
                     and a.sharepoint_url is null and a.sharepoint_tentativas < 5);
  $c$);
end $$;
