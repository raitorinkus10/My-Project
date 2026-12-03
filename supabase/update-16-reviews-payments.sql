-- =====================================================================
-- Ярмарка: обновление базы №16
--   1) отзыв о продавце можно оставить без входа в аккаунт (с именем гостя)
--   2) реквизиты для оплаты в профиле продавца
--   3) номер объявления без пропусков: одно объявление на сайте — значит, №1;
--      когда объявление удаляют, номера следующих сдвигаются
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно. Объявления, профили и отзывы он не удаляет.
-- Сайт сам заметит обновление (функция db_version вернёт 16). До этого он
-- работает по-старому: отзывы только после входа, реквизитов нет.
-- =====================================================================

-- ---------- 1. Реквизиты для оплаты ----------
-- Обычный текст: номер карты или счёта, банк, на чьё имя, условия (рассрочка и т. п.).
-- Видят все посетители, как и остальной профиль.
alter table public.profiles add column if not exists payment_info text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_payment_info_check') then
    alter table public.profiles add constraint profiles_payment_info_check check (char_length(payment_info) <= 500);
  end if;
end $$;
-- Права на профиль выданы по колонкам: новую колонку открываем отдельно, иначе профиль с реквизитами не сохранится
grant select (payment_info) on public.profiles to anon, authenticated;
grant insert (payment_info), update (payment_info) on public.profiles to authenticated;

-- ---------- 2. Отзывы без входа ----------
-- У отзыва гостя нет автора (author_id пуст), зато есть имя. Гость пишет только о продавце.
alter table public.reviews alter column author_id drop not null;
alter table public.reviews add column if not exists guest_name text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'reviews_guest_check') then
    alter table public.reviews add constraint reviews_guest_check check (
      (author_id is not null and guest_name is null)
      or (author_id is null and role = 'seller' and char_length(btrim(coalesce(guest_name, ''))) between 2 and 40)
    );
  end if;
end $$;

-- Гость может только добавить отзыв. Изменить или удалить его нельзя: прав на это у гостя нет.
drop policy if exists "guest review insert" on public.reviews;
create policy "guest review insert" on public.reviews
  for insert to anon
  with check (author_id is null);
grant insert on public.reviews to anon;

-- Защита от накрутки: время отзыва ставит база, а не посетитель, и число отзывов гостей ограничено —
-- не больше 5 в час об одном продавце и не больше 30 за 10 минут на всём сайте.
create or replace function public.reviews_guest_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.author_id is not null then
    return new;
  end if;
  new.guest_name := btrim(new.guest_name);
  new.created_at := now();
  new.updated_at := null;
  if (select count(*) from public.reviews
      where author_id is null and target_id = new.target_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Об этом продавце сейчас оставляют слишком много отзывов. Попробуйте через час.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.reviews
      where author_id is null and created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'Слишком много отзывов подряд. Попробуйте чуть позже.' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists reviews_guest_guard on public.reviews;
create trigger reviews_guest_guard
  before insert on public.reviews
  for each row execute function public.reviews_guest_guard();

-- ---------- 3. Номер объявления без пропусков ----------
-- Номер считается на лету: сколько объявлений на сайте опубликовано не позже этого.
-- Адрес страницы (/item/…) при этом не меняется, чтобы старые ссылки не открывали чужой товар.
-- Функция вызывается по номеру из адреса; если такого объявления нет, ответ пустой.
drop function if exists public.listing_no(public.listings);
create or replace function public.listing_no(p_id bigint)
returns bigint language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from public.listings where id = p_id)
    then (select count(*) from public.listings where id <= p_id) end;
$$;
revoke all on function public.listing_no(bigint) from public;
grant execute on function public.listing_no(bigint) to anon, authenticated, service_role;

-- ---------- 4. Номер обновления ----------
create or replace function public.db_version()
returns integer language sql immutable as $$ select 16 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

-- Чтобы сайт сразу увидел изменения
notify pgrst, 'reload schema';

-- ---------- 5. Итог ----------
select
  public.db_version() as "номер обновления",
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'payment_info') as "реквизиты",
  exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'reviews' and policyname = 'guest review insert') as "отзывы без входа",
  (select string_agg(id || ' → №' || public.listing_no(id), ', ' order by id) from public.listings) as "номера объявлений";
