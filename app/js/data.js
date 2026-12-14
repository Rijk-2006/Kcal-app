// data.js
// Alle gegevens waar de app mee start. Later komen deze uit het geheugen van je telefoon.
// Een object { } is een setje eigenschappen met een naam en een waarde.
// Een array [ ] is een lijstje.

// Jouw gegevens (aan te passen op het scherm Plan).
// act = hoe actief je bent, pace = hoeveel kilo je per week wilt aankomen.
export const profile = { sex: 'm', age: 20, height: 180, weight: 68.4, act: 1.55, pace: 0.4 };

// Wat je vandaag gegeten hebt (t = tijd in uren, p = gram eiwit) en wat nog gepland is.
export const state = {
  goal: 3100, now: 16.67,
  meals: [
    { t: 8.17, name: 'Ontbijt', what: 'Havermout, banaan, pindakaas', kcal: 640, p: 22, src: 'Snel' },
    { t: 10.75, name: 'Tussendoor', what: 'Handje noten', kcal: 300, p: 10, src: 'Snel' },
    { t: 13.33, name: 'Lunch', what: '3 boterhammen kip en kaas, melk', kcal: 820, p: 48, src: 'Foto' },
    { t: 16.0, name: 'Na het sporten', what: 'Eiwitshake met banaan', kcal: 380, p: 30, src: 'Barcode' },
  ],
  planned: [ { t: 18.5, name: 'Avondeten', kcal: 900 }, { t: 21.5, name: 'Avond', kcal: 400 } ],
};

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
