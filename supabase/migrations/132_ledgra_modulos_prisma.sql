-- =====================================================================================================
--  132 · Ledgra Prisma em "Módulos do Ledgra" (01/12/2026; o botão faltava, achado do roteiro de teste)
--
--  1  'prisma' entra na lista de módulos (check de hub_ledgra_acessos e app.ledgra_modulos_lista). O administrador
--     marca quem abre em Pessoas e acessos; ninguém ganha o Prisma sozinho (administrador já vê todos).
--  2  No Ledgra a entrada do Prisma só abre para a equipe MDC (migração 20262402 do Ledgra).
-- =====================================================================================================

alter table public.hub_ledgra_acessos drop constraint if exists hub_ledgra_acessos_modulo_check;
alter table public.hub_ledgra_acessos add constraint hub_ledgra_acessos_modulo_check
  check (modulo in ('xml', 'auditor', 'legislacao', 'varredura', 'raiox', 'entrega', 'integracoes', 'cofre', 'prisma'));

create or replace function app.ledgra_modulos_lista()
returns text[] language sql immutable set search_path = '' as $$
  select array['xml', 'auditor', 'legislacao', 'varredura', 'raiox', 'entrega', 'integracoes', 'cofre', 'prisma']
$$;
revoke all on function app.ledgra_modulos_lista() from public, anon, authenticated;
