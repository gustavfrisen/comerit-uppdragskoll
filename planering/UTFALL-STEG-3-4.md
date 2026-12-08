# Utfall efter kurskravet

[Ursprungsplanen](PLANERING.md) uppskattade steg 3 till en dag och steg 4 till två dagar. [Omplaneringen](OMPLANERING-2026-12-08.md) lade kursmodell och flytt av rapporter före uppföljningen. Kursens saldo och varning ersatte saldot per uppdrag. Månadsunderlaget fick kursrader som tillsammans bildar uppdragssumman. Faktisk arbetstid har inte registrerats.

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
