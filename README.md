# 🎩 Kasyno Prezesa Gato

Pikselowa gra przeglądarkowa: kasyno Prezesa Gato z trzema kocimi krupierkami, domem do rozbudowy, bankiem i komornikiem.

| Stół | Krupierka | Gra |
|---|---|---|
| 🖤 | **Raven** — alternatywka, gotka, słodka | Blackjack |
| 💜 | **Violet** — elegancka, słodka | Poker dobierany |
| 🩷 | **Roxy** — słodka, cukierkowa | Ride the Bus |

## Zasady w skrócie
- Start: **20 monet** i karton pod mostem.
- **Dom**: 13 „zarabiaczy” (każdy z 50 poziomami), 9 ulepszeń wystroju, 7 poziomów domu (aż do Pałacu Prezesa), 7 kart VIP podnoszących maksymalny zakład. Dom zarabia też offline (50%, 2h, z sejfem 8h).
- **Bank**: pożyczka do limitu zależnego od domu. **Każde wyjście do kasyna dolicza 10% odsetek.** Masz 7 wyjść na spłatę, potem przychodzi **komornik**: zabiera gotówkę, dolicza 20% opłaty i zajmuje poziomy zarabiaczy.
- Pusta kieszeń? Prezes Gato daje 15 monet jałmużny co 3 minuty.
- Cel: kupić **Pałac Prezesa** i samemu zostać Prezesem.

## Struktura
```
index.html, styles.css   – strona i styl
js/                      – gra (czysty JavaScript, bez budowania)
  pixel.js, sprites.js   – silnik pixel-artu, postacie (rysowane kodem)
  room.js                – dom gracza
  economy.js             – ceny, przychody, bank, komornik, osiągnięcia
  games/                 – blackjack, poker, ride the bus
  screens/               – ekrany
  cloud.js               – zapis w chmurze (klient)
api/save.js              – funkcja Vercel: konta i zapisy w chmurze
```

## Uruchomienie lokalne
Wystarczy dowolny serwer plików, np.:
```powershell
python -m http.server 8000
```
i otwórz http://localhost:8000. Zapis działa lokalnie w przeglądarce; chmura działa dopiero na Vercelu (albo przez `vercel dev`).

## Wdrożenie na Vercel
1. Wrzuć folder do repozytorium na GitHubie (albo użyj `npx vercel` w tym folderze).
2. Na https://vercel.com → **Add New → Project** → wybierz repozytorium. Framework: **Other**, bez komendy build, katalog wyjściowy: domyślny (główny).
3. **Zapis w chmurze**: w projekcie Vercel → **Storage → Create Database → Upstash (Redis)** → podłącz do projektu. Vercel sam doda zmienne `KV_REST_API_URL` i `KV_REST_API_TOKEN` (działają też `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
4. Zrób **Redeploy**. W grze, w zakładce **☁️ Zapis**, załóż konto (nick + hasło) — postęp będzie synchronizowany co ok. 45 s i przy zamknięciu karty.

Bez bazy gra też działa, tylko zapisuje postęp lokalnie (plus eksport/import „kodu zapisu”).
