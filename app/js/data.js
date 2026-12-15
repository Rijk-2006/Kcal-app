// data.js
// Je dag van vandaag. Hij begint leeg; main.js vult hem met je plan en wat je bewaard hebt.
// Een object { } is een setje eigenschappen met een naam en een waarde. Een array [ ] is een lijstje.
//   goal    = je dagdoel in kcal (uit je plan)
//   protein = je eiwit per dag in gram (uit je plan)
//   meals   = wat je vandaag gegeten hebt (t = tijd in uren, what = wat, kcal, p = gram eiwit)
//   planned = je eetmomenten van vandaag (uit je plan)
//   recent  = eten dat je eerder zelf invoerde, voor "Snel toevoegen" (blijft ook morgen staan)
//   weights = je metingen: [{ d: '2026-12-15', kg: 68.4 }]
//   checked = de dag waarop je voor het laatst op een voorstel tot bijstellen reageerde
//   logged  = de dagen waarop je iets invulde: ['2026-12-15', ...]
//   earned  = je mijlpalen en wanneer je ze haalde: { eerste: '2026-12-15' }
//   workouts = je trainingslogboek, één regel per set: [{ d: '2026-12-15', ex: 'Beenpers', r: 10, kg: 60 }]
export const state = { goal: 0, protein: 0, meals: [], planned: [], recent: [], weights: [], checked: null, logged: [], earned: {}, workouts: [] };
