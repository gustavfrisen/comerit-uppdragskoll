# Steg 4 – Fakturaunderlag och slutkontroll

Målet är att välja en månad och se fakturerbara timmar och kronor per kurs och uppdrag. Underlaget bygger på de kurskopplade rapporterna från [steg 3](PLANERING-STEG-3.md).

## Ta fram ett månadsunderlag

- [ ] **1. Skriv ned beräkningsreglerna.** Motivera hur en veckorapport som går över ett månadsskifte ska fördelas och hur kursens timpris räknas fram. Klart när jag har ett exempel på ett månadsskifte och kan räkna ut förväntade timmar och kronor för hand.

- [ ] **2. Summera per kurs.** Hämta rapporterna för vald månad och räkna ut timmar och belopp för varje kurs. Klart när 6 timmar på en exempelkurs med timpriset 1 000 kr ger 6 000 kr och en rapport från en annan månad hamnar i rätt underlag.

- [ ] **3. Summera per uppdrag.** Lägg ihop kursernas delsummor. Klart när två kurser inom samma uppdrag, med 6 timmar à 1 000 kr och 2 timmar à 800 kr, ger totalt 8 timmar och 7 600 kr. Kontrollera även fallet där samma konsult rapporterat på båda kurserna samma vecka.

- [ ] **4. Visa underlaget i React.** Lägg till ett månadsval och visa varje uppdrags total tillsammans med dess kurser. Klart när siffrorna stämmer med räkneexemplet och en månad utan rapporter visar ett tomt underlag.

## Kontrollera leveransen

- [ ] **5. Uppdatera dokumentationen.** Beskriv datamodellen, beräkningsreglerna och hur befintliga rapporter fick sin kurs. Jämför utfallet med [ursprungsplanen](PLANERING.md) och ange kända brister och prioriteringar. Klart när README visar hur jag startar projektet och kör testerna.

- [ ] **6. Prova från en ny klon.** Följ README, kör de automatiska testerna och prova hela flödet från tidrapport till kursvarning och månadsunderlag. Klart när projektet startar med `docker compose up`, testerna går igenom och jag kan följa samma timmar från formuläret till uppdragets fakturasumma.
