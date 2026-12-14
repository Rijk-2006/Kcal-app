// data.js
// Alle gegevens waar de app mee start. Later komen deze uit het geheugen van je telefoon.
// Een object { } is een setje eigenschappen met een naam en een waarde.
// Een array [ ] is een lijstje.

// Je dag van vandaag. Hij begint leeg; main.js vult hem met je plan.
//   goal    = je dagdoel in kcal (uit je plan)
//   protein = je eiwit per dag in gram (uit je plan)
//   meals   = wat je vandaag gegeten hebt (t = tijd in uren, p = gram eiwit)
//   planned = je eetmomenten die nog komen (uit je plan)
export const state = { goal: 0, protein: 0, meals: [], planned: [] };

// De knoppen onder 'Snel toevoegen'.
export const quick = [
  { name: 'Havermout met pindakaas', kcal: 520, p: 18 },
  { name: 'Eiwitshake', kcal: 380, p: 30 },
  { name: 'Handje noten', kcal: 300, p: 10 },
  { name: 'Volle kwark met granola', kcal: 410, p: 28 },
  { name: 'Banaan', kcal: 90, p: 1 }, 
];


// Voorbeeld van wat de fotoscan 'herkent'. Later komt dit van een echte AI.
// per100 = kcal per 100 gram, p100 = eiwit per 100 gram, conf = hoe zeker (hi of lo).
export const found = [
  { name: 'Kipfilet, gegrild', g: 150, per100: 165, p100: 31, conf: 'hi' },
  { name: 'Witte rijst', g: 200, per100: 130, p100: 2.7, conf: 'hi' },
  { name: 'Broccoli', g: 100, per100: 35, p100: 2.8, conf: 'hi' },
  { name: 'Pindasaus', g: 40, per100: 300, p100: 10, conf: 'lo' },
];
