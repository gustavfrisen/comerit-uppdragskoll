# Comerit Uppdragskoll

Comerit AB säljer utbildningsuppdrag med en avtalad timram. När avtalen och tidrapporterna finns på olika ställen kan en övertrassering upptäckas först vid faktureringen. Uppdragskoll visar hur mycket tid som återstår på varje kurs medan arbetet pågår och sammanställer månadens fakturaunderlag från samma rapporter.

## Fyra kundflöden

| Behov | Så fungerar det |
|---|---|
| Se avtalet | Varje uppdrag visar avtalat belopp samt avtalad, använd och återstående tid. |
| Registrera tid | Välj kurs inom uppdraget, konsult och vecka. Samma konsult kan rapportera på flera kurser samma vecka. |
| Följ förbrukningen | Alla kurser visar saldo, procent och status. En varning visas vid 80 procent. Vid 100 procent är ramen förbrukad. Därefter visas överskridandet i timmar. |
| Ta fram fakturaunderlag | Välj månad för att se timmar, timpris och belopp per kurs samt total tid och belopp per uppdrag. |

## Starta med Docker Compose

Använd Docker Desktop med Linux-containrar eller Docker Engine med Compose på Linux. Portarna 3000 och 8080 behöver vara lediga.

```sh
git clone https://github.com/gustavfrisen/comerit-uppdragskoll.git
cd comerit-uppdragskoll
docker compose up
```

Vid första starten hämtar Docker beroenden, bygger tjänsterna och skapar en databasvolym. Låt terminalen vara öppen. Öppna [appen](http://127.0.0.1:3000/) och kontrollera att sidfoten visar **Databasen är ansluten**. Om tjänsterna håller på att starta, välj **Kontrollera igen** och **Försök igen** vid misslyckade hämtningar. Du kan även öppna [status-API:t](http://127.0.0.1:8080/api/status).

Avsluta med Ctrl+C. Starta igen med `docker compose up`. Den namngivna volymen behåller rapporterna. Efter kodändringar bygger du om med `docker compose up --build`.

## Prova från tidrapport till fakturaunderlag

Utgå från en ny volym. Webbutveckling har 40 timmar och 40 000 kr, fördelat lika på två kurser. Inga timmar är registrerade från början.

1. Välj **Frontend**, **Sara Lind** och **vecka 49 år 2026**. Spara 6 timmar. Kontrollera bekräftelsen och att kursen har 14 timmar kvar.
2. Välj **Backend** och registrera 2 timmar för samma konsult och vecka. Uppdraget har nu 8 använda och 32 återstående timmar.
3. Ladda om sidan och välj kurserna i tur och ordning. Kontrollera att varje rapport ligger på rätt kurs.
4. Välj **november 2026** under **Fakturaunderlag**. Vecka 49 börjar måndag 30 november. Frontend visar 6 000 kr, Backend 2 000 kr och uppdraget **8 timmar och 8 000 kr**.
5. Spara ytterligare 10 timmar på Frontend för vecka 50. Kursen visar 16 av 20 timmar och en varning. November är oförändrad. December visar 10 timmar och 10 000 kr.
6. Spara 4 timmar till på Frontend för vecka 50 och sedan 1 till. Statusen går från förbrukad ram till överskriden med 1 timme. Välj januari 2027 för att se en tom månad.

Varje sparning skapar en ny rapport. Om du upprepar demonstrationen i samma volym läggs timmarna till de tidigare.

### Varför exemplen ger olika belopp

| Scenario | Timmar | Belopp |
|---|---:|---:|
| Ny installation efter steg 1–4, båda kurserna kostar 1 000 kr/timme | 8 | 8 000 kr |
| SQL-test med 6 timmar à 1 000 kr och 2 timmar à 800 kr | 8 | 7 600 kr |
| Fem historiska rapporter, 25 timmar på Frontend och 8,5 på Backend | 33,5 | 33 500 kr |

De fem äldre rapporterna ingår endast i migreringsexemplet. De skapas inte automatiskt vid nyinstallation.

## Teknik och projektstruktur

- [frontend](frontend/) innehåller React och Vite. Webbläsaren anropar `/api` via Vites proxy.
- [backend](backend/) innehåller ASP.NET Core och Npgsql. API:t validerar rapporter och summerar månadens avrundade kursrader per uppdrag.
- [db](db/) innehåller Postgres-skript i körordning. Vyn `kurssaldo` beräknar förbrukning och varning. Uppdragets saldo bygger på kursernas använda timmar. Vyn `fakturarad` beräknar månadsraderna.
- [compose.yaml](compose.yaml) kopplar samman tjänsterna. [tests](tests/) innehåller SQL-kontrollerna.

## Datamodell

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

Varje kurs har en positiv timram. En tidrapport har ett eget id, en kurs, en konsult, veckans måndagsdatum och positiva timmar med högst två decimaler. Uppdraget följer av kursen. Flera rapporter på samma kurs och vecka summeras.

## Kravändringen den 7 december och äldre rapporter

Kunden behövde redovisning per kurs även för redan registrerade timmar. [Migreringen](db/003-kurser.sql) kopplar därför varje gammalt rapport-id till en kurs inom rätt uppdrag. Den jämför antal, id, uppdrag, konsult, vecka och timmar före och efter flytten i en transaktion. [Avstämningen](planering/UTFALL-STEG-3-4.md) visar antagandena för varje exempelrapport.

En ny volym kör skripten automatiskt. För en **befintlig volym från steg 2**, kontrollera kursfördelningen i skriptet och kör följande med databasen igång.

```sh
docker compose exec -T db psql -U comerit -d comerit -f /docker-entrypoint-initdb.d/003-kurser.sql
```

Om någon rapport saknar entydig koppling avbryts flytten. Ta reda på rätt kurs och komplettera fördelningstabellen innan du försöker igen.

## Automatiska tester

Öppna en andra terminal i repomappen medan projektet körs. [Saldotestet](tests/kursuppfoljning.sql) kontrollerar bland annat tom kurs, negativa timmar, 15,5, 16, 20 och 21 timmar av 20, separata kurssaldon, månadsskifte och belopp. Det avbryter vid fel och återställer testuppgifterna med `ROLLBACK`.

**PowerShell**

```powershell
Get-Content -Raw -Encoding utf8 tests/kursuppfoljning.sql | docker compose exec -T db psql -U comerit -d comerit
```

**Linux**

```sh
docker compose exec -T db psql -U comerit -d comerit < tests/kursuppfoljning.sql
```

### Testa migreringen separat

[Migreringstestet](tests/migrering.sql) bygger steg 2 i en ny testdatabas och kör den riktiga migreringen på de fem exempelrapporterna. Det kontrollerar rapporternas innehåll, rätt kurs och fakturasumman. Kör i Bash från repomappen. Det unika databasnamnet gör att testet kan köras flera gånger.

```bash
(
  set -e
  testdb="comerit_migrering_$$"
  docker compose exec -T db createdb -U comerit "$testdb"
  trap 'docker compose exec -T db dropdb -U comerit "$testdb"' EXIT
  docker compose exec -T db psql -U comerit -d "$testdb" < tests/migrering.sql
)
```

## Antaganden och kända begränsningar

- Varningsgränsen är satt till 80 procent eftersom kunden inte angav en gräns. Tid kan registreras efter att ramen har tagit slut.
- Hela veckan tillhör måndagens månad eftersom daglig fördelning saknas. Kurssaldot gäller däremot alla månader tillsammans.
- Timpriset är kursens avtalade belopp delat med dess avtalade timmar. Visat timpris avrundas till ören. Kursbeloppet beräknas med full precision och avrundas sedan till ören före summering.
- Ändrade avtalspriser påverkar även äldre månader. Prishistorik saknas. Uppdrag och kursavtal läggs in via SQL.
- Appen är avsedd för lokal demonstration och saknar inloggning och behörighetskontroll.

## Planering och resultat

[Samlad översikt och checklistor](planering/README.md) · [Ursprungsplan](planering/PLANERING.md) · [Omplanering](planering/OMPLANERING-2026-12-08.md) · [Utfall och slutkontroll](planering/UTFALL-STEG-3-4.md)
