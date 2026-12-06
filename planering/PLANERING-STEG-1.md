# Steg 1 – Körmiljö

Målet är att kunna klona repot, köra `docker compose up` och öppna en React-sida som visar att backend har kontakt med Postgres. Uppskattningen i [ursprungsplanen](PLANERING.md) är 3 timmar.

- [x] **1. Kontrollera Docker.** Starta Docker och kör `docker info` och `docker compose version` i terminalen. Klart när det första kommandot visar information om Docker-servern och det andra visar en Compose-version.

- [x] **2. Starta Postgres.** Skapa `compose.yaml` med en databastjänst som heter `db` och en namngiven volym för data. Kör `docker compose up -d db`. Klart när `docker compose exec db pg_isready` visar att databasen tar emot anslutningar.

- [x] **3. Starta backend.** Skapa ett litet API i ASP.NET Core, lägg till det som tjänst i Compose och skapa `GET /api/status`. Klart när adressen går att öppna från datorn och API:t svarar med HTTP 200.

- [x] **4. Koppla backend till Postgres.** Använd tjänstenamnet `db` som databasvärd. Låt statusanropet köra `SELECT 1` och svara med databasens status. Klart när API:t visar att databasen är ansluten och ger HTTP 503 om databastjänsten stoppas. Starta sedan databasen igen.

- [x] **5. Visa status i React.** Lägg till en enkel React-startsida som tjänst i Compose. Låt sidan hämta status från API:t. Klart när webbläsaren visar ”Databasen är ansluten” efter ett lyckat anrop och ett felmeddelande om anropet misslyckas.

- [x] **6. Prova en ren start.** Skriv startkommandot och webbadressen i README. När filerna finns i Git, stoppa den första miljön med `docker compose down` och prova från en ny klon. Klart när `docker compose up` räcker för att startsidan ska visa att databasen är ansluten.

**Faktisk tid för steg 1:** fyll i efter slutkontrollen.
