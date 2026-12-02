-- =====================================================================
-- Ярмарка: обновление базы №18 — заказы
--   1) покупатель оформляет заказ: имя, телефон, город, адрес, комментарий;
--      заказ попадает продавцу в личный кабинет («Заказы»)
--   2) вошедший покупатель хранит адрес и телефон в профиле, чтобы не
--      вводить их каждый раз; эти данные видит только он сам
--   3) продавец ведёт заказ по шагам: новый → принят → отправлен → выполнен
--      (или отменён); покупатель может отменить заказ, пока он новый
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно. Объявления, профили и отзывы он не трогает.
-- Сайт сам заметит обновление (db_version = 18). До этого он работает
-- по-старому: корзина только составляет сообщение продавцу.
-- =====================================================================

-- ---------- 1. Адрес и телефон покупателя ----------
-- Отдельная таблица, а не профиль: профиль виден всем, а эти данные — только владельцу.
create table if not exists public.buyer_info (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 60),
  phone text not null default '' check (phone = '' or phone ~ '^\+373[0-9]{8}$'),
  city text not null default '' check (char_length(city) <= 60),
  address text not null default '' check (char_length(address) <= 200),
  updated_at timestamptz not null default now()
);
alter table public.buyer_info enable row level security;

drop policy if exists "own buyer info read" on public.buyer_info;
create policy "own buyer info read" on public.buyer_info
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own buyer info insert" on public.buyer_info;
create policy "own buyer info insert" on public.buyer_info
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own buyer info update" on public.buyer_info;
create policy "own buyer info update" on public.buyer_info
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "own buyer info delete" on public.buyer_info;
create policy "own buyer info delete" on public.buyer_info
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.buyer_info from anon, authenticated;
grant select, insert, update, delete on public.buyer_info to authenticated;
grant all on public.buyer_info to service_role;

-- ---------- 2. Заказы ----------
-- Один заказ — один продавец. Состав заказа (items) — снимок на момент оформления:
-- [{"id": 12, "t": "название", "v": "вариант", "q": 2, "p": 14999, "c": "MDL", "ph": "фото"}],
-- поэтому заказ не меняется, даже если продавец потом поправит или удалит объявление.
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  buyer_id uuid references auth.users (id) on delete set null,
  buyer_name text not null check (char_length(buyer_name) between 2 and 60),
  buyer_phone text not null check (buyer_phone ~ '^\+373[0-9]{8}$'),
  delivery text not null default 'delivery' check (delivery in ('delivery', 'pickup')),
  city text not null default '' check (char_length(city) <= 60),
  address text not null default '' check (char_length(address) <= 200),
  comment text not null default '' check (char_length(comment) <= 500),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  status text not null default 'new' check (status in ('new', 'accepted', 'sent', 'done', 'cancelled')),
  cancelled_by text check (cancelled_by in ('buyer', 'seller')),
  -- при доставке нужны город и адрес; при самовывозе — нет
  constraint orders_delivery_address_check check (delivery = 'pickup' or (char_length(city) >= 2 and char_length(address) >= 3))
);
create index if not exists orders_seller_idx on public.orders (seller_id, created_at desc);
create index if not exists orders_buyer_idx on public.orders (buyer_id, created_at desc) where buyer_id is not null;
create index if not exists orders_guest_recent_idx on public.orders (created_at) where buyer_id is null;

alter table public.orders enable row level security;

-- Заказ видят только двое: продавец и (если он вошёл в аккаунт) покупатель.
drop policy if exists "order parties read" on public.orders;
create policy "order parties read" on public.orders
  for select to authenticated
  using (seller_id = (select auth.uid()) or buyer_id = (select auth.uid()));

-- Напрямую в таблицу никто не пишет: заказ создаёт place_order, статус меняет set_order_status.
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant all on public.orders to service_role;

-- ---------- 3. Оформление заказа ----------
-- Покупатель передаёт только номера объявлений, варианты и количество.
-- Названия и цены база берёт из объявлений сама — подставить свою цену нельзя.
-- Оформить заказ можно и без входа; тогда действует ограничение от спама.
create or replace function public.place_order(
  p_seller uuid,
  p_items jsonb,
  p_name text,
  p_phone text,
  p_city text default '',
  p_address text default '',
  p_delivery text default 'delivery',
  p_comment text default ''
)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  e jsonb;
  l record;
  vv jsonb;
  vname text;
  vprice numeric;
  q integer;
  snap jsonb := '[]'::jsonb;
  new_id bigint;
begin
  if p_seller is null or not exists (select 1 from public.profiles where id = p_seller) then
    raise exception 'Продавец не найден.' using errcode = 'P0001';
  end if;
  if me is not null and me = p_seller then
    raise exception 'Нельзя оформить заказ у самого себя.' using errcode = 'P0001';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'В заказе должно быть от 1 до 30 товаров.' using errcode = 'P0001';
  end if;

  p_name := btrim(coalesce(p_name, ''));
  p_phone := btrim(coalesce(p_phone, ''));
  p_city := btrim(coalesce(p_city, ''));
  p_address := btrim(coalesce(p_address, ''));
  p_comment := btrim(coalesce(p_comment, ''));
  p_delivery := coalesce(p_delivery, 'delivery');
  if char_length(p_name) not between 2 and 60 then
    raise exception 'Укажите имя: от 2 до 60 знаков.' using errcode = 'P0001';
  end if;
  if p_phone !~ '^\+373[0-9]{8}$' then
    raise exception 'Укажите номер телефона Молдовы: +373 и 8 цифр.' using errcode = 'P0001';
  end if;
  if p_delivery not in ('delivery', 'pickup') then
    raise exception 'Выберите способ получения: доставка или самовывоз.' using errcode = 'P0001';
  end if;
  if p_delivery = 'pickup' then
    p_address := '';
  elsif char_length(p_city) < 2 or char_length(p_address) < 3 then
    raise exception 'Для доставки укажите город и адрес.' using errcode = 'P0001';
  end if;
  if char_length(p_city) > 60 or char_length(p_address) > 200 or char_length(p_comment) > 500 then
    raise exception 'Слишком длинный текст: город до 60 знаков, адрес до 200, комментарий до 500.' using errcode = 'P0001';
  end if;

  -- Ограничения от спама
  if me is null then
    if (select count(*) from public.orders
        where buyer_id is null and seller_id = p_seller and created_at > now() - interval '1 hour') >= 10 then
      raise exception 'Этому продавцу сейчас приходит слишком много заказов. Попробуйте через час или войдите в аккаунт.' using errcode = 'P0001';
    end if;
    if (select count(*) from public.orders
        where buyer_id is null and created_at > now() - interval '10 minutes') >= 40 then
      raise exception 'Слишком много заказов подряд. Попробуйте чуть позже или войдите в аккаунт.' using errcode = 'P0001';
    end if;
  elsif (select count(*) from public.orders
         where buyer_id = me and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Слишком много заказов за час. Попробуйте позже.' using errcode = 'P0001';
  end if;

  for e in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'id') is distinct from 'number'
       or (e ? 'q' and jsonb_typeof(e -> 'q') <> 'number')
       or (e ? 'v' and jsonb_typeof(e -> 'v') not in ('string', 'null')) then
      raise exception 'Заказ составлен неверно. Обновите страницу и попробуйте ещё раз.' using errcode = 'P0001';
    end if;
    if (e ->> 'id')::numeric <> trunc((e ->> 'id')::numeric) or (e ->> 'id')::numeric not between 1 and 9000000000000000 then
      raise exception 'Заказ составлен неверно. Обновите страницу и попробуйте ещё раз.' using errcode = 'P0001';
    end if;
    q := 1;
    if e ? 'q' then
      if (e ->> 'q')::numeric <> trunc((e ->> 'q')::numeric) or (e ->> 'q')::numeric not between 1 and 99 then
        raise exception 'Количество — от 1 до 99 штук.' using errcode = 'P0001';
      end if;
      q := (e ->> 'q')::numeric::integer;
    end if;

    select li.id, li.title, li.price, li.currency, li.variants, li.photos into l
    from public.listings li
    where li.id = (e ->> 'id')::numeric::bigint and li.user_id = p_seller;
    if not found then
      raise exception 'Одного из товаров уже нет в продаже. Обновите корзину.' using errcode = 'P0001';
    end if;

    vname := coalesce(e ->> 'v', '');
    vprice := l.price;
    if jsonb_array_length(l.variants) > 0 then
      select x into vv from jsonb_array_elements(l.variants) x where x ->> 'n' = vname limit 1;
      if vv is null then
        raise exception 'У товара «%» изменились варианты. Выберите вариант заново.', l.title using errcode = 'P0001';
      end if;
      if jsonb_typeof(vv -> 'p') = 'number' then
        vprice := (vv ->> 'p')::numeric;
      end if;
    else
      vname := '';
    end if;

    snap := snap || jsonb_build_object(
      'id', l.id, 't', l.title, 'v', vname, 'q', q, 'p', vprice, 'c', l.currency, 'ph', l.photos[1]);
  end loop;

  insert into public.orders (seller_id, buyer_id, buyer_name, buyer_phone, delivery, city, address, comment, items)
  values (p_seller, me, p_name, p_phone, p_delivery, p_city, p_address, p_comment, snap)
  returning id into new_id;
  return new_id;
end $$;
revoke all on function public.place_order(uuid, jsonb, text, text, text, text, text, text) from public;
grant execute on function public.place_order(uuid, jsonb, text, text, text, text, text, text) to anon, authenticated, service_role;

-- ---------- 4. Смена статуса ----------
-- Продавец: новый → принят → отправлен → выполнен; отменить можно, пока заказ не выполнен.
-- Покупатель: может только отменить заказ, пока продавец его не принял.
create or replace function public.set_order_status(p_id bigint, p_status text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  o record;
begin
  if me is null then
    raise exception 'Войдите в аккаунт.' using errcode = 'P0001';
  end if;
  select id, seller_id, buyer_id, status into o from public.orders where id = p_id for update;
  if not found or (o.seller_id <> me and o.buyer_id is distinct from me) then
    raise exception 'Заказ не найден.' using errcode = 'P0001';
  end if;
  if o.status = p_status then
    return o.status;
  end if;

  if o.seller_id = me then
    if not ((o.status = 'new' and p_status in ('accepted', 'cancelled'))
         or (o.status = 'accepted' and p_status in ('sent', 'done', 'cancelled'))
         or (o.status = 'sent' and p_status in ('done', 'cancelled'))) then
      raise exception 'Так изменить заказ нельзя.' using errcode = 'P0001';
    end if;
    update public.orders
      set status = p_status, updated_at = now(),
          cancelled_by = case when p_status = 'cancelled' then 'seller' end
      where id = p_id;
  else
    if not (o.status = 'new' and p_status = 'cancelled') then
      raise exception 'Отменить заказ можно, пока продавец его не принял. Свяжитесь с продавцом.' using errcode = 'P0001';
    end if;
    update public.orders
      set status = 'cancelled', updated_at = now(), cancelled_by = 'buyer'
      where id = p_id;
  end if;
  return p_status;
end $$;
revoke all on function public.set_order_status(bigint, text) from public, anon;
grant execute on function public.set_order_status(bigint, text) to authenticated, service_role;

-- ---------- 5. Номер обновления ----------
create or replace function public.db_version()
returns integer language sql immutable as $$ select 18 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- ---------- 6. Итог ----------
select public.db_version() as "номер обновления",
  to_regclass('public.orders') is not null as "заказы",
  to_regclass('public.buyer_info') is not null as "адрес покупателя",
  (select count(*) from pg_policies where schemaname = 'public' and tablename in ('orders', 'buyer_info')) as "правил доступа";
