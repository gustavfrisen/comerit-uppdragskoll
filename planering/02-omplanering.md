# Omplanering 8 december 2026 – tidrapportering per kurs

När kundens krav ändrades den 7 december var steg 1 och 2 i [ursprungsplanen](01-ursprungsplan.md) klara. Körmiljön fungerar och jag kan registrera timmar per uppdrag, konsult och vecka. Nästa steg var att räkna använda och återstående timmar. Jag börjar i stället med kursindelningen eftersom både uppföljningen och fakturaunderlaget behöver veta vilken kurs varje timme tillhör.

## Ny arbetsordning

1. **Lägg till kurser och fördela befintliga rapporter.** Varje kurs tillhör ett uppdrag och får en egen ram i timmar och kronor. De sparade rapporterna saknar kursuppgift. För exempelrapporterna dokumenterar jag därför vilken kurs varje rapport-id ska tillhöra och varför. Innan jag genomför flytten kontrollerar jag att varje rapport har en entydig koppling till en kurs inom rätt uppdrag. Efteråt jämför jag rapport-id och timmar före och efter flytten. Varje id ska finnas kvar exakt en gång med samma antal timmar.
2. **Uppdatera tidrapporteringen.** I formuläret väljer jag uppdrag och sedan en av dess kurser. API:t sparar rapporten på kursen. Jag testar att samma konsult kan registrera tid på två kurser samma vecka och att båda rapporterna visas under rätt kurs efter omladdning.
3. **Återuppta uppföljningen.** Jag räknar använda och återstående timmar per kurs och testar att en rapport bara påverkar den kursens saldo. Jag behåller antagandet om en varning vid 80 procent av kursens avtalade timmar.
4. **Ta fram fakturaunderlaget och slutkontrollera.** För en vald månad visar jag timmar och belopp per kurs samt en summa per uppdrag. Jag kontrollerar att kursernas delsummor tillsammans ger uppdragets summa och att varje rapport räknas en gång.

Om tiden blir knapp prioriterar jag att befintliga timmar hamnar på rätt kurs och att nya timmar går att registrera där. Inför inlämningen jämför jag utfallet med ursprungsplanen och dokumenterar vad som blev klart, vad som återstår och varför.
