# Ursprunglig projektplan för Comerit Uppdragskoll

Målet är att Comerit AB ska kunna följa timmarna i sina utbildningsuppdrag och ta fram fakturaunderlag varje månad.

1. **Körmiljö (3 timmar).** Jag sätter upp React, backend och Postgres. Från en ny klon ska jag kunna köra `docker compose up` och se på startsidan att backend har kontakt med databasen. [Checklista för körmiljön](checklistor/steg-1-kormiljo.md)
2. **Uppdrag och tidrapportering (2 dagar).** Först visar jag ett uppdrag med avtalade timmar och belopp i kronor. Sedan gör jag det möjligt att registrera timmar per uppdrag, konsult och vecka.
3. **Uppföljning av timmar (1 dag).** Jag visar använda och återstående timmar och testar beräkningen med automatiska tester. Jag utgår från en varning vid 80 procent eftersom kunden inte har angett någon gräns.
4. **Fakturaunderlag och slutkontroll (2 dagar).** Jag summerar timmar och belopp per uppdrag för en vald månad. Sedan beskriver jag datamodellen och kända brister och provar att starta systemet och köra testerna med hjälp av README.

**Uppskattad tid totalt är 5 dagar och 3 timmar.** Efter varje steg skriver jag upp hur lång tid det tog. Om kraven ändras lägger jag till en daterad anteckning om vad jag prioriterar om och varför.
