# Comerit Uppdragskoll

Följ ett utbildningsuppdrag, rapportera en konsults timmar per kurs och vecka och ta fram fakturaunderlaget för en månad. React visar uppgifterna, ASP.NET Core hanterar anropen och Postgres lagrar rapporterna.

## Starta projektet

Starta Docker Desktop med Linux-containrar, eller använd Docker Engine med Compose på Linux. Portarna 3000 och 8080 behöver vara lediga.

```sh
git clone https://github.com/gustavfrisen/comerit-uppdragskoll.git
cd comerit-uppdragskoll
docker compose up
```

Vid första starten hämtar Docker beroenden, bygger tjänsterna och skapar en databasvolym. Låt terminalen vara öppen medan du använder projektet.

Öppna [startsidan](http://127.0.0.1:3000/). När tjänsterna är redo visas **Databasen är ansluten**. Om du öppnade sidan under uppstarten, klicka på **Kontrollera igen**. Du kan också läsa svaret direkt från [status-API:t](http://127.0.0.1:8080/api/status).

## Avsluta och fortsätt senare

Tryck på Ctrl+C i terminalen där Compose körs. Starta igen med `docker compose up` i repomappen. Databasen sparas i en namngiven Docker-volym.

## Prova kärnflödet

Välj en kurs under Webbutveckling, välj konsult och vecka och spara timmarna. Kursens saldo uppdateras efter registreringen. Välj en annan kurs för att rapportera där samma vecka. Välj sedan veckans startmånad under **Fakturaunderlag** för att se kursrader och uppdragets totalsumma.

## Kör de automatiska testerna

Med projektet igång, kör följande i PowerShell från repomappen:

```powershell
Get-Content -Raw -Encoding utf8 tests/kursuppfoljning.sql | docker compose exec -T db psql -U comerit -d comerit
```

På Linux kan du köra `docker compose exec -T db psql -U comerit -d comerit < tests/kursuppfoljning.sql`. Testet använder de databashämtningar som API:t bygger på, avbryter vid fel och återställer testuppgifterna.

## Datamodell och regler

- Ett uppdrag har en total ram i timmar och kronor. Varje kurs tillhör ett uppdrag och har en egen positiv timram och ett avtalat belopp.
- En tidrapport har ett eget id, en kurs, en konsult, veckans måndagsdatum och positiva timmar med högst två decimaler. Uppdraget hittas via kursen. Samma konsult kan registrera tid på flera kurser samma vecka.
- Återstående timmar är kursens ram minus summan av kursens rapporter. Varningen visas från och med 80 procent. Ett negativt saldo visar hur mycket ramen överskridits.
- **Antagande vid månadsskifte:** Hela veckan tillhör måndagens månad eftersom rapporterna saknar daglig fördelning. Veckan som börjar 30 november 2026 hamnar därför i november.
- **Antagande om timpris:** Kursens avtalade belopp delas med avtalade timmar. Månadens kursbelopp avrundas till ören efter multiplikation med rapporterade timmar. Uppdragets total summerar kursraderna. Sex timmar à 1 000 kr och två timmar à 800 kr ger 8 timmar och 7 600 kr.

## Uppgradera en äldre databas

En ny volym läser SQL-filerna i `db/` automatiskt. För en befintlig volym från steg 2, kontrollera rapporternas kursfördelning och kör:

```sh
docker compose exec -T db psql -U comerit -d comerit -f /docker-entrypoint-initdb.d/003-kurser.sql
```

Skriptet uppdaterar rapporterna i en transaktion. En äldre rapport utan entydig mappning avbryter flytten. Dokumentera dess rätta kurs och komplettera fördelningstabellen innan du försöker igen. [Avstämning och utfall](planering/UTFALL-STEG-3-4.md)

## Kända begränsningar

Månadsbeloppen beräknas från aktuella kursramar. Projektet saknar historik för ändrade priser. Uppdrags- och kursavtal läggs in via SQL. Gränssnittet prioriterar tidrapportering, uppföljning och månadsunderlag.
