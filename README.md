# 🎩 Kasyno Prezesa Gato

Pikselowa gra przeglądarkowa: kasyno Prezesa Gato z trzema kocimi krupierkami, domem do rozbudowy, bankiem i komornikiem.

| Stół | Krupierka | Gra |
|---|---|---|
| 🖤 | **Raven** — alternatywka, gotka, słodka | Blackjack |
| 💜 | **Violet** — elegancka, słodka | Texas Hold’em |
| 🩷 | **Roxy** — słodka, cukierkowa | Ride the Bus |

## Zasady w skrócie
- Start: **20 monet** i kawalerka na Mokotowie.
- **Stawki**: przyciski `+X`, `MAX`, `WYCZYŚĆ` i duży przycisk gry. Domyślna stawka to ostatnia użyta albo 10. Bez monet nie da się zagrać przy żadnym stole.
- **Dom – 8 poziomów** (Kawalerka → Złota Stacja Orbitalna). Każdy mnoży wygrane przy stołach (×1,00 … ×3,50), ale **co 5 rund** pobiera podatek od nieruchomości. Brak gotówki = **Kot-Komornik** zabiera całą kasę, a dom wraca do kawalerki. Zarabiacze wymagające lepszego domu „śpią”, dopóki do niego nie wrócisz.
- **Budka z Automatami** (od Willi w Konstancinie): dochód po każdej rundzie (+60 … +35 000), przełącznik wł./wył. Działające automaty i duże wygrane podnoszą **Radar CBŚP**. Przy 100% — **nalot**: konfiskata budki i 60% gotówki, chyba że stać cię na Topowego Adwokata. Radar zbijesz wyłączając automaty albo kupując przykrywkę (myjnia, pralnia, fundacja).
- **Bar** (w kasynie): 12 trunków podbija **szczęście** (lepsze karty dla gracza, słabnie co rundę) i przesuwa **pasek ryzyka** (zielony → żółty → czerwony → czarny). Na czerwonym po każdej rundzie może podejść ochrona; czarne pole albo złapanie = **WYWALONY Z KASYNA**: −50% gotówki, dom o poziom niżej, sympatia krupierek wyzerowana. Spirytus miesza literki.
- **Sympatia krupierek** rośnie z każdą rundą przy jej stole i daje drobny bonus do szczęścia.
- **Bank**: pożyczka do limitu zależnego od domu. **Każde wyjście do kasyna dolicza 10% odsetek.** Masz 7 wyjść na spłatę, potem przychodzi komornik bankowy.
- Pusta kieszeń? Prezes Gato daje 15 monet jałmużny co 3 minuty.

## Struktura
```
index.html, styles.css   – strona i styl
js/                      – gra (czysty JavaScript, bez budowania)
  pixel.js, sprites.js   – silnik pixel-artu, postacie (rysowane kodem)
  room.js                – dom gracza
  economy.js             – ceny, domy, podatki, budka, bar, bank, osiągnięcia
  events.js              – zdarzenia po rundzie (podatek, nalot, ochrona)
  npcs.js                – ochroniarz, Kot-Komornik, CBŚP, barman, butelki
  games/                 – blackjack, texas hold'em, ride the bus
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
