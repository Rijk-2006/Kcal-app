# Kcal-app: afspraken voor Claude

## Over het project
- Een web-app om gezond aan te komen: kcal, eiwit, eetmomenten, gewicht en training. Gegevens blijven op de telefoon.
- Rijk is eerstejaars student en beginner in JavaScript. Hij heeft besloten dat Claude nu het hele stappenplan bouwt. Leren doet hij later.
- Daarom schrijf je per onderdeel uitleg in UITLEG.md, in simpel Nederlands: wat het doet, welke bestanden erbij horen, welke JavaScript erin zit (bijvoorbeeld fetch, async/await, localStorage, map en filter) en één oefening die hij later zelf kan doen. Geen open OPDRACHT-stukken meer in de code: de app moet helemaal werken.
- Alle tekst in de app en in pull requests: simpel, duidelijk Nederlands.

## Werkwijze
- Werk op een eigen branch en open een draft-PR. Nooit pushen naar main, nooit mergen: dat doet Rijk.
- Na elke stap van het stappenplan: alle tests groen, commit, push, de stap afvinken in de checklist in de PR-beschrijving (met "Zo test je dit op je telefoon"), de kop "Stand" hieronder bijwerken, VERSION in app/sw.js verhogen en nieuwe bestanden in FILES zetten. Zo kan een nieuwe sessie verder waar jij stopte.
- Lukt een stap na een paar serieuze pogingen niet, zet hem dan als open punt in de PR en ga door met de volgende.
- Schrijf de kleinste code die het helemaal oplost. Geen extra functies waar niemand om vroeg.
- Geen libraries via een CDN. Heb je er een nodig, zet hem dan lokaal in de repo en controleer de licentie.
- Tests: tijdens het werk alleen de tests van het stuk waar je aan werkt, na elke stap één keer alles. Controleer bij een nieuwe test dat hij faalt als je de fout terugzet. Geen JavaScript-fouten op de pagina, de pagina nooit breder dan het scherm, geen knop die niets doet.
- Bewaarde gegevens: verander je hoe gegevens in localStorage staan, dan moeten gegevens in het oude formaat nog steeds laden. Schrijf daar een test voor. Rijks echte gegevens mogen nooit verloren gaan.
- Wees zuinig: lees alleen de bestanden en delen die je nodig hebt, weinig screenshots, geen tests opnieuw draaien zonder dat er iets veranderd is.

## Bronnen en onderzoek
- Elk getal en elk advies heeft een betrouwbare bron: wetenschappelijke studies (liefst reviews of meta-analyses), officiële richtlijnen (WHO, ACSM, Gezondheidsraad, Voedingscentrum) of officiële databases (NEVO van het RIVM, Open Food Facts). Zet de bron in SRC, op de bronnenpagina en in de PR.
- Bestaande getallen en regels verander je niet zonder nieuwe bron.
- Je mag kijken hoe goed beoordeelde apps iets oplossen (bijvoorbeeld MacroFactor en Cronometer voor eten, Hevy en Strong voor een trainingslogboek) en wat gebruikers in meerdere onafhankelijke reviews steeds noemen. Alleen voor de opbouw, nooit het design kopiëren. Lijstjes van app-makers zelf tellen niet.
- Twijfel je of iets klopt of betrouwbaar is: niet gebruiken, en als open vraag in de PR zetten.

## Design
- Eén felle accentkleur, alleen voor de belangrijkste actie. Nadruk via grijstinten en dikte, geen extra kleuren.
- Kleine rondingen op knoppen, grotere op vlakken. Geen zware schaduwen.
- Bij elk getal een "Waarom?" met de bron. Invulvakken moeten er tikbaar uitzien.
- Kleuren alleen via de CSS-variabelen, zodat de thema's Warm, Forest en Dusk overal werken.
- Een leeg scherm zegt wat je moet doen om te beginnen. Nooit voorbeeldgegevens die eruitzien als echte gegevens.

## Privacy en veiligheid
- Gegevens blijven op de telefoon (localStorage). Geen account en geen tracking.
- Zoekopdrachten en barcodes gaan naar Open Food Facts. Zeg dat eerlijk in de app en pas de belofte "je gegevens gaan nergens heen" daarop aan.
- Nooit een API-sleutel in de app.
- Vraagt een dataset of dienst om een account, een formulier of akkoord met voorwaarden, doe dat dan niet. Zet het als open punt voor Rijk in de PR.

## Stappenplan (in deze volgorde, één commit per stap)
1. Bronnenpagina: alle bronnen van het plan op één plek, ook Open Food Facts en NEVO zodra die gebruikt worden.
2. Zelf eten invoeren, aanpassen en weghalen.
3. Gewicht invoeren met een echte grafiek. Na twee weken het plan bijstellen op het weekgemiddelde (Iraki e.a. 2019, staat al in het plan).
4. Beloningen: mijlpalen en reeksen, zonder druk of straf. Onderbouw met onderzoek naar spelelementen (bijvoorbeeld de meta-analyse van Mazeas e.a. 2022; controleer zelf wat die precies zegt).
5. Eten zoeken in NEVO en barcode via Open Food Facts. Controleer eerst de licenties en gebruiksregels. Controleer of barcode scannen werkt in Safari op de iPhone; zo niet, zorg voor een oplossing die daar wel werkt, plus een invulvak voor het barcodenummer. Fotoherkenning met AI bouw je niet: daar is een eigen server voor nodig.
6. Eigen trainingsschema: in het beginscherm de vraag "Heb je al een eigen schema?" (push/pull/legs, upper/lower, full body of zelf samenstellen, met oefeningen naar keuze). Alleen een tip als een spiergroep minder dan 2 keer per week aan bod komt (WHO 2020, ACSM 2026).
7. Trainingslogboek: per oefening sets, herhalingen en gewicht, met een grafiek per oefening.
8. Verbrande kcal per training met MET-waarden (2024 Adult Compendium of Physical Activities). Let op: plan() verhoogt de activiteit (PAL) al met 0,1 tot 0,3 voor krachttraining. Tel training niet dubbel: vervang die verhoging, of sla deze stap over en leg uit waarom.
9. Meegroeien: voorstellen om zwaarder te gaan als je bij alle sets het hoogste aantal herhalingen haalt, en oefeningen die je vaak overslaat minder vaak voorstellen.
10. Verwachte spiergroei als bandbreedte. Alleen bouwen met een stevige bron voor die bandbreedte. Anders overslaan en als open vraag zetten.

## Stand
(Na elke stap bijwerken: wat af is en wat nog open staat.)

- Branch: `claude/busy-newton-vf3aae`, gemaakt vanaf PR #1 (`claude/gifted-keller-cslvc3`, commit 400462b).
- Af: stap 0 (dit bestand), stap 1 (OPDRACHT 4-6 ingevuld, koolhydraten en vet weg, Voortgang eerlijk leeg, beloftes weg, lettertype lokaal).
- Stappenplan af: 1 (bronnenpagina: Profiel of Plan → Alle bronnen; elke bron in SRC heeft g = groep en w = waarvoor).
- Stappenplan af: 2 (zelf eten invoeren/aanpassen/weghalen; fotoscan weg; Snel toevoegen = `recent`, je eigen eerdere invoer).
- Bewaard formaat: `{ date, profile, meals, planned, recent, weights, surplus, checked, logged, earned, answers, plan }` onder sleutel `kcal-app`; thema onder `kcal-thema`.
- Stappenplan af: 3 (gewicht op Voortgang, grafiek, na 14 dagen voorstel tot bijstellen; regels in `surplusRange`/`rateBand` in plan.js, scherm in progress.js).
- Bewaard formaat erbij: `weights` [{d, kg}], `surplus` (bijgesteld overschot of null), `checked` (datum laatste reactie op voorstel).
- Stappenplan af: 4 (mijlpalen en reeks op Voortgang, rewards.js; geen straf; bron Mazeas 2022 in SRC).
- Bewaard formaat erbij: `logged` [datums], `earned` {id: datum}.
- Stappenplan af: 5, deels: zoeken en barcode via Open Food Facts (food.js, ZXing lokaal in app/vendor, foto i.p.v. live camera). NEVO NIET: de download vraagt akkoord met voorwaarden → open punt voor Rijk.
- Stappenplan af: 6 (vraag "Heb je al een eigen schema?" in het beginscherm; ppl/ul/fb/zelf; tip alleen bij een spiergroep < 2x per week; `lowGroups` in plan.js).
- Bewaard formaat erbij (in `answers`): `own` (nee/ppl/ul/fb/zelf of null) en `ownDays` [[patroon, ...] per dag].
- Stappenplan af: 7 (trainingslogboek: kaart Training op Vandaag → scherm `s-training`, training.js; vorige keer, sets van vandaag, grafiek zwaarste set per dag).
- Bewaard formaat erbij: `workouts` [{d, ex, r, kg}] (kg 0 = eigen gewicht).
- Stappenplan 8: overgeslagen met uitleg (UITLEG.md). Compendium 2024: 02054 = 3,5 MET, 02050 = 6,0 MET → ~55-110 kcal/dag; plan() telt +0,2 PAL ≈ 340 kcal/dag. Open vraag voor Rijk in de PR.
- Stappenplan af: 9 (in het logboek: `t-up` voorstel zwaarder als vorige keer alle sets ≥ bovenkant herhalingen; `skipped()` → vaak overgeslagen onderaan + `t-skip`). Geen percentage: ACSM 2009 niet zelf kunnen lezen (PubMed blokkeert).
- Stappenplan 10: overgeslagen. Benito 2020 (PMC7068252): +1,53 kg [1,30-1,76] = BI van het gemiddelde, alleen mannen, duur verklaart niets → geen bandbreedte per persoon. Open vraag.
- Klaar: hele stappenplan gedaan, PR #2 heeft de eindbeschrijving (open vragen, testresultaat, lessen, Voor Obsidian). Volgende sessie: wacht op Rijks antwoord op de open vragen.
- Tests: 84 geslaagd, 0 overgeslagen.

## Lessen
Elke keer dat iets misgaat: schrijf kort op wat er misging, waarom, hoe je het oploste en hoe je het de volgende keer meteen goed doet. Alleen lessen die je echt hebt gecontroleerd. Lees ze altijd eerst. Begin met wat in PR #1 al geleerd is, zoals de Playwright-versie in de cloud en de datum die in UTC werd berekend.

1. **Playwright in de cloud.** Wat misging: `npx playwright test` faalt in een cloudsessie met "Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1259/...". Waarom: de repo vraagt `@playwright/test` 1.66, de cloud heeft alleen de browser van Playwright 1.63 (`/opt/pw-browsers/chromium`). Oplossing: `npm ci`, en draai de tests met een eigen config buiten de repo die de repo-config overneemt en `use.launchOptions.executablePath = '/opt/pw-browsers/chromium'` zet (plus `testDir` en `webServer.cwd` als absolute paden). Volgende keer: meteen zo doen, niet `playwright install` draaien en `playwright.config.js` in de repo niet aanpassen.
2. **De datum van vandaag.** Wat misging: `new Date().toISOString().slice(0, 10)` geeft de datum in UTC. In Nederland is het om 00:30 op 15 december dan nog "14 december" (in de zomer zelfs tot 02:00). Een nieuwe dag begon dus te laat. Oplossing: de datum bouwen uit `getFullYear()`, `getMonth() + 1` en `getDate()` (zie `today()` in `app/js/main.js`). Volgende keer: nooit `toISOString` gebruiken voor een datum die de gebruiker ziet of waarop een dag wisselt.
3. **Verborgen tekst telt mee in `toContainText`.** Wat misging: een test zei "Nog geen metingen" staat er nog, terwijl dat vak verborgen was. Waarom: `toContainText` kijkt naar alle tekst, ook van elementen met `hidden`. Oplossing: op het vak zelf `toBeHidden()` / `toBeVisible()` controleren. Volgende keer: voor iets dat aan of uit gaat altijd zichtbaarheid testen, niet tekst.
4. **`getByLabel` zoekt op een stukje tekst.** Wat misging: `getByLabel('Kcal')` vond ook een knop met aria-label "Pasta, 600 kcal: aanpassen". Oplossing: `getByLabel('Kcal', { exact: true })`. Volgende keer: korte labels in tests altijd met `exact: true`.
5. **Open Food Facts zoeken geeft soms 503.** Wat misging: een echte zoekopdracht faalde met HTTP 503, ook zonder extra header; een barcode opzoeken werkte wel. Waarom: de zoekserver van Open Food Facts is soms te druk (ze hebben ook een limiet van 10 zoekopdrachten per minuut). Oplossing: de app vangt het op met een eerlijke melding; tests gebruiken `page.route` in plaats van het echte Open Food Facts. Volgende keer: echte API's nooit in de vaste tests, wel één keer met de hand proberen (een paar pogingen).
6. **ZXing 0.21 kan geen EAN-13 maken.** Wat misging: `MultiFormatWriter` gaf "No encoder available for format 7". Oplossing: in de test de EAN-13-barcode zelf tekenen met de standaard codetabellen. Volgende keer: eerst kijken welke onderdelen een library echt exporteert (`Object.keys(ZXing)`).
7. **Nieuwe verplichte vraag in het beginscherm.** Wat misging: na de vraag "Heb je al een eigen schema?" bleef bij "Plan opnieuw maken" de knop Volgende uit, want oude antwoorden hadden `own` nog niet. Oplossing: in `startOnboarding` bij replan een standaard invullen die past bij wat die gebruiker al had (`own = 'nee'`). Volgende keer: bij elke nieuwe verplichte vraag meteen de test van "Plan opnieuw maken" (profiel.spec) draaien en een standaard kiezen voor oude antwoorden.
