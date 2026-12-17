-- Simula o mínimo do Supabase (auth, storage, papéis) para testar as migrações do Ledgra Conecta num Postgres comum (PGlite).
-- Usado só por supabase/testes/rodar.mjs; nunca vai para o banco real.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;  -- como no Supabase: a chave de serviço ignora a RLS
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, raw_user_meta_data jsonb default '{}', email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create function auth.role() returns text language sql stable as $$
  select nullif(current_setting('request.jwt.claim.role', true), '')
$$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
create publication supabase_realtime;
-- privilégios padrão do Supabase (a segurança fica na RLS)
grant usage on schema public, auth, storage to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
grant all on storage.objects to anon, authenticated;
grant select on storage.buckets to anon, authenticated;
grant select on auth.users to authenticated;
-- cofre (Supabase Vault) simplificado
create schema vault;
create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique, secret text, description text default '');
create view vault.decrypted_secrets as select id, name, secret as decrypted_secret, description from vault.secrets;
create function vault.create_secret(new_secret text, new_name text default null, new_description text default '') returns uuid language sql as $$
  insert into vault.secrets (name, secret, description) values (new_name, new_secret, new_description) returning id
$$;
create function vault.update_secret(secret_id uuid, new_secret text default null, new_name text default null, new_description text default null) returns void language sql as $$
  update vault.secrets set secret = coalesce(new_secret, secret) where id = secret_id
$$;

-- pgcrypto do Supabase (schema extensions): no teste, um hash simples que respeita crypt(senha, hash) = hash
create schema if not exists extensions;
create or replace function extensions.gen_salt(text) returns text language sql immutable as $$ select '$stub$' $$;
create or replace function extensions.crypt(text, text) returns text language sql immutable as $$ select '$stub$' || md5($1) $$;
grant usage on schema extensions to public;
