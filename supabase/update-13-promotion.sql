-- =====================================================================
-- Ярмарка: обновление базы №13
--   1) до 10 фото в объявлении (было 8)
--   2) платное продвижение: объявление показывается первым в категории
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно: он ничего не ломает и не удаляет данные.
-- Сайт сам заметит, что обновление применено (появится колонка promoted_until).
-- =====================================================================

-- ---------- 1. До 10 фото ----------
-- Ищем ограничение «не больше 8 фото» там, где оно может стоять: в проверках таблицы
-- и в правилах доступа. Меняем 8 на 10, остальные условия не трогаем.
do $$
declare
  r record;
  def text;
  fixed text;
  col_type text;
  has_limit boolean := false;
begin
  for r in
    select conname, pg_get_constraintdef(oid) as def
    from pg_constraint
    where conrelid = 'public.listings'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~* 'photos'
  loop
    fixed := regexp_replace(r.def, '<=\s*8(\D|$)', '<= 10\1', 'g');
    fixed := regexp_replace(fixed, '<\s*9(\D|$)', '< 11\1', 'g');
    if fixed is distinct from r.def then
      execute format('alter table public.listings drop constraint %I', r.conname);
      execute format('alter table public.listings add constraint %I %s', r.conname, fixed);
      raise notice 'Ограничение % обновлено: до 10 фото', r.conname;
    end if;
    if fixed ~ '(<=\s*10|<\s*11)' then has_limit := true; end if;
  end loop;

  for r in
    select policyname, qual, with_check from pg_policies
    where schemaname = 'public' and tablename = 'listings'
  loop
    if r.with_check ~* 'photos' then
      fixed := regexp_replace(regexp_replace(r.with_check, '<=\s*8(\D|$)', '<= 10\1', 'g'), '<\s*9(\D|$)', '< 11\1', 'g');
      if fixed is distinct from r.with_check then
        execute format('alter policy %I on public.listings with check (%s)', r.policyname, fixed);
        raise notice 'Правило доступа % обновлено: до 10 фото', r.policyname;
      end if;
    end if;
    if r.qual ~* 'photos' then
      fixed := regexp_replace(regexp_replace(r.qual, '<=\s*8(\D|$)', '<= 10\1', 'g'), '<\s*9(\D|$)', '< 11\1', 'g');
      if fixed is distinct from r.qual then
        execute format('alter policy %I on public.listings using (%s)', r.policyname, fixed);
        raise notice 'Правило доступа % обновлено: до 10 фото', r.policyname;
      end if;
    end if;
  end loop;

  -- Если ограничения по числу фото не было вовсе, ставим своё
  if not has_limit then
    select data_type into col_type from information_schema.columns
    where table_schema = 'public' and table_name = 'listings' and column_name = 'photos';
    if col_type = 'ARRAY' then
      alter table public.listings add constraint listings_photos_max10 check (coalesce(cardinality(photos), 0) <= 10);
    elsif col_type in ('jsonb', 'json') then
      alter table public.listings add constraint listings_photos_max10 check (jsonb_array_length(coalesce(photos::jsonb, '[]'::jsonb)) <= 10);
    end if;
  end if;
end $$;

-- ---------- 2. Продвижение ----------
alter table public.listings add column if not exists promoted_until timestamptz;
create index if not exists listings_promoted_until_idx on public.listings (promoted_until desc) where promoted_until is not null;

-- Администраторы площадки: только они подтверждают оплату и включают продвижение
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;  -- правил нет: напрямую таблицу никто не читает

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Продавец не может сам выставить себе срок продвижения: это делает только администратор
create or replace function public.listings_guard_promo()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  claims text := nullif(current_setting('request.jwt.claims', true), '');
begin
  -- Запросы не через сайт (SQL Editor, служебный ключ) и администраторы меняют срок свободно
  if claims is null or (claims::jsonb ->> 'role') = 'service_role' or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.promoted_until := null;
  else
    new.promoted_until := old.promoted_until;
  end if;
  return new;
end $$;

drop trigger if exists listings_guard_promo on public.listings;
create trigger listings_guard_promo
  before insert or update on public.listings
  for each row execute function public.listings_guard_promo();

-- Заявки продавцов на продвижение
create table if not exists public.promo_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  listing_id bigint not null references public.listings (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  days integer not null default 30 check (days between 1 and 366),
  status text not null default 'pending' check (status in ('pending', 'active', 'rejected')),
  decided_at timestamptz
);
create unique index if not exists promo_requests_one_pending on public.promo_requests (listing_id) where status = 'pending';
create index if not exists promo_requests_user_idx on public.promo_requests (user_id, created_at desc);

alter table public.promo_requests enable row level security;

drop policy if exists promo_requests_select on public.promo_requests;
create policy promo_requests_select on public.promo_requests
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Заявку можно подать только на своё объявление и только в статусе «ожидает»
drop policy if exists promo_requests_insert on public.promo_requests;
create policy promo_requests_insert on public.promo_requests
  for insert to authenticated
  with check (
    user_id = auth.uid() and status = 'pending' and decided_at is null
    and exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

-- Отозвать можно только свою заявку, пока она не рассмотрена
drop policy if exists promo_requests_delete on public.promo_requests;
create policy promo_requests_delete on public.promo_requests
  for delete to authenticated
  using (user_id = auth.uid() and status = 'pending');

grant select, insert, delete on public.promo_requests to authenticated;
revoke all on public.promo_requests from anon;
revoke all on public.admins from anon, authenticated;

-- Администратор: подтвердить оплату (включает продвижение) или отклонить заявку
create or replace function public.promo_decide(p_id bigint, p_approve boolean, p_days integer default null)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare
  r public.promo_requests;
  d integer;
  until_ts timestamptz;
begin
  if not public.is_admin() then raise exception 'Только для администратора' using errcode = '42501'; end if;
  select * into r from public.promo_requests where id = p_id for update;
  if not found then raise exception 'Заявка не найдена'; end if;
  if r.status <> 'pending' then raise exception 'Заявка уже рассмотрена'; end if;
  if not p_approve then
    update public.promo_requests set status = 'rejected', decided_at = now() where id = p_id;
    return null;
  end if;
  d := greatest(1, least(366, coalesce(p_days, r.days)));
  update public.listings
    set promoted_until = greatest(coalesce(promoted_until, now()), now()) + make_interval(days => d)
    where id = r.listing_id
    returning promoted_until into until_ts;
  update public.promo_requests set status = 'active', days = d, decided_at = now() where id = p_id;
  return until_ts;
end $$;

-- Администратор: включить, продлить или снять продвижение вручную (p_days = 0 снимает)
create or replace function public.promo_grant(p_listing bigint, p_days integer)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare
  until_ts timestamptz;
begin
  if not public.is_admin() then raise exception 'Только для администратора' using errcode = '42501'; end if;
  if coalesce(p_days, 0) <= 0 then
    update public.listings set promoted_until = null where id = p_listing;
    return null;
  end if;
  update public.listings
    set promoted_until = greatest(coalesce(promoted_until, now()), now()) + make_interval(days => least(366, p_days))
    where id = p_listing
    returning promoted_until into until_ts;
  if not found then raise exception 'Объявление не найдено'; end if;
  return until_ts;
end $$;

revoke all on function public.promo_decide(bigint, boolean, integer) from public, anon;
revoke all on function public.promo_grant(bigint, integer) from public, anon;
grant execute on function public.promo_decide(bigint, boolean, integer) to authenticated;
grant execute on function public.promo_grant(bigint, integer) to authenticated;

-- ---------- 3. Кто администратор ----------
-- Владелец площадки. Если ваш ник другой, замените его в строке ниже и запустите скрипт ещё раз.
insert into public.admins (user_id)
select id from public.profiles where lower(nickname) = lower('raitorinkus')
on conflict do nothing;

-- Чтобы сайт сразу увидел новые таблицы и функции
notify pgrst, 'reload schema';

-- ---------- 4. Итог ----------
select
  (select count(*) from public.admins) as "администраторов",
  (select string_agg(pg_get_constraintdef(oid), ' | ') from pg_constraint
     where conrelid = 'public.listings'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~* 'photos') as "ограничение на фото",
  exists (select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'listings' and column_name = 'promoted_until') as "продвижение включено";
