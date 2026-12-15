// data.js
// Je dag van vandaag. Hij begint leeg; main.js vult hem met je plan en wat je bewaard hebt.
// Een object { } is een setje eigenschappen met een naam en een waarde. Een array [ ] is een lijstje.
//   goal    = je dagdoel in kcal (uit je plan)
//   protein = je eiwit per dag in gram (uit je plan)
//   meals   = wat je vandaag gegeten hebt (t = tijd in uren, what = wat, kcal, p = gram eiwit)
//   planned = je eetmomenten van vandaag (uit je plan)
//   recent  = eten dat je eerder zelf invoerde, voor "Snel toevoegen" (blijft ook morgen staan)
export const state = { goal: 0, protein: 0, meals: [], planned: [], recent: [] };
