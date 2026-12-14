// main.js
// Hier komt alles samen: opstarten, de schermen tekenen en reageren op knoppen.
import { state, quick, found } from './data.js';
import { plan as makePlan, buildTraining, mealNames } from './plan.js';
import { load, save, clear } from './storage.js';
import { startOnboarding } from './onboarding.js';
import { renderPlanView } from './planview.js';
import { THEMES, applyTheme, loadTheme, saveTheme } from './theme.js';
import { fmt, dec, hm, svgEl as el } from './util.js';

const $ = id => document.getElementById(id);

/* ---------- datum en tijd ---------- */
// De datum van vandaag in jouw tijdzone, bijvoorbeeld '2026-12-14'.
// (Niet toISOString: die rekent in Londense tijd, en dan begint je nieuwe dag pas om 01:00.)
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Hoe laat het nu is, in uren. 16:40 wordt 16.67 (40 minuten is 2/3 uur).
const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

// Maakt van een datum de tekst bovenaan het scherm Vandaag, bijvoorbeeld 'maandag 14 december'.
function dateText(date) {
  // OPDRACHT 5
  // Nu staat er geen datum onder 'Vandaag'. Laat deze functie de datum als tekst teruggeven.
  // Gebruik: date.toLocaleDateString('nl-NL', { ... })
  // Tussen de { } zet je wat je wilt zien. Zoek op MDN naar 'toLocaleDateString' welke opties er zijn.
  // Je hebt drie opties nodig: de dag van de week (voluit), het dagnummer en de maand (voluit).
  // Wil je een hoofdletter aan het begin (Maandag)? Dat is een extra uitdaging, het hoeft niet.
  // Klaar? Haal dan in tests/vandaag.spec.js het woord 'fixme' weg bij de test van OPDRACHT 5.
  return '';
}

/* ---------- je plan en bewaren ---------- */
let answers = null;   // je antwoorden van het beginscherm
let myPlan = null;    // je plan, uitgerekend uit je antwoorden (zie plan.js)
let day = today();    // de dag waar de maaltijden bij horen

// De eetmomenten van een dag, uit je plan: tijd, naam en ongeveer evenveel kcal per moment.
function plannedFrom(p) {
  const names = mealNames(p.times);
  return p.times.map((t, i) => ({ t: Math.round(t * 4) / 4, name: names[i], kcal: Math.round(p.kcal / p.meals / 10) * 10 }));
}

// Alles in één keer bewaren. 'profile' is een korte samenvatting van je antwoorden.
function saveAll() {
  const profile = { sex: answers.sex, age: answers.age, height: answers.height, weight: answers.weight, target: answers.target };
  save({ date: day, profile, meals: state.meals, planned: state.planned, answers, plan: myPlan });
}

// Nieuwe antwoorden: plan uitrekenen en bewaren. Wat je vandaag al gegeten hebt, blijft staan.
function setPlan(a) {
  answers = a;
  myPlan = makePlan(a);
  day = today();
  state.planned = plannedFrom(myPlan);
  saveAll();
}

function startApp() {
  state.goal = myPlan.kcal;
  state.protein = myPlan.protein;
  const d = dateText(new Date());
  $('today-date').textContent = d;
  $('today-date').hidden = d === '';
  updateToday();
  go('vandaag');
}

// Elke halve minuut: klok bijwerken. Is het na middernacht een nieuwe dag? Dan begint je dag leeg.
setInterval(() => {
  if (!myPlan) return;
  if (day !== today()) {
    day = today();
    state.meals = [];
    state.planned = plannedFrom(myPlan);
    saveAll();
    startApp();
  } else updateToday();
}, 30000);

/* ---------- dagklok ---------- */
const C = 170, R_OUT = 154, R_IN = 112, R_LBL = 136;
const ang = t => (t / 24) * Math.PI * 2 - Math.PI / 2;
const pt = (t, r) => [C + r * Math.cos(ang(t)), C + r * Math.sin(ang(t))];
const tint = n => `color-mix(in srgb, var(--text) ${n}%, transparent)`;
let ring, circ = 2 * Math.PI * R_IN, prevP = 0;
function drawDial() {
  const now = nowH();
  const d = $('dial'); d.innerHTML = '';
  d.appendChild(el('circle', { cx: C, cy: C, r: R_OUT, fill: 'none', stroke: tint(8), 'stroke-width': 1 }));
  for (let h = 0; h < 24; h++) {
    const major = h % 6 === 0; const [x1, y1] = pt(h, R_OUT - (major ? 5 : 2.5)); const [x2, y2] = pt(h, R_OUT + (major ? 5 : 2.5));
    d.appendChild(el('line', { x1, y1, x2, y2, stroke: major ? tint(35) : tint(12), 'stroke-width': major ? 1.5 : 1 }));
  }
  [[0, '0'], [6, '6'], [12, '12'], [18, '18']].forEach(([h, s]) => { const [x, y] = pt(h, R_LBL); const t = el('text', { x, y, fill: 'var(--dim)', 'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }); t.textContent = s; d.appendChild(t); });
  const [sx, sy] = pt(0, R_OUT), [ex, ey] = pt(now, R_OUT);
  d.appendChild(el('path', { d: `M ${sx} ${sy} A ${R_OUT} ${R_OUT} 0 ${now > 12 ? 1 : 0} 1 ${ex} ${ey}`, fill: 'none', stroke: tint(28), 'stroke-width': 2 }));
  const [a1, b1] = pt(now, R_OUT - 9), [a2, b2] = pt(now, R_OUT + 9);
  d.appendChild(el('line', { x1: a1, y1: b1, x2: a2, y2: b2, stroke: 'var(--text)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  state.planned.forEach(m => { const [x, y] = pt(m.t, R_OUT); d.appendChild(el('circle', { cx: x, cy: y, r: 5.5, fill: 'var(--canvas)', stroke: 'var(--muted)', 'stroke-width': 1.5, 'stroke-dasharray': '2.5 2.5' })); });
  state.meals.forEach(m => { const [x, y] = pt(m.t, R_OUT); const c = el('circle', { cx: x, cy: y, r: 5.5, fill: 'var(--text)', stroke: 'var(--canvas)', 'stroke-width': 3 }); const ti = el('title'); ti.textContent = `${m.name}, ${fmt(m.kcal)} kcal`; c.appendChild(ti); d.appendChild(c); });
  d.appendChild(el('circle', { cx: C, cy: C, r: R_IN, fill: 'none', stroke: 'var(--raised)', 'stroke-width': 12 }));
  ring = el('circle', { class: 'ring-progress glow', cx: C, cy: C, r: R_IN, fill: 'none', stroke: 'var(--lime)', 'stroke-width': 12, 'stroke-linecap': 'round', transform: `rotate(-90 ${C} ${C})`, 'stroke-dasharray': circ, 'stroke-dashoffset': circ * (1 - prevP) });
  d.appendChild(ring);
}

// Het eerstvolgende eetmoment: het eerste dat nog komt (of hooguit een half uur geleden was).
const nextPlanned = () => state.planned.find(m => m.t >= nowH() - 0.5);

/* ---------- scherm Vandaag ---------- */
function updateToday() {
  const eaten = state.meals.reduce((s, m) => s + m.kcal, 0);
  const prot = state.meals.reduce((s, m) => s + m.p, 0);
  const left = Math.max(0, state.goal - eaten), p = Math.min(1, eaten / state.goal);
  drawDial(); requestAnimationFrame(() => requestAnimationFrame(() => ring.setAttribute('stroke-dashoffset', circ * (1 - p)))); prevP = p;
  $('left').textContent = fmt(left); $('eaten').textContent = fmt(eaten); $('goal1').textContent = fmt(state.goal);
  const pg = state.protein;
  const mac = [
    { n: 'Eiwit', v: prot, g: pg, cls: 'eiwit' },
    { n: 'Koolhydraten', v: Math.round(eaten * 0.5 / 4), g: Math.round(state.goal * 0.5 / 4) },
    { n: 'Vet', v: Math.round(eaten * 0.28 / 9), g: Math.round(state.goal * 0.28 / 9) },
  ];
  $('macros').innerHTML = mac.map(m => `<div class="${m.cls || ''}"><div class="n">${m.n}</div><div class="v">${m.v}<span> / ${m.g} g</span></div><div class="bar"><i style="width:${Math.min(100, m.v / m.g * 100)}%"></i></div></div>`).join('');
  const nxt = nextPlanned();
  if (nxt) { $('next-time').textContent = hm(nxt.t); $('next-name').textContent = nxt.name; $('next-hint').textContent = left ? `Mik op ± ${fmt(Math.min(left, nxt.kcal))} kcal en ${myPlan.perMeal} g eiwit` : 'Dagdoel gehaald'; }
  else { $('next-time').textContent = 'Klaar'; $('next-name').textContent = 'Geen eetmomenten meer vandaag'; $('next-hint').textContent = left ? `Nog ${fmt(left)} kcal over` : 'Dagdoel gehaald'; }
  $('log').innerHTML = state.meals.length
    ? [...state.meals].sort((a, b) => a.t - b.t).map(m => `<li><span class="t">${hm(m.t)}</span><span class="w"><b>${m.name}<i class="src">${m.src}</i></b><span>${m.what}</span></span><span class="k">${fmt(m.kcal)}</span></li>`).join('')
    : '<li class="empty">Nog niets gegeten vandaag. Tik op + of op een knop hierboven.</li>';
  $('log-count').textContent = state.meals.length === 1 ? '1 moment' : state.meals.length + ' momenten';
}

/* ---------- quick add + toast ---------- */
let last = null, tt;
function addMeal(m, msg) {
  last = m;
  state.meals.push(m);
  // OPDRACHT 2: zorg dat alles bewaard wordt nadat er eten is toegevoegd.
  saveAll();
  updateToday();
  toast(msg);
}
$('chips').innerHTML = '';
quick.forEach(q => { const b = document.createElement('button'); b.className = 'chip'; b.innerHTML = `${q.name}<span>${q.kcal}</span>`; b.onclick = () => addMeal({ t: nowH(), name: 'Snel toegevoegd', what: q.name, kcal: q.kcal, p: q.p, src: 'Snel' }, `+${q.kcal} kcal toegevoegd`); $('chips').appendChild(b); });
// Een melding onderin. canUndo = false: dan zonder de knop "Ongedaan maken".
function toast(msg, canUndo = true) { $('toast-text').textContent = msg; $('undo').hidden = !canUndo; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), 3500); }
$('undo').onclick = () => {
  if (!last) return;
  state.meals = state.meals.filter(m => m !== last);
  if (last.restore) { state.planned.push(last.restore); state.planned.sort((a, b) => a.t - b.t); }
  last = null;
  // OPDRACHT 3: ook hier bewaren, anders komt weggehaald eten terug na verversen.
  saveAll();
  updateToday();
  toast('Weggehaald', false);
};

/* ---------- navigation ---------- */
function go(name) {
  if (name === 'plan') renderPlanView($('plan-view'), answers);
  if (name === 'profiel') renderProfile();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  document.querySelectorAll('.nav [data-go]').forEach(b => {
    if (b.dataset.go === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('phone').scrollTop = 0; window.scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
const sheet = open => { $('sheet').classList.toggle('show', open); $('scrim').classList.toggle('show', open); };
$('fab').onclick = () => sheet(true); $('scrim').onclick = () => sheet(false);
document.querySelectorAll('[data-scan]').forEach(b => b.onclick = () => { sheet(false); resetScan(); go('scan'); });

/* ---------- scan ---------- */
let scanItems = [];
function resetScan() {
  $('result').hidden = true; $('photo-btns').hidden = false;
  $('photo').innerHTML = `<div class="empty"><b>Maak een foto van je bord</b><span class="muted">De app herkent wat erop ligt en schat de portie.</span></div>`;
  const nxt = nextPlanned();
  $('add-scan').textContent = nxt ? `Toevoegen aan ${nxt.name.toLowerCase()}` : 'Toevoegen';
}
$('take').onclick = () => $('cam').click();
$('cam').onchange = e => { const f = e.target.files[0]; if (f) analyse(URL.createObjectURL(f)); };
$('demo').onclick = () => analyse(null);
// Een getekend voorbeeldbord. De kleuren zijn die van het eten zelf (rijst, broccoli), dus die blijven in elk thema hetzelfde.
function plateSVG() {
  return `<svg class="plate" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="200" cy="180" rx="150" ry="120" fill="#ECE4D8"/><ellipse cx="200" cy="180" rx="118" ry="92" fill="#F6F0E7"/>
    <ellipse cx="150" cy="170" rx="58" ry="40" fill="#F4EEE2" stroke="#E2D9CA"/><g fill="#FFFDF8">${Array.from({length:40},(_,i)=>`<ellipse cx="${112+ (i*37)%76}" cy="${148+(i*23)%44}" rx="5" ry="2.4" transform="rotate(${i*29} ${112+(i*37)%76} ${148+(i*23)%44})"/>`).join('')}</g>
    <path d="M210 140 q40 -18 72 6 q14 22 -8 44 q-34 18 -64 -2 q-16 -24 0 -48z" fill="#C98B4A"/><path d="M222 152 l46 10 M220 168 l52 6 M226 182 l40 2" stroke="#9A6430" stroke-width="5" stroke-linecap="round"/>
    <g fill="#4E8A3A">${[0,1,2,3,4].map(i=>`<circle cx="${170+i*16}" cy="${232+(i%2)*8}" r="13"/>`).join('')}</g>
    <ellipse cx="262" cy="222" rx="22" ry="14" fill="#B7782F"/>
  </svg>`;
}
function analyse(src) {
  $('photo-btns').hidden = true;
  $('photo').innerHTML = (src ? `<img src="${src}" alt="Jouw foto">` : plateSVG()) + `<div class="scanline"></div>`;
  setTimeout(() => {
    $('photo').querySelector('.scanline').remove();
    const pos = [[62, 37], [24, 47], [36, 73], [68, 66]];
    found.forEach((f, i) => { const t = document.createElement('div'); t.className = 'tag'; t.style.left = pos[i][0] + '%'; t.style.top = pos[i][1] + '%'; t.textContent = f.name.split(',')[0]; $('photo').appendChild(t); });
    scanItems = found.map(f => ({ ...f }));
    renderItems(); $('result').hidden = false;
  }, 1400);
}
function renderItems() {
  $('items').innerHTML = scanItems.map((f, i) => `<li>
    <div class="row"><b>${f.name}<span class="conf ${f.conf}">${f.conf === 'hi' ? 'Zeker' : 'Check dit'}</span></b><span>${fmt(f.g * f.per100 / 100)} kcal</span></div>
    <div class="portion"><input type="range" min="0" max="400" step="10" value="${f.g}" data-i="${i}" aria-label="Portie ${f.name}" style="--fill:${f.g / 4}%"><span class="g">${f.g} g</span></div></li>`).join('');
  $('items').querySelectorAll('input').forEach(r => r.oninput = e => { scanItems[e.target.dataset.i].g = +e.target.value; renderItems(); $('items').querySelector(`[data-i="${e.target.dataset.i}"]`).focus(); });
  const tot = scanItems.reduce((s, f) => s + f.g * f.per100 / 100, 0);
  $('scan-total').textContent = fmt(tot) + ' kcal';
}
$('add-scan').onclick = () => {
  const kcal = Math.round(scanItems.reduce((s, f) => s + f.g * f.per100 / 100, 0));
  const p = Math.round(scanItems.reduce((s, f) => s + f.g * f.p100 / 100, 0));
  // Het eetmoment dat nu komt, is hiermee gegeten: haal het uit de planning (Ongedaan maken zet het terug).
  const restore = nextPlanned();
  if (restore) state.planned = state.planned.filter(m => m !== restore);
  const name = restore ? restore.name : 'Foto';
  addMeal({ t: nowH(), name, what: 'Kip, rijst, broccoli, pindasaus', kcal, p, src: 'Foto', restore }, `${name} toegevoegd: ${fmt(kcal)} kcal`);
  go('vandaag');
};
document.querySelectorAll('.seg[aria-label] button').forEach(b => b.onclick = () => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)));

/* ---------- voortgang ---------- */
// Let op: dit scherm laat nog voorbeeldgegevens zien, geen echte metingen.
(function chart() {
  const svg = $('chart');
  const noise = [0.3,-0.2,0.1,0.4,-0.3,0.0,0.2,-0.1,0.3,-0.4,0.1,0.2,-0.2,0.0,0.3,-0.1,0.2,-0.3,0.1,0.4,-0.2,0.0,0.2,-0.1,0.3,-0.2,0.1,0.0];
  const days = noise.map((n, i) => 67.8 + i * (0.6 / 27) + n * 0.6);
  const avg = days.map((_, i) => { const s = days.slice(Math.max(0, i - 6), i + 1); return s.reduce((a, b) => a + b, 0) / s.length; });
  const W = 400, H = 150, min = 67.0, max = 69.2;
  const x = i => 6 + i * ((W - 12) / 27), y = v => H - 10 - ((v - min) / (max - min)) * (H - 24);
  svg.innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--text)" stop-opacity=".16"/><stop offset="1" style="stop-color:var(--text)" stop-opacity="0"/></linearGradient></defs>`;
  const line = avg.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  svg.appendChild(el('path', { d: `${line} L${x(27)} ${H} L${x(0)} ${H}Z`, fill: 'url(#g)' }));
  days.forEach((v, i) => svg.appendChild(el('circle', { cx: x(i), cy: y(v), r: 2.2, fill: 'var(--dim)' })));
  svg.appendChild(el('path', { d: line, fill: 'none', stroke: 'var(--text)', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
  svg.appendChild(el('circle', { cx: x(27), cy: y(avg[27]), r: 4.5, fill: 'var(--lime)' }));
})();
(function heat() {
  const on = [1,1,0,0,1,1,1, 1,1,1,1,0,0,1, 0,1,1,1,1,1,1, 1,1,1,1,1,1,1, 1,1,1,1,1,0,0];
  $('heat').innerHTML = on.map((v, i) => `<i class="${v && i < 33 ? 'on' : ''} ${i === 32 ? 'today' : ''}" style="${i > 32 ? 'opacity:.35' : ''}"></i>`).join('');
})();

/* ---------- profiel ---------- */
// Van de korte waarden in je antwoorden ('zit', 'gym') naar gewone woorden.
const WORDS = {
  goal: { spier: 'Spiermassa opbouwen', gezond: 'Gezond aankomen' },
  why: { sterker: 'Sterker worden', sport: 'Beter in mijn sport', uiterlijk: 'Meer gespierd zijn', energie: 'Fitter en energieker voelen', gezond: 'Gezonder gewicht' },
  sex: { m: 'Man', v: 'Vrouw' },
  work: { zit: 'Vooral zitten', sta: 'Veel staan en lopen', zwaar: 'Zwaar lichamelijk werk' },
  sessions: { 0: 'Niet', 1: '1 tot 2 keer per week', 3: '3 tot 4 keer per week', 5: '5 keer of meer per week' },
  exp: { start: 'Korter dan 1 jaar', mid: '1 tot 3 jaar', pro: 'Langer dan 3 jaar', terug: 'Ik begin opnieuw' },
  place: { gym: 'In de sportschool', thuisgewicht: 'Thuis, met halters of elastieken', thuis: 'Thuis, zonder spullen' },
  pain: { nee: 'Nee', ja: 'Ja' },
  appetite: { makkelijk: 'Makkelijk', gaatwel: 'Gaat wel', lastig: 'Lastig' },
  sport: { 0: 'Nee', 1: '1–2 keer per week', 3: '3 keer of vaker' },
  pref: { machine: 'Machines', vrij: 'Vrije gewichten', any: 'Maakt niet uit' },
  diet: { vega: 'Vegetarisch', vegan: 'Veganistisch', lactose: 'Geen lactose', gluten: 'Geen gluten', noten: 'Geen noten', vis: 'Geen vis', geen: 'Ik eet alles' },
  safety: { zwanger: 'Zwanger of borstvoeding', eetstoornis: 'Een eetstoornis', medisch: 'Een ziekte of medicijnen', geen: 'Geen van deze' },
};
const word = (k, v) => WORDS[k][v] ?? v;
const list = (k, vs) => vs.map(v => word(k, v)).join(', ');
const kv = rows => rows.filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');

function renderProfile() {
  const a = answers, p = myPlan, tr = buildTraining(a);
  $('pf-plan').innerHTML = kv([
    ['Dagdoel', `${fmt(p.kcal)} kcal`],
    ['Eiwit', `${p.protein} g per dag`],
    ['Aankomen', `${dec(p.rate, 2)} kg per week`],
    ['Trainen', `${tr.days} keer per week`],
  ]);
  $('pf-answers').innerHTML = kv([
    ['Doel', word('goal', a.goal)],
    ['Waarom', list('why', a.why)],
    ['Geslacht', word('sex', a.sex)],
    ['Leeftijd', `${a.age} jaar`],
    ['Lengte', `${a.height} cm`],
    ['Gewicht', `${dec(a.weight)} kg`],
    ['Streefgewicht', `${dec(a.target)} kg`],
    ['Je dag', word('work', a.work)],
    ['Krachttraining', WORDS.sessions[a.sessions] ?? `${a.sessions} keer per week`],
    ['Ervaring', word('exp', a.exp)],
    ['Trainingsdagen', `${a.days} per week`],
    ['Waar', word('place', a.place)],
    ['Tijd per training', `${a.time} minuten`],
    ['Pijn of blessure', word('pain', a.pain)],
    ['Opstaan', hm(a.wake)],
    ['Slapen', hm(a.sleep)],
    ['Eten per dag', `${a.meals} keer`],
    ['Veel eten is', word('appetite', a.appetite)],
    ['Andere sport', WORDS.sport[a.sport] ?? `${a.sport} keer per week`],
    a.place === 'gym' && ['Liefst', word('pref', a.pref)],
    ['Eet niet', list('diet', a.diet)],
    ['Gezondheid', list('safety', a.safety)],
  ]);
  renderThemes();
  $('wipe-confirm').hidden = true; $('wipe').hidden = false;
}

// Kleurkeuze: drie knoppen, met een bolletje in de kleuren van dat thema.
function renderThemes() {
  const cur = document.documentElement.dataset.theme;
  $('themes').innerHTML = THEMES.map(t => `<button data-theme-id="${t.id}" aria-pressed="${t.id === cur}"><span class="sw" data-theme="${t.id}"><i></i></span>${t.name}</button>`).join('');
  $('themes').querySelectorAll('button').forEach(b => b.onclick = () => {
    const id = applyTheme(b.dataset.themeId);
    saveTheme(id);
    renderThemes();
  });
}

$('replan').onclick = () => startOnboarding({
  answers, replan: true,
  onDone: a => { setPlan(a); startApp(); toast('Je nieuwe plan staat klaar', false); },
  onCancel: () => go('profiel'),
});

// Gegevens wissen: eerst vragen of je het zeker weet.
$('wipe').onclick = () => { $('wipe').hidden = true; $('wipe-confirm').hidden = false; };
$('wipe-no').onclick = () => { $('wipe-confirm').hidden = true; $('wipe').hidden = false; };
$('wipe-yes').onclick = () => {
  clear();
  // Staat er nog iets? Dan doet clear() nog niets (zie OPDRACHT 4 in storage.js).
  if (load()) { toast('Wissen lukt nog niet: maak eerst OPDRACHT 4 af in js/storage.js.', false); return; }
  location.reload();   // opnieuw opstarten: zonder gegevens kom je bij het beginscherm
};

/* ---------- opstarten ---------- */
// Dit staat onderaan, zodat alles hierboven al klaarstaat.
applyTheme(loadTheme());
const saved = load();
if (saved && saved.answers && saved.plan) {
  answers = saved.answers;
  myPlan = saved.plan;
  // Maaltijden alleen als ze van vandaag zijn; anders begint een nieuwe, lege dag.
  if (saved.date === today()) {
    state.meals = saved.meals || [];
    state.planned = saved.planned || plannedFrom(myPlan);
  } else {
    state.meals = [];
    state.planned = plannedFrom(myPlan);
    saveAll();
  }
  startApp();
} else {
  // De eerste keer: het beginscherm. Had je al gegevens van een oudere versie van de app
  // (geslacht, leeftijd, lengte, gewicht), dan staan die alvast ingevuld.
  const old = (saved && saved.profile) || {};
  const pre = {};
  for (const k of ['sex', 'age', 'height', 'weight']) if (old[k] != null) pre[k] = old[k];
  startOnboarding({ answers: pre, onDone: a => { state.meals = []; setPlan(a); startApp(); } });
}
document.body.classList.remove('loading');

/* ---------- service worker ---------- */
// Meld de service worker aan, zodat de app ook zonder internet werkt.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
