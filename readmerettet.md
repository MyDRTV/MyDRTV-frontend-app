# MyDRTV

MyDRTV er en filmtjeneste. Brugere finder film i en mobilapp, giver dem 1–5 stjerner og gemmer dem på en watchlist. Administratorer vedligeholder filmkataloget på et website. README'en er fælles og ligger i alle tre repos under [github.com/MyDRTV](https://github.com/MyDRTV).

| Repo | Hvad | Teknologi | Rolle |
|---|---|---|---|
| [`MyDRTV-backend`](https://github.com/MyDRTV/MyDRTV-backend) | API og database | NestJS, TypeORM, PostgreSQL | – |
| [`MyDRTV-frontend-app`](https://github.com/MyDRTV/MyDRTV-frontend-app) | Mobilapp | Expo (React Native), Expo Router | `user` |
| [`MyDRTV-frontend-web`](https://github.com/MyDRTV/MyDRTV-frontend-web) | Admin-website | Next.js | `admin` |

## Gruppen

| Navn | GitHub | Commit-forbogstav |
|---|---|---|
| Anarikke Cristina Kongsager Larsen | Anla0008 | `A` |
| Lea Mandrup Hejlskov | leamhkea + lh-bbh | `L` |
| Nana Julie Augustine | nanajulieaugustine | `N` |

## Indhold

1. [Prøv den](#1-prøv-den)
2. [Lokal installation](#2-lokal-installation)
3. [Arkitektur](#3-arkitektur)
4. [Naming conventions og mappestruktur](#4-naming-conventions-og-mappestruktur)
5. [Endpoints](#5-endpoints)
6. [Brugere og roller](#6-brugere-og-roller)
7. [Videreudvikling](#7-videreudvikling)
8. [Sikkerhed](#8-sikkerhed)
9. [Arbejd videre med AI](#9-arbejd-videre-med-ai)

## 1. Prøv den

| Hvad | Adresse | Log ind med |
|---|---|---|
| App (i browseren, også på telefon) | <https://mydrtv-frontend--559gg1tpm1.expo.app> | `user@mail.com` / `password` |
| Admin-website | <http://46.62.252.6/> | `admin@mail.com` / `password` |
| API | <http://46.62.252.6/api/movies> | Svarer `401` uden token |

Du kan også oprette din egen `user` under **Sign up** i appen. En `admin` kan ikke oprettes via signup.

**I appen:** se, søg og filtrér film, åbn en film, giv, ret og fjern en rating, brug watchlisten, ret profil og adgangskode, slet konto.
**På websitet:** se og søg i film, opret, ret og slet film, opret og slet genrer.

**Deployment:** Backend, PostgreSQL, website og nginx kører i Docker på en Hetzner-server. Appens webversion ligger på Expo Hosting. Den native app er ikke i App Store eller Google Play, men kan køres i Expo Go (se afsnit 2). Et push til `main` i backend eller web deployer automatisk med GitHub Actions. Backenden kører lint, unit-tests, e2e-tests og build først, og fejler et trin, bliver der ikke deployet.

## 2. Lokal installation

Kræver Node.js. Læg de tre repos i samme mappe, og kør `npm install` i hvert:

```bash
git clone https://github.com/MyDRTV/MyDRTV-backend.git
git clone https://github.com/MyDRTV/MyDRTV-frontend-web.git
git clone https://github.com/MyDRTV/MyDRTV-frontend-app.git
```

**Backend (port 3000):** Kræver en `.env`, som ikke er i git. Spørg gruppen om værdierne: `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `JWT_SECRET` og `CORS_ORIGIN`. Databasen ligger på serveren og nås gennem en SSH-tunnel, så din SSH-nøgle skal være lagt på serveren. Det er de rigtige data: sletter du noget, er det væk for alle.

```bash
npm run start:dev      # http://localhost:3000/movies svarer 401
```

Hele systemet kan også køre lokalt i Docker med egen database og eksempeldata fra `seed.sql`:

```bash
docker compose -p mydrtv-dev --env-file .env.development.local \
  -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

**Website (port 3001):** `npm run dev`. Backenden findes via `API_URL` (standard `http://localhost:3000`).

**App:** `npx expo start`, og scan QR-koden med Expo Go (telefon og computer på samme netværk) eller tryk `i`/`a` for simulator. `.env` ligger i git med `EXPO_PUBLIC_API_URL=http://46.62.252.6/api`, så appen bruger den deployede backend med det samme. Til en lokal backend fra telefonen sættes computerens netværks-IP, ikke `localhost`. `EXPO_PUBLIC_`-variabler bygges ind i appen, så læg aldrig hemmeligheder der.

**Deploy af appens webversion:** Browseren kalder en API-rute på Expo-serveren, som sender videre til backenden via `MYDRTV_API_URL`, der er sat i Expo-projektets `preview`-miljø.

```bash
npx expo export --platform web
npx eas-cli@latest deploy --environment preview   # --prod giver en fast adresse
```

## 3. Arkitektur

```
                                          Hetzner-server (Docker)
Mobilapp (Expo Go) ──────────── /api ──┐
App i browser ─► Expo Hosting ─ /api ──┼─► nginx :80 ─┬─ /api ─► Backend (NestJS) ─► PostgreSQL
Admin i browser ─────────────── / ─────┘              └─ /    ─► Website (Next.js) ─► Backend
```

- **Én backend og én database** deles af app og website. En film, som admin opretter, ses i appen med det samme.
- **nginx er eneste indgang.** Backend og database kan ikke nås direkte udefra.
- **Next.js kalder backenden fra serveren** (Server Components og Server Actions), så browseren aldrig ser login-tokenet.
- **Teknologivalg:** NestJS giver moduler, guards og DTO-validering. TypeORM og PostgreSQL passer til relationelle data (film, genrer, ratings, watchlist). Expo Router giver filbaseret navigation og én kodebase til iOS, Android og web.

| Repo | Flow |
|---|---|
| Backend | Request → Guards (login, rolle) → Controller (DTO) → Service (logik) → Entity (TypeORM) → PostgreSQL |
| App | Rute (`src/app`) → Komponent → Hook → Service → api-klient → Backend |
| Web | Side (`src/app`) → Komponent → Service / Server Action → `apiFetch` → Backend |

## 4. Naming conventions og mappestruktur

| Hvad | Regel | Eksempel |
|---|---|---|
| Variabler og funktioner | camelCase | `handleLogout` |
| Klasser, komponenter, typer | PascalCase | `MoviesService`, `MovieCard` |
| Booleans | `is`/`has` foran | `isLoading` |
| Tabeller og kolonner | snake_case med tabelnavn som præfiks, `_pk`/`_fk` for nøgler | `movie_title`, `user_fk` |
| Endpoints | små bogstaver, flertal, bindestreg | `/movies/search-by-title/:title` |
| Backend-filer | `<navn>.<type>.ts` | `movies.controller.ts`, `create-movie.dto.ts` |
| App-filer | `<feature>Service.ts`, `<feature>Types.ts`, hooks med `use` | `movieService.ts`, `useWatchlist.ts` |
| Web-filer | `<feature>.service.ts`, `<feature>.types.ts` | `movie.service.ts` |
| Imports (app og web) | alias `@/` | `@/features/movies/...` |
| Branches | `create/<navn>`, `update/<navn>` | `create/watchlist` |
| Commits | forbogstav og kort beskrivelse på dansk | `L: tilføjet søgning` |

Databasefelter beholder snake_case helt ud i frontends. Brugertekst er på engelsk, kodekommentarer på dansk.

| Repo | `src/` |
|---|---|
| Backend | `main.ts`, `app.module.ts` (global login-guard), `auth/` (guards og decorators), ét modul pr. område: `users/`, `movies/`, `genres/`, `ratings/`, `watchlist/`, samt `common/password/` og `database/` (seed) |
| App | `app/` (ruter: `(auth)/`, `(tabs)/`, `movies/[id].tsx`), `components/`, `features/`, `services/api/client.ts` (Axios med token), `services/storage/tokenStorage.ts` |
| Web | `app/` (sider: `auth/`, `movies/`, `create-movie/`), `components/`, `features/`, `lib/api.ts` (`apiFetch`), `proxy.ts` (sender ikke-indloggede til `/auth`) |

Ruterne er tynde. Koden ligger samlet pr. feature i `features/<navn>/` med `components`, `services`, `types` (og `hooks` i appen).

## 5. Endpoints

På serveren ligger alle under `/api`. Alt undtagen signup og login kræver `Authorization: Bearer <token>`.

| Metode | Route | Adgang | Note |
|---|---|---|---|
| POST | `/auth/signup` | Åben | Body: `username`, `email`, `password` (min. 8 tegn). Giver altid rollen `user` |
| POST | `/auth/login` | Åben | Body: `email`, `password`. Svarer `access_token`, `user_pk`, `user_role` |
| GET | `/users/:id` | user, admin | |
| PATCH | `/users/:id` | Ejeren eller admin | Body: `name`, `email` |
| PATCH | `/users/:id/password` | Kun ejeren | Body: `newPassword` |
| DELETE | `/users/:id` | Ejeren eller admin | `204` |
| GET | `/movies` | user, admin | 20 pr. side: `data`, `total`, `page`, `limit`, `totalPages` |
| GET | `/movies/:id` | user, admin | Med genrer og gennemsnitlig rating |
| GET | `/movies/search-by-title/:title` | user, admin | Liste |
| GET | `/movies/filter-by-genre/:genre` | user, admin | Sider som `/movies` |
| POST | `/movies` | admin | |
| PATCH | `/movies/:id` | admin | |
| DELETE | `/movies/:id` | admin | |
| GET | `/ratings/:movieId/my-rating` | user | Egen rating på filmen |
| POST | `/ratings/:movieId/ratings` | user | Body: `rating` (heltal 1–5) |
| PATCH | `/ratings/:ratingId` | user, egen rating | Body: `rating` |
| DELETE | `/ratings/:ratingId` | user, egen rating | `204` |
| GET | `/watchlist` | user | Egen watchlist |
| POST | `/watchlist` | user | Body: `moviePk` |
| DELETE | `/watchlist/:movieId` | user | |
| GET | `/genres` | admin | Appen udleder genrer fra `/movies` |
| POST | `/genres` | admin | |
| DELETE | `/genres/:id` | admin | |

## 6. Brugere og roller

Rollen står i kolonnen `user_role`. Test-brugerne står i [afsnit 1](#1-prøv-den).

| | `user` | `admin` |
|---|---|---|
| Får rollen | Ved signup | Kun direkte i databasen |
| Logger ind i | Appen | Websitet (andre roller afvises) |
| Se, søge og filtrere film | ✓ | ✓ |
| Rate film og have watchlist | ✓ | |
| Rette og slette egen profil | ✓ | ✓ |
| Oprette, rette og slette film og genrer | | ✓ |
| Rette og slette andre brugere (kun via API) | | ✓ |

## 7. Videreudvikling

Arbejdsgang: branch fra `main` → kode → kør tjek → pull request → merge til `main` deployer automatisk.

| Repo | Tjek før push |
|---|---|
| Backend | `npm run lint`, `npm test`, `npm run test:e2e` (kræver lokal testdatabase), `npm run build` |
| Web | `npm run build` |
| App | `npx expo lint`, `npx tsc --noEmit`. Installér pakker med `npx expo install <pakke>` |

**Ny feature:** I backenden `nest g resource <navn>`, tilføj entity, importér modulet i `AppModule`, og sæt `@Roles(...)` på hvert endpoint. `synchronize` er slået fra, så tabeller oprettes med SQL. I app og web laves en mappe i `src/features/<navn>/` og en tynd rute i `src/app/`. Kald backenden via `src/services/api/client.ts` (app) eller `apiFetch` (web), som selv sætter tokenet på.

**Godt at vide:** Appen bruger Expo SDK 58, så brug [dokumentationen for den version](https://docs.expo.dev/versions/v58.0.0/). `ios/` og `android/` genereres og må ikke oprettes i hånden. Pakker med native kode, som Expo Go ikke har, kræver en development build.

## 8. Sikkerhed

- **Login:** Backenden sammenligner adgangskoden med en bcrypt-hash (12 runder) og svarer med et JWT, der udløber efter et døgn. Forkert email og forkert adgangskode giver samme `401`.
- **Token:** Appen gemmer det i `expo-secure-store`. Websitet og appens webversion gemmer det i en `httpOnly`-cookie. Ved `401` sendes brugeren til login.
- **Authentication:** `JwtAuthGuard` er global, så alt er lukket, undtagen endpoints med `@Public()` (signup og login).
- **Authorization:** `RolesGuard` slår rollen op i databasen ved hvert kald. Ved ret og slet af en bruger tjekkes, at id'et i tokenet passer, eller at man er admin. Ratings kan kun ændres af den, der har lavet dem.
- **Input:** DTO'er valideres med `class-validator`, og ukendte felter afvises, så fx `user_role` ikke kan sendes med. TypeORM bruger parametriserede forespørgsler.
- **Data:** `user_password` hentes aldrig med (`select: false`). Databasen kan kun nås fra serveren, og backenden logger ind med en app-konto uden superbrugerrettigheder. Hemmeligheder ligger i `.env` på serveren og ikke i git.
- **Kendte begrænsninger:** Kun HTTP, ingen HTTPS. Ingen refresh-token. Ingen rate limiting på login.

## 9. Arbejd videre med AI

Vi bruger Claude Code. Start agenten i roden af det repo, du arbejder i. Den læser repoets instruktionsfil, og giv den denne README som kontekst.

| Repo | Fil | Indhold |
|---|---|---|
| App | `AGENTS.md` | Slå op i Expo SDK 58-dokumentationen i stedet for at gætte. Brug Expo Router og `npx expo install`, og ret aldrig i `ios/` eller `android/` |
| App | `.claude/settings.json` | Slår Expos officielle Claude-plugin til |
| Backend | `AGENTS.md` | Brug NestJS' dokumentation (`docs.nestjs.com/llms.txt`), og tjek Nests egne pakker før nye biblioteker |
| Web | – | Giv agenten afsnit 3 og 4 som kontekst |

**Sådan kvalitetssikrer vi AI-kode:**

1. Agenten arbejder på en branch, aldrig direkte på `main`.
2. Opgaven beskrives præcist med repo, filer og et eksisterende eksempel at følge.
3. Vi læser hele diffen. Alt, der committes, skal vi selv kunne forklare.
4. Vi kører tjekkene fra afsnit 7 og tester featuren, også med forkert rolle og uden login.
5. Pull request til `main`. CI kører lint, tests og build i backenden og deployer kun, hvis alt er grønt. E2e-testene har fx fanget, at en oprydning fjernede ejerskabstjekket på brugere, før fejlen nåede serveren.
