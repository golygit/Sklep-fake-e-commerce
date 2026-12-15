-- =====================================================================
-- Pracownia Rzeczy (symulator sklepu) - schemat Supabase
-- Uruchom w Supabase -> SQL Editor na pustym projekcie.
-- Zawiera: tabele, 6 fikcyjnych produktów, reguły dostępu (RLS),
-- funkcję zapisu zamówienia place_order().
-- =====================================================================

-- ========== TABELE ==========
create table public.products (
  id text primary key,
  sku text not null unique,
  name text not null,
  category text not null,
  price_pln numeric(10,2) not null check (price_pln >= 0),
  short_description text not null,
  description text not null,
  in_stock boolean not null default true,
  stock_note text,
  specs jsonb not null default '[]'::jsonb
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users(id),
  total_pln numeric(10,2) not null check (total_pln >= 0),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity integer not null check (quantity between 1 and 99),
  unit_price_pln numeric(10,2) not null check (unit_price_pln >= 0)
);

create index on public.orders (user_id, created_at desc);
create index on public.order_items (order_id);

-- ========== DANE PRZYKŁADOWE (6 fikcyjnych produktów) ==========
insert into public.products (id, sku, name, category, price_pln, short_description, description, stock_note, specs) values
('podstawka-kamyk','PR-CER-01','Podstawka ceramiczna „Kamyk”','Ceramika',10,
 'Ręcznie toczona podstawka z nakrapianej kamionki pod kubek lub drobiazgi.',
 'Minimalistyczna podstawka wypalana w wysokiej temperaturze z jasnej gliny szamotowej. Surowy brzeg i półmatowe szkliwo sprawiają, że dobrze sprawdza się pod filiżankę, świecę lub biżuterię.',
 'Dostępna od ręki',
 '[{"label":"Średnica","value":"11,5 cm"},{"label":"Materiał","value":"Kamionka szkliwiona"},{"label":"Pielęgnacja","value":"Można myć w zmywarce"}]'),
('recznik-lenno','PR-TEK-02','Lniany ręcznik kuchenny „Lenno”','Tekstylia',64,
 'Miękki, zmiękczany len o wyraźnym splocie w kolorze naturalnego owsa.',
 'Tkany w Polsce z certyfikowanego włókna lnianego o wysokiej gramaturze. Wstępne pranie enzymatyczne nadaje tkaninie przyjemną miękkość i wysoką chłonność już od pierwszego użycia.',
 'Dostępny od ręki',
 '[{"label":"Wymiary","value":"50 × 70 cm"},{"label":"Skład","value":"100% polski len (210 g/m²)"},{"label":"Wykończenie","value":"Wszyta pętelka do zawieszenia"}]'),
('swieca-bursztyn','PR-ZAP-03','Świeca sojowa „Bursztyn i Bergamotka”','Zapachy',89,
 'Ręcznie zalewana świeca w bursztynowym szkle z nutą bergamotki i żywicy.',
 'Kompozycja czystego wosku sojowego oraz naturalnych olejków eterycznych z bergamotki, ciepłego bursztynu i drzewa cedrowego. Bawełniany knot zapewnia równomierne, spokojne spalanie bez sadzy.',
 'Mała partia',
 '[{"label":"Pojemność","value":"180 ml (ok. 38 h palenia)"},{"label":"Wosk","value":"100% niemodyfikowany wosk sojowy"},{"label":"Nuty zapachowe","value":"Bergamotka, bursztyn, cedr"}]'),
('taca-sloj','PR-DRE-04','Dębowa taca śniadaniowa „Słój”','Drewno',145,
 'Taca z litego drewna dębowego z frezowanymi uchwytami i fazowaną krawędzią.',
 'Wykonana z sezonowanego dębu europejskiego i zabezpieczona naturalnym olejem twardym bezpiecznym w kontakcie z żywnością. Wyprofilowane boki ułatwiają przenoszenie kawy i naczyń.',
 'Dostępna od ręki',
 '[{"label":"Wymiary","value":"42 × 28 × 4 cm"},{"label":"Materiał","value":"Lity dąb europejski"},{"label":"Wykończenie","value":"Olej woskowy matowy"}]'),
('dzbanek-poranek','PR-CER-05','Dzbanek kamionkowy „Poranek”','Ceramika',190,
 'Kremowy dzbanek z delikatnie nakrapianej gliny o pojemności jednego litra.',
 'Klasyczna forma z precyzyjnie ukształtowanym dzióbkiem, który nie kapie podczas nalewania. Idealny do wody stołowej, lemoniady lub jako prosty wazon na polne gałązki.',
 'Dostępny od ręki',
 '[{"label":"Pojemność","value":"1050 ml"},{"label":"Wysokość","value":"20 cm"},{"label":"Materiał","value":"Kamionka wysokotemperaturowa"}]'),
('lampa-promien','PR-OSW-06','Lampa stołowa „Promień”','Oświetlenie',320,
 'Architektoniczna lampa ze szczotkowanego mosiądzu i mlecznego szkła opalowego.',
 'Cylindryczna podstawa z pełnego mosiądzu pięknie odbija ciepłe światło rozproszone przez matowy klosz ze szkła dmuchanego. Wyposażona w tekstylny przewód z włącznikiem przelotowym.',
 'Edycja studyjna',
 '[{"label":"Wysokość","value":"29 cm (klosz Ø 16 cm)"},{"label":"Źródło światła","value":"G9 LED 2700K (w zestawie)"},{"label":"Przewód","value":"180 cm w oplocie lnianym"}]');

-- ========== DOSTĘP (Row Level Security) ==========
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Zabieramy wszystkie uprawnienia, potem dajemy wyłącznie odczyt.
-- Brak uprawnień INSERT/UPDATE/DELETE = klient nie zapisze nic bezpośrednio.
revoke all on public.products, public.orders, public.order_items from anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Katalog: odczyt dla wszystkich. Edycja tylko administracja (panel Supabase).
create policy "katalog do odczytu" on public.products
  for select to anon, authenticated using (true);

-- Historia: tylko właściciel zamówienia.
create policy "wlasne zamowienia" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));

create policy "wlasne pozycje" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o
            where o.id = order_id and o.user_id = (select auth.uid()))
  );

-- ========== ZAPIS ZAMÓWIENIA (jedna transakcja) ==========
-- Klient przekazuje tylko id produktów i ilości. Funkcja:
--  * ustala właściciela z sesji (auth.uid()),
--  * waliduje ilości i dostępność produktów,
--  * pobiera aktualne ceny z katalogu (klient nie może ich podmienić),
--  * zapisuje nagłówek i pozycje atomowo (błąd = nic się nie zapisuje).
create or replace function public.place_order(p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_order_id uuid;
  v_number text;
  v_total numeric(10,2);
  v_bad integer;
  v_max integer;
begin
  if v_user is null then
    raise exception 'Musisz być zalogowany, aby złożyć zamówienie.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Koszyk jest pusty.';
  end if;

  if jsonb_array_length(p_items) > 50 then
    raise exception 'Zbyt wiele pozycji w koszyku.';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where coalesce(e->>'product_id', '') = ''
       or coalesce(e->>'quantity', '') !~ '^[0-9]{1,2}$'
       or case when coalesce(e->>'quantity', '') ~ '^[0-9]{1,2}$'
               then (e->>'quantity')::int else 0 end < 1
  ) then
    raise exception 'Nieprawidłowe dane koszyka.';
  end if;

  with req as (
    select e->>'product_id' as product_id, sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  )
  select count(*) filter (where p.id is null or not p.in_stock),
         max(r.qty),
         sum(p.price_pln * r.qty)
    into v_bad, v_max, v_total
  from req r left join public.products p on p.id = r.product_id;

  if v_bad > 0 then
    raise exception 'Któryś z produktów nie istnieje lub jest niedostępny.';
  end if;
  if v_max > 99 then
    raise exception 'Maksymalna ilość jednego produktu to 99.';
  end if;

  v_number := 'SYM-' || to_char(now(), 'YYMMDD') || '-' ||
              upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (order_number, user_id, total_pln)
  values (v_number, v_user, v_total)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, quantity, unit_price_pln)
  select v_order_id, r.product_id, r.qty, p.price_pln
  from (
    select e->>'product_id' as product_id, sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  ) r
  join public.products p on p.id = r.product_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_number,
    'total_pln', v_total
  );
end;
$$;

revoke all on function public.place_order(jsonb) from public, anon;
grant execute on function public.place_order(jsonb) to authenticated;

-- ========== TEST: czy konto B widzi cudze zamówienia? ==========
-- (odkomentuj, wstaw UUID konta B z Authentication -> Users; ROLLBACK cofa wszystko)
-- begin;
-- select set_config('request.jwt.claims', '{"sub":"UUID_KONTA_B","role":"authenticated"}', true);
-- set local role authenticated;
-- select auth.uid() as ja, (select count(*) from public.orders) as widoczne_zamowienia; -- oczekiwane: 0
-- rollback;
