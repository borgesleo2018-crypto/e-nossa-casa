-- Correção das permissões (RLS) para criar a casa
-- Rode este arquivo no Supabase: SQL Editor > New query > cole tudo > Run
-- Ele NÃO apaga dados, só ajusta as políticas de permissão.

-- 1) Qualquer usuário logado pode criar uma casa da qual ele é o dono
drop policy if exists homes_insert on public.homes;
create policy homes_insert on public.homes
  for insert with check (auth.uid() is not null and owner_id = auth.uid());

-- 2) O dono pode se colocar como membro (admin) da própria casa
drop policy if exists members_insert on public.home_members;
create policy members_insert on public.home_members
  for insert with check (user_id = auth.uid() or public.is_admin(home_id));

-- 3) O dono pode criar as recompensas iniciais mesmo antes de o membro aparecer
drop policy if exists member_insert_rewards on public.rewards;
create policy member_insert_rewards on public.rewards
  for insert with check (
    public.is_member(home_id)
    or exists (select 1 from public.homes h where h.id = home_id and h.owner_id = auth.uid())
  );

-- 4) O dono pode criar as categorias de despesa iniciais
drop policy if exists member_insert_expense_categories on public.expense_categories;
create policy member_insert_expense_categories on public.expense_categories
  for insert with check (
    public.is_member(home_id)
    or exists (select 1 from public.homes h where h.id = home_id and h.owner_id = auth.uid())
  );

-- 5) O dono pode registrar a auditoria da criação da casa
drop policy if exists member_insert_audit_logs on public.audit_logs;
create policy member_insert_audit_logs on public.audit_logs
  for insert with check (
    public.is_member(home_id)
    or exists (select 1 from public.homes h where h.id = home_id and h.owner_id = auth.uid())
  );
