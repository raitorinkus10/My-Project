-- =====================================================================
-- Ярмарка: обновление базы №20 — одобрение продавцов
--   Размещать объявления может только тот, чью заявку одобрила администрация.
--   Человек пишет, кто он и что продаёт, оставляет телефон; администратор
--   в своём кабинете (вкладка «Продавцы») одобряет или отклоняет заявку.
--   Покупать, оформлять заказы и писать отзывы можно без одобрения.
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Нужно обновление №19 (администраторы). Скрипт можно запускать повторно.
-- Объявления, профили, отзывы и заказы он не трогает.
--
-- Что важно знать:
--   • Пока на сайте нет ни одного администратора, одобрять некому — поэтому
--     размещать объявления могут все, как раньше. Проверка включается сама,
--     как только появится первый администратор (см. шапку обновления №19).
--   • Те, у кого объявления уже есть, считаются одобренными.
--   • Администраторы продают без заявки.
-- =====================================================================

do $$ begin
  if to_regclass('public.admins') is null then
    raise exception 'Сначала примените обновление №19 (supabase/update-19-admin-support.sql).';
  end if;
end $$;

-- ---------- 1. Заявки продавцов ----------
create table if not exists public.seller_requests (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  about text not null default '' check (char_length(about) <= 1000),
  phone text not null default '' check (phone = '' or phone ~ '^\+373[0-9]{8}$'),
  note text not null default '' check (char_length(note) <= 300),
  tries smallint not null default 0,
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null
);
create index if not exists seller_requests_status_idx on public.seller_requests (status, updated_at);
alter table public.seller_requests enable row level security;
-- Напрямую таблицу никто не читает и не пишет: телефон и текст заявки видит только администрация.
revoke all on public.seller_requests from anon, authenticated;
grant all on public.seller_requests to service_role;

-- Кто уже продаёт, тот одобрен
insert into public.seller_requests (user_id, status, about, decided_at)
select distinct l.user_id, 'approved', 'Продавал на сайте до введения одобрения', now()
from public.listings l
where l.user_id is not null
on conflict (user_id) do nothing;

-- ---------- 2. Можно ли этому человеку продавать ----------
create or replace function public.seller_ok()
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    not exists (select 1 from public.admins)
    or exists (select 1 from public.admins where user_id = (select auth.uid()))
    or exists (select 1 from public.seller_requests where user_id = (select auth.uid()) and status = 'approved'));
$$;
revoke all on function public.seller_ok() from public, anon;
grant execute on function public.seller_ok() to authenticated, service_role;

-- Запрет действует поверх прежних правил («своё объявление»): добавить и изменить объявление
-- может только одобренный продавец. Удалить своё объявление можно всегда.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'listings' and policyname = 'approved sellers add') then
    create policy "approved sellers add" on public.listings as restrictive for insert to authenticated
      with check ((select public.seller_ok()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'listings' and policyname = 'approved sellers edit') then
    create policy "approved sellers edit" on public.listings as restrictive for update to authenticated
      using (true) with check ((select public.seller_ok()));
  end if;
end $$;

-- ---------- 3. Заявка: посмотреть свою и подать ----------
-- status: open — одобрение пока не включено (нет администраторов); none — заявки нет;
--         pending — на рассмотрении; approved — можно продавать; rejected — отклонена (причина в note)
create or replace function public.seller_status()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r record;
begin
  if me is null then
    return jsonb_build_object('status', 'none');
  end if;
  if not exists (select 1 from public.admins) then
    return jsonb_build_object('status', 'open');
  end if;
  if exists (select 1 from public.admins where user_id = me) then
    return jsonb_build_object('status', 'approved');
  end if;
  select status, about, phone, note, updated_at into r from public.seller_requests where user_id = me;
  if not found then
    return jsonb_build_object('status', 'none');
  end if;
  return jsonb_build_object('status', r.status, 'about', r.about, 'phone', r.phone, 'note', r.note, 'at', r.updated_at);
end $$;

create or replace function public.seller_apply(p_about text, p_phone text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  v_about text := btrim(coalesce(p_about, ''));
  v_phone text := btrim(coalesce(p_phone, ''));
  cur record;
begin
  if me is null then
    raise exception 'Войдите в аккаунт, чтобы подать заявку.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = me) then
    raise exception 'Сначала заполните профиль.' using errcode = 'P0001';
  end if;
  if char_length(v_about) not between 20 and 1000 then
    raise exception 'Расскажите о себе и товарах подробнее: от 20 до 1000 знаков.' using errcode = 'P0001';
  end if;
  if v_phone !~ '^\+373[0-9]{8}$' then
    raise exception 'Укажите телефон Молдовы: +373 и 8 цифр.' using errcode = 'P0001';
  end if;
  select status, tries into cur from public.seller_requests where user_id = me for update;
  if not found then
    insert into public.seller_requests (user_id, about, phone) values (me, v_about, v_phone);
    return 'pending';
  end if;
  if cur.status = 'approved' then
    return 'approved';
  end if;
  if cur.status = 'rejected' and cur.tries >= 5 then
    raise exception 'Заявку отклоняли несколько раз. Напишите в поддержку — разберёмся вместе.' using errcode = 'P0001';
  end if;
  update public.seller_requests
  set about = v_about, phone = v_phone, status = 'pending', note = '', updated_at = now(),
      tries = tries + case when cur.status = 'rejected' then 1 else 0 end,
      decided_at = null, decided_by = null
  where user_id = me;
  return 'pending';
end $$;

-- ---------- 4. Администрация: список заявок и решение ----------
create or replace function public.admin_seller_requests(p_status text default 'pending')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text := case when p_status in ('pending', 'approved', 'rejected') then p_status else 'pending' end;
begin
  perform public.admin_guard();
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.ord), '[]'::jsonb) from (
    select s.user_id, s.status, s.about, s.phone, s.note, s.updated_at, s.decided_at,
      p.nickname, p.display_name, p.company_name, p.account_type, p.business_kind, p.avatar, p.created_at as since,
      (select count(*) from public.listings l where l.user_id = s.user_id) as listings,
      row_number() over (order by case when st = 'pending' then s.updated_at end asc, coalesce(s.decided_at, s.updated_at) desc) as ord
    from public.seller_requests s
    join public.profiles p on p.id = s.user_id
    where s.status = st
    order by ord limit 200) r);
end $$;

-- p_ok = true — одобрить; false — отклонить заявку или отозвать разрешение (нужна причина, её увидит человек)
create or replace function public.admin_seller_decide(p_user uuid, p_ok boolean, p_note text default '')
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.admin_guard();
  v_note text := left(btrim(coalesce(p_note, '')), 300);
  was text;
  nick text;
begin
  select nickname into nick from public.profiles where id = p_user;
  if not found then
    raise exception 'Пользователь не найден.' using errcode = 'P0001';
  end if;
  select status into was from public.seller_requests where user_id = p_user for update;
  if coalesce(p_ok, false) then
    insert into public.seller_requests (user_id, status, decided_at, decided_by) values (p_user, 'approved', now(), me)
    on conflict (user_id) do update set status = 'approved', note = '', decided_at = now(), decided_by = me, updated_at = now();
    insert into public.admin_log (admin_id, action, target) values (me, 'approve_seller', 'аккаунт ' || p_user || ' @' || coalesce(nick, ''));
    return 'approved';
  end if;
  if char_length(v_note) < 3 then
    raise exception 'Напишите причину — её увидит человек.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.admins where user_id = p_user) then
    raise exception 'Администратор продаёт без заявки. Сначала снимите с него права администратора.' using errcode = 'P0001';
  end if;
  insert into public.seller_requests (user_id, status, note, decided_at, decided_by) values (p_user, 'rejected', v_note, now(), me)
  on conflict (user_id) do update set status = 'rejected', note = excluded.note, decided_at = now(), decided_by = me, updated_at = now();
  insert into public.admin_log (admin_id, action, target, note)
  values (me, case when was = 'approved' then 'revoke_seller' else 'reject_seller' end, 'аккаунт ' || p_user || ' @' || coalesce(nick, ''), v_note);
  return 'rejected';
end $$;

-- Сводка для кабинета администратора: добавилось число заявок, которые ждут решения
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
    'support', (select count(*) from public.support_threads where status = 'open' and unread_admin > 0),
    'sellers', (select count(*) from public.seller_requests where status = 'pending'));
end $$;

-- Права на функции: только вошедшим (у функций администрации внутри ещё проверка admin_guard)
do $$
declare f text;
begin
  foreach f in array array[
    'seller_status()', 'seller_apply(text, text)', 'admin_seller_requests(text)', 'admin_seller_decide(uuid, boolean, text)', 'admin_stats()'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated, service_role', f);
  end loop;
end $$;

-- ---------- 5. Номер обновления ----------
create or replace function public.db_version()
returns integer language sql immutable as $$ select 20 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- ---------- 6. Итог ----------
select public.db_version() as "номер обновления",
  (select count(*) from public.admins) as "администраторов",
  (select count(*) from public.seller_requests where status = 'approved') as "одобренных продавцов",
  (select count(*) from public.seller_requests where status = 'pending') as "заявок ждёт";
