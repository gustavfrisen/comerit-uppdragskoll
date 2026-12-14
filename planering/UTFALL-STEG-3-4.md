# Utfall efter kurskravet

[Planeringsöversikt](README.md) · [Ursprungsplan](PLANERING.md) · [Omplanering](OMPLANERING-2026-12-08.md)

## Plan jämfört med genomförande

| Steg | Ursprungligt mål | Utfall och merarbete |
|---|---|---|
| 1 · 3 timmar | Start med Compose och kontroll av databasanslutningen | Körmiljön kunde återanvändas när kravet ändrades. |
| 2 · 2 dagar | Rapportera tid på uppdrag per konsult och vecka | Den första versionen var klar vid kravändringen. Formulär, API och databas behövde därefter koppla rapporter till kurs. |
| 3 · 1 dag | Beräkna saldo och varna vid 80 procent | De gamla rapporterna saknade kurs. Fördelningen behövde motiveras, provas och stämmas av innan varje kurs kunde få rätt saldo. Gränsen behölls per kurs. |
| 4 · 2 dagar | Visa månadssumma per uppdrag och slutkontrollera | Kursrader med egna timpriser tillkom. Kontrollerna behövde visa att samma konsult kunde arbeta på två kurser samma vecka utan dubbelräkning. |

De fyra flödena finns i lösningen. Den ursprungliga uppskattningen var 5 dagar och 3 timmar. Faktisk tid per steg och för merarbetet registrerades inte. Det går därför att jämföra arbetsinnehållet men inte att ange en uppmätt tidsavvikelse.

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

En ny lokal Git-klon startade med Docker Compose och en tom databasvolym. De automatiska SQL-testerna gick igenom. I Edge registrerades tid för samma konsult på två kurser samma vecka. Båda rapporterna gick att läsa tillbaka efter omladdning. Med testpriserna 1 000 respektive 800 kr visade novemberunderlaget 8 timmar och 7 600 kr. Ytterligare 10 timmar på den första kursen i december utlöste varningen vid 16 av 20 timmar. En månad utan rapporter gav ett tomt underlag.

## Senare förbättringar och kontroll

Uppdragsöversikten visar nu även använt och återstående antal timmar för hela uppdraget. Alla kurser visas samtidigt. Månadsunderlaget visar timpris och sparbekräftelsen anger konsult, timmar, kurs och veckostart.

I en separat testmiljö med PostgreSQL 17, .NET 10 och Chromium gav 6 timmar på Frontend och 2 på Backend **8 000 kr** med ordinarie exempelpriser. Kontrollen omfattade omladdning, varning vid 16 timmar, förbrukad ram vid 20 och överskridande vid 21, avvisad negativ tid, tom månad och nytt försök efter ett simulerat hämtningsfel. Tabellerna kontrollerades vid 320, 375 och 1 280 pixlars bredd.

SQL-kontrollerna kördes via en Postgres-klient med filerna inlästa i ordning och migreringsgrenen för den äldre modellen vald. Docker Compose och psql-kommandona kunde inte köras om i den miljön. Den tidigare slutkontrollen ovan gäller den tidigare versionen.
