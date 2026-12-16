# MyDRTV

MyDRTV er en filmtjeneste. Brugere finder film i en mobilapp, gemmer dem på en watchlist og giver dem stjerner. Administratorer holder filmkataloget ved lige på et website.

Denne README er fælles for hele projektet og ligger i alle tre repos. Den er skrevet til dig, der skal arbejde videre med det.

Projektet består af tre repos under [github.com/MyDRTV](https://github.com/MyDRTV):

| Repo | Hvad | Teknologi | Hvem bruger det |
|---|---|---|---|
| [`MyDRTV-backend`](https://github.com/MyDRTV/MyDRTV-backend) | API og database | NestJS, TypeORM, PostgreSQL | App og website |
| [`MyDRTV-frontend-app`](https://github.com/MyDRTV/MyDRTV-frontend-app) | Mobilapp | Expo (React Native), Expo Router | Brugere (`user`) |
| [`MyDRTV-frontend-web`](https://github.com/MyDRTV/MyDRTV-frontend-web) | Admin-website | Next.js | Administratorer (`admin`) |

## Indhold

1. [Demo og deployment](#1-demo-og-deployment)
2. [Hvordan kan jeg se den køre?](#2-hvordan-kan-jeg-se-den-køre)
3. [Hvordan kan jeg få en lokal kopi?](#3-hvordan-kan-jeg-få-en-lokal-kopi)
4. [Hvordan kan jeg videreudvikle?](#4-hvordan-kan-jeg-videreudvikle)
5. [Naming conventions](#5-naming-conventions)
6. [Liste over endpoints](#6-liste-over-endpoints)
7. [User og roles](#7-user-og-roles)
8. [Oversigt over arkitekturen](#8-oversigt-over-arkitekturen)
9. [Sikkerhed, login og authentication](#9-sikkerhed-login-og-authentication)

---

## 1. Demo og deployment

**Demo (website):** <http://46.62.252.6/>

Backendens API ligger på samme adresse under `/api`, fx <http://46.62.252.6/api/movies> (svarer `401`, når man ikke er logget ind).

| Del | Hvor den kører |
|---|---|
| Backend | Hetzner-server, i en Docker-container |
| Database | Samme server, PostgreSQL i en Docker-container |
| Website | Samme server, i en Docker-container |
| nginx | Samme server. Eneste indgang udefra: sender `/api` til backenden og resten til websitet |
| Mobilapp | Er ikke udgivet i App Store eller Google Play. Den startes fra en computer med Expo og åbnes i Expo Go eller en simulator. Den bruger den deployede backend |

**Automatisk deploy:** Et push til `main` i backend- eller web-repoet starter en GitHub Actions-workflow (`.github/workflows/deploy.yml`). Den logger ind på serveren, henter den nye kode og genstarter containerne med `docker compose up -d --build`. Backendens workflow kører først lint, test og build. Dataen i databasen bevares.

### Hvad kan man?

**I appen (rollen `user`)**

- Oprette en bruger og logge ind
- Se alle film, søge på titel og filtrere på genre
- Åbne en film og se plakat, år, genrer og beskrivelse
- Give en film 1–5 stjerner, ændre sin rating og fjerne den igen
- Gemme film på sin watchlist og fjerne dem igen
- Rette navn, email og adgangskode, logge ud og slette sin konto

**På websitet (rollen `admin`)**

- Logge ind (kun administratorer kan logge ind her)
- Se og søge i filmkataloget
- Oprette, rette og slette film
- Oprette og slette genrer

## 2. Hvordan kan jeg se den køre?

### Websitet

Åbn demo-linket ovenfor, og log ind med en admin-bruger.

### Appen

Du skal bruge en computer med Node.js og en telefon med **Expo Go** (eller en iOS-simulator/Android-emulator).

```bash
git clone https://github.com/MyDRTV/MyDRTV-frontend-app.git
cd MyDRTV-frontend-app
npm install
npx expo start
```

Scan QR-koden i terminalen med telefonens kamera (iOS) eller i Expo Go (Android). Tryk `i` for iOS-simulator eller `a` for Android-emulator. Telefon og computer skal være på samme netværk.

Opret en bruger under **Sign up**, eller log ind med en eksisterende. Appen taler med den deployede backend, så du behøver ikke starte andet.

### Appen i browseren med Expo Hosting

Webversionen bruger Expo Routers `server`-output. Browseren kalder Expo-serverens API-rute, som videresender kald til NestJS. Login-tokenet gemmes i en HttpOnly-cookie, og iOS og Android bruger fortsat SecureStore.

Sæt `MYDRTV_API_URL` til NestJS-API'ets adresse, inklusive `/api` hvis nginx bruger det præfiks. Expo Hosting bruger Hetzners DNS-navn `http://static.6.252.62.46.clients.your-server.de/api`, som peger på `46.62.252.6`. Forbindelsen fra Expo-serveren til Hetzner er ukrypteret. Til lokal udvikling kan variablen sættes til `http://127.0.0.1:3000` i `.env.local`, når backend og Expo kører på samme maskine.

Tilføj `MYDRTV_API_URL` i Expo-projektets `preview`-miljø, og kør:

```bash
npx expo export --platform web
npx eas-cli@latest deploy --environment preview
```

Du kan teste eksporten lokalt med `npx expo serve`.

## 3. Hvordan kan jeg få en lokal kopi?

Læg de tre repos ved siden af hinanden i samme mappe:

```bash
git clone https://github.com/MyDRTV/MyDRTV-backend.git
git clone https://github.com/MyDRTV/MyDRTV-frontend-web.git
git clone https://github.com/MyDRTV/MyDRTV-frontend-app.git
```

Kør `npm install` i hvert repo. Du skal bruge Node.js.

### Backend (port 3000)

Backenden skal bruge en `.env` i roden af repoet. Den er ikke i git, så spørg gruppen om værdierne.

| Variabel | Bruges til |
|---|---|
| `DB_HOST`, `DB_PORT` | Hvor databasen findes |
| `DB_USERNAME`, `DB_PASSWORD` | Den konto, backenden logger ind i databasen med |
| `DB_DATABASE` | Databasens navn |
| `JWT_SECRET` | Hemmeligheden, som login-tokens signeres med |
| `CORS_ORIGIN` | Frontend-adresser, der må kalde backenden (kommasepareret). Tom betyder ingen begrænsning |

Der er én fælles database, og den ligger på serveren. Lokalt forbinder backenden til den gennem en SSH-tunnel, som kræver, at din SSH-nøgle er lagt på serveren.

```bash
npm run start:dev
```

Tjek at den kører: <http://localhost:3000> viser `Hello World!`, og <http://localhost:3000/movies> svarer `401`, fordi man ikke er logget ind.

Hele systemet (backend, database, web og nginx) kan også køres lokalt i Docker med sin egen database og eksempeldata fra `seed.sql`:

```bash
docker compose -p mydrtv-dev --env-file .env.development.local \
  -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

### Website (port 3001)

```bash
npm run dev
```

Åbn <http://localhost:3001>. Websitet finder backenden via miljøvariablen `API_URL`. Er den ikke sat, bruges `http://localhost:3000`.

### App

```bash
npx expo start
```

Appen læser backendens adresse fra `.env` i roden af app-repoet:

```
EXPO_PUBLIC_API_URL=http://46.62.252.6/api
```

Filen ligger i git, så appen virker mod den deployede backend lige efter `git clone`. Variabler med præfikset `EXPO_PUBLIC_` bliver bygget ind i appen og kan læses af alle, der har den. Læg derfor aldrig hemmeligheder i den.

Vil du bruge din lokale backend fra en telefon, så sæt `EXPO_PUBLIC_API_URL` til computerens IP-adresse på netværket, fx `http://192.168.1.20:3000`. `localhost` virker ikke, fordi `localhost` på en telefon er telefonen selv. Genstart `npx expo start`, når `.env` er ændret.

## 4. Hvordan kan jeg videreudvikle?

### Arbejdsgang

1. Lav en branch ud fra `main` (se navngivning i [afsnit 5](#5-naming-conventions)).
2. Skriv koden, og test den lokalt.
3. Kør repoets tjek (se tabellen).
4. Push, og lav en pull request til `main`.
5. Når ændringen er på `main` i backend eller web, bliver den automatisk lagt på serveren.

### Kommandoer

| Repo | Kommando | Hvad den gør |
|---|---|---|
| Backend | `npm run start:dev` | Starter backenden og genstarter ved ændringer |
| Backend | `npm run lint` | Tjekker koden |
| Backend | `npm run test` | Unit-tests |
| Backend | `npm run test:e2e` | End-to-end-tests mod en lokal testdatabase |
| Backend | `npm run build` | Oversætter TypeScript og finder typefejl |
| Web | `npm run dev` | Starter websitet på port 3001 |
| Web | `npm run build` | Bygger websitet og finder typefejl |
| App | `npx expo start` | Starter udviklingsserveren |
| App | `npx expo lint` | Tjekker koden |
| App | `npx tsc --noEmit` | Tjekker typerne |
| App | `npx expo install <pakke>` | Installerer en pakke i den version, der passer til Expo. Brug den i stedet for `npm install <pakke>` |

### En ny feature fra ende til anden

En feature starter som regel i backenden og bruges derefter i app eller web.

**1. Backend:** Lav en ny resource med `nest g resource <navn>`. Det giver et modul med controller og service. Tilføj en entity, og importér modulet i `AppModule`. Sæt `@Roles(...)` på hvert endpoint, så det er tydeligt, hvem der må kalde det. Databasen ændres ikke automatisk (`synchronize` er slået fra), så nye tabeller og kolonner skal oprettes med SQL.

**2. App:** Lav en mappe i `src/features/<navn>/` med `components`, `hooks`, `services` og `types`. Skal featuren have sin egen skærm, så opret en fil i `src/app/`, som kun henter en komponent fra `features/` og viser den. Alle kald går gennem `api` fra `src/services/api/client.ts`, som selv sætter login-token på.

**3. Web:** Lav en mappe i `src/features/<navn>/` med `components`, `services` og `types`, og en side i `src/app/<navn>/page.tsx`. Kald backenden med `apiFetch` fra `src/lib/api.ts`, som selv sætter login-token på.

### Godt at vide

- **Expo ændrer sig mellem versioner.** Appen bruger Expo SDK 58. Slå op i dokumentationen for den version, før du bruger en Expo-API: <https://docs.expo.dev/versions/v58.0.0/>
- **Expo Go** indeholder kun Expos egne native moduler. Tilføjer du en pakke med native kode, som Expo Go ikke har, skal appen bygges som en development build.
- **Mapperne `ios/` og `android/`** findes ikke i app-repoet og skal ikke oprettes i hånden. Native indstillinger sættes i `app.json`.
- **App-ikon og splash-billede** er ikke lavet endnu. Appen bruger Expos standardikon.
- **Den fælles database er de rigtige data.** Sletter du noget lokalt gennem tunnelen, er det væk for alle.

## 5. Naming conventions

### Fælles for alle tre repos

| Hvad | Regel | Eksempel |
|---|---|---|
| Variabler og funktioner | camelCase | `handleLogout`, `findByUser` |
| Klasser, komponenter og typer | PascalCase | `MoviesService`, `MovieCard`, `WatchlistItem` |
| Booleans | starter med `is` eller `has` | `isLoading`, `hasError` |
| Tabeller og kolonner i databasen | snake_case med tabellens navn som præfiks | `movie_title`, `user_email` |
| Nøgler i databasen | `_pk` er primærnøgle, `_fk` er fremmednøgle | `movie_pk`, `user_fk` |
| Endpoints | små bogstaver, flertal, bindestreg mellem ord | `/movies`, `/movies/search-by-title/:title` |
| Roller | små bogstaver | `user`, `admin` |

Felter fra databasen beholder deres snake_case-navn hele vejen ud i app og web, så det samme felt hedder det samme alle steder.

### Filnavne pr. repo

| Repo | Regel | Eksempel |
|---|---|---|
| Backend | Nests mønster: `<navn>.<type>.ts`. Mapper i flertal | `movies.controller.ts`, `movies.service.ts`, `movie.entity.ts`, `create-movie.dto.ts` |
| App | Komponenter i PascalCase. Hooks starter med `use`. Services og typer: `<feature>Service.ts` og `<feature>Types.ts` | `MovieCard.tsx`, `useWatchlist.ts`, `movieService.ts`, `movieTypes.ts` |
| Web | Komponenter i PascalCase. Services og typer: `<feature>.service.ts` og `<feature>.types.ts` | `MovieCard.tsx`, `movie.service.ts`, `movie.types.ts` |
| App og web | Rutefiler med små bogstaver. Imports med alias `@/` i stedet for `../../` | `movies/[id].tsx`, `@/features/movies/...` |

### Sprog

- Tekst, brugeren ser i app og på website: engelsk
- Kommentarer i koden: dansk
- Commit-beskeder: dansk

### Git

- **Branches:** `create/<navn>` til nye features og `update/<navn>` til ændringer, fx `create/watchlist` og `update/profile`.
- **Commits:** forbogstav efterfulgt af kolon og en kort beskrivelse, fx `L: tilføjet søgning og genre dropdown til listview`.

## 6. Liste over endpoints

Alle endpoints ligger i backenden. På serveren ligger de under `/api`. Alt undtagen signup og login kræver et gyldigt token i headeren `Authorization: Bearer <token>`.

### Auth

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| POST | `/auth/signup` | Alle | Opretter en bruger med rollen `user`. Body: `username`, `email`, `password` (mindst 8 tegn) |
| POST | `/auth/login` | Alle | Logger ind. Body: `email`, `password`. Svarer med `access_token`, `user_pk` og `user_role` |

### Users

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| GET | `/users` | admin | Alle brugere |
| GET | `/users/:id` | user, admin | Én bruger |
| GET | `/users/:id/role` | user, admin | Brugerens rolle |
| PATCH | `/users/:id` | Ejeren eller admin | Retter navn og/eller email. Body: `name`, `email` |
| PATCH | `/users/:id/password` | Kun ejeren | Ny adgangskode. Body: `newPassword` |
| DELETE | `/users/:id` | Ejeren eller admin | Sletter brugeren. Svarer `204` |

### Movies

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| GET | `/movies` | user, admin | Film med genrer og gennemsnitlig rating. Svarer med én side: `data`, `total`, `page`, `limit`, `totalPages` (20 film pr. side) |
| GET | `/movies/:id` | user, admin | Én film med genrer og gennemsnitlig rating |
| GET | `/movies/search-by-title/:title` | user, admin | Søger på titel. Svarer med en liste |
| GET | `/movies/filter-by-genre/:genre` | user, admin | Film i en genre. Svarer med én side ligesom `/movies` |
| POST | `/movies` | admin | Opretter en film |
| PATCH | `/movies/:id` | admin | Retter en film |
| DELETE | `/movies/:id` | admin | Sletter en film |

### Ratings

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| GET | `/ratings/:movieId/ratings` | user | Alle ratings på en film |
| GET | `/ratings/:movieId/my-rating` | user | Den indloggede brugers rating på filmen |
| POST | `/ratings/:movieId/ratings` | user | Giver filmen en rating. Body: `rating` (heltal 1–5) |
| PATCH | `/ratings/:ratingId` | user (egen rating) | Ændrer en rating. Body: `rating` |
| DELETE | `/ratings/:ratingId` | user (egen rating) | Sletter en rating. Svarer `204` |

### Watchlist

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| GET | `/watchlist` | user | Den indloggede brugers watchlist. Hver film har genrer og gennemsnitlig rating |
| POST | `/watchlist` | user | Tilføjer en film. Body: `moviePk` |
| DELETE | `/watchlist/:movieId` | user | Fjerner en film fra watchlisten |

### Genres

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| GET | `/genres` | admin | Alle genrer |
| POST | `/genres` | admin | Opretter en genre |
| DELETE | `/genres/:id` | admin | Sletter en genre |

`/genres` er kun for admin. Appen bygger derfor sin genreliste ud fra de genrer, der står på filmene fra `/movies`.

## 7. User og roles

Systemet har to roller. Rollen står på brugeren i databasen i kolonnen `user_role`.

| | `user` | `admin` |
|---|---|---|
| **Hvordan får man rollen?** | Alle, der opretter sig via signup | Kan ikke vælges ved signup. Rollen sættes direkte i databasen |
| **Hvor logger man ind?** | Mobilappen | Websitet |
| Se, søge og filtrere film | ✓ | ✓ |
| Rate film | ✓ | |
| Have en watchlist | ✓ | |
| Rette og slette sin egen profil | ✓ | ✓ |
| Oprette, rette og slette film | | ✓ |
| Oprette og slette genrer | | ✓ |
| Se alle brugere, rette og slette andre brugere | | ✓ |

De to frontends er delt efter rolle:

- **Websitet** afviser alle andre end `admin` ved login.
- **Appen** er lavet til `user`. Watchlist og ratings er kun åbne for `user` i backenden, så de dele af appen virker ikke for en admin.

En bruger kan kun ændre sine egne ting. Backenden sammenligner bruger-id'et i tokenet med id'et i adressen, så man ikke kan rette eller slette en anden brugers profil ved at skifte id.

## 8. Oversigt over arkitekturen

### Hele systemet

```
                              Hetzner-server (Docker)
                        ┌───────────────────────────────────────────────────┐
┌──────────────┐        │                                                   │
│  Mobilapp    │──/api─►│            ┌─────────────┐      ┌──────────────┐  │
│  (Expo)      │        │  nginx ───►│  Backend    │─────►│  Database    │  │
└──────────────┘        │  port 80   │  (NestJS)   │      │ (PostgreSQL) │  │
                        │    │       └─────────────┘      └──────────────┘  │
┌──────────────┐        │    │              ▲                               │
│  Browser     │───/───►│    └──►┌─────────────┐                            │
│  (admin)     │        │        │  Website    │  kalder backenden          │
└──────────────┘        │        │  (Next.js)  │  fra serveren              │
                        │        └─────────────┘                            │
                        └───────────────────────────────────────────────────┘
```

- **Én backend, én database.** App og website deler dem. En film, som en admin opretter på websitet, kan ses i appen med det samme.
- **nginx er eneste indgang.** Backend og database kan ikke nås direkte udefra.
- **Appen kalder backenden direkte** fra telefonen med JSON over HTTP.
- **Websitet kalder backenden fra serveren.** Next.js henter data i Server Components og Server Actions, så browseren aldrig selv taler med backenden eller ser login-tokenet.

### Backend (`MyDRTV-backend`)

Backenden er delt i moduler, ét pr. område. Hvert modul har samme opbygning:

```
src/
├── main.ts                 # Starter appen, slår validering og CORS til
├── app.module.ts           # Samler modulerne, databasen og den globale login-guard
├── auth/                   # Signup, login, guards og decorators
│   ├── guards/             # JwtAuthGuard og RolesGuard
│   └── decorators/         # @Public() og @Roles()
├── users/
├── movies/
├── genres/
├── ratings/
├── watchlist/
├── common/password/        # Hashing af adgangskoder
└── database/               # seed.sql og migreringer
```

```
Request  →  Guards  →  Controller  →  Service  →  Entity (TypeORM)  →  PostgreSQL
            login      endpoint       logik       tabel
            og rolle   og DTO
```

- **Controller** tager imod kaldet og validerer body'en med en DTO.
- **Service** indeholder logikken og taler med databasen.
- **Entity** beskriver en tabel.

### App (`MyDRTV-frontend-app`)

```
src/
├── app/                    # Ruter. Hver fil er en skærm (Expo Router)
│   ├── _layout.tsx         # Rod-stack: faner, auth og filmside
│   ├── (auth)/             # Login og signup
│   ├── (tabs)/             # Faner: Movies, My watchlist, My profile
│   └── movies/[id].tsx     # Filmsiden
├── components/             # Komponenter på tværs (BottomMenu)
├── features/               # auth, movies, profile, ratings, watchlist
└── services/
    ├── api/client.ts       # Axios-klient med token og håndtering af 401
    └── storage/tokenStorage.ts   # Gemmer token sikkert på telefonen
```

```
Rute (src/app)  →  Komponent  →  Hook  →  Service  →  api-klient  →  Backend
```

### Website (`MyDRTV-frontend-web`)

```
src/
├── app/                    # Sider (Next.js App Router)
│   ├── auth/               # Login og logout
│   ├── movies/             # Filmliste og filmside
│   └── create-movie/       # Opret film
├── components/             # Komponenter på tværs (Header, Button, GenreSelect)
├── features/               # auth, home, movies, create-movie
├── lib/api.ts              # apiFetch: fetch med token fra cookien
└── proxy.ts                # Sender ikke-indloggede til /auth
```

```
Side (src/app)  →  Komponent  →  Service / Server Action  →  apiFetch  →  Backend
```

App og website er bygget efter samme idé: ruterne er tynde, og koden ligger samlet pr. feature.

## 9. Sikkerhed, login og authentication

### Login

Login foregår ens i backenden, uanset om det kommer fra app eller website:

1. Brugeren skriver email og adgangskode.
2. De sendes til `POST /auth/login`.
3. Backenden finder brugeren og sammenligner adgangskoden med den hash, der ligger i databasen.
4. Er den rigtig, svarer backenden med et JWT (`access_token`), brugerens id (`user_pk`) og rolle (`user_role`).

Er email eller adgangskode forkert, svarer backenden `401` med samme besked i begge tilfælde. Man kan derfor ikke bruge login til at finde ud af, om en email findes i systemet.

Forskellen ligger i, hvor tokenet gemmes bagefter:

| | App | Website |
|---|---|---|
| Hvor gemmes tokenet? | `expo-secure-store` (Keychain på iOS, Keystore på Android) | En `httpOnly`-cookie, som browserens JavaScript ikke kan læse |
| Hvem sætter tokenet på kaldene? | En request-interceptor i `client.ts` | `apiFetch` på serveren |
| Hvem må logge ind? | Alle brugere | Kun `admin`. Andre afvises |
| Hvad sker der ved `401`? | Login slettes, og brugeren sendes til login-siden | Brugeren sendes til logout, som sletter cookien |
| Hvordan beskyttes siderne? | Backenden svarer `401`, og appen sender brugeren til login | `proxy.ts` kører før alle sider og sender ikke-indloggede til `/auth` |

### Authentication: hvem er du?

- **JWT:** Tokenet indeholder brugerens id (`sub`), er signeret med `JWT_SECRET` og udløber efter 1 døgn.
- **Alle endpoints er lukkede som udgangspunkt.** `JwtAuthGuard` er sat globalt i `AppModule`. Kun endpoints markeret med `@Public()` er åbne, og det er kun signup og login.
- **Hvert kald tjekkes.** Guarden læser tokenet fra `Authorization`-headeren, verificerer signatur og udløb og lægger bruger-id'et på requesten.

### Authorization: hvad må du?

- **Roller:** `@Roles('admin')` på et endpoint fortæller, hvem der må kalde det. `RolesGuard` slår brugerens rolle op i databasen ved hvert kald. Rollen læses ikke fra tokenet, så en ændret rolle gælder med det samme.
- **Ejerskab:** Ved ret og slet af en bruger tjekker backenden, at id'et i tokenet er det samme som id'et i adressen, eller at man er admin. Adgangskoden kan kun ejeren selv ændre. Ratings kan kun rettes og slettes af den, der har lavet dem.
- **Signup giver altid `user`.** Rollen sættes i backenden og kan ikke sendes med i kaldet.

### Adgangskoder og data

| Data | Hvordan |
|---|---|
| Adgangskoder | Gemmes aldrig i klartekst. De hashes med bcrypt (12 runder) |
| Hash i svar | Kolonnen `user_password` er markeret `select: false`, så hashen ikke kommer med, når en bruger hentes |
| Database | Kan kun nås fra serveren selv. Lokalt går adgangen gennem en SSH-tunnel med nøgle |
| Databasekonto | Backenden logger ind med en app-konto og ikke med databasens superbruger |
| Hemmeligheder | `JWT_SECRET` og databasens adgangskode ligger i `.env` på serveren og er ikke i git |

### Validering af input

- Backenden validerer alle bodies med `class-validator`: email skal være en email, adgangskoden mindst 8 tegn, og en rating et heltal mellem 1 og 5.
- Felter, som et endpoint ikke kender, bliver afvist (`whitelist` og `forbidNonWhitelisted`). Man kan derfor ikke snige fx `user_role` med i et kald.
- TypeORM bruger parametre i sine forespørgsler, så input ikke bliver sat direkte ind i SQL.
- CORS kan begrænses til bestemte adresser med `CORS_ORIGIN`.

### I app og website

- Adgangskodefelter skjuler teksten.
- At slette sin konto i appen kræver, at man bekræfter i en dialog, fordi det ikke kan fortrydes.
- Appens `.env` indeholder kun backendens adresse og ingen hemmeligheder.

### Kendte begrænsninger

- **HTTPS:** Serveren er sat op til HTTP på port 80. Token og adgangskode sendes derfor ukrypteret. I en rigtig udgivelse skal serveren have et domæne og et TLS-certifikat, og cookien på websitet skal have `secure` sat.
- **Ingen refresh-token:** Når tokenet udløber efter et døgn, skal brugeren logge ind igen.
- **Ingen begrænsning af loginforsøg:** Backenden har ingen rate limiting, så man kan blive ved med at gætte adgangskoder.
- **Appen tjekker ikke selv login før en skærm vises.** Beskyttelsen ligger i backenden, som svarer `401`.
