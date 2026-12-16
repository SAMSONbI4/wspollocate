# współlocate

Studencka aplikacja do szukania pokoju lub osoby do wspólnego wynajmu. Responsywny interfejs Pearl & Ink: jasne szkło, animowane gradienty i płynna nawigacja bez przeładowania.

## Zespół

Zespół 15, grupa LB3, temat „Szukam współlokatora”:

- Mykola Pozniakov (180078)
- Dmytro Sereda (180033)
- Paweł Przeklasa (177921)

## Uruchomienie

Wymagany Node.js 22.13 lub nowszy (zalecany 24). Baza SQLite jest wbudowana w Node (`node:sqlite`), nie trzeba jej instalować osobno.

Pierwszy raz, w katalogu projektu:

```powershell
npm install
```

Uruchomienie serwera (backend + strona):

```powershell
npm run dev
```

Na Windows w PowerShell, jeśli pojawi się błąd o wyłączonych skryptach, użyj `npm.cmd install` i `npm.cmd run dev`.

Strona działa pod adresem http://localhost:3000. `npm run dev` restartuje serwer po każdej zmianie w kodzie; `npm start` uruchamia go bez restartów. Ctrl+C zatrzymuje serwer. Komunikat `ExperimentalWarning: SQLite` w konsoli jest normalny.

Przy pierwszym uruchomieniu serwer tworzy bazę `server/data/wspollocate.db` i wczytuje do niej dane z `server/data/listings.json` i `server/data/chat.json`. Plik bazy nie trafia do repozytorium, każdy ma swoją lokalną kopię. Żeby zacząć od nowa, zatrzymaj serwer i usuń `wspollocate.db`.

Testy:

```powershell
npm test
```

Tryb bez backendu: `start.bat` (wymaga Pythona) uruchamia samą stronę na porcie 5173. Ogłoszenia i czat działają wtedy na danych demonstracyjnych, bez zapisu.

## API

- `GET /api/listings` — lista ogłoszeń; filtry `?district=`, `?maxPrice=` (cena z opłatami), `?availableBy=` (RRRR-MM-DD).
- `GET /api/listings/:id` — jedno ogłoszenie albo 404.
- `POST /api/listings` — dodanie ogłoszenia (JSON), odpowiedź 201.
- `GET /api/conversations` — rozmowy czatu z wiadomościami.
- `POST /api/conversations/:id/messages` — wysłanie wiadomości `{ "text": "..." }` (1–1000 znaków).
- `ws://localhost:3000/ws` — WebSocket; serwer wysyła nowe wiadomości do wszystkich otwartych kart.

## Gotowy zakres interfejsu

- Start: hero, trzy ilustrowane kroki, przykładowe ogłoszenia.
- Lista: filtry dzielnicy, całkowitego budżetu i daty; pusty wynik; modal filtrów na telefonie.
- Dwa ogłoszenia: osobne galerie po trzy zdjęcia, powiększenie, karta autora, niezależne ujawnianie e-maila i telefonu.
- Formularz: walidacja, wybór/przeciąganie i usuwanie JPG/PNG, maks. 8 zdjęć do 10 MB każde, lokalny podgląd i powrót do edycji.
- Profil własny, autora i osoby zainteresowanej; Facebook jako demo.
- Przelewające się gradienty, płynne przejścia SPA bez przeładowania, ruchomy wskaźnik menu i animowane ikony; pauza tła i respektowanie `prefers-reduced-motion`.

- Czat między użytkownikami: lista rozmów i okno rozmowy, wybór rozmowy i wysyłanie wiadomości. Na komputerze lista i rozmowa są obok siebie, na telefonie to dwa osobne ekrany. Do czatu prowadzi piąta pozycja menu „Czat” oraz przycisk „Rozpocznij czat” na karcie autora ogłoszenia. Wiadomości zapisują się w bazie i pojawiają się na żywo we wszystkich otwartych kartach (WebSocket).
- Backend (Express + SQLite): ogłoszenia i wiadomości czatu zapisane w bazie, filtrowanie po stronie serwera, publikacja ogłoszenia z podglądu formularza.

To prototyp studencki. Ogłoszenia i wiadomości czatu zapisują się w lokalnej bazie SQLite. Nie ma logowania: wszyscy piszą jako „Ty”, a odpowiedź autora w czacie jest automatyczna (demo). Zdjęcia z formularza nie są wysyłane na serwer. Formularz zachowuje dane podczas przechodzenia między ekranami w tej karcie; odświeżenie je usuwa. Zdjęcia formularza pozostają lokalnymi obiektami przeglądarki. Tylko preferencja animacji zapisuje się w localStorage.

## Gdzie zmieniać

- `src/data/site.js` — jedna nazwa aplikacji i wspólna nawigacja.
- `src/data/listings.js`, `profiles.js` — dane demonstracyjne i pobieranie ogłoszeń z API (`loadListingsFromApi`).
- `src/components/` — wspólne kontrolki, pola, nagłówek, karta ogłoszenia, karta autora i galeria.
- `src/pages/` — kompozycje ekranów.
- `src/styles/base.css` — tokeny, szkło, gradienty, animacja i responsywność.
- `src/lib/` — walidacja, formatowanie/escapowanie treści i przerywalne animacje przejść między ekranami.
- `src/app.js` — router hash i cykl życia ekranów.
- `assets/photos/` — siedem lokalnych zdjęć AI.
- `assets/figma/` — gotowe ikony, ilustracje SVG i portret PNG używane przez stronę; bez źródłowych plików projektu Figma.
- `assets/fonts/` — lokalny Inter i licencja OFL.
- `tests/` — testy filtrów, walidacji, bezpieczeństwa tekstu, plików graficznych i poprawności szybkich przejść między ekranami.

- `src/data/chat.js` — rozmowy demonstracyjne, funkcje `listConversations`, `getConversation`, `sendMessage` oraz pobieranie i wysyłanie przez API.
- `src/pages/chat.js` — ekran czatu: lista rozmów, okno rozmowy, wysyłanie wiadomości.
- `src/lib/live.js` — połączenie WebSocket po stronie przeglądarki.

Backend (`server/`):

- `server/server.js` — start serwera Express, podłączenie tras, plików strony i WebSocket.
- `server/db.js` — baza SQLite: tabele `listings`, `conversations`, `messages` i pierwsze wczytanie danych.
- `server/store.js` — zapytania SQL dla ogłoszeń.
- `server/chat-store.js` — zapytania SQL dla czatu.
- `server/routes/` — trasy API (`listings.js`, `chat.js`).
- `server/live.js` — serwer WebSocket.
- `server/data/` — dane startowe (`listings.json`, `chat.json`) i lokalny plik bazy.

Następny etap: walidacja i zabezpieczenia po stronie serwera, logowanie, wysyłanie zdjęć na serwer, czat w czasie rzeczywistym między prawdziwymi użytkownikami i wdrożenie aplikacji.

Repozytorium zawiera aplikację, backend, zasoby potrzebne do jej działania, testy i launcher. Makiety Figma, materiały referencyjne i lokalne notatki projektowe nie są częścią repozytorium.
