\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Проверки обновления №20 (одобрение продавцов). Свежая база после setup.sql и обновлений 13, 16, 17, 18, 19, 20.
-- Пользователи стенда: …0a — будущий администратор, …0b и …0c — продавцы с объявлениями (1 и 2), …0d — новичок без объявлений.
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

alter table public.profiles add column if not exists business_kind text;
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000d');
insert into public.profiles (id, nickname, display_name) values ('00000000-0000-0000-0000-00000000000d', 'newbie', 'Новичок');

select case when public.db_version() >= 20 then 'PASS A1: номер обновления не меньше 20' else 'FAIL A1' end;
select case when (select count(*) from public.seller_requests where status = 'approved') = 2
  and not exists (select 1 from public.seller_requests where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000d'))
  then 'PASS A2: у кого объявления уже были, тот одобрен; остальным заявка нужна' else 'FAIL A2' end;
select case when count(*) = 2 and bool_and(permissive = 'RESTRICTIVE') then 'PASS A3: повторный запуск скрипта не задвоил правила' else 'FAIL A3' end
from pg_policies where schemaname = 'public' and tablename = 'listings' and policyname like 'approved sellers%';

-- ---------- Пока администраторов нет: одобрять некому, продают все ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
set role authenticated;
select case when public.seller_status() ->> 'status' = 'open' and public.seller_ok() then 'PASS B1: без администраторов одобрение не требуется' else 'FAIL B1' end;
insert into public.listings (id, title) values (20, 'Первое объявление новичка');
select case when exists (select 1 from public.listings where id = 20) then 'PASS B2: без администраторов новичок разместил объявление' else 'FAIL B2' end;
reset role;

insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

-- ---------- Гость ----------
select pg_temp.as_user(null);
set role anon;
select case when count(*) = 0 then 'PASS C1: гостю заявки и решения недоступны' else 'FAIL C1: ' || string_agg(q, ' | ') end
from (values
  ('select public.seller_status()'), ('select public.seller_apply(repeat(''я продаю '', 5), ''+37360000000'')'), ('select public.seller_ok()'),
  ('select public.admin_seller_requests()'), ('select public.admin_seller_decide(''00000000-0000-0000-0000-00000000000d'', true)'),
  ('select count(*) from public.seller_requests'), ('insert into public.listings (title) values (''от гостя'')')
) t(q) where pg_temp.fails(q) <> '42501';

-- ---------- Новичок: появился администратор — без заявки продавать нельзя ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
set role authenticated;
select case when public.seller_status() ->> 'status' = 'none' and not public.seller_ok() then 'PASS D1: у новичка заявки нет' else 'FAIL D1' end;
select case when pg_temp.fails('insert into public.listings (title) values (''Без одобрения'')') = '42501' then 'PASS D2: без одобрения объявление не добавить' else 'FAIL D2' end;
select case when pg_temp.fails('update public.listings set title = ''Правка без одобрения'' where id = 20') = '42501' then 'PASS D3: без одобрения своё объявление не изменить' else 'FAIL D3' end;
select case when count(*) = 0 then 'PASS D4: новичку недоступны чужие заявки, решения и сама таблица' else 'FAIL D4: ' || string_agg(q, ' | ') end
from (values
  ('select public.admin_seller_requests()'), ('select public.admin_seller_decide(''00000000-0000-0000-0000-00000000000d'', true)'),
  ('select count(*) from public.seller_requests'),
  ('insert into public.seller_requests (user_id, status) values (''00000000-0000-0000-0000-00000000000d'', ''approved'')'),
  ('update public.seller_requests set status = ''approved''')
) t(q) where pg_temp.fails(q) <> '42501';
select case when pg_temp.fails('select public.seller_apply(''коротко'', ''+37360000000'')') = 'P0001'
  and pg_temp.fails('select public.seller_apply(repeat(''х'', 1001), ''+37360000000'')') = 'P0001'
  and pg_temp.fails('select public.seller_apply(repeat(''я продаю мёд '', 3), ''060000000'')') = 'P0001'
  and pg_temp.fails('select public.seller_apply(repeat(''я продаю мёд '', 3), '''')') = 'P0001'
  then 'PASS D5: слишком короткая или длинная заявка и неверный телефон отклонены' else 'FAIL D5' end;
select case when public.seller_apply('  Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.  ', ' +37360000000 ') = 'pending'
  then 'PASS D6: заявка подана' else 'FAIL D6' end;
select case when s ->> 'status' = 'pending' and s ->> 'about' = 'Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.' and s ->> 'phone' = '+37360000000'
  then 'PASS D7: человек видит свою заявку, текст без лишних пробелов' else 'FAIL D7: ' || s::text end from (select public.seller_status() s) x;
select public.seller_apply('Продаю мёд и воск со своей пасеки в Оргееве.', '+37360000001') as d8 \gset
select case when :'d8' = 'pending' and public.seller_status() ->> 'phone' = '+37360000001'
  then 'PASS D8: заявку на рассмотрении можно поправить' else 'FAIL D8' end;
select case when pg_temp.fails('insert into public.listings (title) values (''Пока ждёт'')') = '42501' then 'PASS D9: пока заявка ждёт, продавать нельзя' else 'FAIL D9' end;
reset role;
select case when (select count(*) from public.seller_requests where user_id = '00000000-0000-0000-0000-00000000000d' and tries = 0) = 1
  then 'PASS D10: одна заявка на человека' else 'FAIL D10' end;

-- ---------- Прежний продавец и администратор продают без заявки ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select case when public.seller_status() ->> 'status' = 'approved' and pg_temp.fails('insert into public.listings (id, title) values (21, ''Ещё товар продавца'')') = 'прошло'
  and pg_temp.fails('update public.listings set title = ''Товар продавца, правка'' where id = 1') = 'прошло'
  then 'PASS E1: прежний продавец добавляет и правит объявления как раньше' else 'FAIL E1' end;
select case when pg_temp.fails('update public.listings set title = ''Чужое'' where id = 2 returning id') = 'прошло' and (select title from public.listings where id = 2) = 'Чужой товар'
  then 'PASS E2: чужое объявление по-прежнему не изменить' else 'FAIL E2' end;
select case when public.seller_apply('Повторная заявка уже одобренного продавца.', '+37360000002') = 'approved' then 'PASS E3: одобренному заявка не нужна — статус не сбрасывается' else 'FAIL E3' end;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select case when public.seller_status() ->> 'status' = 'approved' and pg_temp.fails('insert into public.listings (id, title) values (22, ''Товар администратора'')') = 'прошло'
  then 'PASS E4: администратор продаёт без заявки' else 'FAIL E4' end;

-- ---------- Администратор: заявки и решения ----------
select case when (public.admin_stats() ->> 'sellers')::int = 1 then 'PASS F1: в сводке одна заявка ждёт решения' else 'FAIL F1' end;
select case when jsonb_array_length(r) = 1 and r -> 0 ->> 'nickname' = 'newbie' and r -> 0 ->> 'phone' = '+37360000001' and r -> 0 ->> 'about' like 'Продаю мёд и воск%' and (r -> 0 ->> 'listings')::int = 1
  then 'PASS F2: администратор видит заявку: кто, телефон, текст, сколько объявлений' else 'FAIL F2: ' || r::text end from (select public.admin_seller_requests() r) x;
select case when pg_temp.fails('select public.admin_seller_decide(''00000000-0000-0000-0000-00000000000d'', false, '' '')') = 'P0001' then 'PASS F3: отклонить без причины нельзя' else 'FAIL F3' end;
select case when public.admin_seller_decide('00000000-0000-0000-0000-00000000000d', false, 'Напишите, пожалуйста, в каком городе вы находитесь.') = 'rejected'
  and (public.admin_stats() ->> 'sellers')::int = 0 and jsonb_array_length(public.admin_seller_requests('rejected')) = 1
  then 'PASS F4: заявка отклонена с причиной' else 'FAIL F4' end;
select case when pg_temp.fails('select public.admin_seller_decide(gen_random_uuid(), true)') = 'P0001' then 'PASS F5: решение по несуществующему человеку невозможно' else 'FAIL F5' end;
select case when pg_temp.fails('select public.admin_seller_decide(''00000000-0000-0000-0000-00000000000a'', false, ''проверка'')') = 'P0001' then 'PASS F6: администратору запретить продавать нельзя' else 'FAIL F6' end;

-- ---------- Новичок: отказ, повторная заявка, одобрение ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select case when s ->> 'status' = 'rejected' and s ->> 'note' = 'Напишите, пожалуйста, в каком городе вы находитесь.' and not public.seller_ok()
  then 'PASS G1: человек видит отказ и причину' else 'FAIL G1: ' || s::text end from (select public.seller_status() s) x;
select public.seller_apply('Продаю мёд и воск со своей пасеки, город Оргеев.', '+37360000001') as g2 \gset
select case when :'g2' = 'pending' and public.seller_status() ->> 'note' = '' and public.seller_status() ->> 'status' = 'pending'
  then 'PASS G2: после отказа заявку можно подать снова' else 'FAIL G2' end;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select case when public.admin_seller_decide('00000000-0000-0000-0000-00000000000d', true) = 'approved' and jsonb_array_length(public.admin_seller_requests('approved')) = 3
  then 'PASS G3: администратор одобрил заявку' else 'FAIL G3' end;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select case when public.seller_status() ->> 'status' = 'approved' and pg_temp.fails('insert into public.listings (id, title) values (23, ''Мёд липовый'')') = 'прошло'
  and pg_temp.fails('update public.listings set title = ''Мёд липовый, 1 л'' where id = 23') = 'прошло'
  then 'PASS G4: одобренный продавец добавляет и правит объявления' else 'FAIL G4' end;

-- ---------- Отзыв разрешения ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select case when public.admin_seller_decide('00000000-0000-0000-0000-00000000000d', false, 'Жалобы покупателей на обман') = 'rejected' then 'PASS H1: администратор отозвал разрешение' else 'FAIL H1' end;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select case when pg_temp.fails('insert into public.listings (title) values (''После отзыва'')') = '42501' and pg_temp.fails('update public.listings set title = ''Правка после отзыва'' where id = 23') = '42501'
  then 'PASS H2: после отзыва разрешения добавлять и править нельзя' else 'FAIL H2' end;
delete from public.listings where id = 23;
select case when not exists (select 1 from public.listings where id = 23) then 'PASS H3: удалить своё объявление можно всегда' else 'FAIL H3' end;
reset role;
update public.seller_requests set tries = 5 where user_id = '00000000-0000-0000-0000-00000000000d';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
set role authenticated;
select case when pg_temp.fails('select public.seller_apply(''Шестая заявка подряд после пяти отказов.'', ''+37360000001'')') = 'P0001' then 'PASS H4: после пяти отказов — только через поддержку' else 'FAIL H4' end;

-- ---------- Журнал ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select case when (select count(*) from jsonb_array_elements(g) e where e ->> 'action' = 'approve_seller') = 1
  and exists (select 1 from jsonb_array_elements(g) e where e ->> 'action' = 'reject_seller' and e ->> 'note' like 'Напишите%' and e ->> 'target' like '%@newbie')
  and exists (select 1 from jsonb_array_elements(g) e where e ->> 'action' = 'revoke_seller' and e ->> 'note' = 'Жалобы покупателей на обман')
  then 'PASS I1: одобрение, отказ и отзыв разрешения записаны в журнал' else 'FAIL I1: ' || g::text end from (select public.admin_log_list() g) x;
reset role;

-- ---------- Удаление аккаунта и исчезновение администраторов ----------
delete from auth.users where id = '00000000-0000-0000-0000-00000000000d';
select case when not exists (select 1 from public.seller_requests where user_id = '00000000-0000-0000-0000-00000000000d') then 'PASS J1: заявка удаляется вместе с аккаунтом' else 'FAIL J1' end;
delete from public.admins;
delete from public.seller_requests where user_id = '00000000-0000-0000-0000-00000000000c';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
set role authenticated;
select case when public.seller_status() ->> 'status' = 'open' and pg_temp.fails('insert into public.listings (title) values (''Снова без администраторов'')') = 'прошло'
  then 'PASS J2: если администраторов не осталось, сайт не блокируется — продают все' else 'FAIL J2' end;
reset role;
