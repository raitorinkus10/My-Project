-- =====================================================================
-- Ярмарка: обновление базы №13 — до 10 фото в объявлении (было 8)
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно. Объявления, профили и отзывы он не трогает.
-- Сайт сам заметит, что обновление применено (появится функция db_version),
-- и начнёт принимать 10 фото. До этого он принимает 8, как раньше.
--
-- Платного продвижения на сайте нет. Если раньше запускался файл
-- update-13-promotion.sql, часть 3 убирает всё, что он создал: заявки на
-- продвижение, список администраторов и отметки «Топ» у объявлений.
-- Если тот файл не запускался, часть 3 ничего не делает.
-- =====================================================================

-- ---------- 1. До 10 фото ----------
-- Ищем ограничение «не больше 8 фото» там, где оно может стоять: в проверках таблицы
-- и в правилах доступа. Меняем 8 на 10, остальные условия не трогаем.
do $$
declare
  r record;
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

-- ---------- 2. Номер обновления ----------
-- По этой функции сайт узнаёт, что база принимает 10 фото.
create or replace function public.db_version()
returns integer language sql immutable as $$ select 13 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

-- ---------- 3. Уборка: платного продвижения больше нет ----------
drop trigger if exists listings_guard_promo on public.listings;
drop function if exists public.listings_guard_promo();
drop function if exists public.promo_decide(bigint, boolean, integer);
drop function if exists public.promo_decide(bigint, boolean, integer, integer);
drop function if exists public.promo_grant(bigint, integer);
drop function if exists public.promo_grant(bigint, integer, integer);
drop table if exists public.promo_requests;
alter table public.listings drop column if exists promoted_until;
alter table public.listings drop column if exists promoted_level;

-- Список администраторов и проверку is_admin() создавал тот же файл. Убираем их, только если
-- это именно они (таблица из двух колонок) и от них больше ничего в базе не зависит.
do $$
declare
  cols text;
begin
  select string_agg(column_name::text, ',' order by column_name::text) into cols
  from information_schema.columns where table_schema = 'public' and table_name = 'admins';
  if cols is null then
    return;  -- таблицы нет: прежний файл не запускался
  end if;
  if cols <> 'created_at,user_id' then
    raise notice 'Таблица admins выглядит иначе, чем в прежнем файле: оставлена как есть';
    return;
  end if;
  begin
    drop function if exists public.is_admin();
    drop table public.admins;
  exception when dependent_objects_still_exist then
    raise notice 'От admins или is_admin() зависят другие объекты базы: оставлены как есть';
  end;
end $$;

-- Чтобы сайт сразу увидел изменения
notify pgrst, 'reload schema';

-- ---------- 4. Итог ----------
select
  public.db_version() as "номер обновления",
  (select string_agg(pg_get_constraintdef(oid), ' | ') from pg_constraint
     where conrelid = 'public.listings'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~* 'photos') as "ограничение на фото",
  not exists (select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'listings' and column_name in ('promoted_until', 'promoted_level'))
    and to_regclass('public.promo_requests') is null as "продвижение убрано";
