# Uitleg bij de Kcal-app

Per onderdeel: wat het doet, welke bestanden erbij horen, welke JavaScript erin zit en één oefening voor later.
Bij elke oefening hoort een test. Doe de oefening, draai `npm test` en kijk of alles groen blijft.

---

## Stap 1. Het werk van PR #1 afgemaakt

### 1a. Gegevens wissen
**Wat het doet.** Profiel → Gegevens wissen → Ja, wis alles. Alles wat de app over jou bewaart, verdwijnt. Daarna begin je opnieuw bij het beginscherm. Je kleurenthema blijft staan: dat staat onder een eigen sleutel.

**Bestanden.** `app/js/storage.js` (functie `clear()`), `app/js/main.js` (de knoppen), test: `tests/profiel.spec.js`.

**JavaScript.**
- `localStorage` is een klein kastje in de browser. Je bewaart er tekst in onder een naam (een *sleutel*).
- `localStorage.setItem('kcal-app', tekst)` bewaart, `localStorage.getItem('kcal-app')` leest terug, `localStorage.removeItem('kcal-app')` gooit weg.
- `location.reload()` laadt de pagina opnieuw. Zonder gegevens ziet de app je als nieuwe gebruiker.

**Oefening.** Haal in `clear()` de regel `localStorage.removeItem(KEY);` weg en draai `npm test`. Welke test faalt, en waarom? Zet de regel daarna zelf terug zonder te spieken.

### 1b. De datum van vandaag
**Wat het doet.** Onder "Vandaag" staat bijvoorbeeld "Maandag 14 december".

**Bestanden.** `app/js/main.js` (functie `dateText()`), test: `tests/vandaag.spec.js`.

**JavaScript.**
- `new Date()` is "nu".
- `date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })` maakt er Nederlandse tekst van: `maandag 14 december`.
- `s[0].toUpperCase() + s.slice(1)`: de eerste letter groot, de rest blijft hetzelfde.

**Oefening.** Laat ook het jaar zien ("Maandag 14 december 2026"). Tip: zoek op MDN welke optie bij `toLocaleDateString` het jaar geeft. Pas daarna de test aan, zodat hij het jaar ook verwacht.

### 1c. Je kleur bewaren
**Wat het doet.** Kies je in Profiel de kleur Forest of Dusk, dan blijft die staan als je de app opnieuw opent.

**Bestanden.** `app/js/theme.js` (functie `saveTheme()`), test: `tests/thema.spec.js`.

**JavaScript.** `localStorage.setItem(THEME_KEY, id)`. `id` is al tekst (`'forest'`), dus `JSON.stringify` is hier niet nodig. Voor objecten en lijsten wel: localStorage kan alleen tekst bewaren.

**Oefening.** Open de app, kies Dusk, en kijk in de ontwikkelaarstools van je browser (tabblad Application of Opslag → Local Storage) wat er onder `kcal-thema` staat. Verander het daar met de hand in `forest` en ververs de pagina.

### 1d. Koolhydraten en vet weggehaald
**Wat er was.** Op Vandaag stonden koolhydraten en vet. De doelen (50% en 28% van je kcal) hadden geen bron, en "gegeten" werd uit je kcal geschat in plaats van gemeten.

**Wat de bron zegt.** Iraki e.a. (2019), tabel 1: vet 0,5 tot 1,5 gram per kilo per dag, koolhydraten "de rest van je kcal", minstens 3 tot 5 gram per kilo. Dat is een brede marge, geen dagdoel. En de app weet van bijna geen eten hoeveel koolhydraten en vet erin zit.

**Keuze.** Daarom laat Vandaag nu alleen kcal en eiwit zien. Die twee hebben een bron en die meet de app echt.

**Oefening.** Zoek in `app/js/main.js` de functie `updateToday()`. Vind de regel die het eiwit "gegeten" optelt. Welke JavaScript-functie telt alle maaltijden bij elkaar op? (Antwoord: `reduce`.) Schrijf in je eigen woorden op wat `reduce((s, m) => s + m.p, 0)` doet.

### 1e. Eerlijke Voortgang en beloftes
**Wat er was.** Voortgang liet een verzonnen gewicht (68,4 kg), een nepgrafiek en "12 dagen op rij" zien. Het beginscherm beloofde: "Na twee weken stelt de app je plan bij."

**Nu.** Voortgang zegt eerlijk "Nog geen metingen". Beloftes over bijstellen zijn weg tot dat echt werkt (stap 3 van het stappenplan).

### 1f. Het lettertype staat in de app zelf
**Wat er was.** Het lettertype kwam van Google Fonts. Bij elke keer openen ging je IP-adres naar Google. Dat botst met "je gegevens gaan nergens heen".

**Nu.** Het lettertype staat in `app/fonts/` (licentie: SIL Open Font License, `app/fonts/OFL.txt`, die zelf hosten toestaat). Een test (`tests/telefoon.spec.js`) controleert dat de app met geen enkele andere website praat.

**Oefening.** Open `app/css/style.css` en zoek `@font-face`. Wat gebeurt er als je de naam van het bestand fout typt? (Kijk naar de letters op het scherm, en draai daarna de tests.)

---

## Stappenplan 1. Bronnenpagina
**Wat het doet.** Profiel → Alle bronnen (of Plan → Alle bronnen) laat elke bron van de app zien, per onderwerp: waarvoor de app hem gebruikt, de volledige verwijzing en een link.

**Bestanden.** `app/js/plan.js` (`SRC` met per bron `g` = groep en `w` = waarvoor, en `SRC_GROUPS`), `app/js/main.js` (`renderSources()`), `app/index.html` (scherm `s-bronnen`), test: `tests/bronnen.spec.js`.

**JavaScript.**
- `Object.entries(SRC_GROUPS)` maakt van een object een lijst van paren: `[['eten', 'Eten en energie'], ...]`.
- `Object.values(SRC)` geeft alleen de waarden (de bronnen zelf).
- `filter(s => s.g === g)` houdt alleen de bronnen van één groep over.
- `map(s => `<li>...</li>`)` maakt van elke bron een stukje HTML, `join('')` plakt ze aan elkaar.

**Oefening.** Voeg in `SRC_GROUPS` een groep toe (bijvoorbeeld `test: 'Proef'`) en geef één bron `g: 'test'`. Wat zie je op de bronnenpagina? Draai de test: waarom blijft hij groen? Zet het daarna terug.

---

## Stappenplan 2. Zelf eten invoeren, aanpassen en weghalen
**Wat het doet.**
- Tik op + → Zelf invoeren. Vul in wat je at, de kcal en (als je het weet) het eiwit. De tijd staat al op nu.
- Tik op iets in de lijst "Gegeten" om het aan te passen of weg te halen. Een vergissing? Tik op "Ongedaan maken".
- Onder "Snel toevoegen" staat wat je eerder zelf invoerde (hooguit 6, nieuwste eerst). Dat blijft ook de volgende dag staan.

**Wat er weg is.** De nep-fotoscan (die altijd kip, rijst en broccoli "zag") en de knoppen Barcode en Zoeken, die niets deden. Ook de vaste knoppen bij Snel toevoegen (havermout 520 kcal enzovoort): die getallen hadden geen bron. Zoeken en barcode komen terug in stap 5.

**Bestanden.** `app/index.html` (het formulier `#food`), `app/js/main.js` (`openFood`, `checkFood`, `addMeal`, `remember`, `renderChips`), `app/js/data.js` (`recent`), `app/css/style.css` (`.form`), test: `tests/eten.spec.js`.

**Bewaren.** Er is één ding bij gekomen: `recent`. Oudere gegevens zonder `recent` laden gewoon (`saved.recent || []`). Ook oude maaltijden van de fotoscan laden nog en kun je weghalen. Daar is een test voor.

**JavaScript.**
- Een `<form>` met `onsubmit`. `e.preventDefault()` voorkomt dat de pagina herlaadt als je op Bewaar tikt.
- `addEventListener('input', checkFood)`: bij elke letter die je typt, kijkt de app of je mag bewaren.
- `filter` om iets weg te halen: `state.meals.filter(x => x !== m)` maakt een nieuwe lijst zonder `m`.
- Een functie bewaren in een variabele (`undoFn`): zo weet "Ongedaan maken" wat het moet terugdraaien.
- `parseFloat(v.replace(',', '.'))`: "12,5" wordt het getal 12.5.

**Oefening.** Nu mag je hooguit 5000 kcal per keer invullen. Zoek in `checkFood()` waar dat staat en maak er 3000 van. Schrijf in `tests/eten.spec.js` een test die 4000 invult en controleert dat Bewaar uit staat.

---

## Stappenplan 3. Gewicht, grafiek en je plan bijstellen
**Wat het doet.**
- Op Voortgang vul je je gewicht in. Een tweede keer op dezelfde dag vervangt de eerste. Een verkeerde meting kun je weghalen.
- De grafiek toont een stip per weging en een lijn voor het gemiddelde van de 7 dagen ervoor (hooguit 8 weken terug).
- Na twee weken wegen (minstens 2 keer per week) vergelijkt de app het gemiddelde van de laatste 7 dagen met de 7 dagen daarvoor.
- Kom je langzamer of sneller aan dan het advies, dan krijg je een voorstel met de knoppen Akkoord en Zo laten. Na je antwoord duurt het weer twee weken tot een nieuw voorstel.

**De regel (Iraki e.a. 2019, tabel 1).**
- Tempo: 0,25 tot 0,5% van je gewicht per week. Ervaren sporters: ongeveer 0,25%.
- Overschot: 10 tot 20% boven je verbruik. Ervaren sporters: 5 tot 10%.
- Te langzaam: de app stelt de bovenkant van het overschot voor (20%, ervaren 10%). Te snel: de onderkant (10%, ervaren 5%). Zo blijft de app altijd binnen het advies.
- Eigen keuze, niet uit de bron: voor ervaren sporters noemt Iraki geen marge. De app ziet daar "niet aankomen" als te langzaam en "meer dan 0,5% per week" als te snel. Dit staat als open vraag in de PR.

**Bestanden.** `app/js/progress.js` (nieuw: `weekly`, `proposal`, `renderProgress`, de grafiek), `app/js/plan.js` (`surplusRange`, `rateBand`, en `plan(a, surplus)`), `app/js/main.js` (bewaren), test: `tests/gewicht.spec.js`.

**Bewaren.** Erbij gekomen: `weights`, `surplus` en `checked`. Oudere gegevens zonder die onderdelen laden gewoon.

**JavaScript.**
- `Math.max(...lijst)`: de drie puntjes (*spread*) zetten de lijst uit elkaar, zodat `Math.max` alle getallen krijgt.
- `export` en `import`: `progress.js` gebruikt `surplusRange` uit `plan.js`.
- `Date.UTC(jaar, maand - 1, dag) / 864e5` maakt van een datum een dagnummer. Zo kun je dagen aftrekken. (864e5 = 86.400.000 milliseconden = één dag.)
- Een functie meegeven (`onChange`): `progress.js` weet niet hoe de app bewaart; `main.js` geeft een functie mee die dat doet.

**Oefening.** In `weekly()` moet je minstens 2 keer per week wegen. Maak daar 3 van. Welke test in `tests/gewicht.spec.js` blijft groen en waarom? (Tip: hoe vaak weegt de test per week?)

---

## Stappenplan 4. Beloningen: mijlpalen en reeksen
**Wat het doet.** Op Voortgang staat een kaart "Mijlpalen":
- **Dagen bijgehouden**: op hoeveel dagen je eten of je gewicht invulde. Dit getal gaat nooit omlaag.
- **Dagen op rij**: je reeks. Heb je vandaag nog niets ingevuld, dan telt hij tot en met gisteren. Een dag overslaan geeft geen melding.
- **Mijlpalen**: eerste dag, 7 en 30 dagen bijgehouden, 7 dagen op rij, twee weken gewogen, 1 kg aangekomen, halverwege, streefgewicht. Een mijlpaal die je haalt, houd je.
- Haal je een mijlpaal, dan zie je dat kort in de melding onderin.

**Waarom zo rustig?** Mazeas e.a. (2022) bundelden 16 studies: spelelementen laten mensen iets meer bewegen (klein tot middelgroot effect). Na afloop is het effect kleiner. Het onderzoek gaat over bewegen, niet over eten bijhouden. Daarom: geen straf, geen pushmeldingen en geen "reeks verbroken". Voor wie gevoelig is voor eetproblemen kan druk rond eten juist slecht uitpakken; ook daarom geen druk.

**Bestanden.** `app/js/rewards.js` (nieuw: `MILESTONES`, `rewards()`), `app/js/main.js` (`markLogged`, `showRewards`), test: `tests/beloningen.spec.js`.

**Bewaren.** Erbij gekomen: `logged` (dagen) en `earned` (mijlpalen met datum). Oudere gegevens zonder `logged` laden gewoon: dan tellen je wegingen als bijgehouden dagen.

**JavaScript.**
- `new Set([...])`: een lijst zonder dubbele waarden. Twee keer dezelfde dag telt één keer.
- `while (nums.has(d)) { streak++; d--; }`: tel terug zolang de vorige dag er ook in zit.
- `?.` en `??`: `ws[0]?.kg ?? Infinity` betekent "het gewicht van de eerste meting, of (als die er niet is) oneindig".

**Oefening.** Voeg een mijlpaal toe: "14 dagen bijgehouden". Je hebt twee regels nodig in `rewards.js` (één in `MILESTONES`, één in `reached`). Pas daarna in `tests/beloningen.spec.js` het aantal behaalde mijlpalen aan in de test met 7 dagen. Moet dat getal veranderen? Waarom wel of niet?

---

## Stappenplan 5. Eten zoeken en barcodes (Open Food Facts)
**Wat het doet.**
- + → **Zoeken**: typ een product ("volle kwark") en tik Zoek. Kies een product, vul in hoeveel gram je at (de portie van het etiket staat er al), en tik Toevoegen.
- + → **Barcode**: maak een foto van de barcode, of typ het nummer onder de streepjes. De app zoekt het product op.
- Niets gevonden, geen kcal bekend of geen internet? De app zegt het eerlijk en biedt "Zelf invoeren" aan.

**Wat er nog niet in zit: NEVO.** NEVO (RIVM) is gratis en heeft een open licentie (CC BY 4.0). Maar op de downloadpagina staat: "Voordat u de gegevens downloadt, gaat u akkoord met de copyright en disclaimer." Volgens de afspraak in CLAUDE.md doe ik dat niet zelf: dat is jouw beslissing. Zie de open punten in de PR.

**Licenties en regels.**
- Open Food Facts: database onder de Open Database License (ODbL). Bij gebruik noem je de bron; dat staat op het scherm en op de bronnenpagina. Lezen kan zonder account. Ze vragen apps zich te melden met een naam (`X-User-Agent: Opbouw/1.0`) en hooguit 10 zoekopdrachten per minuut per gebruiker. Daarom zoekt de app pas als je op Zoek tikt, niet bij elke letter.
- ZXing (barcodes lezen): staat in de app zelf (`app/vendor/zxing.min.js`), licentie Apache-2.0 (`app/vendor/ZXING-LICENSE.txt`). Geen CDN.

**Waarom een foto en geen live camera?** De ingebouwde barcodelezer van browsers (BarcodeDetector) werkt in Safari op de iPhone alleen met een verborgen instelling (gecontroleerd in de compatibiliteitsgegevens van MDN). Een foto maken werkt in elke Safari. ZXing leest de barcode dan van die foto.

**Privacy.** Alleen je zoekwoord of het barcodenummer gaat naar Open Food Facts. Het beginscherm en Profiel zeggen dat nu eerlijk.

**Bestanden.** `app/js/food.js` (nieuw: `searchOFF`, `byCode`, `readBarcode`, `setupFood`), `app/index.html` (scherm `s-zoek`), `app/vendor/`, test: `tests/zoeken.spec.js`.

**JavaScript.**
- `fetch(url)` haalt iets van internet. Het antwoord komt later, daarom `await`.
- `async function` en `try { ... } catch { ... }`: lukt het niet (geen internet), dan gaat de app naar `catch` en laat een melding zien in plaats van vast te lopen.
- `encodeURIComponent(q)`: maakt van "volle kwark" een stukje adres zonder spaties (`volle%20kwark`).
- Een `<input type="file" accept="image/*" capture="environment">` opent op je telefoon de camera.
- In de tests doet `page.route(...)` alsof hij Open Food Facts is. Zo hangen de tests niet af van internet.

**Oefening.** In `food.js` staat `page_size=20`. Maak er 5 van en zoek in de app op "kwark". Hoeveel resultaten zie je nu? Zet het daarna terug.

## Stappenplan 6. Je eigen trainingsschema
**Wat het doet.** In het beginscherm, bij "Jouw training", staat de vraag **"Heb je al een eigen schema?"**. Je kiest:
- **Nee, maak er een voor mij**: de app maakt een schema, net als eerst.
- **Push / pull / legs**: een dag duwen (borst, schouders), een dag trekken (rug), een dag benen.
- **Upper / lower**: om en om bovenlichaam en onderlichaam.
- **Full body**: elke training je hele lichaam.
- **Zelf samenstellen**: per trainingsdag kies je je oefeningen. Je kunt pas verder als elke dag minstens één oefening heeft.

Daarna telt de app hoe vaak elke grote spiergroep (benen, borst, schouders, rug, romp) per week aan bod komt. Is dat minder dan 2 keer, dan zie je bij je trainingsplan één **tip** met die spiergroepen. Anders zie je niets. Je schema blijft van jou: de app verandert het niet.

**Waarom 2 keer?** De WHO (2020) raadt aan om "op 2 of meer dagen per week alle grote spiergroepen" te trainen; de ACSM (2026) zegt hetzelfde. Dat staat al in de bronnen van het plan.

**Een keuze die ik maakte.** Bij duwen (bankdrukken, push-up) werken je schouders mee, dus dat telt ook voor schouders. Armen tel ik niet apart: die werken mee bij duwen en trekken.

**Bestanden.** `app/index.html` (de vraag), `app/js/onboarding.js` (`MOVES`, `ownDays()` voor de knoppen per dag), `app/js/plan.js` (`GROUPS`, `OWN`, `lowGroups()`, en `buildTraining` gebruikt jouw schema), `app/js/planview.js` (de tip en de namen van de schema's), test: `tests/schema.spec.js`.

**Bewaren.** In je antwoorden staan nu ook `own` (welk schema) en `ownDays` (bij zelf samenstellen: per dag een lijstje). Oude antwoorden zonder deze twee laden gewoon: dan krijg je het schema dat de app maakt.

**JavaScript.**
- `Object.fromEntries(...)`: maakt een object uit paren, hier `{ Benen: 0, Borst: 0, ... }` om te tellen.
- `s.keys.flatMap(k => GROUPS[k])`: van elke oefening de spiergroepen, samen in één lijst.
- `filter(g => n[g] < 2)`: alleen de spiergroepen die minder dan 2 keer voorkomen.
- `A.ownDays[i] ||= []`: "als dag i nog geen lijstje heeft, maak dan een leeg lijstje".

**Oefening.** Voeg "Armen" toe als spiergroep: een nieuwe oefening `arm: 'Biceps curl'` in `MOVES` en in `EX` (plan.js), en `arm: ['Armen']` in `GROUPS`. Vergeet `GROUP_ORDER` niet. Wat gebeurt er nu met de tip bij push/pull/legs? Is dat eerlijk, als armen ook meewerken bij duwen en trekken?

---

## Stappenplan 7. Trainingslogboek
**Wat het doet.** Op Vandaag staat een kaart **Training**: hij zegt welke training er vandaag in je plan staat, of "Vandaag rust in je plan". Met **Training bijhouden** ga je naar het logboek:
- Kies een **oefening**: alle oefeningen uit je plan, plus oefeningen die je al eerder bijhield.
- Vul **herhalingen** (1 tot 100) en **gewicht in kg** (0 tot 500) in en tik op **Set toevoegen**. Train je met je eigen gewicht, vul dan 0 in of laat het leeg. Het gewicht blijft staan, want je volgende set is vaak even zwaar.
- Boven de invulvakken staat **Vorige keer**: je sets van de laatste dag dat je deze oefening deed.
- Onder **Vandaag** staan je sets van vandaag, elk met **Weghalen**.
- De **grafiek** laat per dag je zwaarste set zien, de laatste 8 weken. Bij oefeningen zonder gewicht telt de set met de meeste herhalingen.

**Waarom zo?** Logboek-apps die in veel reviews goed uit de verf komen (zoals Hevy en Strong) laten bij elke oefening zien wat je de vorige keer deed. Dat is het belangrijkste: dan weet je waar je begint. Alleen de opbouw heb ik zo gedaan, niet het design. Er staat geen nieuw getal of advies in deze stap, dus er is ook geen nieuwe bron.

**Bestanden.** `app/js/training.js` (nieuw: `setupLog`, `sessionToday`, `setText`, de grafiek), `app/index.html` (kaart op Vandaag en het scherm `s-training`), `app/js/main.js` (bewaren en openen), `app/js/data.js`, test: `tests/logboek.spec.js`.

**Bewaren.** Erbij gekomen: `workouts`, één regel per set: `{ d: '2026-12-15', ex: 'Beenpers', r: 10, kg: 60 }`. Oudere gegevens zonder `workouts` laden gewoon: dan is je logboek leeg.

**JavaScript.**
- `state.workouts.push({...})` zet een set achteraan de lijst; `splice(i, 1)` haalt er precies één weg.
- `.map((w, i) => ({ ...w, i }))`: onthoud bij elke set op welke plek hij in de grote lijst staat, zodat Weghalen de goede set weghaalt.
- `before.at(-1)`: het laatste element van een lijst.
- `Math.max(byDay[w.d] ?? 0, w.kg)`: per dag het hoogste gewicht bijhouden.
- `e.preventDefault()`: een formulier laadt de pagina normaal opnieuw; dit houdt dat tegen.

**Oefening.** Laat bij **Vandaag** ook het totaal zien: "Totaal: 3 sets, 27 herhalingen". Gebruik `todays.length` en `reduce`. Schrijf er een test bij in `tests/logboek.spec.js`.

---

## Stappenplan 8. Verbrande kcal per training: overgeslagen
**Wat er gebeurde.** Deze stap is bewust niet gebouwd. Er is geen nieuwe code.

**Waarom niet?** Ik heb het opgezocht in het 2024 Adult Compendium of Physical Activities (pacompendium.com). Daar staat krachttraining met "meerdere oefeningen, 8–15 herhalingen" op **3,5 MET** (code 02054) en zware krachttraining (powerlifting, bodybuilding) op **6,0 MET** (code 02050). 1 MET is wat je in rust verbruikt.

Een rekenvoorbeeld met het standaardvoorbeeld (man, 20 jaar, 180 cm, 68 kg, 3 keer per week 45 minuten):
- **Volgens het Compendium:** (3,5 − 1) × 68 kg × 0,75 uur × 3 keer ÷ 7 dagen ≈ **55 kcal per dag**. Bij 6,0 MET is dat ongeveer 110. We halen er 1 MET af, omdat je rustverbruik al in je plan zit.
- **Wat het plan nu doet:** voor 3 of 4 trainingen per week gaat je activiteit (PAL) 0,2 omhoog. Dat is 0,2 × 1.710 kcal rustverbruik ≈ **340 kcal per dag**.

Die twee verschillen 3 tot 6 keer. Met MET-waarden zou je dagdoel dus met zo'n 300 kcal omlaag gaan. Dat is een grote verandering aan het belangrijkste getal van de app, op basis van een gemiddelde. Het Compendium geeft gemiddelden voor groepen mensen, en het verschil tussen 3,5 en 6,0 hangt af van hoe zwaar je traint. De app weet dat niet.

Er is ook een betere manier, en die zit al in de app: na twee weken vergelijkt hij je echte weekgemiddelden en stelt hij je dagdoel bij (Iraki e.a. 2019). Dat meet wat je lichaam echt doet. Tel je training er nog eens apart bij op, dan tel je hem dubbel.

**Open vraag voor jou (Rijk).** Wil je de verhoging van 0,1 tot 0,3 PAL vervangen door MET-waarden? Dan gaat je dagdoel omlaag. Mijn advies: laat het zo en vertrouw op het bijstellen na twee weken. Komt het plan te hoog uit, dan zie je dat aan je gewicht en stelt de app het bij.

**Oefening.** Reken het zelf uit voor jouw eigen gewicht, jouw aantal trainingen en jouw tijd per training. Doe het één keer met 3,5 MET en één keer met 6,0 MET. Hoeveel kcal per dag scheelt het met wat jouw plan nu optelt (0,1, 0,2 of 0,3 × je rustverbruik)? Je rustverbruik staat bij "Waarom?" onder je dagdoel.

---

## Stappenplan 9. Meegroeien
**Wat het doet.** In het trainingslogboek:
- **Zwaarder gaan.** Haalde je de vorige keer bij **alle** sets het hoogste aantal herhalingen uit je plan (bijvoorbeeld 15 bij "10–15"), dan staat er "Tijd om zwaarder te gaan". Train je met je eigen gewicht, dan stelt de app een moeilijkere variant voor, of iets zwaars zoals een rugzak. Haalde je het bij één set niet, dan zie je niets.
- **Vaak overgeslagen.** De app kijkt naar de dagen waarop je trainde. Stond een oefening die dag in je plan en deed je hem niet, dan telt dat als overgeslagen. Was dat 2 van de laatste 3 keer, dan komt die oefening **onderaan** de lijst en zegt de app dat. De app haalt hem niet weg: je plan blijft van jou. Wil je echt iets anders, dan kies je je eigen oefeningen bij "Plan opnieuw maken".

**Waarom zo?** De regel "haal je bij alle sets het hoogste aantal herhalingen, maak het dan zwaarder" stond al in je plan bij "Hoe verder?". De app gebruikt hem nu ook echt. Hoeveel zwaarder zegt de app niet: in de ACSM-richtlijn van 2009 staat een percentage, maar die tekst kon ik niet zelf nalezen. Daarom staat er alleen "iets zwaarder".

**Een beperking.** Train je op een andere dag dan in je plan (dinsdag in plaats van maandag), dan weet de app niet welke training je deed. Die dag telt dan niet mee voor "vaak overgeslagen".

**Bestanden.** `app/js/training.js` (`skipped()` en het voorstel in `show()`), `app/index.html` (`t-skip`, `t-up`), test: `tests/meegroeien.spec.js`.

**JavaScript.**
- `prev.every(w => w.r >= top)`: is dit waar voor **alle** sets? Eén set te weinig en het antwoord is `false`.
- `prev.some(w => w.kg > 0)`: is dit waar voor **minstens één** set?
- `seen[ex] ??= 0`: als `seen[ex]` nog niet bestaat, maak het dan 0.
- `parseInt('10–15'.split('–')[1], 10)`: knip de tekst bij het streepje en maak van "15" het getal 15.

**Oefening.** Nu komt een oefening onderaan bij 2 van de laatste 3 keer. Maak er 3 van de laatste 4 keer van. Welke twee getallen in `skipped()` moet je aanpassen? Draai daarna `tests/meegroeien.spec.js`. Slaagt de test nog? Waarom wel of niet?

---

## Stappenplan 10. Verwachte spiergroei: overgeslagen
**Wat er gebeurde.** Niet gebouwd. Er is geen nieuwe code. De regel was: alleen bouwen met een stevige bron voor de bandbreedte.

**Wat ik vond.** De beste bron is een meta-analyse: Benito e.a. (2020), *A Systematic Review with Meta-Analysis of the Effect of Resistance Training on Whole-Body Muscle Growth in Healthy Adult Males*, Int J Environ Res Public Health 17(4):1285 (PMC7068252). In 111 studies met 1.927 gezonde mannen gaf krachttraining gemiddeld **1,53 kg** meer spiermassa (95%-betrouwbaarheidsinterval 1,30 tot 1,76 kg).

**Waarom dat niet genoeg is:**
1. Het interval van 1,30 tot 1,76 kg zegt hoe zeker we zijn van het **gemiddelde**. Het zegt niet hoeveel **jij** groeit. Tussen mensen zit veel meer verschil.
2. De studies duurden verschillend lang, en de duur verklaarde het verschil niet. Je kunt er dus geen "zoveel kilo per maand" van maken.
3. Er deden alleen mannen mee. De app is ook voor vrouwen.
4. Een deel van de "vetvrije massa" is water en opgeslagen koolhydraten, geen spier.

Een getal als "over 3 maanden 1,3 tot 1,8 kg spier" zou dus zekerder klinken dan het is. Dat is precies wat de afspraken verbieden.

**Wat de app wel doet.** Je ziet of je sterker wordt in de grafiek per oefening (stap 7) en of je aankomt in de gewichtsgrafiek (stap 3). Dat is wat er echt met jou gebeurt.

**Open vraag voor jou (Rijk).** Vind je een bron die een bandbreedte per persoon en per tijd geeft (liefst een review of meta-analyse, met mannen en vrouwen)? Dan kan deze stap alsnog.

**Oefening.** Zoek zelf de samenvatting van Benito e.a. (2020) op via PMC7068252. Wat zeggen ze over het aantal sets per training? Klopt dat met het advies van rond 10 sets per spiergroep per week uit je plan?

---
