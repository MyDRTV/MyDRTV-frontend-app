# MyDRTV

MyDRTV er en filmtjeneste. I appen finder du film, giver dem stjerner og gemmer dem på din watchlist. På admin-websitet vedligeholder administratorer filmkataloget.

Denne README er til dig, der vil bruge MyDRTV. Skal du arbejde med koden, så læs [udviklerguiden](udviklerguide.md).

## Gruppen

| Navn | GitHub | Commit-forbogstav |
|---|---|---|
| Anarikke Cristina Kongsager Larsen | Anla0008 | `A` |
| Lea Mandrup Hejlskov | leamhkea + lh-bbh | `L` |
| Nana Julie Augustine | nanajulieaugustine | `N` |

Projektet består af tre repos under [github.com/MyDRTV](https://github.com/MyDRTV): [`MyDRTV-backend`](https://github.com/MyDRTV/MyDRTV-backend) (NestJS og PostgreSQL), [`MyDRTV-frontend-app`](https://github.com/MyDRTV/MyDRTV-frontend-app) (Expo/React Native) og [`MyDRTV-frontend-web`](https://github.com/MyDRTV/MyDRTV-frontend-web) (Next.js).

## Demokonti

| Konto | Email | Adgangskode | Bruges i |
|---|---|---|---|
| Almindelig bruger | `user@mail.com` | `password` | Appen |
| Administrator | `admin@mail.com` | `password` | Admin-websitet |

Begge er demokonti, som kun er oprettet til afprøvning. Du kan også oprette din egen bruger i appen.

## Sådan prøver du appen

Appen kører i browseren, også på en telefon. Du skal ikke installere noget.

1. Åbn <https://mydrtv-frontend--559gg1tpm1.expo.app>.
2. Log ind med demobrugeren, eller tryk **Sign up** og opret din egen.
3. Under **Movies** kan du søge på titel og filtrere på genre. Tryk på en film for at se beskrivelse og gennemsnitlig rating.
4. På filmsiden kan du give filmen 1–5 stjerner og gemme den på din watchlist. Du kan ændre eller fjerne din rating igen.
5. Under **My watchlist** ser du dine gemte film.
6. Under **My profile** kan du rette navn, email og adgangskode, logge ud eller slette din konto.

## Sådan prøver du admin-websitet

Websitet er kun for administratorer. Andre brugere bliver afvist ved login.

1. Åbn <http://46.62.252.6/>.
2. Log ind med administrator-kontoen.
3. Under **Movies** kan du se og søge i filmkataloget. På hvert filmkort kan du åbne **Edit movie** og rette eller slette filmen.
4. Under **Create new movie** opretter du en ny film. Her kan du også oprette og slette genrer.

En film, du opretter på websitet, kan ses i appen med det samme.
