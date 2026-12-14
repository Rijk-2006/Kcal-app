// storage.js
// Bewaart je gegevens in de browser (localStorage), zodat ze blijven staan
// als je de app sluit of de pagina ververst. Ook op je telefoon.
//
// localStorage kan alleen TEKST bewaren, onder een naam (een 'sleutel').
// Onze gegevens zijn objecten en arrays, dus die zetten we eerst om naar tekst.
// Dat heet JSON:
//   JSON.stringify(iets)  → maakt van een object tekst
//   JSON.parse(tekst)     → maakt van die tekst weer een object

const KEY = 'kcal-app';   // de naam waaronder we alles bewaren

// Gegevens ophalen. Geeft null terug als er nog niets bewaard is.
export function load() {
  const text = localStorage.getItem(KEY);
  if (text === null) {
    return null;
  }
  return JSON.parse(text);
}

// Gegevens bewaren.
export function save(data) {
localStorage.setItem(KEY, JSON.stringify(data));
  // OPDRACHT 1
  // Bewaar 'data' in localStorage onder de sleutel KEY.
  // Je hebt twee dingen nodig:
  //   - localStorage.setItem(sleutel, tekst)
  //   - JSON.stringify(...)
  // Kijk hoe load() hierboven werkt: save doet precies het omgekeerde.
}

// Alles wissen (voor de knop "Gegevens wissen" op het scherm Profiel).
export function clear() {
  // OPDRACHT 4
  // Haal alles weg wat onder de sleutel KEY bewaard is.
  // Je hebt één ding nodig: localStorage.removeItem(sleutel)
  // Daarna geeft load() weer null terug, en ziet de app je als nieuwe gebruiker.
  // Probeer het: Profiel → Gegevens wissen → Ja, wis alles. Kom je bij het beginscherm? Dan werkt het.
  // Klaar? Haal dan in tests/profiel.spec.js het woord 'fixme' weg bij de test van OPDRACHT 4.
}
