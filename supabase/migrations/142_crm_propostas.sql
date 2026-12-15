-- 142 · Propostas montadas no HUB guardam os dados para poder editar (pedido do Edvaldo, 14/12/2026).
-- Cada proposta gerada por "Proposta direta" ou "Montar proposta" grava aqui os dados usados (jsonb) e liga ao PDF
-- anexado (hub_arquivos, app comercial). Editar = nova VERSÃO: novo PDF + nova linha com versao + 1; as anteriores
-- ficam como histórico (nada se apaga). Só oportunidade aberta (fora de ganho/perdido) recebe versão nova.

create table if not exists public.crm_propostas (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizacoes(id) on delete cascade,
  oportunidade_id uuid not null references public.crm_oportunidades(id) on delete cascade,
  arquivo_id uuid not null unique references public.hub_arquivos(id),
  versao int not null check (versao >= 1),
  dados jsonb not null check (jsonb_typeof(dados) = 'object'),
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now(),
  unique (oportunidade_id, versao)
);
create index if not exists ix_crm_propostas_org on public.crm_propostas (org_id);
comment on table public.crm_propostas is 'Dados de cada versão da proposta montada no HUB (142); o PDF é o arquivo_id.';

alter table public.crm_propostas enable row level security;
drop policy if exists crm_propostas_select on public.crm_propostas;
create policy crm_propostas_select on public.crm_propostas for select to authenticated
  using ((select app.hub_pode(org_id, 'comercial', 'ver')));
drop policy if exists crm_propostas_insert on public.crm_propostas;
create policy crm_propostas_insert on public.crm_propostas for insert to authenticated
  with check ((select app.hub_pode(org_id, 'comercial', 'operar')));
grant select, insert on public.crm_propostas to authenticated;

-- Confere no banco o que a tela também confere: mesma organização da oportunidade e do PDF, oportunidade aberta,
-- PDF da própria oportunidade e versão = última + 1 (sem pular nem repetir).
create or replace function app.tg_crm_proposta()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  op public.crm_oportunidades;
  arq public.hub_arquivos;
  ultima int;
begin
  select * into op from public.crm_oportunidades where id = new.oportunidade_id;
  select * into arq from public.hub_arquivos where id = new.arquivo_id;
  if op.id is null or op.org_id <> new.org_id then raise exception 'Oportunidade não encontrada.'; end if;
  if op.etapa in ('ganho', 'perdido') then
    raise exception 'Esta oportunidade já está fechada (%); a proposta não pode mais ser editada.', op.etapa;
  end if;
  if arq.id is null or arq.org_id <> new.org_id or arq.app <> 'comercial' or arq.ref_id is distinct from new.oportunidade_id then
    raise exception 'O PDF da proposta precisa estar anexado a esta oportunidade.';
  end if;
  select coalesce(max(versao), 0) into ultima from public.crm_propostas where oportunidade_id = new.oportunidade_id;
  new.versao := ultima + 1;
  new.criado_por := auth.uid();
  new.criado_em := now();
  return new;
end $$;
drop trigger if exists crm_proposta_conferir on public.crm_propostas;
create trigger crm_proposta_conferir before insert on public.crm_propostas
  for each row execute function app.tg_crm_proposta();
revoke all on function app.tg_crm_proposta() from public, anon, authenticated;
