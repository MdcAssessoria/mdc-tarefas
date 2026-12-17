-- Ledgra Conecta (intranet) — núcleo: contas, pessoas, setores, funções, biblioteca, matriz função × documento,
-- leitura obrigatória com registro de ciência e mural de comunicados.
-- Regras de acesso e de situação moram aqui (RLS + funções security definer); a tela só chama as funções.
-- Convenções: tudo em português; mensagens de erro já no texto que a tela mostra; nada é apagado de ciência e histórico.

create schema if not exists app;
grant usage on schema app to anon, authenticated, service_role;

-- ───────────────────────────── cadastro base ─────────────────────────────

-- Empresa cliente da intranet. Cada conta só enxerga o que é dela.
create table public.contas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) between 2 and 120),
  ativa boolean not null default true,
  palavras_por_minuto int not null default 200 check (palavras_por_minuto between 100 and 400),
  prazo_leitura_dias int not null default 7 check (prazo_leitura_dias between 1 and 90),
  sharepoint_ligado boolean not null default false,
  sharepoint_site text,                 -- id do site "Intranet" no Microsoft 365 (só o servidor usa)
  criada_em timestamptz not null default now()
);

-- Sistemas que podem abrir a intranet sem novo login (HUB, EXato, Ledgra). A chave é PÚBLICA (confere a assinatura
-- do passe); a privada fica só no servidor de cada sistema.
create table public.sistemas_origem (
  id text primary key check (id ~ '^[a-z0-9-]{2,30}$'),
  nome text not null,
  chave_publica text,                   -- JWK pública (ES256) em texto
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);
insert into public.sistemas_origem (id, nome) values ('hub-mdc', 'HUB-MDC'), ('exato', 'EXato'), ('ledgra', 'Ledgra');

-- Qual conta da intranet corresponde a cada empresa de cada sistema de origem.
create table public.conta_vinculos (
  sistema_id text not null references public.sistemas_origem(id),
  conta_externa text not null check (length(conta_externa) between 1 and 80),
  conta_id uuid not null references public.contas(id),
  criado_em timestamptz not null default now(),
  primary key (sistema_id, conta_externa)
);
create index ix_conta_vinculos_conta on public.conta_vinculos (conta_id);

-- Primeiro acesso: o e-mail listado aqui vira administrador de uma conta nova (só uma vez).
create table public.primeiro_acesso (
  email text primary key,
  conta_nome text not null,
  usado_em timestamptz
);
insert into public.primeiro_acesso (email, conta_nome) values ('edvaldo@mdcassessoria.com', 'MDC Assessoria');

create table public.setores (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  numero int not null check (numero between 1 and 79),   -- 80 a 99 são pastas do sistema (fotos, comunicados…)
  sigla text not null check (sigla ~ '^[A-Z]{2,4}$'),
  nome text not null check (length(trim(nome)) between 2 and 60),
  ativo boolean not null default true,
  unique (conta_id, numero),
  unique (conta_id, sigla)
);

create table public.funcoes (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  setor_id uuid references public.setores(id),
  nome text not null check (length(trim(nome)) between 2 and 60),
  ativa boolean not null default true
);
create unique index ux_funcoes_nome on public.funcoes (conta_id, lower(nome));
create index ix_funcoes_setor on public.funcoes (setor_id);

create table public.pessoas (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  user_id uuid not null references auth.users(id),
  sistema_id text references public.sistemas_origem(id),   -- null = cadastro próprio da intranet
  id_externo text,
  nome text not null,
  email text,
  setor_texto text,                    -- como veio do sistema de origem
  cargo_texto text,
  setor_id uuid references public.setores(id),
  papel text not null default 'leitor' check (papel in ('leitor', 'gestor', 'diretoria', 'admin')),
  biblioteca_completa boolean not null default false,
  ativa boolean not null default true,
  ultima_entrada timestamptz,
  criada_em timestamptz not null default now(),
  unique (conta_id, user_id)
);
create unique index ux_pessoas_externo on public.pessoas (conta_id, sistema_id, id_externo) where id_externo is not null;
create index ix_pessoas_user on public.pessoas (user_id);
create index ix_pessoas_setor on public.pessoas (setor_id);

-- De-para cargo (texto do sistema de origem) → função da intranet.
create table public.cargo_funcoes (
  conta_id uuid not null references public.contas(id),
  cargo text not null,                 -- sempre em minúsculas e sem espaços sobrando (app.chave_texto)
  funcao_id uuid not null references public.funcoes(id),
  primary key (conta_id, cargo)
);
create index ix_cargo_funcoes_funcao on public.cargo_funcoes (funcao_id);

create table public.pessoa_funcoes (
  pessoa_id uuid not null references public.pessoas(id) on delete cascade,
  funcao_id uuid not null references public.funcoes(id),
  origem text not null check (origem in ('cargo', 'manual')),
  primary key (pessoa_id, funcao_id)
);
create index ix_pessoa_funcoes_funcao on public.pessoa_funcoes (funcao_id);

-- Conta em uso por quem está logado (uma pessoa pode estar em mais de uma conta).
create table public.sessoes (
  user_id uuid primary key references auth.users(id),
  conta_id uuid not null references public.contas(id),
  atualizada_em timestamptz not null default now()
);
create index ix_sessoes_conta on public.sessoes (conta_id);

-- Passe usado não volta a valer (evita repetição do mesmo link).
create table public.passes_usados (
  jti text primary key,
  sistema_id text not null,
  expira_em timestamptz not null,
  usado_em timestamptz not null default now()
);

-- ───────────────────────────── biblioteca ─────────────────────────────

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  setor_id uuid not null references public.setores(id),
  tipo text not null check (tipo in ('POL', 'NOR', 'POP', 'LEG', 'MOD', 'TRE')),
  numero int not null,
  codigo text not null,
  titulo text not null check (length(trim(titulo)) between 3 and 150),
  descricao text,
  situacao text not null default 'rascunho' check (situacao in ('rascunho', 'vigente', 'revisao', 'obsoleto')),
  responsavel_id uuid references public.pessoas(id),
  revisao_em date,
  prazo_dias int check (prazo_dias between 1 and 90),       -- prazo da leitura obrigatória (vazio = o da conta)
  consulta_aberta boolean not null default false,
  versao_atual int not null default 0,
  criado_por uuid references public.pessoas(id),
  criado_em timestamptz not null default now(),
  unique (conta_id, codigo)
);
create index ix_documentos_setor on public.documentos (setor_id);
create index ix_documentos_responsavel on public.documentos (responsavel_id);
create index ix_documentos_criado_por on public.documentos (criado_por);

create table public.documento_versoes (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  documento_id uuid not null references public.documentos(id),
  versao int not null,
  arquivo text not null,               -- caminho no armazenamento interno (mesma árvore da pasta do SharePoint)
  nome_arquivo text not null,
  mime text not null,
  tamanho bigint not null check (tamanho > 0),
  hash text not null check (hash ~ '^[0-9a-f]{64}$'),
  palavras int not null check (palavras >= 0),
  paginas int not null check (paginas >= 1),
  tempo_minimo int not null check (tempo_minimo >= 0),     -- segundos
  tempo_motivo text,
  mudancas text,
  nova_leitura boolean not null default true,
  publicada_por uuid references public.pessoas(id),
  publicada_em timestamptz not null default now(),
  sharepoint_item text,                -- id do arquivo copiado para o SharePoint (preenchido pelo servidor)
  sharepoint_em timestamptz,
  sharepoint_erro text,
  unique (documento_id, versao)
);
create index ix_documento_versoes_publicada_por on public.documento_versoes (publicada_por);
create index ix_documento_versoes_conta on public.documento_versoes (conta_id);

create table public.documento_funcoes (
  documento_id uuid not null references public.documentos(id),
  funcao_id uuid not null references public.funcoes(id),
  conta_id uuid not null references public.contas(id),
  modo text not null check (modo in ('obrigatorio', 'consulta')),
  primary key (documento_id, funcao_id)
);
create index ix_documento_funcoes_funcao on public.documento_funcoes (funcao_id);
create index ix_documento_funcoes_conta on public.documento_funcoes (conta_id);

-- ───────────────────────────── comunicados ─────────────────────────────

create table public.comunicados (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  ano int,
  numero int,
  codigo text,                          -- COM-AAAA-NNNN, dado na publicação
  titulo text not null check (length(trim(titulo)) between 3 and 150),
  texto text not null check (length(trim(texto)) >= 3),
  urgencia text not null default 'normal' check (urgencia in ('normal', 'urgente')),
  destaque boolean not null default false,
  publico_todos boolean not null default true,
  valido_ate date,
  exige_ciencia boolean not null default false,
  prazo date,
  situacao text not null default 'rascunho' check (situacao in ('rascunho', 'publicado', 'retirado')),
  autor_id uuid not null references public.pessoas(id),
  publicado_em timestamptz,
  retirado_motivo text,
  criado_em timestamptz not null default now(),
  unique (conta_id, codigo)
);
create index ix_comunicados_autor on public.comunicados (autor_id);

create table public.comunicado_publico (
  comunicado_id uuid not null references public.comunicados(id) on delete cascade,
  tipo text not null check (tipo in ('setor', 'funcao', 'pessoa')),
  alvo_id uuid not null,
  primary key (comunicado_id, tipo, alvo_id)
);

create table public.comunicado_vistos (
  comunicado_id uuid not null references public.comunicados(id),
  pessoa_id uuid not null references public.pessoas(id),
  visto_em timestamptz not null default now(),
  primary key (comunicado_id, pessoa_id)
);
create index ix_comunicado_vistos_pessoa on public.comunicado_vistos (pessoa_id);

-- ───────────────────────────── leitura obrigatória ─────────────────────────────

-- Uma linha por pessoa × versão de documento (ou × comunicado) que precisa ser lida.
create table public.leituras (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  pessoa_id uuid not null references public.pessoas(id),
  documento_id uuid references public.documentos(id),
  versao_id uuid references public.documento_versoes(id),
  comunicado_id uuid references public.comunicados(id),
  motivo text not null check (motivo in ('funcao', 'comunicado', 'manual')),
  prazo date not null,
  situacao text not null default 'pendente' check (situacao in ('pendente', 'lida', 'dispensada')),
  aberta_em timestamptz,               -- hora (do servidor) em que a leitura foi aberta pela última vez
  dispensa_motivo text,
  criada_em timestamptz not null default now(),
  check ((versao_id is not null and documento_id is not null and comunicado_id is null)
      or (comunicado_id is not null and versao_id is null and documento_id is null))
);
create unique index ux_leituras_versao on public.leituras (pessoa_id, versao_id) where versao_id is not null;
create unique index ux_leituras_comunicado on public.leituras (pessoa_id, comunicado_id) where comunicado_id is not null;
create index ix_leituras_conta_situacao on public.leituras (conta_id, situacao);
create index ix_leituras_documento on public.leituras (documento_id);
create index ix_leituras_versao on public.leituras (versao_id);
create index ix_leituras_comunicado on public.leituras (comunicado_id);

-- Registro da ciência: nunca muda nem é apagado.
create table public.ciencias (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas(id),
  leitura_id uuid not null unique references public.leituras(id),
  pessoa_id uuid not null references public.pessoas(id),
  versao_id uuid references public.documento_versoes(id),
  comunicado_id uuid references public.comunicados(id),
  hash text,                            -- impressão digital do arquivo lido
  inicio timestamptz not null,
  fim timestamptz not null default now(),
  segundos_ativos int not null,
  paginas_vistas int not null,
  dispositivo text,
  funcoes text[] not null default '{}' -- funções da pessoa no momento da ciência (nomes)
);
create index ix_ciencias_pessoa on public.ciencias (pessoa_id);
create index ix_ciencias_versao on public.ciencias (versao_id);
create index ix_ciencias_comunicado on public.ciencias (comunicado_id);
create index ix_ciencias_conta on public.ciencias (conta_id);

create table public.historico (
  id bigint generated always as identity primary key,
  conta_id uuid references public.contas(id),
  pessoa_id uuid references public.pessoas(id),
  acao text not null,
  alvo_tipo text,
  alvo_id uuid,
  detalhe jsonb not null default '{}',
  em timestamptz not null default now()
);
create index ix_historico_conta on public.historico (conta_id, em desc);
create index ix_historico_pessoa on public.historico (pessoa_id);

-- ───────────────────────────── funções de apoio (quem sou eu) ─────────────────────────────

create function app.hoje() returns date language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

create function app.chave_texto(t text) returns text language sql immutable as $$
  select nullif(regexp_replace(lower(trim(coalesce(t, ''))), '\s+', ' ', 'g'), '')
$$;

create function app.conta() returns uuid language sql stable security definer set search_path = '' as $$
  select s.conta_id from public.sessoes s where s.user_id = auth.uid()
$$;

create function app.eu() returns uuid language sql stable security definer set search_path = '' as $$
  select p.id from public.pessoas p
   where p.user_id = auth.uid() and p.conta_id = (select app.conta()) and p.ativa
$$;

create function app.papel() returns text language sql stable security definer set search_path = '' as $$
  select p.papel from public.pessoas p where p.id = (select app.eu())
$$;

create function app.eh_admin() returns boolean language sql stable as $$ select coalesce(app.papel() = 'admin', false) $$;
create function app.eh_diretoria() returns boolean language sql stable as $$
  select coalesce(app.papel() in ('diretoria', 'admin'), false)
$$;

create function app.meu_setor() returns uuid language sql stable security definer set search_path = '' as $$
  select p.setor_id from public.pessoas p where p.id = (select app.eu())
$$;

create function app.minhas_funcoes() returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(pf.funcao_id), '{}') from public.pessoa_funcoes pf where pf.pessoa_id = (select app.eu())
$$;

-- Diretoria/admin em qualquer setor; gestor só no próprio setor.
create function app.gere_setor(p_setor uuid) returns boolean language sql stable as $$
  select app.eh_diretoria() or (app.papel() = 'gestor' and p_setor is not null and p_setor = app.meu_setor())
$$;

create function app.exigir(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception '%', msg; end if;
end $$;

create function app.registrar(p_acao text, p_tipo text, p_id uuid, p_detalhe jsonb default '{}') returns void
language sql security definer set search_path = '' as $$
  insert into public.historico (conta_id, pessoa_id, acao, alvo_tipo, alvo_id, detalhe)
  values ((select app.conta()), (select app.eu()), p_acao, p_tipo, p_id, coalesce(p_detalhe, '{}'))
$$;

-- Documento que a pessoa logada pode ver.
create function app.doc_visivel(p_doc uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.documentos d
     where d.id = p_doc and d.conta_id = (select app.conta()) and (select app.eu()) is not null
       and (
         (select app.gere_setor(d.setor_id))
         or (d.situacao in ('vigente', 'revisao') and (
               exists (select 1 from public.documento_funcoes df
                        where df.documento_id = d.id and df.funcao_id = any (app.minhas_funcoes()))
               or (d.consulta_aberta and exists (select 1 from public.pessoas p
                                                  where p.id = (select app.eu()) and p.biblioteca_completa))
               or d.setor_id = (select app.meu_setor()) and d.consulta_aberta))
         or exists (select 1 from public.leituras l where l.documento_id = d.id and l.pessoa_id = (select app.eu()))
       )
  )
$$;

-- Comunicado que a pessoa logada pode ver.
create function app.comunicado_visivel(p_com uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.comunicados c
     where c.id = p_com and c.conta_id = (select app.conta()) and (select app.eu()) is not null
       and (
         c.autor_id = (select app.eu())
         or (select app.eh_diretoria())
         or (c.situacao = 'publicado' and (
               c.publico_todos
               or exists (select 1 from public.comunicado_publico cp where cp.comunicado_id = c.id and (
                    (cp.tipo = 'pessoa' and cp.alvo_id = (select app.eu()))
                    or (cp.tipo = 'setor' and cp.alvo_id = (select app.meu_setor()))
                    or (cp.tipo = 'funcao' and cp.alvo_id = any (app.minhas_funcoes()))))))
         or (c.situacao = 'publicado' and (select app.papel()) = 'gestor'
             and exists (select 1 from public.comunicado_publico cp where cp.comunicado_id = c.id
                          and cp.tipo = 'setor' and cp.alvo_id = (select app.meu_setor())))
       )
  )
$$;

-- Pessoas que pertencem ao público do comunicado (todos, setor, função ou pessoa).
create function app.publico_do_comunicado(p_com uuid) returns setof uuid language sql stable security definer set search_path = '' as $$
  select p.id from public.pessoas p
    join public.comunicados c on c.id = p_com and c.conta_id = p.conta_id
   where p.ativa and (
     c.publico_todos
     or exists (select 1 from public.comunicado_publico cp where cp.comunicado_id = c.id and (
          (cp.tipo = 'pessoa' and cp.alvo_id = p.id)
          or (cp.tipo = 'setor' and cp.alvo_id = p.setor_id)
          or (cp.tipo = 'funcao' and exists (select 1 from public.pessoa_funcoes pf
                                              where pf.pessoa_id = p.id and pf.funcao_id = cp.alvo_id)))))
$$;

-- Tempo mínimo de leitura (segundos): palavras ÷ palavras por minuto, mínimo de 30 s e uma página a cada 20 s.
-- Espelho em web/src/dominios/leitura/tempo.ts (com teste).
create function app.tempo_leitura(p_palavras int, p_paginas int, p_ppm int) returns int language sql immutable as $$
  select greatest(30, ceil(coalesce(p_palavras, 0)::numeric / greatest(p_ppm, 1) * 60)::int, coalesce(p_paginas, 1) * 20)
$$;

-- Gera as leituras obrigatórias da versão atual de um documento para quem tem as funções marcadas.
-- p_pessoa: só para essa pessoa (pessoa nova ou função nova).
create function app.gerar_leituras_documento(p_doc uuid, p_pessoa uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare v_n int; v_prazo int;
begin
  select coalesce(d.prazo_dias, c.prazo_leitura_dias) into v_prazo
    from public.documentos d join public.contas c on c.id = d.conta_id where d.id = p_doc;
  insert into public.leituras (conta_id, pessoa_id, documento_id, versao_id, motivo, prazo)
  select distinct d.conta_id, pf.pessoa_id, d.id, v.id, 'funcao', app.hoje() + v_prazo
    from public.documentos d
    join public.documento_versoes v on v.documento_id = d.id and v.versao = d.versao_atual
    join public.documento_funcoes df on df.documento_id = d.id and df.modo = 'obrigatorio'
    join public.pessoa_funcoes pf on pf.funcao_id = df.funcao_id
    join public.pessoas p on p.id = pf.pessoa_id and p.ativa and p.conta_id = d.conta_id
   where d.id = p_doc and d.situacao = 'vigente'
     and (p_pessoa is null or pf.pessoa_id = p_pessoa)
  on conflict do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- Recalcula as funções que vêm do cargo (de-para) e gera as leituras novas.
create function app.sincronizar_funcoes_cargo(p_pessoa uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_conta uuid; v_cargo text; v_doc uuid;
begin
  select conta_id, app.chave_texto(cargo_texto) into v_conta, v_cargo from public.pessoas where id = p_pessoa;
  delete from public.pessoa_funcoes pf
   where pf.pessoa_id = p_pessoa and pf.origem = 'cargo'
     and pf.funcao_id is distinct from (select cf.funcao_id from public.cargo_funcoes cf
                                          where cf.conta_id = v_conta and cf.cargo = v_cargo);
  insert into public.pessoa_funcoes (pessoa_id, funcao_id, origem)
  select p_pessoa, cf.funcao_id, 'cargo' from public.cargo_funcoes cf
   where cf.conta_id = v_conta and cf.cargo = v_cargo
  on conflict do nothing;
  for v_doc in select distinct df.documento_id from public.documento_funcoes df
                 join public.pessoa_funcoes pf on pf.funcao_id = df.funcao_id and pf.pessoa_id = p_pessoa
                where df.modo = 'obrigatorio' loop
    perform app.gerar_leituras_documento(v_doc, p_pessoa);
  end loop;
end $$;

-- ───────────────────────────── RLS (só leitura; gravar é por função) ─────────────────────────────

alter table public.contas enable row level security;
alter table public.sistemas_origem enable row level security;
alter table public.conta_vinculos enable row level security;
alter table public.primeiro_acesso enable row level security;
alter table public.setores enable row level security;
alter table public.funcoes enable row level security;
alter table public.pessoas enable row level security;
alter table public.cargo_funcoes enable row level security;
alter table public.pessoa_funcoes enable row level security;
alter table public.sessoes enable row level security;
alter table public.passes_usados enable row level security;
alter table public.documentos enable row level security;
alter table public.documento_versoes enable row level security;
alter table public.documento_funcoes enable row level security;
alter table public.comunicados enable row level security;
alter table public.comunicado_publico enable row level security;
alter table public.comunicado_vistos enable row level security;
alter table public.leituras enable row level security;
alter table public.ciencias enable row level security;
alter table public.historico enable row level security;

-- Nada de gravação direta pelo navegador: tira os privilégios de escrita que o Supabase dá por padrão.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
revoke all on all tables in schema public from anon;

create policy contas_ler on public.contas for select to authenticated
  using (id = (select app.conta()) or exists (select 1 from public.pessoas p where p.conta_id = contas.id and p.user_id = (select auth.uid()) and p.ativa));
create policy sistemas_ler on public.sistemas_origem for select to authenticated using ((select app.eh_admin()));
create policy vinculos_ler on public.conta_vinculos for select to authenticated using (conta_id = (select app.conta()) and (select app.eh_admin()));
create policy setores_ler on public.setores for select to authenticated using (conta_id = (select app.conta()));
create policy funcoes_ler on public.funcoes for select to authenticated using (conta_id = (select app.conta()));
create policy pessoas_ler on public.pessoas for select to authenticated
  using (conta_id = (select app.conta()) and (user_id = (select auth.uid()) or (select app.eh_diretoria())
         or ((select app.papel()) = 'gestor' and setor_id = (select app.meu_setor()))));
create policy cargo_funcoes_ler on public.cargo_funcoes for select to authenticated
  using (conta_id = (select app.conta()) and (select app.eh_admin()));
create policy pessoa_funcoes_ler on public.pessoa_funcoes for select to authenticated
  using (exists (select 1 from public.pessoas p where p.id = pessoa_funcoes.pessoa_id and p.conta_id = (select app.conta())
                 and (p.user_id = (select auth.uid()) or (select app.eh_diretoria())
                      or ((select app.papel()) = 'gestor' and p.setor_id = (select app.meu_setor())))));
create policy sessoes_ler on public.sessoes for select to authenticated using (user_id = (select auth.uid()));
create policy documentos_ler on public.documentos for select to authenticated using ((select app.doc_visivel(id)));
create policy versoes_ler on public.documento_versoes for select to authenticated using ((select app.doc_visivel(documento_id)));
create policy matriz_ler on public.documento_funcoes for select to authenticated
  using (conta_id = (select app.conta()) and (select app.doc_visivel(documento_id)));
create policy comunicados_ler on public.comunicados for select to authenticated using ((select app.comunicado_visivel(id)));
create policy comunicado_publico_ler on public.comunicado_publico for select to authenticated using ((select app.comunicado_visivel(comunicado_id)));
create policy vistos_ler on public.comunicado_vistos for select to authenticated
  using (pessoa_id = (select app.eu()) or exists (select 1 from public.comunicados c where c.id = comunicado_id
                                                  and c.conta_id = (select app.conta())
                                                  and (c.autor_id = (select app.eu()) or (select app.eh_diretoria()))));
create policy leituras_ler on public.leituras for select to authenticated
  using (conta_id = (select app.conta()) and (pessoa_id = (select app.eu()) or (select app.eh_diretoria())
         or ((select app.papel()) = 'gestor' and exists (select 1 from public.pessoas p where p.id = leituras.pessoa_id
                                                         and p.setor_id = (select app.meu_setor())))));
create policy ciencias_ler on public.ciencias for select to authenticated
  using (conta_id = (select app.conta()) and (pessoa_id = (select app.eu()) or (select app.eh_diretoria())
         or ((select app.papel()) = 'gestor' and exists (select 1 from public.pessoas p where p.id = ciencias.pessoa_id
                                                         and p.setor_id = (select app.meu_setor())))));
create policy historico_ler on public.historico for select to authenticated
  using (conta_id = (select app.conta()) and (select app.eh_diretoria()));

-- Ciência e histórico não mudam nem somem, nem pela chave de serviço.
create function app.tg_imutavel() returns trigger language plpgsql as $$
begin raise exception 'Este registro não pode ser alterado nem apagado.'; end $$;
create trigger ciencias_imutavel before update or delete on public.ciencias for each row execute function app.tg_imutavel();
create trigger historico_imutavel before update or delete on public.historico for each row execute function app.tg_imutavel();

-- ───────────────────────────── entrada (passe) e primeiro acesso ─────────────────────────────

-- Chamado só pelo servidor (chave de serviço) depois de conferir a assinatura do passe.
-- p: {sistema, jti, expira_em, user_id, conta_externa, conta_nome, id_externo, nome, email, setor, cargo, papel}
create function public.entrada_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_conta uuid; v_pessoa uuid; v_setor uuid; v_papel text := coalesce(p->>'papel', 'leitor');
begin
  perform app.exigir(v_papel in ('leitor', 'gestor', 'diretoria', 'admin'), 'Papel inválido no passe.');
  perform app.exigir(exists (select 1 from public.sistemas_origem s where s.id = p->>'sistema' and s.ativo),
                     'Sistema de origem não autorizado.');
  insert into public.passes_usados (jti, sistema_id, expira_em) values (p->>'jti', p->>'sistema', (p->>'expira_em')::timestamptz);
  delete from public.passes_usados where expira_em < now() - interval '1 day';

  select conta_id into v_conta from public.conta_vinculos where sistema_id = p->>'sistema' and conta_externa = p->>'conta_externa';
  if v_conta is null then
    insert into public.contas (nome) values (coalesce(nullif(trim(p->>'conta_nome'), ''), 'Empresa')) returning id into v_conta;
    insert into public.conta_vinculos (sistema_id, conta_externa, conta_id) values (p->>'sistema', p->>'conta_externa', v_conta);
  end if;
  perform app.exigir((select ativa from public.contas where id = v_conta), 'A intranet desta empresa está desativada.');

  select id into v_setor from public.setores
   where conta_id = v_conta and ativo and (app.chave_texto(nome) = app.chave_texto(p->>'setor') or sigla = upper(trim(p->>'setor')));

  insert into public.pessoas (conta_id, user_id, sistema_id, id_externo, nome, email, setor_texto, cargo_texto, setor_id, papel, ultima_entrada)
  values (v_conta, (p->>'user_id')::uuid, p->>'sistema', p->>'id_externo', p->>'nome', lower(p->>'email'),
          p->>'setor', p->>'cargo', v_setor, v_papel, now())
  on conflict (conta_id, user_id) do update set
    sistema_id = excluded.sistema_id, id_externo = excluded.id_externo, nome = excluded.nome, email = excluded.email,
    setor_texto = excluded.setor_texto, cargo_texto = excluded.cargo_texto,
    setor_id = coalesce(excluded.setor_id, public.pessoas.setor_id), papel = excluded.papel,
    ativa = true, ultima_entrada = now()
  returning id into v_pessoa;

  perform app.sincronizar_funcoes_cargo(v_pessoa);

  insert into public.sessoes (user_id, conta_id) values ((p->>'user_id')::uuid, v_conta)
  on conflict (user_id) do update set conta_id = excluded.conta_id, atualizada_em = now();

  insert into public.historico (conta_id, pessoa_id, acao, detalhe)
  values (v_conta, v_pessoa, 'entrada', jsonb_build_object('sistema', p->>'sistema'));
  return jsonb_build_object('conta_id', v_conta, 'pessoa_id', v_pessoa);
exception when unique_violation then
  if sqlerrm like '%passes_usados%' then raise exception 'Este link de entrada já foi usado. Abra a intranet de novo pelo sistema.'; end if;
  raise;
end $$;

-- Pessoa desligada no sistema de origem: perde o acesso (chamado pelo servidor).
create function public.pessoa_desligar(p_sistema text, p_conta_externa text, p_id_externo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.pessoas p set ativa = false
    from public.conta_vinculos v
   where v.sistema_id = p_sistema and v.conta_externa = p_conta_externa and p.conta_id = v.conta_id
     and p.sistema_id = p_sistema and p.id_externo = p_id_externo;
end $$;

-- Primeiro acesso: o e-mail autorizado cria a conta e vira administrador (uma vez só).
create function public.primeiro_acesso_reivindicar() returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_email text; v_nome text; v_conta uuid; v_pessoa uuid;
begin
  select lower(email), coalesce(raw_user_meta_data->>'nome', split_part(email, '@', 1)) into v_email, v_nome
    from auth.users where id = auth.uid();
  perform app.exigir(v_email is not null, 'Entre com o seu e-mail antes.');
  select pa.conta_nome into v_nome from public.primeiro_acesso pa where pa.email = v_email and pa.usado_em is null;
  perform app.exigir(found, 'Este e-mail não está autorizado a criar a intranet.');
  insert into public.contas (nome) values (v_nome) returning id into v_conta;
  insert into public.pessoas (conta_id, user_id, nome, email, papel, biblioteca_completa, ultima_entrada)
  values (v_conta, auth.uid(), split_part(v_email, '@', 1), v_email, 'admin', true, now()) returning id into v_pessoa;
  insert into public.sessoes (user_id, conta_id) values (auth.uid(), v_conta)
  on conflict (user_id) do update set conta_id = excluded.conta_id, atualizada_em = now();
  update public.primeiro_acesso set usado_em = now() where email = v_email;
  insert into public.historico (conta_id, pessoa_id, acao) values (v_conta, v_pessoa, 'primeiro_acesso');
  return v_conta;
end $$;

-- Liga a conta da intranet a uma empresa de outro sistema (ex.: a MDC no HUB) antes do primeiro passe.
create function public.conta_vincular(p_sistema text, p_conta_externa text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador liga a intranet a outro sistema.');
  perform app.exigir(length(trim(coalesce(p_conta_externa, ''))) between 1 and 80, 'Informe o código da empresa no outro sistema.');
  insert into public.conta_vinculos (sistema_id, conta_externa, conta_id) values (p_sistema, trim(p_conta_externa), app.conta())
  on conflict (sistema_id, conta_externa) do update set conta_id = excluded.conta_id
    where public.conta_vinculos.conta_id = excluded.conta_id;
  perform app.exigir(exists (select 1 from public.conta_vinculos where sistema_id = p_sistema and conta_externa = trim(p_conta_externa)
                                and conta_id = app.conta()), 'Esta empresa já está ligada a outra intranet.');
  perform app.registrar('conta_vincular', 'conta', app.conta(), jsonb_build_object('sistema', p_sistema, 'conta_externa', p_conta_externa));
end $$;

-- Grava a chave pública de um sistema de origem (gerada na tela; a privada vai para o painel do outro sistema).
create function public.sistema_chave_salvar(p_sistema text, p_chave text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador configura os sistemas ligados.');
  perform app.exigir(p_chave::jsonb ->> 'kty' = 'EC' and p_chave::jsonb ->> 'crv' = 'P-256' and p_chave::jsonb ? 'x'
                     and not (p_chave::jsonb ? 'd'), 'Chave pública inválida.');
  update public.sistemas_origem set chave_publica = p_chave, atualizado_em = now() where id = p_sistema;
  perform app.exigir(found, 'Sistema não encontrado.');
  perform app.registrar('sistema_chave', 'sistema', null, jsonb_build_object('sistema', p_sistema));
end $$;

-- ───────────────────────────── setores, funções, pessoas ─────────────────────────────

create function public.setor_salvar(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p->>'id', '')::uuid;
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador cadastra setores.');
  if v_id is null then
    insert into public.setores (conta_id, numero, sigla, nome)
    values (app.conta(), (p->>'numero')::int, upper(trim(p->>'sigla')), trim(p->>'nome')) returning id into v_id;
  else
    update public.setores set numero = (p->>'numero')::int, nome = trim(p->>'nome'),
           sigla = case when exists (select 1 from public.documentos d where d.setor_id = v_id) then sigla else upper(trim(p->>'sigla')) end
     where id = v_id and conta_id = app.conta();
    perform app.exigir(found, 'Setor não encontrado.');
  end if;
  -- quem entrou antes de o setor existir passa a ficar nele
  update public.pessoas pe set setor_id = v_id
   where pe.conta_id = app.conta() and pe.setor_id is null
     and app.chave_texto(pe.setor_texto) in (app.chave_texto(p->>'nome'), lower(trim(p->>'sigla')));
  perform app.registrar('setor_salvar', 'setor', v_id, p);
  return v_id;
exception when unique_violation then raise exception 'Já existe setor com este número ou esta sigla.';
end $$;

create function public.setor_ativar(p_id uuid, p_ativo boolean, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador muda setores.');
  perform app.exigir(p_ativo or length(trim(coalesce(p_motivo, ''))) >= 5, 'Informe o motivo (mínimo de 5 letras).');
  perform app.exigir(p_ativo or not exists (select 1 from public.documentos d where d.setor_id = p_id and d.situacao in ('vigente', 'revisao')),
                     'O setor tem documentos vigentes. Mude-os de setor ou torne-os obsoletos antes.');
  update public.setores set ativo = p_ativo where id = p_id and conta_id = app.conta();
  perform app.registrar(case when p_ativo then 'setor_reativar' else 'setor_inativar' end, 'setor', p_id, jsonb_build_object('motivo', p_motivo));
end $$;

create function public.funcao_salvar(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p->>'id', '')::uuid; v_setor uuid := nullif(p->>'setor_id', '')::uuid;
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador cadastra funções.');
  perform app.exigir(v_setor is null or exists (select 1 from public.setores where id = v_setor and conta_id = app.conta()), 'Setor inválido.');
  if v_id is null then
    insert into public.funcoes (conta_id, setor_id, nome) values (app.conta(), v_setor, trim(p->>'nome')) returning id into v_id;
  else
    update public.funcoes set setor_id = v_setor, nome = trim(p->>'nome') where id = v_id and conta_id = app.conta();
    perform app.exigir(found, 'Função não encontrada.');
  end if;
  perform app.registrar('funcao_salvar', 'funcao', v_id, p);
  return v_id;
exception when unique_violation then raise exception 'Já existe uma função com este nome.';
end $$;

create function public.funcao_ativar(p_id uuid, p_ativa boolean, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador muda funções.');
  perform app.exigir(p_ativa or length(trim(coalesce(p_motivo, ''))) >= 5, 'Informe o motivo (mínimo de 5 letras).');
  update public.funcoes set ativa = p_ativa where id = p_id and conta_id = app.conta();
  perform app.registrar(case when p_ativa then 'funcao_reativar' else 'funcao_inativar' end, 'funcao', p_id, jsonb_build_object('motivo', p_motivo));
end $$;

-- De-para cargo → função (função vazia apaga a regra). Aplica na hora a quem tem esse cargo.
create function public.cargo_funcao_definir(p_cargo text, p_funcao uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_cargo text := app.chave_texto(p_cargo); v_p uuid;
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador liga cargos a funções.');
  perform app.exigir(v_cargo is not null, 'Informe o cargo.');
  if p_funcao is null then
    delete from public.cargo_funcoes where conta_id = app.conta() and cargo = v_cargo;
  else
    perform app.exigir(exists (select 1 from public.funcoes where id = p_funcao and conta_id = app.conta() and ativa), 'Função inválida.');
    insert into public.cargo_funcoes (conta_id, cargo, funcao_id) values (app.conta(), v_cargo, p_funcao)
    on conflict (conta_id, cargo) do update set funcao_id = excluded.funcao_id;
  end if;
  for v_p in select id from public.pessoas where conta_id = app.conta() and app.chave_texto(cargo_texto) = v_cargo loop
    perform app.sincronizar_funcoes_cargo(v_p);
  end loop;
  perform app.registrar('cargo_funcao', 'funcao', p_funcao, jsonb_build_object('cargo', v_cargo));
end $$;

-- Ajustes do administrador numa pessoa: setor, papel (cadastro próprio), funções extras e biblioteca completa.
-- p: {setor_id?, papel?, funcoes_manuais: [uuid], biblioteca_completa}
create function public.pessoa_ajustar(p_pessoa uuid, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_doc uuid; v_sist text;
begin
  perform app.exigir(app.eh_admin(), 'Só o administrador ajusta pessoas.');
  select sistema_id into v_sist from public.pessoas where id = p_pessoa and conta_id = app.conta();
  perform app.exigir(found, 'Pessoa não encontrada.');
  perform app.exigir(p_pessoa <> app.eu() or not (p ? 'papel'), 'Você não pode mudar o próprio papel.');
  update public.pessoas set
    setor_id = case when p ? 'setor_id' then nullif(p->>'setor_id', '')::uuid else setor_id end,
    papel = case when p ? 'papel' and v_sist is null then p->>'papel' else papel end,
    biblioteca_completa = coalesce((p->>'biblioteca_completa')::boolean, biblioteca_completa)
   where id = p_pessoa;
  if p ? 'funcoes_manuais' then
    delete from public.pessoa_funcoes where pessoa_id = p_pessoa and origem = 'manual'
       and not (funcao_id = any (array(select jsonb_array_elements_text(p->'funcoes_manuais'))::uuid[]));
    insert into public.pessoa_funcoes (pessoa_id, funcao_id, origem)
    select p_pessoa, f.id, 'manual' from public.funcoes f
     where f.conta_id = app.conta() and f.id = any (array(select jsonb_array_elements_text(p->'funcoes_manuais'))::uuid[])
    on conflict do nothing;
    for v_doc in select distinct df.documento_id from public.documento_funcoes df
                   join public.pessoa_funcoes pf on pf.funcao_id = df.funcao_id and pf.pessoa_id = p_pessoa
                  where df.modo = 'obrigatorio' loop
      perform app.gerar_leituras_documento(v_doc, p_pessoa);
    end loop;
  end if;
  perform app.registrar('pessoa_ajustar', 'pessoa', p_pessoa, p);
end $$;

-- Troca a conta em uso (quem participa de mais de uma intranet).
create function public.conta_trocar(p_conta uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(exists (select 1 from public.pessoas where user_id = auth.uid() and conta_id = p_conta and ativa),
                     'Você não tem acesso a esta empresa.');
  insert into public.sessoes (user_id, conta_id) values (auth.uid(), p_conta)
  on conflict (user_id) do update set conta_id = excluded.conta_id, atualizada_em = now();
end $$;

-- ───────────────────────────── biblioteca: documentos, versões e matriz ─────────────────────────────

-- Cria ou altera o cadastro do documento. Código SETOR-TIPO-NNN dado na criação e nunca mais muda.
-- p: {id?, setor_id, tipo, titulo, descricao, responsavel_id, revisao_em, prazo_dias, consulta_aberta}
create function public.documento_salvar(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p->>'id', '')::uuid; v_setor uuid := (p->>'setor_id')::uuid; v_sigla text; v_num int; v_ant record;
begin
  select sigla into v_sigla from public.setores where id = v_setor and conta_id = app.conta() and ativo;
  perform app.exigir(found, 'Escolha um setor ativo.');
  perform app.exigir(app.gere_setor(v_setor), 'Você só cadastra documentos do seu setor.');
  perform app.exigir(nullif(p->>'responsavel_id', '') is null or exists (select 1 from public.pessoas
                       where id = (p->>'responsavel_id')::uuid and conta_id = app.conta()), 'Responsável inválido.');
  if v_id is null then
    perform pg_advisory_xact_lock(hashtext(app.conta()::text || v_sigla || (p->>'tipo')));
    select coalesce(max(numero), 0) + 1 into v_num from public.documentos
     where conta_id = app.conta() and codigo like v_sigla || '-' || (p->>'tipo') || '-%';
    insert into public.documentos (conta_id, setor_id, tipo, numero, codigo, titulo, descricao, responsavel_id, revisao_em,
                                   prazo_dias, consulta_aberta, criado_por)
    values (app.conta(), v_setor, p->>'tipo', v_num, v_sigla || '-' || (p->>'tipo') || '-' || lpad(v_num::text, 3, '0'),
            trim(p->>'titulo'), nullif(trim(p->>'descricao'), ''), nullif(p->>'responsavel_id', '')::uuid,
            nullif(p->>'revisao_em', '')::date, nullif(p->>'prazo_dias', '')::int,
            coalesce((p->>'consulta_aberta')::boolean, false), app.eu())
    returning id into v_id;
    perform app.registrar('documento_criar', 'documento', v_id, p);
  else
    select * into v_ant from public.documentos where id = v_id and conta_id = app.conta();
    perform app.exigir(found, 'Documento não encontrado.');
    perform app.exigir(app.gere_setor(v_ant.setor_id), 'Você só altera documentos do seu setor.');
    perform app.exigir(v_ant.setor_id = v_setor and v_ant.tipo = p->>'tipo', 'Setor e tipo não mudam depois de criado (o código fica fixo).');
    update public.documentos set titulo = trim(p->>'titulo'), descricao = nullif(trim(p->>'descricao'), ''),
           responsavel_id = nullif(p->>'responsavel_id', '')::uuid, revisao_em = nullif(p->>'revisao_em', '')::date,
           prazo_dias = nullif(p->>'prazo_dias', '')::int, consulta_aberta = coalesce((p->>'consulta_aberta')::boolean, false)
     where id = v_id;
    perform app.registrar('documento_alterar', 'documento', v_id, p);
  end if;
  return v_id;
end $$;

-- Caminho do arquivo da próxima versão (mesma árvore da pasta do SharePoint): <conta>/NN Setor/TIPO/CÓDIGO/CÓDIGO_vNN_data.pdf
create function public.documento_versao_caminho(p_doc uuid, p_extensao text) returns text
language plpgsql security definer set search_path = '' as $$
declare d record;
begin
  select doc.*, s.numero as s_num, s.nome as s_nome into d
    from public.documentos doc join public.setores s on s.id = doc.setor_id where doc.id = p_doc and doc.conta_id = app.conta();
  perform app.exigir(found, 'Documento não encontrado.');
  perform app.exigir(app.gere_setor(d.setor_id), 'Você só publica documentos do seu setor.');
  perform app.exigir(lower(p_extensao) = 'pdf', 'Envie o documento em PDF.');
  return d.conta_id || '/documentos/' || lpad(d.s_num::text, 2, '0') || '/' || d.tipo || '/' || d.codigo || '/'
      || d.codigo || '_v' || lpad((d.versao_atual + 1)::text, 2, '0') || '_' || to_char(app.hoje(), 'YYYY-MM-DD') || '.pdf';
end $$;

-- Publica a versão nova (arquivo já enviado ao caminho dado). Vira a versão vigente e gera as leituras.
-- p: {arquivo, nome_arquivo, mime, tamanho, hash, palavras, paginas, mudancas, nova_leitura, tempo_minimo?, tempo_motivo?}
create function public.documento_versao_publicar(p_doc uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d record; v_ppm int; v_calc int; v_tempo int; v_versao int; v_id uuid; v_n int := 0; v_nova boolean;
begin
  select * into d from public.documentos where id = p_doc and conta_id = app.conta() for update;
  perform app.exigir(found, 'Documento não encontrado.');
  perform app.exigir(app.gere_setor(d.setor_id), 'Você só publica documentos do seu setor.');
  perform app.exigir(d.situacao <> 'obsoleto', 'Documento obsoleto não recebe versão nova. Reative antes.');
  perform app.exigir(p->>'arquivo' like d.conta_id || '/documentos/%/' || d.codigo || '/%', 'Arquivo fora da pasta do documento.');
  perform app.exigir(exists (select 1 from storage.objects o where o.bucket_id = 'documentos' and o.name = p->>'arquivo'),
                     'O arquivo não chegou ao servidor. Envie de novo.');
  select palavras_por_minuto into v_ppm from public.contas where id = d.conta_id;
  v_calc := app.tempo_leitura((p->>'palavras')::int, (p->>'paginas')::int, v_ppm);
  v_tempo := coalesce(nullif(p->>'tempo_minimo', '')::int, v_calc);
  perform app.exigir(v_tempo >= v_calc or length(trim(coalesce(p->>'tempo_motivo', ''))) >= 5,
                     'Para reduzir o tempo mínimo de leitura, informe o motivo.');
  perform app.exigir(v_tempo >= 10, 'O tempo mínimo de leitura não pode ser menor que 10 segundos.');
  v_versao := d.versao_atual + 1;
  v_nova := v_versao = 1 or coalesce((p->>'nova_leitura')::boolean, true);
  perform app.exigir(v_versao = 1 or length(trim(coalesce(p->>'mudancas', ''))) >= 5, 'Descreva o que mudou nesta versão.');
  insert into public.documento_versoes (conta_id, documento_id, versao, arquivo, nome_arquivo, mime, tamanho, hash, palavras, paginas,
                                        tempo_minimo, tempo_motivo, mudancas, nova_leitura, publicada_por)
  values (d.conta_id, d.id, v_versao, p->>'arquivo', p->>'nome_arquivo', coalesce(p->>'mime', 'application/pdf'),
          (p->>'tamanho')::bigint, lower(p->>'hash'), (p->>'palavras')::int, (p->>'paginas')::int, v_tempo,
          case when v_tempo < v_calc then trim(p->>'tempo_motivo') end, nullif(trim(p->>'mudancas'), ''), v_nova, app.eu())
  returning id into v_id;
  update public.documentos set versao_atual = v_versao, situacao = 'vigente' where id = d.id;
  -- leituras da versão anterior ainda abertas: a nova substitui (se pedir nova leitura) ou herda a ciência
  update public.leituras set situacao = 'dispensada', dispensa_motivo = 'Substituída pela versão ' || v_versao
   where documento_id = d.id and situacao = 'pendente' and versao_id <> v_id;
  if v_nova then
    v_n := app.gerar_leituras_documento(d.id);
  end if;
  perform app.registrar('versao_publicar', 'documento', d.id, jsonb_build_object('versao', v_versao, 'leituras', v_n, 'nova_leitura', v_nova));
  return jsonb_build_object('versao_id', v_id, 'versao', v_versao, 'leituras', v_n, 'tempo_minimo', v_tempo);
end $$;

create function public.documento_situacao(p_doc uuid, p_situacao text, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
declare d record;
begin
  select * into d from public.documentos where id = p_doc and conta_id = app.conta();
  perform app.exigir(found, 'Documento não encontrado.');
  perform app.exigir(app.gere_setor(d.setor_id), 'Você só muda documentos do seu setor.');
  perform app.exigir(p_situacao in ('vigente', 'revisao', 'obsoleto'), 'Situação inválida.');
  perform app.exigir(p_situacao <> 'vigente' or d.versao_atual > 0, 'Publique uma versão antes de tornar vigente.');
  perform app.exigir(length(trim(coalesce(p_motivo, ''))) >= 5, 'Informe o motivo (mínimo de 5 letras).');
  update public.documentos set situacao = p_situacao where id = p_doc;
  if p_situacao = 'obsoleto' then
    update public.leituras set situacao = 'dispensada', dispensa_motivo = 'Documento obsoleto: ' || trim(p_motivo)
     where documento_id = p_doc and situacao = 'pendente';
  end if;
  perform app.registrar('documento_situacao', 'documento', p_doc, jsonb_build_object('situacao', p_situacao, 'motivo', p_motivo));
end $$;

-- Matriz função × documento: modo 'obrigatorio' | 'consulta' | null (tira). Gestor só marca funções do próprio setor.
create function public.matriz_definir(p_doc uuid, p_funcao uuid, p_modo text) returns int
language plpgsql security definer set search_path = '' as $$
declare d record; f record; v_n int := 0;
begin
  select * into d from public.documentos where id = p_doc and conta_id = app.conta();
  perform app.exigir(found, 'Documento não encontrado.');
  select * into f from public.funcoes where id = p_funcao and conta_id = app.conta();
  perform app.exigir(found, 'Função não encontrada.');
  perform app.exigir(app.eh_diretoria() or (app.gere_setor(d.setor_id) and (f.setor_id is null or app.gere_setor(f.setor_id)))
                     or (app.papel() = 'gestor' and f.setor_id = app.meu_setor() and d.situacao in ('vigente', 'revisao')),
                     'Você só marca a matriz das funções do seu setor.');
  perform app.exigir(p_modo is null or p_modo in ('obrigatorio', 'consulta'), 'Marcação inválida.');
  if p_modo is null then
    delete from public.documento_funcoes where documento_id = p_doc and funcao_id = p_funcao;
  else
    insert into public.documento_funcoes (documento_id, funcao_id, conta_id, modo) values (p_doc, p_funcao, d.conta_id, p_modo)
    on conflict (documento_id, funcao_id) do update set modo = excluded.modo;
    if p_modo = 'obrigatorio' then v_n := app.gerar_leituras_documento(p_doc); end if;
  end if;
  perform app.registrar('matriz', 'documento', p_doc, jsonb_build_object('funcao', f.nome, 'modo', p_modo, 'leituras', v_n));
  return v_n;
end $$;

-- ───────────────────────────── comunicados ─────────────────────────────

-- p: {id?, titulo, texto, urgencia, destaque, publico_todos, publico: [{tipo, alvo_id}], valido_ate, exige_ciencia, prazo}
create function public.comunicado_salvar(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p->>'id', '')::uuid; v_todos boolean := coalesce((p->>'publico_todos')::boolean, true); a jsonb;
begin
  perform app.exigir(app.papel() in ('gestor', 'diretoria', 'admin'), 'Só diretoria e gestores publicam comunicados.');
  perform app.exigir(not v_todos or app.eh_diretoria(), 'Gestor publica para o próprio setor ou funções dele; para todos é a diretoria.');
  perform app.exigir(v_todos or jsonb_array_length(coalesce(p->'publico', '[]')) > 0, 'Escolha para quem é o comunicado.');
  perform app.exigir(not coalesce((p->>'exige_ciencia')::boolean, false) or nullif(p->>'prazo', '') is not null,
                     'Informe o prazo da ciência.');
  if v_id is null then
    insert into public.comunicados (conta_id, titulo, texto, urgencia, destaque, publico_todos, valido_ate, exige_ciencia, prazo, autor_id)
    values (app.conta(), trim(p->>'titulo'), p->>'texto', coalesce(p->>'urgencia', 'normal'), coalesce((p->>'destaque')::boolean, false),
            v_todos, nullif(p->>'valido_ate', '')::date, coalesce((p->>'exige_ciencia')::boolean, false), nullif(p->>'prazo', '')::date, app.eu())
    returning id into v_id;
  else
    update public.comunicados set titulo = trim(p->>'titulo'), texto = p->>'texto', urgencia = coalesce(p->>'urgencia', 'normal'),
           destaque = coalesce((p->>'destaque')::boolean, false), publico_todos = v_todos, valido_ate = nullif(p->>'valido_ate', '')::date,
           exige_ciencia = coalesce((p->>'exige_ciencia')::boolean, false), prazo = nullif(p->>'prazo', '')::date
     where id = v_id and conta_id = app.conta() and situacao = 'rascunho' and (autor_id = app.eu() or app.eh_diretoria());
    perform app.exigir(found, 'Só o rascunho pode ser alterado (por quem escreveu ou pela diretoria).');
    delete from public.comunicado_publico where comunicado_id = v_id;
  end if;
  if not v_todos then
    for a in select * from jsonb_array_elements(p->'publico') loop
      perform app.exigir(app.eh_diretoria()
        or (a->>'tipo' = 'setor' and (a->>'alvo_id')::uuid = app.meu_setor())
        or (a->>'tipo' = 'funcao' and exists (select 1 from public.funcoes f where f.id = (a->>'alvo_id')::uuid and f.setor_id = app.meu_setor()))
        or (a->>'tipo' = 'pessoa' and exists (select 1 from public.pessoas pe where pe.id = (a->>'alvo_id')::uuid and pe.setor_id = app.meu_setor())),
        'Gestor só envia comunicado para o próprio setor.');
      insert into public.comunicado_publico (comunicado_id, tipo, alvo_id) values (v_id, a->>'tipo', (a->>'alvo_id')::uuid)
      on conflict do nothing;
    end loop;
  end if;
  perform app.registrar('comunicado_salvar', 'comunicado', v_id, jsonb_build_object('titulo', p->>'titulo'));
  return v_id;
end $$;

create function public.comunicado_publicar(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c record; v_ano int := extract(year from app.hoje()); v_num int; v_n int := 0;
begin
  select * into c from public.comunicados where id = p_id and conta_id = app.conta() for update;
  perform app.exigir(found and c.situacao = 'rascunho', 'Só o rascunho pode ser publicado.');
  perform app.exigir(c.autor_id = app.eu() or app.eh_diretoria(), 'Só quem escreveu ou a diretoria publica.');
  perform app.exigir(not c.exige_ciencia or c.prazo >= app.hoje(), 'O prazo da ciência já passou.');
  perform pg_advisory_xact_lock(hashtext(c.conta_id::text || 'COM' || v_ano));
  select coalesce(max(numero), 0) + 1 into v_num from public.comunicados where conta_id = c.conta_id and ano = v_ano;
  update public.comunicados set situacao = 'publicado', publicado_em = now(), ano = v_ano, numero = v_num,
         codigo = 'COM-' || v_ano || '-' || lpad(v_num::text, 4, '0')
   where id = p_id;
  if c.exige_ciencia then
    insert into public.leituras (conta_id, pessoa_id, comunicado_id, motivo, prazo)
    select c.conta_id, x, p_id, 'comunicado', c.prazo from app.publico_do_comunicado(p_id) x
    on conflict do nothing;
    get diagnostics v_n = row_count;
  end if;
  perform app.registrar('comunicado_publicar', 'comunicado', p_id, jsonb_build_object('leituras', v_n));
  return jsonb_build_object('codigo', 'COM-' || v_ano || '-' || lpad(v_num::text, 4, '0'), 'leituras', v_n);
end $$;

create function public.comunicado_retirar(p_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(length(trim(coalesce(p_motivo, ''))) >= 5, 'Informe o motivo (mínimo de 5 letras).');
  update public.comunicados set situacao = 'retirado', retirado_motivo = trim(p_motivo)
   where id = p_id and conta_id = app.conta() and situacao = 'publicado' and (autor_id = app.eu() or app.eh_diretoria());
  perform app.exigir(found, 'Só quem publicou ou a diretoria retira um comunicado publicado.');
  update public.leituras set situacao = 'dispensada', dispensa_motivo = 'Comunicado retirado' where comunicado_id = p_id and situacao = 'pendente';
  perform app.registrar('comunicado_retirar', 'comunicado', p_id, jsonb_build_object('motivo', p_motivo));
end $$;

create function public.comunicado_excluir(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.comunicados where id = p_id and conta_id = app.conta() and situacao = 'rascunho'
     and (autor_id = app.eu() or app.eh_diretoria());
  perform app.exigir(found, 'Só o rascunho pode ser excluído.');
end $$;

create function public.comunicado_visto(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.comunicado_visivel(p_id), 'Comunicado não encontrado.');
  insert into public.comunicado_vistos (comunicado_id, pessoa_id) values (p_id, app.eu()) on conflict do nothing;
end $$;

-- ───────────────────────────── leitura e ciência ─────────────────────────────

-- Abre (ou reabre) a leitura: o tempo mínimo conta a partir daqui, pela hora do servidor.
create function public.leitura_abrir(p_leitura uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l record; v_tempo int; v_paginas int; v_hash text; v_arquivo text;
begin
  select * into l from public.leituras where id = p_leitura and pessoa_id = app.eu();
  perform app.exigir(found, 'Leitura não encontrada.');
  perform app.exigir(l.situacao = 'pendente', 'Esta leitura já foi concluída.');
  update public.leituras set aberta_em = now() where id = p_leitura;
  if l.versao_id is not null then
    select tempo_minimo, paginas, hash, arquivo into v_tempo, v_paginas, v_hash, v_arquivo from public.documento_versoes where id = l.versao_id;
  else
    select app.tempo_leitura(array_length(regexp_split_to_array(trim(texto), '\s+'), 1), 1, ct.palavras_por_minuto), 1
      into v_tempo, v_paginas
      from public.comunicados c join public.contas ct on ct.id = c.conta_id where c.id = l.comunicado_id;
  end if;
  return jsonb_build_object('tempo_minimo', v_tempo, 'paginas', v_paginas, 'hash', v_hash, 'arquivo', v_arquivo);
end $$;

-- Registra a ciência. Confere no servidor: leitura aberta, tempo mínimo decorrido desde a abertura, tempo ativo
-- informado pela tela e todas as páginas vistas.
-- p: {segundos_ativos, paginas_vistas, dispositivo}
create function public.ciencia_registrar(p_leitura uuid, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare l record; v_tempo int; v_paginas int; v_hash text; v_ativos int := (p->>'segundos_ativos')::int;
        v_vistas int := (p->>'paginas_vistas')::int; v_funcoes text[];
begin
  select * into l from public.leituras where id = p_leitura and pessoa_id = app.eu() for update;
  perform app.exigir(found, 'Leitura não encontrada.');
  perform app.exigir(l.situacao = 'pendente', 'Esta leitura já foi concluída.');
  perform app.exigir(l.aberta_em is not null, 'Abra o documento antes de confirmar.');
  if l.versao_id is not null then
    select tempo_minimo, paginas, hash into v_tempo, v_paginas, v_hash from public.documento_versoes where id = l.versao_id;
  else
    select app.tempo_leitura(array_length(regexp_split_to_array(trim(texto), '\s+'), 1), 1, ct.palavras_por_minuto), 1
      into v_tempo, v_paginas
      from public.comunicados c join public.contas ct on ct.id = c.conta_id where c.id = l.comunicado_id;
  end if;
  perform app.exigir(v_vistas >= v_paginas, 'Leia até a última página antes de confirmar.');
  perform app.exigir(v_ativos >= v_tempo and now() - l.aberta_em >= make_interval(secs => v_tempo),
                     'O tempo mínimo de leitura ainda não foi cumprido.');
  select coalesce(array_agg(f.nome order by f.nome), '{}') into v_funcoes
    from public.pessoa_funcoes pf join public.funcoes f on f.id = pf.funcao_id where pf.pessoa_id = l.pessoa_id;
  insert into public.ciencias (conta_id, leitura_id, pessoa_id, versao_id, comunicado_id, hash, inicio, segundos_ativos,
                               paginas_vistas, dispositivo, funcoes)
  values (l.conta_id, l.id, l.pessoa_id, l.versao_id, l.comunicado_id, v_hash, l.aberta_em, v_ativos, v_vistas,
          left(p->>'dispositivo', 200), v_funcoes);
  update public.leituras set situacao = 'lida' where id = l.id;
  if l.comunicado_id is not null then
    insert into public.comunicado_vistos (comunicado_id, pessoa_id) values (l.comunicado_id, l.pessoa_id) on conflict do nothing;
  end if;
end $$;

create function public.leitura_dispensar(p_leitura uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.exigir(app.eh_diretoria(), 'Só a diretoria dispensa uma leitura obrigatória.');
  perform app.exigir(length(trim(coalesce(p_motivo, ''))) >= 5, 'Informe o motivo (mínimo de 5 letras).');
  update public.leituras set situacao = 'dispensada', dispensa_motivo = trim(p_motivo)
   where id = p_leitura and conta_id = app.conta() and situacao = 'pendente';
  perform app.exigir(found, 'Leitura pendente não encontrada.');
  perform app.registrar('leitura_dispensar', 'leitura', p_leitura, jsonb_build_object('motivo', p_motivo));
end $$;

-- ───────────────────────────── leituras para as telas ─────────────────────────────

-- Pendências da pessoa logada (tela Início, cartões nos outros sistemas e Ledgra IA).
create function public.minhas_pendencias() returns table (
  leitura_id uuid, tipo text, titulo text, codigo text, versao int, prazo date, atrasada boolean, documento_id uuid, comunicado_id uuid)
language sql stable security definer set search_path = '' as $$
  select l.id, case when l.versao_id is not null then 'documento' else 'comunicado' end,
         coalesce(d.titulo, c.titulo), coalesce(d.codigo, c.codigo), v.versao, l.prazo, l.prazo < app.hoje(), l.documento_id, l.comunicado_id
    from public.leituras l
    left join public.documentos d on d.id = l.documento_id
    left join public.documento_versoes v on v.id = l.versao_id
    left join public.comunicados c on c.id = l.comunicado_id
   where l.pessoa_id = (select app.eu()) and l.situacao = 'pendente'
   order by l.prazo, 3
$$;

-- Painel de leitura (gestor: o próprio setor; diretoria: tudo). Uma linha por pessoa × leitura.
create function public.painel_leituras(p_documento uuid default null, p_comunicado uuid default null) returns table (
  leitura_id uuid, pessoa text, setor text, item text, codigo text, versao int, prazo date, situacao text,
  lida_em timestamptz, segundos_ativos int, atrasada boolean)
language sql stable security definer set search_path = '' as $$
  select l.id, pe.nome, s.nome, coalesce(d.titulo, c.titulo), coalesce(d.codigo, c.codigo), v.versao, l.prazo,
         l.situacao, ci.fim, ci.segundos_ativos, l.situacao = 'pendente' and l.prazo < app.hoje()
    from public.leituras l
    join public.pessoas pe on pe.id = l.pessoa_id
    left join public.setores s on s.id = pe.setor_id
    left join public.documentos d on d.id = l.documento_id
    left join public.documento_versoes v on v.id = l.versao_id
    left join public.comunicados c on c.id = l.comunicado_id
    left join public.ciencias ci on ci.leitura_id = l.id
   where l.conta_id = (select app.conta())
     and ((select app.eh_diretoria()) or ((select app.papel()) = 'gestor' and pe.setor_id = (select app.meu_setor())))
     and (p_documento is null or l.documento_id = p_documento)
     and (p_comunicado is null or l.comunicado_id = p_comunicado)
   order by l.prazo, pe.nome
$$;

-- Quem sou eu (moldura da tela).
create function public.minha_sessao() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when p.id is null then null else jsonb_build_object(
    'pessoa_id', p.id, 'nome', p.nome, 'email', p.email, 'papel', p.papel, 'setor_id', p.setor_id,
    'setor', s.nome, 'conta_id', c.id, 'conta', c.nome, 'biblioteca_completa', p.biblioteca_completa,
    'funcoes', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'nome', f.nome)), '[]')
                  from public.pessoa_funcoes pf join public.funcoes f on f.id = pf.funcao_id where pf.pessoa_id = p.id),
    'contas', (select coalesce(jsonb_agg(jsonb_build_object('id', c2.id, 'nome', c2.nome)), '[]')
                 from public.pessoas p2 join public.contas c2 on c2.id = p2.conta_id
                where p2.user_id = auth.uid() and p2.ativa)) end
    from (select 1) x
    left join public.pessoas p on p.id = (select app.eu())
    left join public.setores s on s.id = p.setor_id
    left join public.contas c on c.id = p.conta_id
$$;

-- Cargos que chegaram dos sistemas de origem e ainda não têm função (tela De-para).
create function public.cargos_sem_funcao() returns table (cargo text, pessoas bigint)
language sql stable security definer set search_path = '' as $$
  select app.chave_texto(p.cargo_texto), count(*)
    from public.pessoas p
   where p.conta_id = (select app.conta()) and (select app.eh_admin()) and p.ativa and app.chave_texto(p.cargo_texto) is not null
     and not exists (select 1 from public.cargo_funcoes cf where cf.conta_id = p.conta_id and cf.cargo = app.chave_texto(p.cargo_texto))
   group by 1 order by 1
$$;

-- ───────────────────────────── arquivos (bucket privado "documentos") ─────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documentos', 'documentos', false, 52428800, array['application/pdf']);

-- Ler: o arquivo de uma versão que a pessoa enxerga. Enviar: na pasta de um documento do setor que ela gere.
create function app.arquivo_legivel(p_nome text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.documento_versoes v where v.arquivo = p_nome and (select app.doc_visivel(v.documento_id)))
$$;
create function app.arquivo_gravavel(p_nome text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.documentos d
                  where d.conta_id = (select app.conta()) and p_nome like d.conta_id || '/documentos/%/' || d.codigo || '/%.pdf'
                    and (select app.gere_setor(d.setor_id)) and d.situacao <> 'obsoleto')
     and not exists (select 1 from public.documento_versoes v where v.arquivo = p_nome)
$$;
create policy documentos_ler_arquivo on storage.objects for select to authenticated
  using (bucket_id = 'documentos' and (select app.arquivo_legivel(name)));
create policy documentos_enviar_arquivo on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos' and (select app.arquivo_gravavel(name)));

-- ───────────────────────────── permissões de execução ─────────────────────────────

revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.conta(), app.eu(), app.papel(), app.eh_admin(), app.eh_diretoria(), app.meu_setor(),
  app.minhas_funcoes(), app.gere_setor(uuid), app.doc_visivel(uuid), app.comunicado_visivel(uuid),
  app.arquivo_legivel(text), app.arquivo_gravavel(text), app.hoje(), app.chave_texto(text) to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.primeiro_acesso_reivindicar(), public.conta_vincular(text, text),
  public.sistema_chave_salvar(text, text), public.setor_salvar(jsonb), public.setor_ativar(uuid, boolean, text),
  public.funcao_salvar(jsonb), public.funcao_ativar(uuid, boolean, text), public.cargo_funcao_definir(text, uuid),
  public.pessoa_ajustar(uuid, jsonb), public.conta_trocar(uuid), public.documento_salvar(jsonb),
  public.documento_versao_caminho(uuid, text), public.documento_versao_publicar(uuid, jsonb),
  public.documento_situacao(uuid, text, text), public.matriz_definir(uuid, uuid, text), public.comunicado_salvar(jsonb),
  public.comunicado_publicar(uuid), public.comunicado_retirar(uuid, text), public.comunicado_excluir(uuid),
  public.comunicado_visto(uuid), public.leitura_abrir(uuid), public.ciencia_registrar(uuid, jsonb),
  public.leitura_dispensar(uuid, text), public.minhas_pendencias(), public.painel_leituras(uuid, uuid),
  public.minha_sessao(), public.cargos_sem_funcao() to authenticated;
-- só o servidor (chave de serviço)
grant execute on function public.entrada_registrar(jsonb), public.pessoa_desligar(text, text, text) to service_role;
