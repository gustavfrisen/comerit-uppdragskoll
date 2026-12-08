# Steg 2 – Uppdrag och tidrapportering

Målet är att kunna öppna ett uppdrag, se avtalade timmar och kronor och registrera en konsults timmar för en vecka.

## Se ett uppdrag

- [x] **1. Lägg ett exempeluppdrag i Postgres.** Skapa en tabell för uppdrag med id, namn, avtalade timmar och avtalat belopp. Klart när en databasfråga visar uppdraget ”Webbutveckling” med 40 timmar och 40 000 kr, även efter omstart och utan att uppdraget dubbleras.

- [x] **2. Hämta uppdragen via API:t.** Lägg till `GET /api/uppdrag`. Klart när anropet returnerar exempeluppdraget från databasen med rätt namn, timmar och belopp.

- [x] **3. Visa uppdragen i React.** Hämta listan från API:t. Klart när jag kan öppna startsidan och läsa ”Webbutveckling”, ”40 timmar” och ”40 000 kr” tillsammans.

## Registrera en veckas timmar

- [x] **4. Koppla tidrapporter till uppdrag och konsulter.** Lägg in två exempelkonsulter. Spara uppdrag, konsult, veckans måndagsdatum och antal timmar för varje rapport. Klart när jag kan läsa tillbaka en provrapport och se vem som arbetade på vilket uppdrag och under vilken vecka.

- [x] **5. Spara och hämta rapporter via API:t.** Lägg till anrop för att hämta konsulter, registrera tid och lista ett uppdrags rapporter. Klart när API:t kan spara 6,5 timmar och läsa tillbaka rapporten, och när ett försök att registrera negativa timmar ger ett fel utan att en rapport skapas.

- [x] **6. Tidrapportera från webbläsaren.** Öppna ett uppdrag, välj konsult och vecka, fyll i timmar och spara. Klart när jag kan registrera 6,5 timmar för en konsult och 2 timmar för en annan på samma uppdrag och vecka och se båda rapporterna efter omladdning.

**Faktisk tid för steg 2:** fyll i efter slutkontrollen.
