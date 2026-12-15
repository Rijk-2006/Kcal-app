// util.js
// Kleine hulpjes die meerdere bestanden gebruiken.

// 3240 → '3.240'
export const fmt = n => Math.round(n).toLocaleString('nl-NL');

// 0.4 → '0,4' (d = aantal cijfers achter de komma)
export const dec = (n, d = 1) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });

// 18.5 → '18:30' (een tijd in uren als klok)
export const hm = t => { t = ((t % 24) + 24) % 24; const h = Math.floor(t), m = Math.round((t - h) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };

// Maakt een SVG-onderdeel (cirkel, lijn, tekst) voor tekeningen.
// Kleuren uit het thema (var(--...)) werken alleen via style, niet als gewone eigenschap.
const NS = 'http://www.w3.org/2000/svg';
export const svgEl = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  const isVar = k => (k === 'fill' || k === 'stroke') && /^(var|color-mix)\(/.test(attrs[k]);
  for (const k in attrs) if (!isVar(k)) e.setAttribute(k, attrs[k]);
  // pas daarna de themakleuren, anders zou een meegegeven 'style' ze weer wissen
  for (const k in attrs) if (isVar(k)) e.style[k] = attrs[k];
  return e;
};
