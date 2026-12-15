# Resultat och tester

Jag blev klar med alla fyra stegen i [ursprungsplanen](01-ursprungsplan.md). När kunden ändrade kraven den 7 december fick jag [planera om](02-omplanering.md). Jag ändrade tidrapporteringen så att varje rapport hör till en kurs. Nu visar fakturaunderlaget både beloppet per kurs och summan för hela uppdraget.

Jag uppskattade arbetet till ungefär fem dagar. Jag loggade inte tiden, så jag vet inte exakt hur mycket extra tid ändringen tog.

## Hur gick det med de gamla rapporterna?

De fem rapporterna saknade kursnamn. I testet antog jag att Sara hade undervisat i Frontend och Albin i Backend. Jag fördelade därför 25 timmar på Frontend och 8,5 på Backend. Efter [flytten](../db/003-kurser.sql) fanns alla **33,5 timmar** kvar, även när jag körde den en gång till.

## Slutkontroll

Jag startade appen med Docker Compose och testade utan tidigare tidrapporter.

- Sara rapporterade 6 timmar på Frontend och 2 på Backend samma vecka. Efter omladdning låg timmarna kvar på rätt kurs.
- Båda kurserna kostade 1 000 kr i timmen. Novemberunderlaget visade **8 timmar och 8 000 kr**.
- Vid 16 av 20 timmar visade appen en varning. Vid 21 timmar visade den att kursen gått över med 1 timme.

Både [saldotestet](../tests/db/kursuppfoljning.sql) och [migreringstestet](../tests/db/migrering.sql) gick igenom.
