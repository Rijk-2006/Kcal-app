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
// 'id' is al tekst, dus JSON.stringify is hier niet nodig.
export function saveTheme(id) {
  localStorage.setItem(THEME_KEY, id);
}
