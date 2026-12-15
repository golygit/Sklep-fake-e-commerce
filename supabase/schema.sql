-- =====================================================================
-- Pracownia Rzeczy (symulator sklepu) - schemat Supabase
-- Uruchom w Supabase -> SQL Editor na pustym projekcie.
-- Zawiera: tabele, 6 fikcyjnych produktĂłw, reguĹ‚y dostÄ™pu (RLS),
-- funkcjÄ™ zapisu zamĂłwienia place_order().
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

-- ========== DANE PRZYKĹADOWE (6 fikcyjnych produktĂłw) ==========
insert into public.products (id, sku, name, category, price_pln, short_description, description, stock_note, specs) values
('podstawka-kamyk','PR-CER-01','Podstawka ceramiczna â€žKamykâ€ť','Ceramika',10,
 'RÄ™cznie toczona podstawka z nakrapianej kamionki pod kubek lub drobiazgi.',
 'Minimalistyczna podstawka wypalana w wysokiej temperaturze z jasnej gliny szamotowej. Surowy brzeg i pĂłĹ‚matowe szkliwo sprawiajÄ…, ĹĽe dobrze sprawdza siÄ™ pod filiĹĽankÄ™, Ĺ›wiecÄ™ lub biĹĽuteriÄ™.',
 'DostÄ™pna od rÄ™ki',
 '[{"label":"Ĺšrednica","value":"11,5 cm"},{"label":"MateriaĹ‚","value":"Kamionka szkliwiona"},{"label":"PielÄ™gnacja","value":"MoĹĽna myÄ‡ w zmywarce"}]'),
('recznik-lenno','PR-TEK-02','Lniany rÄ™cznik kuchenny â€žLennoâ€ť','Tekstylia',64,
 'MiÄ™kki, zmiÄ™kczany len o wyraĹşnym splocie w kolorze naturalnego owsa.',
 'Tkany w Polsce z certyfikowanego wĹ‚Ăłkna lnianego o wysokiej gramaturze. WstÄ™pne pranie enzymatyczne nadaje tkaninie przyjemnÄ… miÄ™kkoĹ›Ä‡ i wysokÄ… chĹ‚onnoĹ›Ä‡ juĹĽ od pierwszego uĹĽycia.',
 'DostÄ™pny od rÄ™ki',
 '[{"label":"Wymiary","value":"50 Ă— 70 cm"},{"label":"SkĹ‚ad","value":"100% polski len (210 g/mÂ˛)"},{"label":"WykoĹ„czenie","value":"Wszyta pÄ™telka do zawieszenia"}]'),
('swieca-bursztyn','PR-ZAP-03','Ĺšwieca sojowa â€žBursztyn i Bergamotkaâ€ť','Zapachy',89,
 'RÄ™cznie zalewana Ĺ›wieca w bursztynowym szkle z nutÄ… bergamotki i ĹĽywicy.',
 'Kompozycja czystego wosku sojowego oraz naturalnych olejkĂłw eterycznych z bergamotki, ciepĹ‚ego bursztynu i drzewa cedrowego. BaweĹ‚niany knot zapewnia rĂłwnomierne, spokojne spalanie bez sadzy.',
 'MaĹ‚a partia',
 '[{"label":"PojemnoĹ›Ä‡","value":"180 ml (ok. 38 h palenia)"},{"label":"Wosk","value":"100% niemodyfikowany wosk sojowy"},{"label":"Nuty zapachowe","value":"Bergamotka, bursztyn, cedr"}]'),
('taca-sloj','PR-DRE-04','DÄ™bowa taca Ĺ›niadaniowa â€žSĹ‚Ăłjâ€ť','Drewno',145,
 'Taca z litego drewna dÄ™bowego z frezowanymi uchwytami i fazowanÄ… krawÄ™dziÄ….',
 'Wykonana z sezonowanego dÄ™bu europejskiego i zabezpieczona naturalnym olejem twardym bezpiecznym w kontakcie z ĹĽywnoĹ›ciÄ…. Wyprofilowane boki uĹ‚atwiajÄ… przenoszenie kawy i naczyĹ„.',
 'DostÄ™pna od rÄ™ki',
 '[{"label":"Wymiary","value":"42 Ă— 28 Ă— 4 cm"},{"label":"MateriaĹ‚","value":"Lity dÄ…b europejski"},{"label":"WykoĹ„czenie","value":"Olej woskowy matowy"}]'),
('dzbanek-poranek','PR-CER-05','Dzbanek kamionkowy â€žPoranekâ€ť','Ceramika',190,
 'Kremowy dzbanek z delikatnie nakrapianej gliny o pojemnoĹ›ci jednego litra.',
 'Klasyczna forma z precyzyjnie uksztaĹ‚towanym dziĂłbkiem, ktĂłry nie kapie podczas nalewania. Idealny do wody stoĹ‚owej, lemoniady lub jako prosty wazon na polne gaĹ‚Ä…zki.',
 'DostÄ™pny od rÄ™ki',
 '[{"label":"PojemnoĹ›Ä‡","value":"1050 ml"},{"label":"WysokoĹ›Ä‡","value":"20 cm"},{"label":"MateriaĹ‚","value":"Kamionka wysokotemperaturowa"}]'),
('lampa-promien','PR-OSW-06','Lampa stoĹ‚owa â€žPromieĹ„â€ť','OĹ›wietlenie',320,
 'Architektoniczna lampa ze szczotkowanego mosiÄ…dzu i mlecznego szkĹ‚a opalowego.',
 'Cylindryczna podstawa z peĹ‚nego mosiÄ…dzu piÄ™knie odbija ciepĹ‚e Ĺ›wiatĹ‚o rozproszone przez matowy klosz ze szkĹ‚a dmuchanego. WyposaĹĽona w tekstylny przewĂłd z wĹ‚Ä…cznikiem przelotowym.',
 'Edycja studyjna',
 '[{"label":"WysokoĹ›Ä‡","value":"29 cm (klosz Ă 16 cm)"},{"label":"ĹąrĂłdĹ‚o Ĺ›wiatĹ‚a","value":"G9 LED 2700K (w zestawie)"},{"label":"PrzewĂłd","value":"180 cm w oplocie lnianym"}]');

-- ========== DOSTÄP (Row Level Security) ==========
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Zabieramy wszystkie uprawnienia, potem dajemy wyĹ‚Ä…cznie odczyt.
-- Brak uprawnieĹ„ INSERT/UPDATE/DELETE = klient nie zapisze nic bezpoĹ›rednio.
revoke all on public.products, public.orders, public.order_items from anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Katalog: odczyt dla wszystkich. Edycja tylko administracja (panel Supabase).
create policy "katalog do odczytu" on public.products
  for select to anon, authenticated using (true);

-- Historia: tylko wĹ‚aĹ›ciciel zamĂłwienia.
create policy "wlasne zamowienia" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));

create policy "wlasne pozycje" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o
            where o.id = order_id and o.user_id = (select auth.uid()))
  );

-- ========== ZAPIS ZAMĂ“WIENIA (jedna transakcja) ==========
-- Klient przekazuje tylko id produktĂłw i iloĹ›ci. Funkcja:
--  * ustala wĹ‚aĹ›ciciela z sesji (auth.uid()),
--  * waliduje iloĹ›ci i dostÄ™pnoĹ›Ä‡ produktĂłw,
--  * pobiera aktualne ceny z katalogu (klient nie moĹĽe ich podmieniÄ‡),
--  * zapisuje nagĹ‚Ăłwek i pozycje atomowo (bĹ‚Ä…d = nic siÄ™ nie zapisuje).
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
    raise exception 'Musisz byÄ‡ zalogowany, aby zĹ‚oĹĽyÄ‡ zamĂłwienie.';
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
    raise exception 'NieprawidĹ‚owe dane koszyka.';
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
    raise exception 'KtĂłryĹ› z produktĂłw nie istnieje lub jest niedostÄ™pny.';
  end if;
  if v_max > 99 then
    raise exception 'Maksymalna iloĹ›Ä‡ jednego produktu to 99.';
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

-- ========== TEST: czy konto B widzi cudze zamĂłwienia? ==========
-- (odkomentuj, wstaw UUID konta B z Authentication -> Users; ROLLBACK cofa wszystko)
-- begin;
-- select set_config('request.jwt.claims', '{"sub":"UUID_KONTA_B","role":"authenticated"}', true);
-- set local role authenticated;
-- select auth.uid() as ja, (select count(*) from public.orders) as widoczne_zamowienia; -- oczekiwane: 0
-- rollback;
