\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
create or replace function pg_temp.as_user(u text, r text default 'authenticated') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', case when u is null then '' else json_build_object('sub', u, 'role', r)::text end, false);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

-- A. Фото: 10 можно, 11 нельзя, проверка длины названия сохранилась
do $$ begin
  update public.listings set photos = array['1','2','3','4','5','6','7','8','9','10'] where id = 1;
  raise notice 'PASS A1: 10 фото сохраняются';
  begin
    update public.listings set photos = array['1','2','3','4','5','6','7','8','9','10','11'] where id = 1;
    raise exception 'FAIL A2: 11 фото прошли';
  exception when check_violation then raise notice 'PASS A2: 11 фото отклонены';
  end;
  begin
    update public.listings set title = repeat('x', 61) where id = 1;
    raise exception 'FAIL A3: длинное название прошло';
  exception when check_violation then raise notice 'PASS A3: прежняя проверка названия сохранилась';
  end;
end $$;

-- B. Номер обновления виден гостю и вошедшему пользователю (по нему сайт включает 10 фото)
select pg_temp.as_user(null);
set role anon;
select case when public.db_version() >= 13 then 'PASS B1: гость видит номер обновления (13 или новее)' else 'FAIL B1' end;
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select case when public.db_version() >= 13 then 'PASS B2: пользователь видит номер обновления (13 или новее)' else 'FAIL B2' end;

-- C. Продавец по-прежнему работает со своим объявлением и не может менять чужое
update public.listings set title = 'Товар продавца 2', photos = array['1','2','3','4','5','6','7','8','9'] where id = 1;
select case when title = 'Товар продавца 2' and cardinality(photos) = 9 then 'PASS C1: продавец сохраняет 9 фото в своём объявлении' else 'FAIL C1' end from public.listings where id = 1;
update public.listings set title = 'Взлом' where id = 2;
select case when title = 'Чужой товар' then 'PASS C2: чужое объявление изменить нельзя' else 'FAIL C2' end from public.listings where id = 2;
insert into public.listings (title, photos) values ('Новое объявление', array['1','2','3','4','5','6','7','8','9','10']);
select case when count(*) = 1 then 'PASS C3: новое объявление с 10 фото создаётся' else 'FAIL C3' end from public.listings where title = 'Новое объявление';
do $$ begin
  begin
    insert into public.listings (title, photos) values ('Одиннадцать', array['1','2','3','4','5','6','7','8','9','10','11']);
    raise exception 'FAIL C4: объявление с 11 фото создано';
  exception when check_violation then raise notice 'PASS C4: объявление с 11 фото не создаётся';
  end;
end $$;
reset role;
select pg_temp.as_user(null);

-- D. Следов платного продвижения в базе нет
select case when not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'listings' and column_name in ('promoted_until', 'promoted_level'))
  then 'PASS D1: колонок продвижения у объявлений нет' else 'FAIL D1' end;
select case when to_regclass('public.promo_requests') is null then 'PASS D2: таблицы заявок нет' else 'FAIL D2' end;
select case when not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('promo_decide', 'promo_grant', 'listings_guard_promo'))
  then 'PASS D3: функций продвижения нет' else 'FAIL D3' end;
select case when not exists (select 1 from pg_trigger where tgrelid = 'public.listings'::regclass and not tgisinternal and tgname = 'listings_guard_promo')
  then 'PASS D4: триггера на объявлениях нет' else 'FAIL D4' end;
select case when not exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'listings_promoted_until_idx')
  then 'PASS D5: индекса продвижения нет' else 'FAIL D5' end;

-- E. Объявления на месте
select case when count(*) >= 2 and bool_and(title is not null) then 'PASS E1: объявления не пострадали (' || count(*) || ' шт.)' else 'FAIL E1' end from public.listings where id in (1, 2);
