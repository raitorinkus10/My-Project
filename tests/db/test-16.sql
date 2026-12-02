\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
create or replace function pg_temp.as_user(u text, r text default 'authenticated') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', case when u is null then '' else json_build_object('sub', u, 'role', r)::text end, false);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

-- A. Гость (без входа) оставляет отзыв о продавце
select pg_temp.as_user(null);
set role anon;
insert into public.reviews (target_id, role, rating, text, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Всё отлично', '  Мария  ');
select case when count(*) = 1 and min(guest_name) = 'Мария' and min(author_id::text) is null then 'PASS A1: отзыв гостя сохранён, имя без лишних пробелов' else 'FAIL A1' end from public.reviews where target_id = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  begin insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Я'); raise exception 'FAIL A2';
  exception when check_violation then raise notice 'PASS A2: имя короче двух букв не проходит'; end;
  begin insert into public.reviews (target_id, role, rating) values ('00000000-0000-0000-0000-00000000000b', 'seller', 5); raise exception 'FAIL A3';
  exception when check_violation then raise notice 'PASS A3: отзыв гостя без имени не проходит'; end;
  begin insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'buyer', 5, 'Мария'); raise exception 'FAIL A4';
  exception when check_violation then raise notice 'PASS A4: гость пишет только о продавце'; end;
  begin insert into public.reviews (author_id, target_id, role, rating) values ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000b', 'seller', 1); raise exception 'FAIL A5';
  exception when insufficient_privilege then raise notice 'PASS A5: гость не может подписаться чужим аккаунтом'; end;
  begin insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'seller', 9, 'Мария'); raise exception 'FAIL A6';
  exception when check_violation then raise notice 'PASS A6: оценка вне 1–5 не проходит'; end;
end $$;
-- Изменить или удалить отзыв гость не может: либо прав нет вовсе, либо правила доступа не дают ни одной строки
do $$ begin
  begin update public.reviews set rating = 1 where guest_name = 'Мария'; exception when insufficient_privilege then null; end;
  begin delete from public.reviews where guest_name = 'Мария'; exception when insufficient_privilege then null; end;
end $$;
select case when count(*) = 1 and min(rating) = 5 then 'PASS A7: гость не может изменить или удалить отзыв' else 'FAIL A7' end from public.reviews where guest_name = 'Мария';
-- Время отзыва ставит база: «состарить» отзыв, чтобы обойти ограничение, нельзя
insert into public.reviews (target_id, role, rating, guest_name, created_at) values ('00000000-0000-0000-0000-00000000000b', 'seller', 4, 'Старый', now() - interval '3 days');
select case when created_at > now() - interval '1 minute' then 'PASS A9: время отзыва гостя ставит база' else 'FAIL A9' end from public.reviews where guest_name = 'Старый';
-- Не больше 5 отзывов гостей в час об одном продавце
insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Третий'), ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Четвёртый'), ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Пятый');
do $$ begin
  begin insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000b', 'seller', 5, 'Шестой'); raise exception 'FAIL A10: шестой отзыв за час прошёл';
  exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'PASS A10: шестой отзыв гостя за час отклонён'; end;
end $$;
insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000c', 'seller', 3, 'Другому продавцу');
select 'PASS A11: о другом продавце гость писать по-прежнему может' where exists (select 1 from public.reviews where guest_name = 'Другому продавцу');
reset role;

-- B. Вошедший пользователь оставляет отзыв как раньше, ограничения гостей его не касаются
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
set role authenticated;
insert into public.reviews (author_id, target_id, role, rating, text) values ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000b', 'seller', 4, 'Хорошо');
select case when count(*) = 1 then 'PASS B1: отзыв с аккаунта сохраняется' else 'FAIL B1' end from public.reviews where author_id = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  begin insert into public.reviews (author_id, target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000a', 'seller', 4, 'Имя'); raise exception 'FAIL B2';
  exception when check_violation then raise notice 'PASS B2: у отзыва с аккаунта не бывает имени гостя'; end;
  begin insert into public.reviews (target_id, role, rating, guest_name) values ('00000000-0000-0000-0000-00000000000a', 'seller', 4, 'Имя'); raise exception 'FAIL B3';
  exception when insufficient_privilege then raise notice 'PASS B3: вошедший пользователь пишет от своего имени, а не как гость'; end;
end $$;
update public.reviews set rating = 5 where author_id = '00000000-0000-0000-0000-00000000000c';
select case when rating = 5 then 'PASS B4: свой отзыв можно изменить' else 'FAIL B4' end from public.reviews where author_id = '00000000-0000-0000-0000-00000000000c';
select case when avg = 4.8 and count = 6 then 'PASS B5: рейтинг продавца считает и отзывы гостей' else 'FAIL B5 ' || avg || ' ' || count end
  from (select round(avg(rating), 1) as avg, count(*) as count from public.reviews where target_id = '00000000-0000-0000-0000-00000000000b') t;

-- C. Реквизиты для оплаты: продавец пишет свои, чужие изменить нельзя, длина ограничена
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
update public.profiles set payment_info = 'Карта MAIB 4356 9600 0000 0000, Иван П. Рассрочка возможна.' where id = '00000000-0000-0000-0000-00000000000b';
select case when payment_info like 'Карта MAIB%' then 'PASS C1: продавец сохраняет свои реквизиты' else 'FAIL C1' end from public.profiles where id = '00000000-0000-0000-0000-00000000000b';
update public.profiles set payment_info = 'взлом' where id = '00000000-0000-0000-0000-00000000000c';
select case when payment_info is null then 'PASS C2: чужие реквизиты изменить нельзя' else 'FAIL C2' end from public.profiles where id = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  begin update public.profiles set payment_info = repeat('x', 501) where id = '00000000-0000-0000-0000-00000000000b'; raise exception 'FAIL C3';
  exception when check_violation then raise notice 'PASS C3: реквизиты длиннее 500 знаков не проходят'; end;
end $$;
reset role;
select pg_temp.as_user(null);
set role anon;
select case when payment_info like 'Карта MAIB%' then 'PASS C4: покупатель без входа видит реквизиты продавца' else 'FAIL C4' end from public.profiles where id = '00000000-0000-0000-0000-00000000000b';

-- D. Номера объявлений без пропусков
select case when public.db_version() >= 16 then 'PASS D1: номер обновления 16 или новее' else 'FAIL D1' end;
reset role;
select case when string_agg(id || ':' || public.listing_no(l.id), ',' order by id) = '1:1,2:2' then 'PASS D2: два объявления — номера 1 и 2' else 'FAIL D2' end from public.listings l;
insert into public.listings (id, user_id, title) values (7, '00000000-0000-0000-0000-00000000000b', 'Третье'), (12, '00000000-0000-0000-0000-00000000000c', 'Четвёртое');
select case when string_agg(id || ':' || public.listing_no(l.id), ',' order by id) = '1:1,2:2,7:3,12:4' then 'PASS D3: пропуски в адресах не дают пропусков в номерах' else 'FAIL D3' end from public.listings l;
delete from public.listings where id = 2;
select case when string_agg(id || ':' || public.listing_no(l.id), ',' order by id) = '1:1,7:2,12:3' then 'PASS D4: после удаления объявления следующие сдвигаются' else 'FAIL D4' end from public.listings l;
set role anon;
select case when public.listing_no(7) = 2 and public.listing_no(999) is null then 'PASS D5: номер виден посетителю без входа; у несуществующего объявления номера нет' else 'FAIL D5' end;
reset role;

-- E. Удаление аккаунта стирает всё, что с ним связано
delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select case when not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000b')
  and not exists (select 1 from public.listings where user_id = '00000000-0000-0000-0000-00000000000b')
  and not exists (select 1 from public.reviews where target_id = '00000000-0000-0000-0000-00000000000b' or author_id = '00000000-0000-0000-0000-00000000000b')
  then 'PASS E1: вместе с аккаунтом удалены профиль, объявления и отзывы о нём (в том числе гостевые)' else 'FAIL E1' end;
select case when string_agg(id || ':' || public.listing_no(l.id), ',' order by id) = '12:1' then 'PASS E2: оставшееся объявление стало №1' else 'FAIL E2 ' || string_agg(id || ':' || public.listing_no(l.id), ',') end from public.listings l;
select case when count(*) = 1 then 'PASS E3: чужие отзывы о других продавцах на месте' else 'FAIL E3' end from public.reviews where target_id = '00000000-0000-0000-0000-00000000000c';
