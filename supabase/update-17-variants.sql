-- =====================================================================
-- Ярмарка: обновление базы №17 — варианты товара в одном объявлении
--
-- Продавец перечисляет варианты (цвет, память, размер…) прямо в объявлении:
-- «12/512 Black», «12/256 White» — и при желании ставит каждому свою цену.
-- Покупатель выбирает вариант и количество на странице товара.
--
-- Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run.
-- Скрипт можно запускать повторно. Существующие объявления не меняются
-- (у них просто нет вариантов). Сайт сам заметит обновление (db_version = 17).
-- =====================================================================

-- ---------- 1. Варианты ----------
-- Список вида [{"n": "12/512 Black", "p": 14999}, {"n": "12/256 White"}]:
-- n — название варианта (до 40 знаков), p — своя цена (необязательно).
alter table public.listings add column if not exists variants jsonb not null default '[]'::jsonb;

create or replace function public.listing_variants_ok(v jsonb)
returns boolean language plpgsql immutable as $$
declare
  e jsonb;
  names text[] := '{}';
  nm text;
begin
  if v is null or jsonb_typeof(v) <> 'array' then return false; end if;
  if jsonb_array_length(v) > 30 or pg_column_size(v) > 6000 then return false; end if;
  for e in select * from jsonb_array_elements(v) loop
    if jsonb_typeof(e) <> 'object' then return false; end if;
    if exists (select 1 from jsonb_object_keys(e) k where k not in ('n', 'p')) then return false; end if;
    if jsonb_typeof(e -> 'n') is distinct from 'string' then return false; end if;
    nm := btrim(e ->> 'n');
    if char_length(nm) < 1 or char_length(nm) > 40 or nm <> (e ->> 'n') then return false; end if;
    if lower(nm) = any (names) then return false; end if;   -- названия не повторяются
    names := names || lower(nm);
    if e ? 'p' and jsonb_typeof(e -> 'p') <> 'null' then
      if jsonb_typeof(e -> 'p') <> 'number' or (e ->> 'p')::numeric < 0 or (e ->> 'p')::numeric > 1000000000 then return false; end if;
    end if;
  end loop;
  return true;
end $$;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'listings_variants_check') then
    alter table public.listings add constraint listings_variants_check check (public.listing_variants_ok(variants));
  end if;
end $$;

-- Права на новую колонку: читать могут все, менять — только вошедший продавец (свои объявления, как и остальные поля)
grant select (variants) on public.listings to anon, authenticated;
grant insert (variants), update (variants) on public.listings to authenticated;

-- ---------- 2. Номер обновления ----------
create or replace function public.db_version()
returns integer language sql immutable as $$ select 17 $$;
revoke all on function public.db_version() from public;
grant execute on function public.db_version() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- ---------- 3. Итог ----------
select public.db_version() as "номер обновления",
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'listings' and column_name = 'variants') as "варианты";
