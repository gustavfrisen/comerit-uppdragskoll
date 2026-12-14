# Utfall efter kurskravet

[Planeringsöversikt](README.md) · [Ursprungsplan](01-ursprungsplan.md) · [Omplanering](02-omplanering.md)

## Plan jämfört med genomförande

| Steg | Ursprungligt mål | Utfall och merarbete |
|---|---|---|
| 1 · 3 timmar | Start med Compose och kontroll av databasanslutningen | Körmiljön kunde återanvändas när kravet ändrades. |
| 2 · 2 dagar | Rapportera tid på uppdrag per konsult och vecka | Den första versionen var klar vid kravändringen. Formulär, API och databas behövde därefter koppla rapporter till kurs. |
| 3 · 1 dag | Beräkna saldo och varna vid 80 procent | De gamla rapporterna saknade kurs. Fördelningen behövde motiveras, provas och stämmas av innan varje kurs kunde få rätt saldo. Gränsen behölls per kurs. |
| 4 · 2 dagar | Visa månadssumma per uppdrag och slutkontrollera | Kursrader med egna timpriser tillkom. Kontrollerna behövde visa att samma konsult kunde arbeta på två kurser samma vecka utan dubbelräkning. |

De fyra flödena finns i lösningen. Den ursprungliga uppskattningen var 5 dagar och 3 timmar. Faktisk tid per steg och för merarbetet registrerades inte. Det går därför att jämföra arbetsinnehållet men inte att ange en uppmätt tidsavvikelse.

För de senare förbättringarna gjordes en separat uppskattning på **6–9 timmar**. Den omfattade planuppföljning (1 timme), README och datamodell (1–2 timmar), gränssnitt och kursöversikt (2–3 timmar), fakturaunderlag och återkoppling (1 timme) samt tester (1–2 timmar). Den siffran avser förbättringarna och säger inget om hur lång tid själva kravändringen tog.

## Fördelning av äldre exempelrapporter

Alla fem rader hörde till Webbutveckling. De saknade kursinformation. För testuppdraget antogs Sara ha undervisat på Frontend och Albin på Backend under dessa två veckor. Det valet ger två tydliga undervisningsuppdrag och är ett antagande för just dessa id:n. Nya rapporter kan fördelas fritt oberoende av konsult.

| Rapport-id | Konsult | Veckostart | Timmar | Kurs |
|---|---|---|---:|---|
| 205db7d1-7261-4349-969d-647b9cb0942c | Sara Lind | 2026-11-23 | 6,5 | Frontend |
| 2c50dc78-bb60-4082-8d75-f9aa6494ec7c | Sara Lind | 2026-11-30 | 6,5 | Frontend |
| e4963365-d87c-43f5-a452-157bf7c0dd05 | Sara Lind | 2026-11-30 | 12 | Frontend |
| 35fe37fe-3796-4183-ad3a-0ed580c65a12 | Albin Berg | 2026-11-30 | 6,5 | Backend |
| 759b13c3-3147-4a44-9b63-728810c35b7d | Albin Berg | 2026-11-23 | 2 | Backend |

Flytten verifierades först i en databaskopia och sedan i projektets databas. Före och efter fanns samma fem id:n, konsulter, veckor och timmar. Frontend fick 25 timmar och Backend 8,5 timmar, totalt 33,5. Varje exempelkurs fick 20 timmar och 20 000 kr av Webbutvecklings ursprungliga 40 timmar och 40 000 kr. Frontend överskrider därmed ramen med 5 timmar.

De prioriterade delarna var att bevara historiken, kunna registrera nya timmar och kunna följa samma timmar till fakturaunderlaget. [README](../README.md) beskriver beräkningsregler, tester och begränsningar.

## Slutkontroll

### 8 december · Första versionen med kurser

En ny lokal Git-klon startade med Docker Compose och en tom databasvolym. De automatiska SQL-testerna gick igenom. I Edge registrerades tid för samma konsult på två kurser samma vecka. Båda rapporterna gick att läsa tillbaka efter omladdning. Med testpriserna 1 000 respektive 800 kr visade novemberunderlaget 8 timmar och 7 600 kr. Ytterligare 10 timmar på den första kursen i december utlöste varningen vid 16 av 20 timmar. En månad utan rapporter gav ett tomt underlag.

### 14 december · Uppdaterad version

Uppdragsöversikten visar nu även använt och återstående antal timmar för hela uppdraget. Alla kurser visas samtidigt. Månadsunderlaget visar timpris och sparbekräftelsen anger konsult, timmar, kurs och veckostart.

| Kontroll | Resultat |
|---|---|
| Docker Compose och Chromium | Appen nådde databasen. Efter omladdning låg Saras 6 timmar på Frontend och 2 timmar på Backend kvar på rätt kurs. |
| Fakturaunderlag | Båda kurserna kostade 1 000 kr per timme i den nya testdatabasen. November gav därför **8 timmar och 8 000 kr**. Januari 2027 var tom. |
| Kursram på 20 timmar | Varning vid 16 timmar, förbrukad ram vid 20 och överskridande med 1 timme vid 21. |
| Felhantering | API:t avvisade negativa timmar, noll timmar, tre decimaler och fel veckostart. Ett nytt försök fungerade efter ett simulerat hämtningsfel. |
| Skärmbredd | Sidan rymdes utan horisontell sidrullning vid 320, 375 och 1 280 pixlar. |

I en separat PostgreSQL 17-miljö godkändes [saldotestet](../tests/kursuppfoljning.sql) och [migreringstestet](../tests/migrering.sql). När migreringen kördes en andra gång fanns fortfarande fem rapporter med totalt 33,5 timmar.
