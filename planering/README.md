# Projektplanering för Comerit Uppdragskoll

[1. Ursprungsplan](01-ursprungsplan.md) · [2. Omplanering](02-omplanering.md) · [3. Utfall och tester](03-utfall.md)

Comerit behöver se när avtalade timmar håller på att ta slut och kunna fakturera varje månad. Från början skulle konsulterna rapportera tid på uppdrag. Den 7 december tillkom kravet att redovisa tiden per kurs, även för redan registrerade timmar.

**Första prioritet blev att bevara de gamla rapporterna.** Om en rapport saknades eller räknades dubbelt skulle både kurssaldot och fakturan bli fel. Därför fick fördelningen av timmar och kontrollen av de fem äldre rapporterna gå före arbetet med varningar och fakturaunderlag.

## Tidslinje för december 2026

| Datum | Händelse |
|---|---|
| 6 december | [Ursprungsplanen](01-ursprungsplan.md) och körmiljön sparades i Git. Planen omfattade fyra steg och uppskattades till **5 dagar och 3 timmar**. |
| 7 december | Kunden krävde en egen timram per kurs. En konsult skulle kunna rapportera på flera kurser samma vecka. |
| 8 december | [Omplaneringen](02-omplanering.md) beskrev den nya arbetsordningen. Steg 2–4 sparades tillsammans i Git. Flytten av rapporterna och den första slutkontrollen dokumenterades. |
| 14 december | Uppdragsöversikten, timpriserna och testerna uppdaterades. [Slutkontrollen](03-utfall.md#slutkontroll) omfattade även den uppdaterade appen i Docker. |

## Arbetssteg och checklistor

| Steg | Ursprunglig uppskattning | Vad som kontrollerades |
|---|---:|---|
| [1. Körmiljö](checklistor/steg-1.md) | 3 timmar | Appen startar med Docker Compose och visar databasens status. |
| [2. Tidrapportering](checklistor/steg-2.md) | 2 dagar | Den första versionen sparar tid per uppdrag, konsult och vecka. |
| [3. Kursuppföljning](checklistor/steg-3.md) | 1 dag | Alla fem äldre rapporter finns kvar. Varje kurs varnar vid 80 procent av sin egen ram. |
| [4. Fakturaunderlag](checklistor/steg-4.md) | 2 dagar | Kursraderna summeras till rätt antal timmar och belopp för uppdraget varje månad. |

## Underlag för uppföljningen

Översikten sammanställdes i efterhand. Enligt omplaneringen var steg 2 klart när kravet ändrades. Eftersom steg 2–4 ingår i [samma commit](https://github.com/gustavfrisen/comerit-uppdragskoll/commit/92f5842bb52df3e77118772ec9ec77e0776dcb01) går det inte att fastställa slutdatumet för steg 2 enbart från Git.

Faktisk arbetstid registrerades inte. [Jämförelsen mellan plan och utfall](03-utfall.md) visar vilka arbetsmoment som tillkom och hur de kontrollerades.

[Starta och prova lösningen](../README.md)
