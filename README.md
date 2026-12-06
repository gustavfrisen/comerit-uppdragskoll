# Comerit Uppdragskoll

Körmiljön består av en React-sida, ett ASP.NET Core-API och Postgres. Startsidan visar om API:t får kontakt med databasen.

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
