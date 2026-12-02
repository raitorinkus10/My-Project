\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Проверки обновления №19 (администрация и поддержка). Свежая база после setup.sql и обновлений 13, 16, 17, 18, 19.
-- Пользователи стенда: …0a — администратор, …0b — продавец (объявление 1), …0c — другой продавец (объявление 2).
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

insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');
update public.profiles set avatar = '00000000-0000-0000-0000-00000000000c/avatar.webp' where id = '00000000-0000-0000-0000-00000000000c';
insert into public.reviews (author_id, target_id, role, rating, text) values ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000b', 'seller', 1, 'Обман!');

select case when public.db_version() >= 19 then 'PASS A1: номер обновления не меньше 19' else 'FAIL A1' end;

-- ---------- Гость ----------
select pg_temp.as_user(null);
set role anon;
insert into public.reports (listing_id, reason) values (1, 'Мошенничество'), (1, 'Спам или реклама'), (2, 'Неверная категория');
select case when public.is_admin() = false then 'PASS B1: гость — не администратор' else 'FAIL B1' end;
select case when count(*) = 0 then 'PASS B2: гостю функции администрации недоступны' else 'FAIL B2: ' || string_agg(q, ' | ') end
from (values
  ('select public.admin_reports()'), ('select public.admin_stats()'), ('select public.admin_users('''')'), ('select public.admin_log_list()'),
  ('select public.admin_delete_listing(1, ''x'')'), ('select public.admin_delete_review(1, ''x'')'),
  ('select public.admin_delete_user(''00000000-0000-0000-0000-00000000000b'', ''x'')'), ('select public.admin_set_admin(''00000000-0000-0000-0000-00000000000b'', true)'),
  ('select public.admin_close_report(1)'), ('select public.support_admin_threads()'), ('select public.support_admin_read(gen_random_uuid())'),
  ('select public.support_admin_reply(gen_random_uuid(), ''x'')'), ('select public.support_admin_close(gen_random_uuid())'),
  ('select count(*) from public.admins'), ('select count(*) from public.admin_log'), ('select count(*) from public.support_threads'),
  ('select count(*) from public.support_messages'), ('insert into public.admins (user_id) values (''00000000-0000-0000-0000-00000000000b'')'),
  ('select public.support_my_thread(null)')
) t(q) where pg_temp.fails(q) <> '42501';

-- ---------- Обычный продавец ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select case when public.is_admin() = false then 'PASS C1: обычный пользователь — не администратор' else 'FAIL C1' end;
select case when count(*) = 0 then 'PASS C2: обычному пользователю функции администрации недоступны' else 'FAIL C2: ' || string_agg(q, ' | ') end
from (values
  ('select public.admin_reports()'), ('select public.admin_stats()'), ('select public.admin_users('''')'), ('select public.admin_log_list()'),
  ('select public.admin_delete_listing(2, ''x'')'), ('select public.admin_delete_review(1, ''x'')'),
  ('select public.admin_delete_user(''00000000-0000-0000-0000-00000000000c'', ''x'')'), ('select public.admin_set_admin(''00000000-0000-0000-0000-00000000000b'', true)'),
  ('select public.admin_close_report(1)'), ('select public.support_admin_threads()'), ('select public.support_admin_reply(gen_random_uuid(), ''x'')'),
  ('select count(*) from public.admins'), ('insert into public.admins (user_id) values (''00000000-0000-0000-0000-00000000000b'')'),
  ('select count(*) from public.support_messages'), ('delete from public.admin_log')
) t(q) where pg_temp.fails(q) <> '42501';
reset role;
select case when (select count(*) from public.listings) = 2 and (select count(*) from public.reviews) = 1 and (select count(*) from public.admins) = 1
  then 'PASS C3: после попыток всё на месте' else 'FAIL C3' end;

-- ---------- Поддержка: вошедший пользователь ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select public.support_send('  Здравствуйте, не могу изменить объявление  ') as t1 \gset
select case when public.support_send('Второе сообщение') = :'t1' then 'PASS D1: у вошедшего одна переписка, сообщения идут в неё' else 'FAIL D1' end;
select case when jsonb_array_length(r -> 'messages') = 2 and r -> 'messages' -> 0 ->> 'body' = 'Здравствуйте, не могу изменить объявление' and (r -> 'messages' -> 0 ->> 'admin')::boolean = false
  then 'PASS D2: пользователь читает свою переписку, текст без лишних пробелов' else 'FAIL D2' end from (select public.support_read() r) x;
select case when pg_temp.fails('select public.support_send(''   '')') = 'P0001' and pg_temp.fails('select public.support_send(repeat(''x'', 2001))') = 'P0001'
  then 'PASS D3: пустое и слишком длинное сообщение отклонены' else 'FAIL D3' end;

-- ---------- Поддержка: гость ----------
select pg_temp.as_user(null);
set role anon;
select public.support_send('Как оформить заказ?', null, ' Олег ') as t2 \gset
select case when :'t2' <> :'t1' and public.support_send('И ещё вопрос', :'t2') = :'t2' then 'PASS E1: гость пишет без входа; по коду из браузера сообщения идут в ту же переписку' else 'FAIL E1' end;
select case when jsonb_array_length(public.support_read(:'t2') -> 'messages') = 2 then 'PASS E2: гость читает переписку по своему коду' else 'FAIL E2' end;
select case when jsonb_array_length(public.support_read(:'t1') -> 'messages') = 0 and public.support_read(:'t1') ->> 'thread' is null
  then 'PASS E3: чужую переписку (вошедшего пользователя) гость по её номеру не читает' else 'FAIL E3' end;
select case when jsonb_array_length(public.support_read(gen_random_uuid()) -> 'messages') = 0 and jsonb_array_length(public.support_read() -> 'messages') = 0
  then 'PASS E4: без кода или с выдуманным кодом — пусто' else 'FAIL E4' end;
select case when public.support_send('В чужую переписку', :'t1') not in (:'t1', :'t2') then 'PASS E5: написать в переписку вошедшего пользователя гость не может (создаётся своя)' else 'FAIL E5' end;

-- ---------- Администратор ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;
select case when public.is_admin() then 'PASS F1: администратор распознан' else 'FAIL F1' end;
select case when (s ->> 'reports')::int = 3 and (s ->> 'support')::int = 3 and (s ->> 'listings')::int = 2 and (s ->> 'users')::int = 3
  then 'PASS F2: сводка: 3 жалобы, 3 переписки ждут ответа' else 'FAIL F2: ' || s::text end from (select public.admin_stats() s) x;
select case when jsonb_array_length(r) = 3 and r -> 0 ->> 'title' is not null and exists (select 1 from jsonb_array_elements(r) e where e ->> 'nickname' = 'seller' and (e ->> 'open_count')::int = 2)
  then 'PASS F3: жалобы видны вместе с объявлением и продавцом' else 'FAIL F3: ' || r::text end from (select public.admin_reports() r) x;
select case when public.admin_close_report((select (e ->> 'id')::bigint from jsonb_array_elements(public.admin_reports()) e where (e ->> 'listing_id')::int = 2)) = 1 and jsonb_array_length(public.admin_reports()) = 2 and jsonb_array_length(public.admin_reports(false)) = 1
  then 'PASS F4: жалоба закрыта и ушла в разобранные' else 'FAIL F4' end;
-- Поддержка: ответ
select case when jsonb_array_length(t) = 3 and exists (select 1 from jsonb_array_elements(t) e where e ->> 'name' = 'Олег' and e ->> 'last' = 'И ещё вопрос' and (e ->> 'unread_admin')::int = 2)
  and exists (select 1 from jsonb_array_elements(t) e where e ->> 'nickname' = 'seller')
  then 'PASS F5: администратор видит переписки: кто писал, последнее сообщение, сколько непрочитанных' else 'FAIL F5: ' || t::text end from (select public.support_admin_threads() t) x;
select case when jsonb_array_length(public.support_admin_read(:'t2')) = 2 and public.support_admin_reply(:'t2', 'Нажмите «Оформить заказ» в корзине.') > 0
  then 'PASS F6: администратор прочитал и ответил' else 'FAIL F6' end;
select case when pg_temp.fails('select public.support_admin_reply(gen_random_uuid(), ''в никуда'')') = 'P0001' then 'PASS F7: ответить в несуществующую переписку нельзя' else 'FAIL F7' end;
select case when public.support_admin_close(:'t2') = 'closed' and jsonb_array_length(public.support_admin_threads()) = 2 and jsonb_array_length(public.support_admin_threads(false)) = 1
  then 'PASS F8: переписка закрыта' else 'FAIL F8' end;

-- Гость видит ответ; новое сообщение снова открывает переписку
select pg_temp.as_user(null);
set role anon;
select case when public.support_unread(:'t2') = 1 then 'PASS G1: у гостя значок: один непрочитанный ответ' else 'FAIL G1' end;
select case when jsonb_array_length(r -> 'messages') = 3 and (r -> 'messages' -> 2 ->> 'admin')::boolean and r ->> 'status' = 'closed'
  then 'PASS G2: гость прочитал ответ поддержки' else 'FAIL G2' end from (select public.support_read(:'t2') r) x;
select case when public.support_unread(:'t2') = 0 then 'PASS G2b: после чтения значок сброшен' else 'FAIL G2b' end;
select case when public.support_send('Спасибо!', :'t2') = :'t2' then 'PASS G3: гость ответил в ту же переписку' else 'FAIL G3' end;
reset role;
select case when status = 'open' and unread_admin = 1 then 'PASS G4: новое сообщение снова открыло переписку' else 'FAIL G4' end from public.support_threads where id = :'t2';

-- ---------- Удаление ----------
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;
select case when public.admin_delete_listing(1, 'Мошенничество, две жалобы') = array['a','b'] then 'PASS H1: администратор удалил объявление, получил список его фото' else 'FAIL H1' end;
select case when pg_temp.fails('select public.admin_delete_listing(1, '''')') = 'P0001' then 'PASS H2: удалить несуществующее объявление нельзя' else 'FAIL H2' end;
select case when jsonb_array_length(v) = 1 and v -> 0 ->> 'target' is not null and v -> 0 ? 'rating' and jsonb_array_length(public.admin_reviews('нет такого текста 100%')) = 0
  then 'PASS H2b: администратор видит последние отзывы и ищет по ним' else 'FAIL H2b: ' || v::text end from (select public.admin_reviews('') v) x;
select public.admin_delete_review((select min(id) from public.reviews), 'Оскорбление');
select case when pg_temp.fails('select public.admin_delete_user(''00000000-0000-0000-0000-00000000000a'', '''')') = 'P0001' then 'PASS H3: себя администратор так не удаляет' else 'FAIL H3' end;
select case when public.admin_set_admin('00000000-0000-0000-0000-00000000000b', true) and pg_temp.fails('select public.admin_delete_user(''00000000-0000-0000-0000-00000000000b'', '''')') = 'P0001'
  then 'PASS H4: другого администратора удалить нельзя, пока с него не сняты права' else 'FAIL H4' end;
select case when pg_temp.fails('select public.admin_set_admin(''00000000-0000-0000-0000-00000000000a'', false)') = 'P0001' then 'PASS H5: снять права с самого себя нельзя' else 'FAIL H5' end;
select case when public.admin_set_admin('00000000-0000-0000-0000-00000000000b', false) = false then 'PASS H6: права администратора сняты' else 'FAIL H6' end;
select case when u @> '[{"nickname":"other","listings":1,"is_admin":false}]' and jsonb_array_length(u) = 1 then 'PASS H7: поиск людей по нику' else 'FAIL H7: ' || u::text end from (select public.admin_users('oth') u) x;
select case when jsonb_array_length(public.admin_users('100%')) = 0 and jsonb_array_length(public.admin_users('')) = 3 then 'PASS H8: знаки % и _ в поиске — обычные буквы; пустой поиск показывает всех' else 'FAIL H8' end;
select case when public.admin_delete_user('00000000-0000-0000-0000-00000000000c', 'Спам') = array['00000000-0000-0000-0000-00000000000c/avatar.webp']
  then 'PASS H9: администратор удалил аккаунт, получил список файлов (фото объявлений и аватар)' else 'FAIL H9' end;
select case when jsonb_array_length(g) = 5 and g -> 0 ->> 'action' = 'delete_user' and g -> 0 ->> 'note' = 'Спам' and g -> 0 ->> 'admin' = 'Raitorinkus'
  and exists (select 1 from jsonb_array_elements(g) e where e ->> 'action' = 'delete_listing' and e ->> 'target' like '%Товар продавца%' and e ->> 'note' = 'Мошенничество, две жалобы')
  then 'PASS H10: все действия записаны в журнал: кто, что, почему' else 'FAIL H10: ' || g::text end from (select public.admin_log_list() g) x;
reset role;
select case when (select count(*) from public.listings) = 0 and (select count(*) from public.reviews) = 0 and (select count(*) from public.reports) = 0
  and (select count(*) from public.profiles) = 2 and (select count(*) from auth.users) = 2
  then 'PASS H11: объявления, отзыв, жалобы и аккаунт действительно удалены; остальные аккаунты на месте' else 'FAIL H11' end;

-- Удалённый пользователь: его переписка с поддержкой удалена вместе с аккаунтом
delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select case when not exists (select 1 from public.support_threads where id = :'t1') and (select count(*) from public.support_threads) = 2
  then 'PASS I1: при удалении аккаунта его переписка с поддержкой удаляется' else 'FAIL I1' end;
