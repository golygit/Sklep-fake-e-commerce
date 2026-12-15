
# Pracownia Rzeczy – symulator sklepu e-commerce

Projekt zaliczeniowy z Computer Science (Akademia Leona Koźmińskiego), wariant 2: symulator zakupów.
Użytkownik przechodzi od katalogu do potwierdzenia **fikcyjnego** zamówienia. Aplikacja jest oznaczona jako symulacja, nie ma płatności ani zbierania adresów dostawy.

- **Działająca aplikacja:** https://golygit.github.io/Sklep-fake-e-commerce/
- **Repozytorium:** https://github.com/golygit/Sklep-fake-e-commerce

## Funkcje
- publiczny katalog 6 produktów pobieranych z bazy Supabase, szczegóły produktu, filtr kategorii i sortowanie,
- koszyk (zmiana ilości, usuwanie, suma), zatwierdzenie zablokowane przy pustym koszyku,
- rejestracja i logowanie (Supabase Auth), sesja przywracana po odświeżeniu, wylogowanie,
- zapis zamówienia dopiero po zalogowaniu (koszyk zostaje zachowany podczas logowania),
- historia zamówień „Moje zamówienia”,
- stany ładowania i błędu, przy błędzie zapisu koszyk zostaje zachowany.

## Ścieżka zakupu i moment logowania
Katalog, szczegóły produktu i koszyk są publiczne. Logowanie jest wymagane dopiero przy zatwierdzeniu zamówienia i przy podglądzie historii, bo tylko zapis zamówienia wymaga sesji.

```mermaid
flowchart TD
    A["Katalog (publiczny)"] --> B["Szczegóły produktu (publiczne)"]
    B --> C["Koszyk (publiczny)"]
    A --> C
    C -->|"Potwierdź zamówienie"| D{"Zalogowany?"}
    D -->|nie| E["Logowanie / rejestracja"]
    E --> F
    D -->|tak| F["place_order w bazie (jedna transakcja)"]
    F -->|sukces| G["Potwierdzenie SYM-..."]
    F -->|błąd| H["Komunikat, koszyk zachowany"]
    H --> C
    G --> I["Moje zamówienia (tylko właściciel)"]
```

## Technologie
React + Vite + TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Row Level Security), GitHub Pages (wdrożenie przez GitHub Actions).

## Uruchomienie lokalne
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # produkcyjna wersja w folderze dist
```
Adres projektu i klucz **publishable** (publiczny) Supabase są w `src/lib/supabaseClient.ts`.
Klucz `service_role` / `secret` nie jest używany i nie może trafić do kodu przeglądarki.

## Baza danych (Supabase)
Cały schemat jest w pliku [`supabase/schema.sql`](supabase/schema.sql). Uruchom go w SQL Editor na pustym projekcie. Zawiera:
- tabele `products`, `orders`, `order_items` (zamówienie powiązane z użytkownikiem, pozycja z zamówieniem i produktem, zapisywana ilość i cena jednostkowa z chwili zamówienia),
- 6 fikcyjnych produktów (jeden za 10 zł),
- reguły dostępu (RLS): katalog do odczytu dla wszystkich, historia i pozycje tylko dla właściciela, brak zapisu bezpośrednio z klienta, edycja katalogu tylko z panelu administracyjnego,
- funkcję `place_order(p_items jsonb)`.

W ustawieniach Supabase (Authentication → Sign In / Providers → Email) wyłączone jest „Confirm email”, żeby konta testowe działały od razu.

## Kluczowy fragment kodu: `place_order`
Klient wysyła tylko identyfikatory produktów i ilości. Funkcja bazodanowa w jednej transakcji:
1. ustala właściciela z sesji (`auth.uid()`),
2. waliduje koszyk (niepusty, ilości 1–99, produkt istnieje i jest dostępny),
3. pobiera **aktualne ceny z katalogu**, więc klient nie może podmienić ceny,
4. zapisuje nagłówek i pozycje zamówienia atomowo (błąd = nic się nie zapisuje).

Poprawność sprawdzono testami opisanymi niżej. Dodatkowo klient nie ma uprawnień INSERT/UPDATE/DELETE do tabel, więc nie może zapisać zamówienia z pominięciem tej funkcji.

## Scenariusz demonstracji
1. Otwórz katalog bez logowania.
2. Dodaj podstawkę (10 zł), ustaw ilość 2, suma = 20 zł. Usuń produkt, przycisk zamówienia jest nieaktywny.
3. Dodaj produkt, kliknij „Potwierdź zamówienie”, zarejestruj konto A.
4. Zobacz potwierdzenie z numerem `SYM-...`, odśwież stronę (sesja zostaje), otwórz „Moje zamówienia”.
5. Wyloguj się, zaloguj na konto B: historia jest pusta (konto B nie widzi zamówień konta A).
6. **Przypadek błędu:** w DevTools (zakładka Sieć) ustaw tryb Offline i potwierdź zamówienie. Aplikacja pokazuje komunikat błędu, koszyk zostaje, w tabeli `orders` nie ma nowego wiersza.

## Testy wykonane
| Test | Wynik |
|---|---|
| 2 × 10 zł = 20 zł, usunięcie produktu blokuje przycisk | OK |
| Złożenie zamówienia po zalogowaniu, odczyt historii po odświeżeniu | OK |
| Konto B nie widzi zamówień konta A (test RLS w SQL Editor, `ROLLBACK`) | OK, 0 wierszy |
| Błąd zapisu (tryb Offline): komunikat, koszyk zachowany, brak częściowego zamówienia | OK |
| Konto B nie pobierze zamówienia konta A po jego ID (SQL, `ROLLBACK`) | OK, 0 wierszy |
| Wymuszony błąd zapisu pozycji w bazie: cała transakcja cofnięta, brak częściowego zamówienia | OK |

## Źródła danych i grafik
- Dane produktów: fikcyjne, utworzone na potrzeby projektu (`supabase/schema.sql`).
- Zdjęcia produktów: wygenerowane przez AI w Google AI Studio (folder `src/assets/images`).
- Czcionki: Google Fonts (Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono).

## Wykorzystanie AI
Aplikację zbudowano w Google AI Studio (Build) z użyciem promptów, a następnie wprowadzono poprawki i podłączono Supabase. Kod zsynchronizowano z GitHubem.
