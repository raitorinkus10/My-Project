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

-- B. Продавец не может сам включить себе продвижение
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
update public.listings set promoted_until = now() + interval '90 days', title = 'Товар продавца 2' where id = 1;
select case when promoted_until is null and title = 'Товар продавца 2' then 'PASS B1: продавец не может выставить срок сам, остальное сохраняется' else 'FAIL B1' end from public.listings where id = 1;
insert into public.listings (title, promoted_until) values ('Новый с накруткой', now() + interval '90 days');
select case when promoted_until is null then 'PASS B2: при создании срок тоже сбрасывается' else 'FAIL B2' end from public.listings where title = 'Новый с накруткой';

-- C. Заявки: своя проходит, чужая нет, вторая ожидающая на то же объявление нет
insert into public.promo_requests (listing_id) values (1);
select 'PASS C1: заявка на своё объявление создана, статус ' || status || ', дней ' || days from public.promo_requests where listing_id = 1;
do $$ begin
  begin insert into public.promo_requests (listing_id) values (2); raise exception 'FAIL C2: заявка на чужое объявление прошла';
  exception when insufficient_privilege then raise notice 'PASS C2: заявка на чужое объявление отклонена'; end;
  begin insert into public.promo_requests (listing_id) values (1); raise exception 'FAIL C3: дубль заявки прошёл';
  exception when unique_violation then raise notice 'PASS C3: вторая ожидающая заявка отклонена'; end;
  begin insert into public.promo_requests (listing_id, status) values (1, 'active'); raise exception 'FAIL C4: заявка сразу в статусе active прошла';
  exception when insufficient_privilege or unique_violation then raise notice 'PASS C4: нельзя создать заявку сразу оплаченной'; end;
  begin perform public.promo_decide((select id from public.promo_requests where listing_id = 1), true); raise exception 'FAIL C5: продавец подтвердил сам себе';
  exception when insufficient_privilege then raise notice 'PASS C5: продавец не может подтвердить оплату сам'; end;
  begin perform public.promo_grant(1, 30); raise exception 'FAIL C6: продавец включил продвижение сам';
  exception when insufficient_privilege then raise notice 'PASS C6: продавец не может включить продвижение вручную'; end;
end $$;
select case when public.is_admin() then 'FAIL C7' else 'PASS C7: продавец не администратор' end;
do $$ begin
  begin perform 1 from public.admins; raise exception 'FAIL C8: продавец читает список администраторов';
  exception when insufficient_privilege then raise notice 'PASS C8: продавец не видит таблицу администраторов'; end;
end $$;

-- D. Другой пользователь не видит чужую заявку
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
set role authenticated;
select case when count(*) = 0 then 'PASS D1: чужие заявки не видны' else 'FAIL D1' end from public.promo_requests;

-- E. Администратор (ник найден без учёта регистра) подтверждает оплату
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;
select case when public.is_admin() then 'PASS E1: владелец — администратор' else 'FAIL E1' end;
select case when count(*) = 1 then 'PASS E2: администратор видит заявки' else 'FAIL E2' end from public.promo_requests;
select case when u between now() + interval '29 days 23 hours' and now() + interval '30 days 1 hour'
  then 'PASS E3: после подтверждения объявление продвигается 30 дней' else 'FAIL E3' end
  from (select public.promo_decide((select id from public.promo_requests where listing_id = 1 and status = 'pending'), true, 30) as u offset 0) t;
select case when status = 'active' and decided_at is not null then 'PASS E4: заявка отмечена оплаченной' else 'FAIL E4' end from public.promo_requests where listing_id = 1;
select case when u between now() + interval '59 days 23 hours' and now() + interval '60 days 1 hour' then 'PASS E5: продление прибавляет срок к текущему' else 'FAIL E5' end from (select public.promo_grant(1, 30) as u offset 0) t;
select public.promo_grant(1, 0) is null;
select case when promoted_until is null then 'PASS E6: администратор может снять продвижение' else 'FAIL E6' end from public.listings where id = 1;
select case when u > now() then 'PASS E7: ручное включение по номеру объявления' else 'FAIL E7' end from (select public.promo_grant(2, 7) as u offset 0) t;
do $$ begin
  begin perform public.promo_decide((select max(id) from public.promo_requests), true); raise exception 'FAIL E8: заявку подтвердили дважды';
  exception when raise_exception then raise notice 'PASS E8: повторно подтвердить заявку нельзя'; end;
end $$;

-- F. Гость
reset role;
select pg_temp.as_user(null);
set role anon;
select case when public.is_admin() then 'FAIL F1' else 'PASS F1: гость не администратор' end;
select 'PASS F2: гость видит срок продвижения в объявлениях: ' || count(*) filter (where promoted_until > now()) from public.listings;
do $$ begin
  begin perform 1 from public.promo_requests; raise exception 'FAIL F3: гость читает заявки';
  exception when insufficient_privilege then raise notice 'PASS F3: гость не читает заявки'; end;
end $$;

-- G. Владелец в SQL Editor (без сайта) может менять срок напрямую
reset role;
update public.listings set promoted_until = now() + interval '5 days' where id = 1;
select case when promoted_until > now() then 'PASS G1: правка из SQL Editor работает' else 'FAIL G1' end from public.listings where id = 1;

-- H. Продавец отзывает свою ожидающую заявку; администратор отклоняет
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
insert into public.promo_requests (listing_id) values (1);
delete from public.promo_requests where listing_id = 1 and status = 'pending';
select case when count(*) = 0 then 'PASS H1: продавец отозвал ожидающую заявку' else 'FAIL H1' end from public.promo_requests where listing_id = 1 and status = 'pending';
delete from public.promo_requests where listing_id = 1 and status = 'active';
select case when count(*) = 1 then 'PASS H2: оплаченную заявку удалить нельзя' else 'FAIL H2' end from public.promo_requests where listing_id = 1 and status = 'active';
insert into public.promo_requests (listing_id) values (1);
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;
select public.promo_decide((select id from public.promo_requests where listing_id = 1 and status = 'pending'), false) is null;
select case when status = 'rejected' then 'PASS H3: администратор отклонил заявку' else 'FAIL H3' end from public.promo_requests where listing_id = 1 order by id desc limit 1;
reset role;
