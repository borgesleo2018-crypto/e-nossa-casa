-- Correção final das permissões do banco
-- Rode no Supabase: SQL Editor > New query > cole tudo > Run
-- NÃO apaga dados. Só libera o acesso às tabelas para usuários logados.
-- Sem isso, o Supabase bloqueia TUDO com "permission denied for table ...",
-- mesmo com as políticas RLS certas.

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;

-- Garante que tabelas criadas no futuro também tenham permissão
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
