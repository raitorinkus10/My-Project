\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
create or replace function pg_temp.as_user(u text, r text default 'authenticated') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', case when u is null then '' else json_build_object('sub', u, 'role', r)::text end, false);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

select case when public.db_version() >= 17 then 'PASS A1: номер обновления не меньше 17' else 'FAIL A1' end;
select case when variants = '[]'::jsonb then 'PASS A2: у старых объявлений вариантов нет, они не изменились' else 'FAIL A2' end from public.listings where id = 1;

-- Продавец сохраняет варианты в своём объявлении
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
update public.listings set variants = '[{"n":"12/512 Black","p":14999},{"n":"12/256 White"},{"n":"8/128 Blue","p":null}]' where id = 1;
select case when jsonb_array_length(variants) = 3 then 'PASS B1: продавец сохраняет варианты (с ценой и без)' else 'FAIL B1' end from public.listings where id = 1;
update public.listings set variants = '[{"n":"Взлом"}]' where id = 2;
select case when variants = '[]'::jsonb then 'PASS B2: варианты чужого объявления изменить нельзя' else 'FAIL B2' end from public.listings where id = 2;
do $$
declare bad text; n int := 0;
begin
  foreach bad in array array[
    '{"n":"не список"}', '["строка"]', '[{"p":5}]', '[{"n":""}]', '[{"n":"  пробелы  "}]', '[{"n":"x","p":-1}]', '[{"n":"x","p":"100"}]',
    '[{"n":"x","extra":1}]', '[{"n":"Одинаковый"},{"n":"одинаковый"}]', '[{"n":"' || repeat('x', 41) || '"}]'
  ] loop
    begin
      update public.listings set variants = bad::jsonb where id = 1;
      raise exception 'FAIL B3: прошло %', bad;
    exception when check_violation then n := n + 1;
    end;
  end loop;
  raise notice 'PASS B3: % видов неправильных вариантов отклонены', n;
  begin
    update public.listings set variants = (select jsonb_agg(jsonb_build_object('n', 'v' || g)) from generate_series(1, 31) g) where id = 1;
    raise exception 'FAIL B4';
  exception when check_violation then raise notice 'PASS B4: больше 30 вариантов нельзя';
  end;
end $$;
select case when jsonb_array_length(variants) = 3 then 'PASS B5: после отклонённых попыток варианты прежние' else 'FAIL B5' end from public.listings where id = 1;
insert into public.listings (title, variants) values ('С вариантами сразу', '[{"n":"S"},{"n":"M","p":250}]');
select case when count(*) = 1 then 'PASS B6: новое объявление создаётся сразу с вариантами' else 'FAIL B6' end from public.listings where title = 'С вариантами сразу';
reset role;

-- Покупатель без входа видит варианты, но не контакт продавца
select pg_temp.as_user(null);
set role anon;
select case when variants -> 0 ->> 'n' = '12/512 Black' and (variants -> 0 ->> 'p')::numeric = 14999 then 'PASS C1: покупатель без входа видит варианты и цены' else 'FAIL C1' end from public.listings where id = 1;
do $$ begin
  begin perform contact from public.listings where id = 1; raise exception 'FAIL C2';
  exception when insufficient_privilege then raise notice 'PASS C2: контакт продавца гостю по-прежнему закрыт'; end;
  begin update public.listings set variants = '[]' where id = 1; raise exception 'FAIL C3';
  exception when insufficient_privilege then raise notice 'PASS C3: гость варианты менять не может'; end;
end $$;
reset role;
