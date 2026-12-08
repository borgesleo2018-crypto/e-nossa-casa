-- É Nossa Casa — schema completo (PostgreSQL / Supabase)
-- Rodar em: Supabase Dashboard > SQL Editor > New query > colar e Run.
-- Ordem: extensões, tabelas, índices, RLS, funções, seed.
create extension if not exists "pgcrypto";

-- ============ CORE ============
create table if not exists public.homes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  invite_code text unique,
  created_at timestamptz not null default now()
);
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.home_members (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'morador' check (role in ('admin','morador')),
  points integer not null default 0,
  created_at timestamptz not null default now(),
  unique (home_id, user_id)
);
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  email text not null,
  code text not null unique,
  role text not null default 'morador' check (role in ('admin','morador')),
  status text not null default 'pending' check (status in ('pending','accepted','expired','email_sent','failed')),
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid references auth.users(id),
  action text not null,
  details text,
  created_at timestamptz not null default now()
);

-- ============ TAREFAS / GAMIFICAÇÃO ============
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  description text,
  points integer not null default 10 check (points >= 0),
  frequency text not null default 'semanal' check (frequency in ('diaria','semanal','mensal','unica')),
  category text,
  due_date date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  unique (task_id, user_id)
);
create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  home_id uuid not null references public.homes(id) on delete cascade,
  points_earned integer not null default 0,
  completed_at timestamptz not null default now()
);
create table if not exists public.points_transactions (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  description text,
  cost integer not null check (cost > 0),
  icon text,
  created_at timestamptz not null default now()
);
create table if not exists public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.rewards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  home_id uuid not null references public.homes(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============ COMPRAS / DESEJOS ============
create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null default 'Lista da casa',
  created_at timestamptz not null default now()
);
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  list_id uuid references public.shopping_lists(id) on delete set null,
  name text not null,
  category text not null default 'Outros',
  quantity integer not null default 1 check (quantity > 0),
  bought boolean not null default false,
  added_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null default 'Lista de desejos',
  created_at timestamptz not null default now()
);
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  wishlist_id uuid references public.wishlists(id) on delete set null,
  title text not null,
  priority text not null default 'media' check (priority in ('baixa','media','alta')),
  price numeric(12,2),
  link text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- ============ PETS ============
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null,
  species text not null,
  breed text,
  birth_date date,
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.pet_care_records (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  home_id uuid not null references public.homes(id) on delete cascade,
  type text not null,
  notes text,
  done_at timestamptz not null default now()
);
create table if not exists public.pet_reminders (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  remind_at timestamptz not null,
  done boolean not null default false
);

-- ============ FINANCEIRO / AGENDA / MURAL ============
create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null,
  color text
);
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null check (amount > 0),
  category_id uuid references public.expense_categories(id) on delete set null,
  paid_by uuid references auth.users(id),
  paid_at date not null default current_date,
  created_at timestamptz not null default now()
);
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  description text,
  created_by uuid references auth.users(id)
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null,
  body text not null,
  pinned boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid references auth.users(id),
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text,
  auth text,
  created_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

-- ============ FEED / CHAT ============
create table if not exists public.feed_posts (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  text text,
  image_url text,
  created_at timestamptz not null default now(),
  check (text is not null or image_url is not null)
);
create table if not exists public.feed_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feed_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);
create table if not exists public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feed_posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  text text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  text text not null,
  created_at timestamptz not null default now()
);

-- ============ ÍNDICES ============
create index if not exists idx_members_home on public.home_members(home_id);
create index if not exists idx_members_user on public.home_members(user_id);
create index if not exists idx_tasks_home on public.tasks(home_id);
create index if not exists idx_completions_home on public.task_completions(home_id);
create index if not exists idx_points_home_user on public.points_transactions(home_id, user_id);
create index if not exists idx_shopping_home on public.shopping_items(home_id, bought);
create index if not exists idx_wishlist_home on public.wishlist_items(home_id);
create index if not exists idx_pets_home on public.pets(home_id);
create index if not exists idx_expenses_home on public.expenses(home_id, paid_at);
create index if not exists idx_events_home on public.calendar_events(home_id, starts_at);
create index if not exists idx_feed_home on public.feed_posts(home_id, created_at desc);
create index if not exists idx_chat_home on public.chat_messages(home_id, created_at);
create index if not exists idx_notif_home_user on public.notifications(home_id, user_id, read);

-- ============ RLS (isolamento por casa) ============
alter table public.homes enable row level security;
alter table public.profiles enable row level security;
alter table public.home_members enable row level security;
alter table public.invitations enable row level security;
alter table public.audit_logs enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_completions enable row level security;
alter table public.points_transactions enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_redemptions enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.pets enable row level security;
alter table public.pet_care_records enable row level security;
alter table public.pet_reminders enable row level security;
alter table public.expense_categories enable row level security;
alter table public.expenses enable row level security;
alter table public.calendar_events enable row level security;
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.feed_posts enable row level security;
alter table public.feed_likes enable row level security;
alter table public.feed_comments enable row level security;
alter table public.chat_messages enable row level security;

-- Helper: o usuário é membro da casa?
create or replace function public.is_member(p_home uuid)
returns boolean language sql stable security definer as $$
  select exists (select 1 from public.home_members where home_id = p_home and user_id = auth.uid());
$$;
create or replace function public.is_admin(p_home uuid)
returns boolean language sql stable security definer as $$
  select exists (select 1 from public.home_members where home_id = p_home and user_id = auth.uid() and role = 'admin');
$$;

-- Políticas genéricas: leitura/escrita apenas para membros da casa.
-- (Geradas para todas as tabelas com home_id; homes/members têm regras próprias abaixo.)
do $$
declare t text;
begin
  for t in select unnest(array[
    'tasks','task_completions','points_transactions','rewards','reward_redemptions',
    'shopping_lists','shopping_items','wishlists','wishlist_items','pets','pet_care_records','pet_reminders',
    'expense_categories','expenses','calendar_events','announcements','notifications','feed_posts','chat_messages','audit_logs'
  ]) loop
    execute format('drop policy if exists %I on public.%I', 'member_select_'||t, t);
    execute format('create policy %I on public.%I for select using (public.is_member(home_id))', 'member_select_'||t, t);
    execute format('drop policy if exists %I on public.%I', 'member_insert_'||t, t);
    execute format('create policy %I on public.%I for insert with check (public.is_member(home_id))', 'member_insert_'||t, t);
    execute format('drop policy if exists %I on public.%I', 'member_update_'||t, t);
    execute format('create policy %I on public.%I for update using (public.is_member(home_id)) with check (public.is_member(home_id))', 'member_update_'||t, t);
    execute format('drop policy if exists %I on public.%I', 'member_delete_'||t, t);
    execute format('create policy %I on public.%I for delete using (public.is_member(home_id))', 'member_delete_'||t, t);
  end loop;
end $$;

-- homes: dono ou membro vê; só o dono cria/atualiza
drop policy if exists homes_select on public.homes;
create policy homes_select on public.homes for select using (owner_id = auth.uid() or public.is_member(id));
drop policy if exists homes_insert on public.homes;
create policy homes_insert on public.homes for insert with check (owner_id = auth.uid());
drop policy if exists homes_update on public.homes;
create policy homes_update on public.homes for update using (owner_id = auth.uid());
-- home_members: membros veem os colegas; só admin insere/remove
drop policy if exists members_select on public.home_members;
create policy members_select on public.home_members for select using (user_id = auth.uid() or public.is_member(home_id));
drop policy if exists members_insert on public.home_members;
create policy members_insert on public.home_members for insert with check (public.is_admin(home_id) or user_id = auth.uid());
drop policy if exists members_update on public.home_members;
create policy members_update on public.home_members for update using (public.is_admin(home_id));
drop policy if exists members_delete on public.home_members;
create policy members_delete on public.home_members for delete using (public.is_admin(home_id));
-- profiles: cada um vê/edita o próprio; membros da mesma casa veem os colegas via members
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
drop policy if exists profiles_upsert on public.profiles;
create policy profiles_upsert on public.profiles for insert with check (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update using (id = auth.uid());
-- invitations: só admin da casa
drop policy if exists inv_select on public.invitations;
create policy inv_select on public.invitations for select using (public.is_admin(home_id));
drop policy if exists inv_insert on public.invitations;
create policy inv_insert on public.invitations for insert with check (public.is_admin(home_id));
drop policy if exists inv_update on public.invitations;
create policy inv_update on public.invitations for update using (public.is_admin(home_id));
drop policy if exists inv_delete on public.invitations;
create policy inv_delete on public.invitations for delete using (public.is_admin(home_id));
-- feed_likes / feed_comments: via post da casa
drop policy if exists likes_all on public.feed_likes;
create policy likes_all on public.feed_likes for all using (
  exists (select 1 from public.feed_posts p where p.id = post_id and public.is_member(p.home_id)));
drop policy if exists comments_all on public.feed_comments;
create policy comments_all on public.feed_comments for all using (
  exists (select 1 from public.feed_posts p where p.id = post_id and public.is_member(p.home_id)));
-- push_subscriptions: só o próprio usuário
drop policy if exists push_all on public.push_subscriptions;
create policy push_all on public.push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============ FUNÇÕES DE NEGÓCIO ============
-- Concluir tarefa: registra conclusão, soma pontos ao membro e grava transação + auditoria.
-- Chamar via RPC do cliente (ou server action). Integridade em transação única.
create or replace function public.complete_task(p_task uuid, p_user uuid)
returns integer language plpgsql security definer as $$
declare v_home uuid; v_points integer;
begin
  select home_id, points into v_home, v_points from public.tasks where id = p_task;
  if v_home is null then raise exception 'Tarefa não encontrada'; end if;
  if not public.is_member(v_home) then raise exception 'Sem acesso a esta casa'; end if;
  insert into public.task_completions (task_id, user_id, home_id, points_earned) values (p_task, p_user, v_home, v_points);
  update public.home_members set points = points + v_points where home_id = v_home and user_id = p_user;
  insert into public.points_transactions (home_id, user_id, amount, reason) values (v_home, p_user, v_points, 'Tarefa concluída');
  insert into public.audit_logs (home_id, user_id, action, details) values (v_home, p_user, 'task_completed', p_task::text);
  return v_points;
end $$;

-- Resgatar recompensa: debita pontos com verificação de saldo (evita saldo negativo).
create or replace function public.redeem_reward(p_reward uuid, p_user uuid)
returns boolean language plpgsql security definer as $$
declare v_home uuid; v_cost integer; v_points integer;
begin
  select home_id, cost into v_home, v_cost from public.rewards where id = p_reward;
  if v_home is null then raise exception 'Recompensa não encontrada'; end if;
  select points into v_points from public.home_members where home_id = v_home and user_id = p_user;
  if v_points is null or v_points < v_cost then raise exception 'Pontos insuficientes'; end if;
  update public.home_members set points = points - v_cost where home_id = v_home and user_id = p_user;
  insert into public.reward_redemptions (reward_id, user_id, home_id) values (p_reward, p_user, v_home);
  insert into public.points_transactions (home_id, user_id, amount, reason) values (v_home, p_user, -v_cost, 'Resgate de recompensa');
  insert into public.audit_logs (home_id, user_id, action, details) values (v_home, p_user, 'reward_redeemed', p_reward::text);
  return true;
end $$;

-- ============ STORAGE (fotos do feed) ============
insert into storage.buckets (id, name, public) values ('feed-photos', 'feed-photos', true)
on conflict (id) do nothing;
drop policy if exists feed_photos_read on storage.objects;
create policy feed_photos_read on storage.objects for select using (bucket_id = 'feed-photos');
drop policy if exists feed_photos_upload on storage.objects;
create policy feed_photos_upload on storage.objects for insert with check (bucket_id = 'feed-photos' and auth.role() = 'authenticated');
drop policy if exists feed_photos_delete on storage.objects;
create policy feed_photos_delete on storage.objects for delete using (bucket_id = 'feed-photos' and auth.role() = 'authenticated');

-- ============ SEED (recompensas iniciais — rodar após criar a primeira casa) ============
-- Exemplo: substitua 'SUA-CASA-UUID' pelo id da casa criada no app.
-- insert into public.rewards (home_id, title, description, cost, icon) values
--   ('SUA-CASA-UUID', 'Noite de cinema', 'Escolha o filme e a pipoca é por conta da casa', 100, '🎬'),
--   ('SUA-CASA-UUID', 'Dia sem louça', 'Um dia livre da louça', 150, '🍽️'),
--   ('SUA-CASA-UUID', 'Escolher o jantar', 'Escolha o jantar da sexta-feira', 80, '🍕'),
--   ('SUA-CASA-UUID', 'Folga da faxina', 'Pule uma tarefa da semana', 200, '🧹');
-- Categorias de despesa padrão:
-- insert into public.expense_categories (home_id, name, color) values
--   ('SUA-CASA-UUID','Mercado','#FF385C'),('SUA-CASA-UUID','Contas','#6366F1'),
--   ('SUA-CASA-UUID','Lazer','#F59E0B'),('SUA-CASA-UUID','Pets','#10B981'),('SUA-CASA-UUID','Outros','#6B7280');

-- ============ GRANTS (permissão de acesso às tabelas) ============
-- Sem isto, o Postgres bloqueia o acesso com "permission denied"
-- mesmo com as políticas RLS corretas. As tabelas criadas por SQL
-- não recebem permissão automática para anon/authenticated/service_role.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
