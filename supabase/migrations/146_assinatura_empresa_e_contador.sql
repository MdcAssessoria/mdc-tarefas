-- 146 · Demonstrações assinadas pela EMPRESA e pelo CONTADOR (regra do Edvaldo, 19/12/2026).
-- Contador: e-CPF do contador com o CRC dele (tabela nova abaixo, .pfx e senha no Supabase Vault); sem e-CPF, assina o
-- e-CNPJ do escritório (013) com o CRC do escritório (coluna nova hub_certificados.crc). Os dois têm cadastro no HUB.
-- Empresa: o Ledgra assina com o e-CPF do sócio/responsável guardado no Ledgra Cofre; sem ele, com o e-CNPJ da empresa;
-- sem nenhum, só o contador. Não há autorização a registrar: a decisão é da MDC (pode baixar "só com a assinatura do
-- contador" para o sócio assinar depois). Base legal da assinatura conjunta: CC art. 1.184 §2º e Lei 6.404/76 art. 177 §4º.

-- CRC do escritório no e-CNPJ (013); só a Função Edge `certificado` grava (cert_crc_definir)
alter table public.hub_certificados add column if not exists crc text;

create or replace function public.cert_crc_definir(p_org uuid, p_crc text)
returns void language sql security definer set search_path = '' as $$
  update public.hub_certificados set crc = nullif(trim(p_crc), '') where org_id = p_org
$$;
revoke execute on function public.cert_crc_definir(uuid, text) from public, anon, authenticated;
grant execute on function public.cert_crc_definir(uuid, text) to service_role;

-- ───────────── 1. e-CPF do contador ─────────────
create table if not exists public.hub_certificados_contador (
  org_id          uuid primary key references public.organizacoes(id) on delete cascade,
  titular         text not null,
  documento_final text,
  crc             text,
  emissor         text,
  icp_brasil      boolean not null default false,
  valido_de       timestamptz,
  valido_ate      timestamptz,
  pfx_secret      uuid not null,
  senha_secret    uuid not null,
  enviado_por     uuid references auth.users(id) on delete set null,
  enviado_em      timestamptz not null default now()
);
create index if not exists ix_hub_certificados_contador_enviado_por on public.hub_certificados_contador (enviado_por);
alter table public.hub_certificados_contador enable row level security;
drop policy if exists cert_contador_select on public.hub_certificados_contador;
create policy cert_contador_select on public.hub_certificados_contador for select to authenticated
  using ((select app.hub_pode(org_id, 'demonstrativos', 'ver')));
revoke all on public.hub_certificados_contador from anon;
revoke insert, update, delete on public.hub_certificados_contador from authenticated;

-- grava (ou troca) o e-CPF; só a Função Edge `certificado` chama, depois de conferir o administrador e o arquivo
create or replace function public.cert_contador_salvar(p_org uuid, p_user uuid, p_pfx text, p_senha text, p_info jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.hub_certificados_contador;
begin
  select * into v from public.hub_certificados_contador where org_id = p_org;
  if found then
    perform vault.update_secret(v.pfx_secret, p_pfx);
    perform vault.update_secret(v.senha_secret, p_senha);
    update public.hub_certificados_contador set
      titular = p_info->>'titular', documento_final = p_info->>'documento_final', crc = nullif(trim(p_info->>'crc'), ''),
      emissor = p_info->>'emissor', icp_brasil = coalesce((p_info->>'icp_brasil')::boolean, false),
      valido_de = (p_info->>'valido_de')::timestamptz, valido_ate = (p_info->>'valido_ate')::timestamptz,
      enviado_por = p_user, enviado_em = now()
    where org_id = p_org;
  else
    delete from vault.secrets where name in ('cert_contador_pfx_' || p_org, 'cert_contador_senha_' || p_org);
    insert into public.hub_certificados_contador (org_id, titular, documento_final, crc, emissor, icp_brasil, valido_de,
                                                  valido_ate, pfx_secret, senha_secret, enviado_por)
    values (p_org, p_info->>'titular', p_info->>'documento_final', nullif(trim(p_info->>'crc'), ''), p_info->>'emissor',
            coalesce((p_info->>'icp_brasil')::boolean, false),
            (p_info->>'valido_de')::timestamptz, (p_info->>'valido_ate')::timestamptz,
            vault.create_secret(p_pfx, 'cert_contador_pfx_' || p_org, 'e-CPF do contador (base64) para assinar demonstrativos'),
            vault.create_secret(p_senha, 'cert_contador_senha_' || p_org, 'Senha do e-CPF do contador'),
            p_user);
  end if;
  -- vencimento entra no módulo Vencimentos (como o e-CNPJ, 013)
  update public.venc_itens set status = 'encerrado'
   where org_id = p_org and cliente_id is null and tipo = 'certificado_a1'
     and descricao like 'Assinatura do contador%' and status = 'ativo';
  insert into public.venc_itens (org_id, tipo, descricao, vence_em, responsavel_id, visivel_cliente, criado_por)
  values (p_org, 'certificado_a1', 'Assinatura do contador nos demonstrativos — ' || (p_info->>'titular'),
          ((p_info->>'valido_ate')::timestamptz at time zone 'America/Sao_Paulo')::date, p_user, false, p_user);
  insert into public.hub_auditoria (org_id, user_id, app, acao, alvo, depois)
  values (p_org, p_user, 'demonstrativos', 'certificado_contador_cadastrado', p_info->>'titular',
          jsonb_build_object('titular', p_info->>'titular', 'crc', p_info->>'crc', 'emissor', p_info->>'emissor',
                             'valido_ate', p_info->>'valido_ate'));
end $$;

create or replace function public.cert_contador_obter(p_org uuid)
returns table (pfx text, senha text, titular text, crc text, emissor text, valido_ate timestamptz)
language sql security definer set search_path = '' as $$
  select p.decrypted_secret, s.decrypted_secret, c.titular, c.crc, c.emissor, c.valido_ate
    from public.hub_certificados_contador c
    join vault.decrypted_secrets p on p.id = c.pfx_secret
    join vault.decrypted_secrets s on s.id = c.senha_secret
   where c.org_id = p_org
$$;

create or replace function public.cert_contador_remover(p_org uuid, p_user uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from vault.secrets where id in (select pfx_secret from public.hub_certificados_contador where org_id = p_org
                                         union select senha_secret from public.hub_certificados_contador where org_id = p_org);
  delete from public.hub_certificados_contador where org_id = p_org;
  update public.venc_itens set status = 'encerrado'
   where org_id = p_org and cliente_id is null and tipo = 'certificado_a1'
     and descricao like 'Assinatura do contador%' and status = 'ativo';
  insert into public.hub_auditoria (org_id, user_id, app, acao) values (p_org, p_user, 'demonstrativos', 'certificado_contador_removido');
end $$;

revoke execute on function public.cert_contador_salvar(uuid, uuid, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.cert_contador_obter(uuid) from public, anon, authenticated;
revoke execute on function public.cert_contador_remover(uuid, uuid) from public, anon, authenticated;
grant execute on function public.cert_contador_salvar(uuid, uuid, text, text, jsonb) to service_role;
grant execute on function public.cert_contador_obter(uuid) to service_role;
grant execute on function public.cert_contador_remover(uuid, uuid) to service_role;
