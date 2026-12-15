// plan.js
// Rekent je plan uit: hoeveel je eet, hoeveel eiwit, hoe snel je aankomt en hoe je traint.
// Alles hier komt letterlijk uit het beginscherm (onboarding-test.html).
// Elke regel hoort bij een bron (zie SRC hieronder). Verander geen getallen zonder bron.
//
// 'export' betekent: andere bestanden mogen dit gebruiken met 'import'.

/* ---------- bronnen ---------- */
export const SRC = {
  mifflin: { t: 'Mifflin MD, St Jeor ST e.a. (1990). A new predictive equation for resting energy expenditure in healthy individuals. American Journal of Clinical Nutrition, 51(2), 241–247.', u: 'https://pubmed.ncbi.nlm.nih.gov/2305711/', g: 'eten', w: 'Formule voor je rustverbruik (kcal in rust).' },
  frank: { t: 'Frankenfield D, Roth-Yousey L, Compher C (2005). Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review. Journal of the American Dietetic Association, 105(5), 775–789.', u: 'https://pubmed.ncbi.nlm.nih.gov/15883556/', g: 'eten', w: 'Waarom we de Mifflin-St Jeor-formule kiezen: de betrouwbaarste in een groot overzicht.' },
  fao: { t: 'FAO/WHO/UNU (2004). Human energy requirements. Report of a Joint FAO/WHO/UNU Expert Consultation, hoofdstuk 5.', u: 'https://www.fao.org/4/y5686e/y5686e07.htm', g: 'eten', w: 'Je activiteitsniveau (PAL): hoeveel je verbruik stijgt door je dag en je sport.' },
  iraki: { t: 'Iraki J, Fitschen P, Espinar S, Helms E (2019). Nutrition recommendations for bodybuilders in the off-season: a narrative review. Sports, 7(7), 154.', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710/', g: 'eten', w: 'Hoeveel extra je eet om aan te komen, hoe snel je aankomt, het eiwitadvies, en wanneer de app je dagdoel bijstelt.' },
  morton: { t: 'Morton RW e.a. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength. British Journal of Sports Medicine, 52(6), 376–384.', u: 'https://pubmed.ncbi.nlm.nih.gov/28698222/', g: 'eiwit', w: 'Hoeveel eiwit per dag spiergroei helpt (rond 1,6 g per kilo).' },
  schoen: { t: 'Schoenfeld BJ, Aragon AA (2018). How much protein can the body use in a single meal for muscle-building? Journal of the International Society of Sports Nutrition, 15, 10.', u: 'https://pubmed.ncbi.nlm.nih.gov/29497353/', g: 'eiwit', w: 'Eiwit verdelen over minstens 4 eetmomenten van ongeveer 0,4 g per kilo.' },
  areta: { t: 'Areta JL e.a. (2013). Timing and distribution of protein ingestion during prolonged recovery from resistance exercise alters myofibrillar protein synthesis. Journal of Physiology, 591(9), 2319–2331.', u: 'https://pubmed.ncbi.nlm.nih.gov/23459753/', g: 'eiwit', w: 'Eten verspreid over de dag (ongeveer elke 3 uur) helpt spieropbouw.' },
  stonge: { t: 'St-Onge MP e.a. (2017). Meal timing and frequency: implications for cardiovascular disease prevention. A scientific statement from the American Heart Association. Circulation, 135(9), e96–e121.', u: 'https://pure.psu.edu/en/publications/meal-timing-and-frequency-implications-for-cardiovascular-disease/', g: 'eiwit', w: 'Regelmatig eten en een gezond hart (nog niet hard bewezen).' },
  who: { t: 'Bull FC e.a. (2020). World Health Organization 2020 guidelines on physical activity and sedentary behaviour. British Journal of Sports Medicine, 54(24), 1451–1462.', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7719906/', g: 'training', w: 'Minstens 2 dagen per week krachttraining, balans vanaf 65, en bewegen naast je training.' },
  acsm: { t: 'American College of Sports Medicine (2009). Progression models in resistance training for healthy adults. Medicine & Science in Sports & Exercise, 41(3), 687–708.', u: 'https://pubmed.ncbi.nlm.nih.gov/19204579/', g: 'training', w: 'Schema voor beginners: 2 à 3 keer per week je hele lichaam, 1 à 2 sets.' },
  freq: { t: 'Schoenfeld BJ, Ogborn D, Krieger JW (2016). Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Medicine, 46(11), 1689–1697.', u: 'https://pubmed.ncbi.nlm.nih.gov/27102172/', g: 'training', w: '2 keer per week een spiergroep trainen geeft meer groei dan 1 keer.' },
  grgic: { t: 'Grgic J e.a. (2019). Resistance training frequency and skeletal muscle hypertrophy: a review of available evidence. Journal of Science and Medicine in Sport, 22(3), 361–370.', u: 'https://pubmed.ncbi.nlm.nih.gov/30236847/', g: 'training', w: 'Een latere review: het verschil tussen 1 en 2 keer per week is kleiner.' },
  acsm26: { t: 'American College of Sports Medicine (2026). Resistance training prescription for muscle function, hypertrophy, and physical performance in healthy adults: an overview of reviews. Medicine & Science in Sports & Exercise, 58(4), 851–872.', u: 'https://acsm.org/resistance-training-guidelines-update-2026/', g: 'training', w: 'Nieuwste advies: rond 10 sets per spiergroep per week, elk gewicht werkt, voor kracht zwaarder.' },
  nsca: { t: 'Fragala MS e.a. (2019). Resistance training for older adults: position statement from the National Strength and Conditioning Association. Journal of Strength and Conditioning Research, 33(8), 2019–2052.', u: 'https://pubmed.ncbi.nlm.nih.gov/31343601/', g: 'training', w: 'Krachttraining voor 65+: niet tot het uiterste, wel snelle bewegingen.' },
  moore: { t: 'Moore DR e.a. (2015). Protein ingestion to stimulate myofibrillar protein synthesis requires greater relative protein intakes in healthy older versus younger men. Journals of Gerontology A, 70(1), 57–62.', u: 'https://pubmed.ncbi.nlm.nih.gov/25056502/', g: 'eiwit', w: 'Ouderen hebben meer eiwit per maaltijd nodig.' },
  roberts: { t: 'Roberts BM, Nuckols G, Krieger JW (2020). Sex differences in resistance training: a systematic review and meta-analysis. Journal of Strength and Conditioning Research, 34(5), 1448–1460.', u: 'https://pubmed.ncbi.nlm.nih.gov/32218059/', g: 'training', w: 'Mannen en vrouwen krijgen hetzelfde schema: hun spieren groeien even goed.' },
  watson: { t: 'Watson NF e.a. (2015). Recommended amount of sleep for a healthy adult: a joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep, 38(6), 843–844.', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/', g: 'herstel', w: 'Minstens 7 uur slaap per nacht.' },
  lamon: { t: 'Lamon S e.a. (2021). The effect of acute sleep deprivation on skeletal muscle protein synthesis and the hormonal environment. Physiological Reports, 9(1), e14660.', u: 'https://pubmed.ncbi.nlm.nih.gov/33400856/', g: 'herstel', w: 'Na een nacht zonder slaap maakt je lichaam minder spiereiwit aan.' },
  dimeglio: { t: 'DiMeglio DP, Mattes RD (2000). Liquid versus solid carbohydrate: effects on food intake and body weight. International Journal of Obesity, 24, 794–800.', u: 'https://pubmed.ncbi.nlm.nih.gov/10878689/', g: 'eiwit', w: 'Kcal drinken vult minder dan kauwen: tip als je snel vol zit.' },
  iversen: { t: 'Iversen VM, Norum M, Schoenfeld BJ, Fimland MS (2021). No time to lift? Designing time-efficient training programs for strength and hypertrophy: a narrative review. Sports Medicine, 51, 2079–2095.', u: 'https://pubmed.ncbi.nlm.nih.gov/34125411/', g: 'training', w: 'Minstens 4 sets per spiergroep per week, en tijd besparen met oefeningen om en om.' },
  halonen: { t: 'Halonen EJ e.a. (2024). Does taking a break matter: adaptations in muscle strength and size between continuous and periodic resistance training. Scandinavian Journal of Medicine & Science in Sports, 34(10), e14739.', u: 'https://pubmed.ncbi.nlm.nih.gov/39364857/', g: 'training', w: 'Na een pauze komen kracht en spier snel terug.' },
  hevia: { t: 'Hevia-Larraín V e.a. (2021). High-protein plant-based diet versus a protein-matched omnivorous diet to support resistance training adaptations: a comparison between habitual vegans and omnivores. Sports Medicine, 51(6), 1317–1330.', u: 'https://doi.org/10.1007/s40279-021-01434-9', g: 'eiwit', w: 'Plantaardig eiwit werkt even goed als dierlijk eiwit.' },
  off: { t: 'Open Food Facts. Open database met voedingsmiddelen, licentie Open Database License (ODbL); de inhoud valt onder de Database Contents License.', u: 'https://world.openfoodfacts.org/', g: 'data', w: 'Kcal en eiwit per 100 gram als je eten zoekt of een barcode gebruikt. Ingevuld door gebruikers: check het etiket.' },
  mazeas: { t: 'Mazeas A, Duclos M, Pereira B, Chalabaev A (2022). Evaluating the effectiveness of gamification on physical activity: systematic review and meta-analysis of randomized controlled trials. Journal of Medical Internet Research, 24(1), e26779.', u: 'https://pubmed.ncbi.nlm.nih.gov/34982715/', g: 'app', w: 'Mijlpalen en reeksen: spelelementen helpen een beetje (klein tot middelgroot effect op bewegen), na afloop minder.' },
  schumann: { t: 'Schumann M e.a. (2022). Compatibility of concurrent aerobic and strength training for skeletal muscle size and function: an updated systematic review and meta-analysis. Sports Medicine, 52(3), 601–612.', u: 'https://pubmed.ncbi.nlm.nih.gov/34757594/', g: 'training', w: 'Duursport naast krachttraining remt je spiergroei niet.' },
};
// Groepen voor de bronnenpagina (g = groep, w = waarvoor de app de bron gebruikt).
export const SRC_GROUPS = { eten: 'Eten en energie', eiwit: 'Eiwit en eetmomenten', training: 'Training', herstel: 'Slaap en herstel', app: 'Hoe de app je helpt', data: 'Gegevens over eten' };
export const SRC_ORDER = ['mifflin', 'frank', 'fao', 'iraki', 'morton', 'schoen', 'areta', 'stonge', 'who', 'acsm', 'freq', 'grgic'];

/* ---------- berekening ---------- */
// surplus = een bijgesteld overschot (zie progress.js). Leeg: het overschot uit de regels hieronder.
export function plan(a, surplus = null) {
  // 1. Rustverbruik (Mifflin-St Jeor)
  const bmr = 10 * a.weight + 6.25 * a.height - 5 * a.age + (a.sex === 'm' ? 5 : -161);
  // 2. Activiteit (PAL), binnen de FAO-categorieën 1,40 tot 2,40
  const base = { zit: 1.45, sta: 1.6, zwaar: 1.8 }[a.work];
  // Werkt ook met een zelf ingevuld getal: 1-2 keer, 3-4 keer of 5+ keer per week.
  const extra = a.sessions >= 5 ? 0.3 : a.sessions >= 3 ? 0.2 : a.sessions >= 1 ? 0.1 : 0;
  const sportExtra = a.sport >= 3 ? 0.1 : a.sport >= 1 ? 0.05 : 0;   // andere sport naast krachttraining
  const pal = Math.min(2.4, Math.max(1.4, base + extra + sportExtra));
  const maintain = bmr * pal;
  // 3. Overschot en tempo (Iraki 2019): beginners/gevorderden +10-20% en 0,25-0,5% per week, ervaren +5-10% en ~0,25%
  const pro = a.exp === 'pro';
  // Train je (nog) niet, dan houden we het overschot klein: zonder training wordt extra eten vooral vet.
  const untrained = a.goal === 'spier' && a.sessions === 0;
  const surplusPct = surplus ?? (a.goal === 'gezond' || untrained ? 0.10 : (pro ? 0.075 : 0.15));
  const ratePct = a.goal === 'gezond' || untrained || pro ? 0.0025 : 0.00375;
  const kcal = Math.round(maintain * (1 + surplusPct) / 10) * 10;
  // 4. Eiwit: 0,4 g/kg per moment, minimaal 4 momenten, tussen 1,6 en 2,2 g/kg (Schoenfeld & Aragon 2018, Morton 2018)
  const meals = Math.max(4, a.meals);   // eiwit werkt het best over minstens 4 momenten
  const perKg = Math.min(2.2, Math.max(1.6, 0.4 * meals));
  const protein = Math.round(perKg * a.weight);
  const perMeal = Math.round(protein / meals);
  // 5. Eetmomenten gelijk verdeeld tussen 30 min na opstaan en 1,5 uur voor slapen
  const first = a.wake + 0.5, last = a.sleep - 1.5;
  const times = Array.from({ length: meals }, (_, i) => first + (last - first) * i / (meals - 1));
  return { untrained, meals, bmr, pal, maintain, kcal, surplusPct, rate: a.weight * ratePct, ratePct, protein, perKg, perMeal, times };
}

/* ---------- bijstellen na twee weken (Iraki 2019, tabel 1) ----------
   Overschot: beginners en gevorderden 10-20% boven je verbruik, ervaren sporters 5-10%.
   Tempo: beginners en gevorderden 0,25-0,5% van je gewicht per week; ervaren sporters ~0,25%.
   Voor ervaren sporters noemt Iraki geen marge. Wij zien 'niet aankomen' (0% of minder) als te langzaam
   en 'sneller dan de bovenkant voor beginners' (0,5%) als te snel. */
export const surplusRange = a => a.exp === 'pro' ? [0.05, 0.10] : [0.10, 0.20];
export const rateBand = a => a.exp === 'pro' ? [0, 0.5] : [0.25, 0.5];   // in % van je gewicht per week

/* ---------- de plan-motor: training ----------
   Alle keuzes komen uit dezelfde antwoorden (A), zodat eten, training en advies op elkaar aansluiten.
   Elke regel hoort bij een bron:
   - minstens 2x per week alle grote spiergroepen (WHO 2020, ACSM 2026)
   - beginners: 2-3x per week hele lichaam, 1-2 sets werkt al (ACSM 2009)
   - spiergroei: ~10 sets per spiergroep per week; elk gewicht werkt als je genoeg moeite doet;
     tot het uiterste gaan is niet nodig; machines, vrije gewichten, elastiek of eigen gewicht werken allemaal (ACSM 2026)
   - 65+: ook balans, minstens 3 dagen (WHO 2020); niet tot het uiterste, wel snelle bewegingen (NSCA 2019)
   - mannen en vrouwen: hetzelfde schema (Roberts 2020) */
export const EX = {
  // per bewegingspatroon: [beginner of 65+, gevorderd] per plek
  knie:   { gym: ['Beenpers', 'Squat met stang'], thuisgewicht: ['Goblet squat met halter', 'Goblet squat met halter'], thuis: ['Opstaan uit een stoel', 'Squat (eigen gewicht)'] },
  heup:   { gym: ['Hip thrust (machine)', 'Roemeense deadlift'], thuisgewicht: ['Roemeense deadlift met halters', 'Roemeense deadlift met halters'], thuis: ['Bruggetje op de grond', 'Bruggetje op één been'] },
  duwH:   { gym: ['Borstpers (machine)', 'Bankdrukken'], thuisgewicht: ['Push-up (handen op tafel of bank)', 'Halters drukken op de grond'], thuis: ['Push-up tegen het aanrecht', 'Push-up'] },
  trekH:  { gym: ['Roeien zittend (machine)', 'Roeien met halter'], thuisgewicht: ['Roeien met halter, één arm', 'Roeien met halter, één arm'], thuis: ['Roeien met een rugzak', 'Roeien met een rugzak'] },
  duwV:   { gym: ['Schouderpers (machine)', 'Schouderpers met halters'], thuisgewicht: ['Schouderpers met halters, zittend', 'Schouderpers met halters'], thuis: ['Armen omhoog met waterflessen', 'Pike push-up'] },
  trekV:  { gym: ['Lat pulldown', 'Optrekken of lat pulldown'], thuisgewicht: ['Elastiek naar beneden trekken', 'Elastiek naar beneden trekken'], thuis: ['Handdoek-trek aan een deur', 'Handdoek-trek aan een deur'] },
  been1:  { gym: ['Step-up op een bankje', 'Bulgarian split squat'], thuisgewicht: ['Step-up op de trap', 'Split squat met halters'], thuis: ['Step-up op de trap', 'Split squat'] },
  romp:   { gym: ['Plank', 'Plank'], thuisgewicht: ['Plank', 'Plank'], thuis: ['Plank', 'Plank'] },
};
export const BALANS = ['Op één been staan (30 sec per been)', 'Hiel-teen lopen in een rechte lijn', 'Snel opstaan uit een stoel, rustig gaan zitten'];
export const DAYS = { 1: ['wo'], 2: ['ma', 'do'], 3: ['ma', 'wo', 'vr'], 4: ['ma', 'di', 'do', 'vr'], 5: ['ma', 'di', 'wo', 'vr', 'za'], 6: ['ma', 'di', 'wo', 'do', 'vr', 'za'], 7: ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'] };
export const WEEK = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

// Welke grote spiergroepen elk bewegingspatroon traint (WHO 2020 noemt "alle grote spiergroepen").
// Bij duwen (bankdrukken, push-up) werken je schouders ook mee.
export const GROUPS = { knie: ['Benen'], heup: ['Benen'], been1: ['Benen'], duwH: ['Borst', 'Schouders'], duwV: ['Schouders'], trekH: ['Rug'], trekV: ['Rug'], romp: ['Romp'] };
const GROUP_ORDER = ['Benen', 'Borst', 'Schouders', 'Rug', 'Romp'];
// Bekende schema's die je al kunt hebben (stappenplan 6). Per trainingsdag: [naam, bewegingspatronen].
const A1 = ['knie', 'duwH', 'trekV', 'heup', 'romp', 'been1'], B1 = ['heup', 'trekH', 'duwV', 'knie', 'romp', 'been1'];
const UP = ['duwH', 'trekH', 'duwV', 'trekV', 'romp', 'duwH'], LO = ['knie', 'heup', 'been1', 'romp', 'knie', 'heup'];
const OWN = {
  ppl: [['Push', ['duwH', 'duwV', 'romp']], ['Pull', ['trekV', 'trekH']], ['Benen', ['knie', 'heup', 'been1', 'romp']]],
  ul: [['Bovenlichaam', UP], ['Onderlichaam', LO]],
  fb: [['Hele lichaam A', A1], ['Hele lichaam B', B1]],
};
// Hoe vaak per week elke spiergroep aan bod komt, en welke minder dan 2 keer (WHO 2020, ACSM 2026).
export function lowGroups(sessions) {
  const n = Object.fromEntries(GROUP_ORDER.map(g => [g, 0]));
  for (const s of sessions) new Set(s.keys.flatMap(k => GROUPS[k])).forEach(g => n[g]++);
  return { n, low: GROUP_ORDER.filter(g => n[g] < 2) };
}

export function buildTraining(a) {
  const age = a.age, older = age >= 65, middle = age >= 40 && age < 65;
  const beginner = a.exp === 'start' || a.sessions === 0;
  const easy = beginner || older || a.pain === 'ja';           // rustige, makkelijk te leren oefeningen
  // voorkeur telt mee (plezier = volhouden, ACSM 2026), maar veiligheid gaat voor
  const lvl = easy ? 0 : (a.place === 'gym' && a.pref === 'machine' ? 0 : 1);
  // 1 tot 7 dagen. Beginners hoogstens 3 krachtdagen (ACSM 2009); de rest van de week mag bewegen of sport zijn.
  // Heb je al een eigen schema, dan houden we jouw aantal dagen aan.
  const own = OWN[a.own] || a.own === 'zelf' ? a.own : null;
  const days = beginner && !own ? Math.min(3, a.days) : a.days;
  const split = own || (days <= 3 ? 'heel' : 'bovenonder');
  // aantal oefeningen per training uit je tijd (minstens 3, zodat duwen, trekken en benen er altijd in zitten; 30 min: 4, 60+ min: 6)
  const perSession = a.time < 25 ? 3 : a.time < 40 ? 4 : a.time < 55 ? 5 : 6;
  // herhalingen: elk gewicht werkt voor spiergroei als je genoeg moeite doet (ACSM 2026);
  // beginners, 40+ en mensen met klachten krijgen lichtere gewichten met meer herhalingen
  const reps = older ? '8–12' : (easy || middle) ? '10–15' : '6–12';
  const pick = k => EX[k][a.place][lvl];
  let sessions;
  if (own === 'zelf') sessions = DAYS[days].map((d, i) => ({ day: d, name: `Dag ${i + 1}`, keys: (a.ownDays || [])[i] || [] }));
  else {
    const T = OWN[own] || (split === 'heel' ? [['Hele lichaam A', A1], ['Hele lichaam B', B1]] : [['Bovenlichaam', UP], ['Onderlichaam', LO]]);
    sessions = DAYS[days].map((d, i) => ({ day: d, name: T[i % T.length][0], keys: [...new Set(T[i % T.length][1].slice(0, perSession))] }));
  }
  sessions.forEach(s => s.ex = [...new Set(s.keys.map(pick))]);
  const { n, low } = lowGroups(sessions);
  // sets per oefening zo dat elke spiergroep richting ~10 sets per week gaat (ACSM 2026); beginners starten met 2 (ACSM 2009)
  const hitsPerWeek = own ? Math.max(1, Math.min(...Object.values(n).filter(x => x > 0))) : split === 'heel' ? days : Math.floor(days / 2);
  // minstens 4 sets per spiergroep per week (Iversen 2021), dus bij 1 dag meer sets per oefening
  const sets = Math.min(4, Math.max(2, beginner ? Math.ceil(4 / hitsPerWeek) : Math.round(10 / hitsPerWeek)));
  if (older) sessions.forEach(s => s.balance = true);
  const effort = older ? 'Stop ruim voor het uiterste: je moet nog 2 à 3 herhalingen kunnen.' : 'Stop als je er nog 1 à 3 had gekund. Tot het uiterste gaan is niet nodig.';
  // zwaarder voor kracht (ACSM 2026); niet voor beginners, 40+ of bij pijn, want die krijgen lichtere gewichten met meer herhalingen
  const strong = a.why.includes('sterker') && !easy && !middle;
  return { days, askedDays: a.days, split, own, low: own ? low : [], sets, reps, sessions, effort, older, beginner, easy, strong, place: a.place, time: a.time };
}

/* ---------- hulpjes bij het plan ---------- */
// Weken tot je doel bij een tempo van r (deel van je gewicht per week).
export const weeksTo = (from, to, r) => Math.log(to / from) / Math.log(1 + r);

// Namen voor de eetmomenten van je dag (Ontbijt, Lunch, ...). Geen wetenschap, alleen een naam.
export function mealNames(times) {
  const NAMES = (tt, i, n) => i === 0 ? 'Ontbijt' : (tt >= 11.5 && tt < 14.5 ? 'Lunch' : tt >= 17 && tt < 20.5 ? 'Avondeten' : i === n - 1 ? 'Avondsnack' : 'Tussendoor');
  const used = new Set();
  return times.map((tt, i) => { let nm = NAMES(tt, i, times.length); if (['Lunch', 'Avondeten'].includes(nm) && used.has(nm)) nm = 'Tussendoor'; used.add(nm); return nm; });
}
