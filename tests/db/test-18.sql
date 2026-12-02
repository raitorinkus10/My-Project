\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Проверки обновления №18 (заказы). Запускать на свежей базе после setup.sql и обновлений 13, 16, 17, 18.
-- Пользователи стенда: …0a — покупатель, …0b — продавец (объявление 1), …0c — другой продавец (объявление 2).
create or replace function pg_temp.as_user(u text, r text default 'authenticated') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', case when u is null then '' else json_build_object('sub', u, 'role', r)::text end, false);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;
create or replace function pg_temp.fails(q text) returns text language plpgsql as $$
begin
  execute q;
  return 'прошло';
exception when others then return sqlstate;
end $$;

update public.listings set price = 1000, variants = '[{"n":"Красный","p":1200},{"n":"Синий"}]' where id = 1;
update public.listings set price = 500 where id = 2;

select case when public.db_version() >= 18 then 'PASS A1: номер обновления не меньше 18' else 'FAIL A1' end;

-- ---------- Гость оформляет заказ ----------
select pg_temp.as_user(null);
set role anon;
select case when public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Красный","q":2}]', ' Ион ', '+37360000001', 'Кишинёв', 'ул. Штефана, 1', 'delivery', 'после 18:00') = 1
  then 'PASS B1: гость оформил заказ без входа' else 'FAIL B1' end;
select case when pg_temp.fails('select count(*) from public.orders') = '42501' then 'PASS B2: гость заказы не читает' else 'FAIL B2' end;
select case when pg_temp.fails('insert into public.orders (seller_id, buyer_name, buyer_phone, delivery, items) values (''00000000-0000-0000-0000-00000000000b'', ''Взлом'', ''+37360000001'', ''pickup'', ''[]'')') = '42501'
  then 'PASS B3: записать заказ в таблицу напрямую нельзя' else 'FAIL B3' end;
select case when pg_temp.fails('select public.set_order_status(1, ''cancelled'')') = '42501' then 'PASS B4: гость статус не меняет' else 'FAIL B4' end;
select case when pg_temp.fails('select count(*) from public.buyer_info') = '42501' then 'PASS B5: гость чужие адреса не читает' else 'FAIL B5' end;

-- Неправильные заказы отклоняются
select case when count(*) = 0 then 'PASS B6: 13 видов неправильных заказов отклонены' else 'FAIL B6: ' || string_agg(q, ' | ') end
from (values
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":2,"q":1}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Зелёный"}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий","q":100}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий","q":1.5}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":"1","v":"Синий"}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий"}]', 'И', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий"}]', 'Ион', '+79001234567', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий"}]', 'Ион', '+37360000001', '', '')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий"}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1', 'почтой')$$),
  ($$select public.place_order('00000000-0000-0000-0000-0000000000ff', '[{"id":1,"v":"Синий"}]', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$),
  ($$select public.place_order('00000000-0000-0000-0000-00000000000b', '{"id":1}', 'Ион', '+37360000001', 'Кишинёв', 'ул. 1')$$)
) t(q) where pg_temp.fails(q) <> 'P0001';

-- Самовывоз: адрес не нужен
select case when public.place_order('00000000-0000-0000-0000-00000000000c', '[{"id":2,"q":3}]', 'Ион', '+37360000001', '', 'что-то', 'pickup') = 2
  then 'PASS B7: самовывоз оформляется без адреса' else 'FAIL B7' end;
reset role;
select case when address = '' and delivery = 'pickup' and (items -> 0 ->> 'q')::int = 3 and (items -> 0 ->> 'p')::numeric = 500 and (items -> 0 ->> 'v') = ''
  then 'PASS B8: при самовывозе адрес не хранится, цена и количество записаны' else 'FAIL B8' end from public.orders where id = 2;
select case when buyer_id is null and buyer_name = 'Ион' and status = 'new' and (items -> 0 ->> 'p')::numeric = 1200 and (items -> 0 ->> 't') = 'Товар продавца' and (items -> 0 ->> 'q')::int = 2
  then 'PASS B9: цена и название взяты из объявления (цена варианта), имя без лишних пробелов' else 'FAIL B9' end from public.orders where id = 1;

-- ---------- Вошедший покупатель ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;
insert into public.buyer_info (user_id, full_name, phone, city, address) values ('00000000-0000-0000-0000-00000000000a', 'Анна', '+37369111222', 'Бельцы', 'ул. Мира, 5');
select case when count(*) = 1 then 'PASS C1: покупатель сохранил адрес и телефон' else 'FAIL C1' end from public.buyer_info;
select case when pg_temp.fails('insert into public.buyer_info (user_id, full_name) values (''00000000-0000-0000-0000-00000000000b'', ''Чужой'')') = '42501'
  then 'PASS C2: записать адрес за другого нельзя' else 'FAIL C2' end;
select case when pg_temp.fails('update public.buyer_info set phone = ''12345''') = '23514' then 'PASS C3: телефон в адресе — только молдавский' else 'FAIL C3' end;
select case when public.place_order('00000000-0000-0000-0000-00000000000b', '[{"id":1,"v":"Синий","q":1}]', 'Анна', '+37369111222', 'Бельцы', 'ул. Мира, 5') = 3
  then 'PASS C4: вошедший покупатель оформил заказ' else 'FAIL C4' end;
select case when count(*) = 1 and min(id) = 3 and (min(items::text)::jsonb -> 0 ->> 'p')::numeric = 1000
  then 'PASS C5: покупатель видит только свой заказ; у варианта без своей цены — цена объявления' else 'FAIL C5' end from public.orders;
select case when pg_temp.fails('update public.orders set status = ''done'' where id = 3') = '42501' then 'PASS C6: менять заказ напрямую нельзя' else 'FAIL C6' end;
select case when pg_temp.fails('select public.set_order_status(3, ''done'')') = 'P0001' then 'PASS C7: покупатель не может сам «выполнить» заказ' else 'FAIL C7' end;
select case when pg_temp.fails('select public.set_order_status(1, ''cancelled'')') = 'P0001' then 'PASS C8: чужой заказ отменить нельзя' else 'FAIL C8' end;

-- ---------- Продавец ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select case when count(*) = 2 and bool_and(seller_id = '00000000-0000-0000-0000-00000000000b') then 'PASS D1: продавец видит заказы только на свои товары' else 'FAIL D1' end from public.orders;
select case when count(*) = 0 then 'PASS D2: чужой адрес из профиля продавцу не виден' else 'FAIL D2' end from public.buyer_info;
select case when pg_temp.fails('select public.place_order(''00000000-0000-0000-0000-00000000000b'', ''[{"id":1,"v":"Синий"}]'', ''Сам'', ''+37360000001'', ''Кишинёв'', ''ул. 1'')') = 'P0001'
  then 'PASS D3: заказать у самого себя нельзя' else 'FAIL D3' end;
select case when public.set_order_status(1, 'accepted') = 'accepted' and public.set_order_status(1, 'sent') = 'sent' and public.set_order_status(1, 'done') = 'done'
  then 'PASS D4: продавец ведёт заказ: принят → отправлен → выполнен' else 'FAIL D4' end;
select case when pg_temp.fails('select public.set_order_status(1, ''new'')') = 'P0001' and pg_temp.fails('select public.set_order_status(1, ''cancelled'')') = 'P0001'
  then 'PASS D5: выполненный заказ уже не меняется' else 'FAIL D5' end;
select case when pg_temp.fails('select public.set_order_status(3, ''взлом'')') = 'P0001' and pg_temp.fails('select public.set_order_status(2, ''accepted'')') = 'P0001'
  then 'PASS D6: неизвестный статус и чужой заказ отклонены' else 'FAIL D6' end;
select case when public.set_order_status(3, 'accepted') = 'accepted' then 'PASS D7: продавец принял заказ покупателя' else 'FAIL D7' end;

-- Покупатель: принятый заказ отменить уже нельзя
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select case when pg_temp.fails('select public.set_order_status(3, ''cancelled'')') = 'P0001' then 'PASS E1: принятый заказ покупатель сам не отменяет' else 'FAIL E1' end;
select case when public.place_order('00000000-0000-0000-0000-00000000000c', '[{"id":2}]', 'Анна', '+37369111222', 'Бельцы', 'ул. Мира, 5') = 4
  and public.set_order_status(4, 'cancelled') = 'cancelled' then 'PASS E2: новый заказ покупатель отменяет' else 'FAIL E2' end;
reset role;
select case when status = 'cancelled' and cancelled_by = 'buyer' and updated_at is not null then 'PASS E3: записано, что отменил покупатель' else 'FAIL E3' end from public.orders where id = 4;

-- ---------- Удаление аккаунтов ----------
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select case when (select count(*) from public.buyer_info) = 0 and (select buyer_id is null and buyer_name = 'Анна' from public.orders where id = 3)
  then 'PASS F1: покупатель удалил аккаунт — адрес удалён, заказ у продавца остался' else 'FAIL F1' end;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select case when count(*) = 0 then 'PASS F2: продавец удалил аккаунт — его заказы удалены' else 'FAIL F2' end from public.orders where seller_id = '00000000-0000-0000-0000-00000000000b';

-- ---------- Ограничение от спама ----------
select pg_temp.as_user(null);
set role anon;
do $$
declare n int := 0;
begin
  for i in 1..12 loop
    begin
      perform public.place_order('00000000-0000-0000-0000-00000000000c', '[{"id":2}]', 'Спам', '+37360000002', '', '', 'pickup');
      n := n + 1;
    exception when sqlstate 'P0001' then null;
    end;
  end loop;
  -- у этого продавца уже есть два заказа без покупателя (B7 и заказ удалённого аккаунта), поэтому проходит ещё 8
  raise notice 'G1: из 12 попыток прошло %', n;
end $$;
reset role;
select case when count(*) = 10 then 'PASS G1: гости — не больше 10 заказов в час одному продавцу' else 'FAIL G1: ' || count(*) end
from public.orders where buyer_id is null and seller_id = '00000000-0000-0000-0000-00000000000c';
