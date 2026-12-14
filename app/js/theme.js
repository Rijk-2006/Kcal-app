// theme.js
// Het kleurenthema van de app: Warm (standaard), Forest of Dusk.
// Een thema is niets meer dan data-theme="..." op <html>. De kleuren zelf staan in css/style.css.

export const THEMES = [
  { id: 'warm', name: 'Warm' },
  { id: 'forest', name: 'Forest' },
  { id: 'dusk', name: 'Dusk' },
];

// Onder deze naam (sleutel) bewaren we het thema. Los van je andere gegevens,
// zodat je kleur blijft staan als je je gegevens wist.
const THEME_KEY = 'kcal-thema';

// Zet een thema aan. Een onbekend thema wordt Warm.
export function applyTheme(id) {
  if (!THEMES.some(t => t.id === id)) id = 'warm';
  document.documentElement.dataset.theme = id;
  // De balk bovenaan op je telefoon krijgt dezelfde kleur als de achtergrond.
  const canvas = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
  document.querySelector('meta[name=theme-color]').content = canvas;
  return id;
}

// Het bewaarde thema ophalen. Niets bewaard? Dan Warm.
export function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'warm';
}

// Het gekozen thema bewaren, zodat het er na verversen nog is.
export function saveTheme(id) {
  // OPDRACHT 6
  // Nu kies je een kleur op het scherm Profiel, maar na verversen is hij weer Warm.
  // Bewaar 'id' (bijvoorbeeld 'forest') in localStorage onder de sleutel THEME_KEY.
  // Je hebt maar één ding nodig: localStorage.setItem(sleutel, tekst)
  // 'id' is al tekst, dus JSON.stringify is hier niet nodig.
  // Kijk naar loadTheme() hierboven: die leest het weer terug.
  // Klaar? Haal dan in tests/thema.spec.js het woord 'fixme' weg bij de test van OPDRACHT 6.
}
