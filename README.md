# Comerit Uppdragskoll

Comerit AB behöver veta när timmarna i ett utbildningsuppdrag börjar ta slut. I Uppdragskoll kan konsulter rapportera tid per kurs, följa hur många timmar som återstår och ta fram månadens fakturaunderlag.

[Kom igång](#kom-igång) · [Prova appen](#prova-appen) · [Teknik och kod](#teknik-och-kod) · [Tester](#tester) · [Planering](#planering)

## Kom igång

Du behöver Docker med Compose och lediga portar 3000 och 8080. Kör startkommandot i mappen där [compose.yaml](compose.yaml) ligger.

<details>
<summary>Saknar du projektet? Klona det med Git</summary>

```sh
git clone https://github.com/gustavfrisen/comerit-uppdragskoll.git
cd comerit-uppdragskoll
```

</details>

```sh
docker compose up --build
```

Öppna [Uppdragskoll](http://127.0.0.1:3000/) när tjänsterna har startat. Längst ned ska det stå **Databasen är ansluten**. Om databasen fortfarande startar, vänta en stund och välj **Kontrollera igen**. Du kan också [kontrollera anslutningen via API:t](http://127.0.0.1:8080/api/status).

Avsluta med **Ctrl+C**. Rapporterna finns kvar nästa gång du kör `docker compose up`.

## Prova appen

På en ny installation har uppdraget **Webbutveckling** 40 timmar och 40 000 kr, jämnt fördelade på kurserna Frontend och Backend. Varje gång du sparar läggs tiden till tidigare rapporter.

1. Öppna **Veckorapport**. Välj **Sara Lind**, år **2026** och vecka **49**. Ange 6 timmar på Frontend och 2 på Backend. Klicka på **Spara veckan**.
2. Öppna **Översikt**. Nu ska 32 timmar återstå på uppdraget. Välj **Visa rapporter** för att se vem som rapporterat tid på varje kurs.
3. Öppna **Fakturaunderlag** och välj **november 2026**. Summan ska vara **8 timmar och 8 000 kr**. Hela veckan räknas till november eftersom måndagen infaller den 30 november.

Vill du se varningen? Spara ytterligare 10 timmar på Frontend för vecka 50. Då har kursen använt 16 av 20 timmar (80 %). De nya timmarna hamnar på december månads underlag.

## Teknik och kod

| Del | Teknik |
|---|---|
| Gränssnitt | React 19, JavaScript, CSS och Vite 7 |
| API | C#, ASP.NET Core på .NET 10 och Npgsql 11 |
| Databas | PostgreSQL 17 |
| Lokal körning | Docker Compose |

<details>
<summary>Projektstruktur</summary>

```text
comerit-uppdragskoll/
├── backend/
│   ├── Endpoints/       API-anrop och SQL-frågor
│   ├── Models/          Data som API:t tar emot och skickar
│   └── Program.cs       Start och registrering av API-anrop
├── db/                  SQL-skript i körordning
├── frontend/src/
│   ├── components/      React-komponenter
│   ├── hooks/           Gemensam logik för datahämtning
│   └── utils/           Tid, veckor och formatering
├── planering/
│   └── checklistor/     Arbetsmoment för varje steg
├── tests/
│   ├── db/              SQL-tester
│   └── frontend/        Enhetstester i Node.js
├── .gitignore
├── compose.yaml
└── README.md
```

</details>

<details>
<summary>API och tidrapportering</summary>

Vite skickar anrop till `/api` vidare till [backend](backend/Program.cs). Formuläret omvandlar timmar och minuter till decimaltimmar med två decimaler. Tomma rader och nollor hoppas över. API:t sparar veckans nya rader i en gemensam transaktion.

| Metod | Sökväg | Funktion |
|---|---|---|
| GET | `/api/status` | Kontrollera databasanslutningen |
| GET | `/api/uppdrag` | Hämta uppdrag och saldon |
| GET | `/api/konsulter` | Lista konsulter |
| GET | `/api/uppdrag/{uppdragId}/kurser` | Hämta kurser och saldon |
| GET | `/api/kurser/{kursId}/tidrapporter` | Visa kursens rapporter |
| POST | `/api/kurser/{kursId}/tidrapporter` | Spara en rapport |
| POST | `/api/uppdrag/{uppdragId}/veckorapporter` | Spara en veckorapport |
| GET | `/api/fakturaunderlag?manad=2026-11` | Hämta underlaget för november 2026 |

</details>

<details>
<summary>Datamodell och beräkningar</summary>

```mermaid
erDiagram
    UPPDRAG ||--o{ KURS : innehåller
    KURS ||--o{ TIDRAPPORT : har
    KONSULT ||--o{ TIDRAPPORT : rapporterar
    UPPDRAG {
        uuid id PK
        text namn
        numeric avtalade_timmar
        numeric avtalat_belopp
    }
    KURS {
        uuid id PK
        uuid uppdrag_id FK
        text namn
        numeric avtalade_timmar
        numeric avtalat_belopp
    }
    KONSULT {
        uuid id PK
        text namn
    }
    TIDRAPPORT {
        uuid id PK
        uuid kurs_id FK
        uuid konsult_id FK
        date veckostart
        numeric timmar
    }
```

En tidrapport hör till en kurs och en konsult. Flera rapporter för samma vecka summeras. Vyn `kurssaldo` räknar alla rapporterade timmar på kursen. Vyn `fakturarad` grupperar timmarna per kurs och månad.

Timpriset är kursens avtalade belopp delat med antalet avtalade timmar. Varje kursbelopp avrundas till ören innan API:t summerar uppdraget.

</details>

<details>
<summary>Kravändringen den 7 december och migrering av äldre rapporter</summary>

Kunden ville kunna följa timmar per kurs även för äldre rapporter. Jag kopplade därför fem rapporter till rätt kurs och [kontrollerade att alla 33,5 timmar fanns kvar](planering/03-utfall.md).

En ny databas kör [SQL-skripten](db/) automatiskt och börjar utan rapporter. Följande kommando gäller **bara en befintlig databas från steg 2**. Kontrollera först kopplingen mellan rapporter och kurser i [migreringsskriptet](db/003-kurser.sql). Kör sedan med databasen igång.

```sh
docker compose exec -T db psql -U comerit -d comerit -f /docker-entrypoint-initdb.d/003-kurser.sql
```

Om en rapport saknar rätt kurs avbryts migreringen. Kontrollera kursen och komplettera fördelningstabellen innan du försöker igen.

</details>

### Antaganden och begränsningar

- Jag valde varningsgränsen 80 % eftersom kunden inte angav en gräns. Det går att rapportera tid även när timmarna är slut.
- Uppdrag och kursavtal läggs in via SQL. Ändrade priser påverkar även äldre underlag eftersom appen saknar prishistorik.
- Appen är avsedd för lokal demonstration och saknar inloggning och behörighetskontroll.

## Tester

Kör kommandona från projektmappen. [Frontendtesterna](tests/frontend/) kontrollerar tidsberäkningar och ISO-veckor. De kräver bara Node.js, exempelvis version 24.

```sh
node --test tests/frontend/duration.test.mjs tests/frontend/weeks.test.mjs
```

<details>
<summary>Databastester med Docker Compose</summary>

Öppna en andra terminal medan databasen körs. [Saldotestet](tests/db/kursuppfoljning.sql) kontrollerar bland annat varningsgränsen, månadsskiften och fakturabelopp. Det ångrar alla ändringar med `ROLLBACK`.

**PowerShell**

```powershell
Get-Content -Raw -Encoding utf8 tests/db/kursuppfoljning.sql | docker compose exec -T db psql -U comerit -d comerit
```

**Bash**

```sh
docker compose exec -T db psql -U comerit -d comerit < tests/db/kursuppfoljning.sql
```

[Migreringstestet](tests/db/migrering.sql) kontrollerar de fem äldre rapporterna och fakturasumman på 33 500 kr. Kör i Bash för att skapa en separat testdatabas och ta bort den efteråt.

```bash
(
  set -e
  testdb="comerit_migrering_$$"
  docker compose exec -T db createdb -U comerit "$testdb"
  trap 'docker compose exec -T db dropdb -U comerit "$testdb"' EXIT
  docker compose exec -T db psql -U comerit -d "$testdb" < tests/db/migrering.sql
)
```

</details>

## Planering

[Översikt och checklistor](planering/README.md) · [Ursprungsplan](planering/01-ursprungsplan.md) · [Omplanering](planering/02-omplanering.md) · [Resultat och slutkontroll](planering/03-utfall.md)
