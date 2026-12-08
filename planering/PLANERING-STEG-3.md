# Steg 3 – Uppföljning av timmar per kurs

Målet är att kunna se hur många timmar en kurs har förbrukat och få en varning innan ramen tar slut. Enligt [omplaneringen](OMPLANERING-2026-12-08.md) behöver jag först kunna koppla både gamla och nya tidrapporter till rätt kurs.

## Koppla rapporterna till kurser

- [ ] **1. Lägg till två exempelkurser.** Ge varje kurs ett uppdrag, ett namn och en egen avtalad ram i timmar och kronor. Klart när jag kan hämta båda kurserna under Webbutveckling och se deras respektive ramar.

- [ ] **2. Förbered flytten av gamla rapporter.** Lista varje befintligt rapport-id med uppdrag, konsult, vecka och timmar. Ange vilken exempelkurs rapporten ska tillhöra och motivera valet. Klart när varje rad har exakt en kurs inom rätt uppdrag. Om en koppling är oklar reder jag ut den före flytten.

- [ ] **3. Flytta och stäm av.** Prova flytten på en kopia av databasen. Jämför varje rapport med listan från delsteg 2. Klart när varje id finns kvar en gång med rätt kurs, konsult, vecka och timmar, och samma kontroll går igenom i projektets databas.

- [ ] **4. Tidrapportera per kurs.** Uppdatera API:t och formuläret så att jag väljer en kurs inom uppdraget. Klart när samma konsult kan spara timmar på två kurser samma vecka och jag ser båda rapporterna under rätt kurs efter omladdning.

## Följ upp kursens ram

- [ ] **5. Beräkna saldot i backend.** Summera kursens rapporterade timmar och dra summan från kursens avtalade timmar. Klart när en kurs med 20 avtalade timmar och rapporter på 6,5 och 1,5 timmar visar 8 använda och 12 kvar. En rapport på den andra kursen ska bara påverka den kursens saldo.

- [ ] **6. Testa varningsgränsen automatiskt.** Använd ursprungsplanens antagande om varning från 80 procent. För en ram på 20 timmar ska testerna visa att 15,5 timmar ligger under gränsen, att 16 ger en varning och att 21 överskrider ramen med 1 timme. Testa också en kurs utan rapporter.

- [ ] **7. Visa uppföljningen i React.** Visa avtalade, använda och återstående timmar vid kursens namn. Klart när jag kan registrera timmar så att en kurs passerar varningsgränsen och se vilken kurs varningen gäller.
