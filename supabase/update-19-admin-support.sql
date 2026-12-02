-- =====================================================================
-- Ярмарка: обновление базы №19 — администрация и поддержка
--   1) администраторы: список в таблице admins; только они могут удалять
--      чужие объявления, отзывы и аккаунты и разбирать жалобы
--   2) журнал действий администрации (кто, что и почему удалил)
--   3) чат с поддержкой: посетитель пишет (можно без входа), администратор
--      отвечает в своём кабинете
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно. Объявления, профили, отзывы и заказы он не трогает.
--
-- КАК НАЗНАЧИТЬ ПЕРВОГО АДМИНИСТРАТОРА (один раз, после регистрации на сайте):
--   insert into public.admins (user_id)
--   select id from public.profiles where nickname = 'ваш_ник'
--   on conflict do nothing;
-- Остальных администраторов первый назначает уже на сайте (кабинет администратора → «Люди»).
-- =====================================================================

-- ---------- 1. Администраторы ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  added_by uuid references auth.users (id) on delete set null
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant all on public.admins to service_role;

-- Сайт спрашивает «я администратор?», чтобы показать кабинет. Про других функция ничего не сообщает.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ---------- 2. Журнал действий ----------
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  admin_id uuid references auth.users (id) on delete set null,
  action text not null,
  target text not null default '',
  note text not null default ''
);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;
grant all on public.admin_log to service_role;

-- Общая проверка для всех функций администрации
create or replace function public.admin_guard()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or not exists (select 1 from public.admins where user_id = me) then
    raise exception 'Это действие доступно только администрации сайта.' using errcode = '42501';
  end if;
  return me;
end $$;
revoke all on function public.admin_guard() from public, anon;
grant execute on function public.admin_guard() to authenticated, service_role;

-- ---------- 3. Жалобы ----------
alter table public.reports add column if not exists closed_at timestamptz;
alter table public.reports add column if not exists closed_by uuid references auth.users (id) on delete set null;
create index if not exists reports_open_idx on public.reports (created_at desc) where closed_at is null;

create or replace function public.admin_reports(p_open boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) from (
    select rp.id, rp.created_at, rp.reason, rp.closed_at, rp.listing_id, l.title, l.photos[1] as photo, l.user_id, p.nickname,
      (select count(*) from public.reports x where x.listing_id = rp.listing_id and x.closed_at is null) as open_count
    from public.reports rp
    join public.listings l on l.id = rp.listing_id
    left join public.profiles p on p.id = l.user_id
    where (rp.closed_at is null) = coalesce(p_open, true)
    order by rp.created_at desc limit 200) r);
end $$;

-- Закрыть жалобу (p_all — заодно все открытые жалобы на то же объявление)
create or replace function public.admin_close_report(p_id bigint, p_all boolean default false)
returns integer language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard(); n integer;
begin
  update public.reports set closed_at = now(), closed_by = me
  where closed_at is null and (id = p_id or (coalesce(p_all, false) and listing_id = (select listing_id from public.reports where id = p_id)));
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------- 4. Удаление объявлений, отзывов и аккаунтов ----------
-- Функции возвращают пути файлов с фото: сайт после этого удаляет их из хранилища.
create or replace function public.admin_delete_listing(p_id bigint, p_reason text default '')
returns text[] language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard(); l record;
begin
  select id, title, photos, user_id into l from public.listings where id = p_id;
  if not found then
    raise exception 'Объявление не найдено.' using errcode = 'P0001';
  end if;
  delete from public.listings where id = p_id;
  insert into public.admin_log (admin_id, action, target, note)
  values (me, 'delete_listing', 'объявление ' || l.id || ' «' || l.title || '», продавец ' || l.user_id, left(btrim(coalesce(p_reason, '')), 300));
  return l.photos;
end $$;

create or replace function public.admin_delete_review(p_id bigint, p_reason text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard(); r record;
begin
  select id, target_id, rating, left(text, 120) as body into r from public.reviews where id = p_id;
  if not found then
    raise exception 'Отзыв не найден.' using errcode = 'P0001';
  end if;
  delete from public.reviews where id = p_id;
  insert into public.admin_log (admin_id, action, target, note)
  values (me, 'delete_review', 'отзыв ' || r.id || ' о ' || r.target_id || ' (' || r.rating || '★): ' || r.body, left(btrim(coalesce(p_reason, '')), 300));
end $$;

-- Удаление аккаунта целиком: профиль, объявления, отзывы, заказы продавца. Себя и другого администратора удалить нельзя.
create or replace function public.admin_delete_user(p_user uuid, p_reason text default '')
returns text[] language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard(); p record; files text[];
begin
  if p_user = me then
    raise exception 'Свой аккаунт удаляют в кабинете, вкладка «Вход и безопасность».' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.admins where user_id = p_user) then
    raise exception 'Сначала снимите с этого человека права администратора.' using errcode = 'P0001';
  end if;
  select id, nickname, avatar into p from public.profiles where id = p_user;
  if not found then
    raise exception 'Пользователь не найден.' using errcode = 'P0001';
  end if;
  select coalesce(array_agg(ph), '{}') into files
  from (select unnest(photos) as ph from public.listings where user_id = p_user) x;
  if p.avatar is not null and p.avatar !~ '^https:' then
    files := files || p.avatar;
  end if;
  delete from auth.users where id = p_user;
  insert into public.admin_log (admin_id, action, target, note)
  values (me, 'delete_user', 'аккаунт ' || p_user || ' @' || coalesce(p.nickname, ''), left(btrim(coalesce(p_reason, '')), 300));
  return files;
end $$;

-- Поиск людей для кабинета администратора
create or replace function public.admin_users(p_q text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare q text := '%' || replace(replace(replace(btrim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) from (
    select p.id, p.nickname, p.display_name, p.company_name, p.account_type, p.avatar, p.created_at,
      (select count(*) from public.listings l where l.user_id = p.id) as listings,
      (select count(*) from public.reports rp join public.listings l on l.id = rp.listing_id where l.user_id = p.id and rp.closed_at is null) as reports,
      exists (select 1 from public.admins a where a.user_id = p.id) as is_admin
    from public.profiles p
    where p.nickname ilike q or p.display_name ilike q or coalesce(p.company_name, '') ilike q
    order by p.created_at desc limit 50) r);
end $$;

-- Последние отзывы (или поиск по тексту и нику) — чтобы убрать оскорбления и накрутку
create or replace function public.admin_reviews(p_q text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare q text := '%' || replace(replace(replace(btrim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) from (
    select rv.id, rv.created_at, rv.role, rv.rating, rv.text, rv.guest_name,
      a.nickname as author, t.nickname as target, coalesce(nullif(t.company_name, ''), t.display_name, t.nickname) as target_name
    from public.reviews rv
    left join public.profiles a on a.id = rv.author_id
    left join public.profiles t on t.id = rv.target_id
    where coalesce(rv.text, '') ilike q or coalesce(rv.guest_name, '') ilike q or coalesce(a.nickname, '') ilike q or coalesce(t.nickname, '') ilike q
    order by rv.created_at desc limit 100) r);
end $$;

-- Назначить или снять администратора. Себя снять нельзя — чтобы сайт не остался без администрации.
create or replace function public.admin_set_admin(p_user uuid, p_on boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard();
begin
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'Пользователь не найден.' using errcode = 'P0001';
  end if;
  if coalesce(p_on, false) then
    insert into public.admins (user_id, added_by) values (p_user, me) on conflict (user_id) do nothing;
  else
    if p_user = me then
      raise exception 'Снять права с самого себя нельзя. Попросите другого администратора.' using errcode = 'P0001';
    end if;
    delete from public.admins where user_id = p_user;
  end if;
  insert into public.admin_log (admin_id, action, target)
  values (me, case when coalesce(p_on, false) then 'grant_admin' else 'revoke_admin' end, 'аккаунт ' || p_user);
  return coalesce(p_on, false);
end $$;

create or replace function public.admin_log_list()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.id desc), '[]'::jsonb) from (
    select g.id, g.created_at, g.action, g.target, g.note, p.nickname as admin
    from public.admin_log g left join public.profiles p on p.id = g.admin_id
    order by g.id desc limit 100) r);
end $$;

-- ---------- 5. Чат с поддержкой ----------
-- Одна переписка на человека. У вошедшего она привязана к аккаунту; у гостя её номер (длинный случайный
-- код) хранится в его браузере и служит ключом: кто знает код, тот и читает переписку.
create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid unique references auth.users (id) on delete cascade,
  guest_name text not null default '' check (char_length(guest_name) <= 40),
  status text not null default 'open' check (status in ('open', 'closed')),
  unread_admin integer not null default 0,
  unread_user integer not null default 0
);
create table if not exists public.support_messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.support_threads (id) on delete cascade,
  created_at timestamptz not null default now(),
  from_admin boolean not null default false,
  admin_id uuid references auth.users (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000)
);
create index if not exists support_messages_thread_idx on public.support_messages (thread_id, id);
create index if not exists support_threads_updated_idx on public.support_threads (updated_at desc);
create index if not exists support_threads_guest_idx on public.support_threads (created_at) where user_id is null;
alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;
-- Напрямую таблицы никто не читает и не пишет: только функции ниже.
revoke all on public.support_threads, public.support_messages from anon, authenticated;
grant all on public.support_threads, public.support_messages to service_role;

-- Чья это переписка: у вошедшего — по аккаунту, у гостя — по коду из браузера
create or replace function public.support_my_thread(p_thread uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select case when (select auth.uid()) is not null
    then (select id from public.support_threads where user_id = (select auth.uid()))
    else (select id from public.support_threads where id = p_thread and user_id is null) end;
$$;
revoke all on function public.support_my_thread(uuid) from public, anon, authenticated;

create or replace function public.support_send(p_body text, p_thread uuid default null, p_name text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  t uuid := public.support_my_thread(p_thread);
  body text := btrim(coalesce(p_body, ''));
begin
  if char_length(body) not between 1 and 2000 then
    raise exception 'Сообщение — от 1 до 2000 знаков.' using errcode = 'P0001';
  end if;
  if t is null then
    if me is not null then
      insert into public.support_threads (user_id) values (me)
      on conflict (user_id) do update set updated_at = now() returning id into t;
    else
      if (select count(*) from public.support_threads where user_id is null and created_at > now() - interval '1 hour') >= 30 then
        raise exception 'Сейчас в поддержку пишут слишком многие. Попробуйте позже или войдите в аккаунт.' using errcode = 'P0001';
      end if;
      insert into public.support_threads (guest_name) values (left(btrim(coalesce(p_name, '')), 40)) returning id into t;
    end if;
  end if;
  if (select count(*) from public.support_messages
      where thread_id = t and not from_admin and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Слишком много сообщений подряд. Подождите несколько минут.' using errcode = 'P0001';
  end if;
  insert into public.support_messages (thread_id, body) values (t, body);
  update public.support_threads set updated_at = now(), status = 'open', unread_admin = unread_admin + 1 where id = t;
  return t;
end $$;

-- Переписка посетителя; заодно отмечает ответы прочитанными
create or replace function public.support_read(p_thread uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare t uuid := public.support_my_thread(p_thread); res jsonb;
begin
  if t is null then
    return jsonb_build_object('thread', null, 'messages', '[]'::jsonb);
  end if;
  update public.support_threads set unread_user = 0 where id = t and unread_user > 0;
  select jsonb_build_object('thread', t, 'status', (select status from public.support_threads where id = t),
    'messages', coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'at', m.created_at, 'admin', m.from_admin, 'body', m.body) order by m.id), '[]'::jsonb))
  into res
  from (select id, created_at, from_admin, body from public.support_messages where thread_id = t order by id desc limit 200) m;
  return res;
end $$;

-- Сколько ответов поддержки ещё не прочитано (для значка)
create or replace function public.support_unread(p_thread uuid default null)
returns integer language sql stable security definer set search_path = '' as $$
  select coalesce((select unread_user from public.support_threads where id = public.support_my_thread(p_thread)), 0);
$$;

-- Администрация: список переписок, чтение, ответ, закрытие
create or replace function public.support_admin_threads(p_open boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.updated_at desc), '[]'::jsonb) from (
    select t.id, t.updated_at, t.status, t.unread_admin, t.user_id, p.nickname,
      case when t.user_id is null then nullif(t.guest_name, '') else coalesce(p.display_name, p.nickname) end as name,
      (select left(m.body, 140) from public.support_messages m where m.thread_id = t.id order by m.id desc limit 1) as last
    from public.support_threads t left join public.profiles p on p.id = t.user_id
    where (t.status = 'open') = coalesce(p_open, true)
    order by t.updated_at desc limit 100) r);
end $$;

create or replace function public.support_admin_read(p_thread uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  update public.support_threads set unread_admin = 0 where id = p_thread and unread_admin > 0;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'at', m.created_at, 'admin', m.from_admin, 'body', m.body) order by m.id), '[]'::jsonb)
    from (select id, created_at, from_admin, body from public.support_messages where thread_id = p_thread order by id desc limit 300) m);
end $$;

create or replace function public.support_admin_reply(p_thread uuid, p_body text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare me uuid := public.admin_guard(); body text := btrim(coalesce(p_body, '')); new_id bigint;
begin
  if char_length(body) not between 1 and 2000 then
    raise exception 'Сообщение — от 1 до 2000 знаков.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.support_threads where id = p_thread) then
    raise exception 'Переписка не найдена.' using errcode = 'P0001';
  end if;
  insert into public.support_messages (thread_id, from_admin, admin_id, body) values (p_thread, true, me, body) returning id into new_id;
  update public.support_threads set updated_at = now(), unread_user = unread_user + 1, unread_admin = 0 where id = p_thread;
  return new_id;
end $$;

create or replace function public.support_admin_close(p_thread uuid, p_open boolean default false)
returns text language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  update public.support_threads set status = case when coalesce(p_open, false) then 'open' else 'closed' end, unread_admin = 0 where id = p_thread;
  return case when coalesce(p_open, false) then 'open' else 'closed' end;
end $$;

-- Сводка для кабинета администратора
create or replace function public.admin_stats()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'listings', (select count(*) from public.listings),
    'reviews', (select count(*) from public.reviews),
    'orders', (select count(*) from public.orders),
    'reports', (select count(*) from public.reports where closed_at is null),
    'support', (select count(*) from public.support_threads where status = 'open' and unread_admin > 0));
end $$;

-- Права на функции: администрации — только вошедшим (внутри ещё проверка admin_guard); поддержка — всем
do $$
declare f text;
begin
  foreach f in array array[
    'admin_reports(boolean)', 'admin_close_report(bigint, boolean)', 'admin_delete_listing(bigint, text)', 'admin_delete_review(bigint, text)',
    'admin_delete_user(uuid, text)', 'admin_users(text)', 'admin_reviews(text)', 'admin_set_admin(uuid, boolean)', 'admin_log_list()', 'admin_stats()',
    'support_admin_threads(boolean)', 'support_admin_read(uuid)', 'support_admin_reply(uuid, text)', 'support_admin_close(uuid, boolean)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated, service_role', f);
  end loop;
  foreach f in array array['support_send(text, uuid, text)', 'support_read(uuid)', 'support_unread(uuid)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated, service_role', f);
  end loop;
end $$;

-- ---------- 6. Хранилище: администратор может удалить фото удалённого объявления ----------
do $$ begin
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "admins delete photos" on storage.objects';
    execute 'create policy "admins delete photos" on storage.objects for delete to authenticated using (bucket_id = ''photos'' and (select public.is_admin()))';
  end if;
end $$;

-- ---------- 7. Номер обновления ----------
create or replace function public.db_version()
returns integer language sql immutable as $$ select 19 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- ---------- 8. Итог ----------
select public.db_version() as "номер обновления",
  (select count(*) from public.admins) as "администраторов",
  to_regclass('public.support_threads') is not null as "поддержка",
  to_regclass('public.admin_log') is not null as "журнал";
