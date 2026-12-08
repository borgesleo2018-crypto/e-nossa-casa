-- Corrige a visibilidade de nome e foto de perfil entre moradores da mesma casa.
--
-- O problema: a política profiles_select só deixava cada usuário ver o PRÓPRIO
-- perfil (id = auth.uid()). Quando o app buscava o perfil dos outros moradores
-- para mostrar nome e foto em Moradores/Ranking, o banco bloqueava e devolvia
-- vazio — por isso todo mundo aparecia só como "Morador", sem foto.
--
-- Depois desta correção, moradores da mesma casa passam a ver o perfil uns
-- dos outros (nome e foto). Ninguém de fora da casa vê nada.
--
-- Como aplicar: Supabase → SQL Editor → New query → cola este arquivo → Run.
-- Não apaga nenhum dado.

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (
  id = auth.uid()
  or exists (
    select 1
    from public.home_members hm1
    join public.home_members hm2 on hm1.home_id = hm2.home_id
    where hm1.user_id = auth.uid()
      and hm2.user_id = profiles.id
  )
);
