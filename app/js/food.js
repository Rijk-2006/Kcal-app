// food.js
// Eten zoeken en barcodes, via Open Food Facts (een open database met producten, licentie ODbL).
// Alleen wat je zoekt (de zoekterm of het barcodenummer) gaat naar Open Food Facts. Je andere gegevens niet.
// Barcode van een foto lezen doet ZXing (vendor/zxing.min.js, staat in de app zelf). Dat werkt ook in Safari op de iPhone,
// waar de ingebouwde BarcodeDetector van de browser niet werkt.
import { fmt, dec } from './util.js';

const OFF = 'https://world.openfoodfacts.org';
const FIELDS = 'code,product_name,product_name_nl,brands,nutriments,serving_quantity';
// Open Food Facts vraagt apps zich te melden met hun naam. Een browser mag 'User-Agent' niet zelf zetten, daarom X-User-Agent.
const HEADERS = { 'X-User-Agent': 'Opbouw/1.0' };
const $ = id => document.getElementById(id);

// Van een product van Open Food Facts naar alleen wat de app nodig heeft. kcal en eiwit per 100 gram.
const clean = p => ({
  name: p.product_name_nl || p.product_name || 'Onbekend product',
  brand: (p.brands || '').split(',')[0].trim(),
  kcal: p.nutriments?.['energy-kcal_100g'] ?? null,
  p: p.nutriments?.proteins_100g ?? 0,
  serving: Number(p.serving_quantity) || 100,
});

// async/await: wachten op internet zonder dat de app vastloopt.
async function getJSON(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok && r.status !== 404) throw new Error('HTTP ' + r.status);
  return r.json();
}
export const searchOFF = async q => (await getJSON(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&json=1&page_size=20&lc=nl&cc=nl&fields=${FIELDS}`)).products.map(clean);
export async function byCode(code) {
  const d = await getJSON(`${OFF}/api/v2/product/${code}.json?fields=${FIELDS}`);
  return d.status === 1 ? clean(d.product) : null;
}

// ZXing pas laden als je een barcodefoto maakt: het bestand is groot.
const loadZXing = () => window.ZXing ? Promise.resolve() : new Promise((ok, fail) => {
  const s = document.createElement('script'); s.src = 'vendor/zxing.min.js'; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
});
// Leest een barcode van een foto. Grote foto's maken we eerst kleiner, dat gaat sneller. Geeft het nummer of null.
export async function readBarcode(file) {
  await loadZXing();
  const img = new Image(); img.src = URL.createObjectURL(file);
  await img.decode();
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  const Z = window.ZXing, hints = new Map([[Z.DecodeHintType.TRY_HARDER, true]]);
  try {
    const bitmap = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c)));
    return new Z.MultiFormatReader().decode(bitmap, hints).getText();
  } catch { return null; }
}

/* ---------- het scherm Zoeken ---------- */
// app = { addMeal, openFood, go, nowH, momentAt }: functies uit main.js.
export function setupFood(app) {
  let pick = null;
  const msg = (text, own = false) => {
    $('z-msg').innerHTML = text ? `${text}${own ? ' <button class="link" type="button">Zelf invoeren</button>' : ''}` : '';
    $('z-msg').querySelector('button')?.addEventListener('click', () => app.openFood());
  };
  const busy = on => { $('z-msg').textContent = on ? 'Even zoeken…' : $('z-msg').textContent; };
  const offline = () => msg('Geen verbinding met Open Food Facts, of hun server is even te druk. Probeer het zo opnieuw, of', true);

  // mode = 'zoeken' of 'barcode'
  app.openSearch = mode => {
    $('z-title').textContent = mode === 'barcode' ? 'Barcode' : 'Eten zoeken';
    $('z-form').hidden = mode === 'barcode'; $('z-bar').hidden = mode !== 'barcode';
    $('z-results').innerHTML = ''; $('z-pick').hidden = true; msg('');
    app.go('zoek');
  };

  function showPick(p) {
    pick = p;
    $('z-results').innerHTML = '';
    if (p.kcal === null) { $('z-pick').hidden = true; return msg(`Van "${p.name}" weet Open Food Facts de kcal niet. Kijk op het etiket en`, true); }
    msg('');
    $('z-pick-name').textContent = p.name + (p.brand ? ` (${p.brand})` : '');
    $('z-pick-per').textContent = `${fmt(p.kcal)} kcal en ${dec(p.p)} g eiwit per 100 g`;
    $('z-g').value = p.serving;
    $('z-pick').hidden = false;
    sum();
  }
  const grams = () => parseFloat($('z-g').value.replace(',', '.'));
  function sum() {
    const g = grams(), ok = g > 0 && g <= 2000;
    $('z-add').disabled = !ok;
    $('z-sum').textContent = ok ? `${fmt(pick.kcal * g / 100)} kcal · ${fmt(pick.p * g / 100)} g eiwit` : 'Vul een gewicht in tussen 1 en 2000 gram.';
  }
  $('z-g').addEventListener('input', sum);
  $('z-add').onclick = () => {
    const g = grams(), t = app.nowH();
    app.addMeal({ t, name: app.momentAt(t), what: pick.name + (pick.brand ? ` (${pick.brand})` : ''), kcal: Math.round(pick.kcal * g / 100), p: Math.round(pick.p * g / 10) / 10, src: 'Open Food Facts' });
    app.go('vandaag');
  };

  $('z-form').onsubmit = async e => {
    e.preventDefault();
    const q = $('z-q').value.trim(); if (!q) return;
    $('z-pick').hidden = true; $('z-results').innerHTML = ''; busy(true);
    let list;
    try { list = await searchOFF(q); } catch { return offline(); }
    msg(list.length ? '' : `Niets gevonden voor "${q}". Probeer een ander woord, of`, !list.length);
    $('z-results').innerHTML = list.map((p, i) => `<li><button class="item" data-i="${i}"><b>${p.name}</b><span>${p.brand ? p.brand + ' · ' : ''}${p.kcal === null ? 'Geen kcal bekend' : `${fmt(p.kcal)} kcal per 100 g`}</span></button></li>`).join('');
    $('z-results').querySelectorAll('.item').forEach(b => b.onclick = () => showPick(list[+b.dataset.i]));
  };

  async function findCode(code) {
    if (!/^\d{8,14}$/.test(code)) return msg('Een barcodenummer heeft 8 tot 14 cijfers.');
    $('z-pick').hidden = true; busy(true);
    let p;
    try { p = await byCode(code); } catch { return offline(); }
    if (!p) return msg('Dit nummer is niet gevonden in Open Food Facts. Je kunt het', true);
    showPick(p);
  }
  $('z-code-form').onsubmit = e => { e.preventDefault(); findCode($('z-code').value.trim()); };
  $('z-cam').onclick = () => $('z-photo').click();
  $('z-photo').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    msg('Barcode lezen…');
    const code = await readBarcode(f).catch(() => null);
    e.target.value = '';
    if (!code) return msg('Geen barcode gevonden op de foto. Maak de foto van dichtbij en recht van voren, of typ het nummer hieronder.');
    $('z-code').value = code;
    findCode(code);
  };
}
