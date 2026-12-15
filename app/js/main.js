// main.js
// Hier komt alles samen: opstarten, de schermen tekenen en reageren op knoppen.
import { state } from './data.js';
import { plan as makePlan, buildTraining, mealNames, SRC, SRC_GROUPS } from './plan.js';
import { load, save, clear } from './storage.js';
import { startOnboarding } from './onboarding.js';
import { renderPlanView } from './planview.js';
import { renderProgress } from './progress.js';
import { rewards, MILESTONES } from './rewards.js';
import { setupFood } from './food.js';
import { setupLog, sessionToday } from './training.js';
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
  const s = date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  return s[0].toUpperCase() + s.slice(1);   // hoofdletter aan het begin
}

/* ---------- je plan en bewaren ---------- */
let answers = null;   // je antwoorden van het beginscherm
let myPlan = null;    // je plan, uitgerekend uit je antwoorden (zie plan.js)
let day = today();    // de dag waar de maaltijden bij horen
let surplus = null;   // een bijgesteld overschot (na Akkoord op Voortgang), anders null

// De eetmomenten van een dag, uit je plan: tijd, naam en ongeveer evenveel kcal per moment.
function plannedFrom(p) {
  const names = mealNames(p.times);
  return p.times.map((t, i) => ({ t: Math.round(t * 4) / 4, name: names[i], kcal: Math.round(p.kcal / p.meals / 10) * 10 }));
}

// Alles in één keer bewaren. 'profile' is een korte samenvatting van je antwoorden.
function saveAll() {
  const profile = { sex: answers.sex, age: answers.age, height: answers.height, weight: answers.weight, target: answers.target };
  save({ date: day, profile, meals: state.meals, planned: state.planned, recent: state.recent, weights: state.weights, surplus, checked: state.checked, logged: state.logged, earned: state.earned, workouts: state.workouts, answers, plan: myPlan });
}

// Nieuwe antwoorden: plan uitrekenen en bewaren. Wat je vandaag al gegeten hebt, blijft staan.
// Een nieuw plan (beginscherm) begint weer met het gewone overschot.
function setPlan(a) {
  answers = a;
  surplus = null; state.checked = null;
  myPlan = makePlan(a);
  day = today();
  state.planned = plannedFrom(myPlan);
  saveAll();
}

function startApp() {
  state.goal = myPlan.kcal;
  state.protein = myPlan.protein;
  $('today-date').textContent = dateText(new Date());
  $('t-plan-today').textContent = (s => s ? `Vandaag: ${s.name}` : 'Vandaag rust in je plan')(sessionToday(buildTraining(answers)));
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
  // Alleen eiwit: koolhydraten en vet weet de app van bijna geen eten (zie UITLEG.md).
  const pg = state.protein;
  $('macros').innerHTML = `<div class="eiwit"><div class="n">Eiwit</div><div class="v">${prot}<span> / ${pg} g</span></div><div class="bar"><i style="width:${Math.min(100, prot / pg * 100)}%"></i></div></div>`;
  const nxt = nextPlanned();
  if (nxt) { $('next-time').textContent = hm(nxt.t); $('next-name').textContent = nxt.name; $('next-hint').textContent = left ? `Mik op ± ${fmt(Math.min(left, nxt.kcal))} kcal en ${myPlan.perMeal} g eiwit` : 'Dagdoel gehaald'; }
  else { $('next-time').textContent = 'Klaar'; $('next-name').textContent = 'Geen eetmomenten meer vandaag'; $('next-hint').textContent = left ? `Nog ${fmt(left)} kcal over` : 'Dagdoel gehaald'; }
  $('log').innerHTML = state.meals.length
    ? [...state.meals].sort((a, b) => a.t - b.t).map(m => `<li><button class="item" data-i="${state.meals.indexOf(m)}" aria-label="${m.what}, ${fmt(m.kcal)} kcal: aanpassen"><span class="t">${hm(m.t)}</span><span class="w"><b>${m.what}</b><span>${m.name}${m.p ? ` · ${dec(m.p, 0)} g eiwit` : ''}</span></span><span class="k">${fmt(m.kcal)}</span></button></li>`).join('')
    : '<li class="empty">Nog niets gegeten vandaag. Tik op + om eten in te voeren.</li>';
  $('log').querySelectorAll('.item').forEach(b => b.onclick = () => openFood(+b.dataset.i));
  renderChips();
  $('log-count').textContent = state.meals.length === 1 ? '1 moment' : state.meals.length + ' momenten';
}

/* ---------- eten toevoegen, aanpassen, weghalen ---------- */
// Het eetmoment waar dit eten bij hoort: het dichtstbijzijnde moment uit je plan.
const momentAt = t => state.planned.reduce((best, m) => Math.abs(m.t - t) < Math.abs(best.t - t) ? m : best, state.planned[0])?.name || 'Eten';

let undoFn = null, tt;
// Een melding onderin. undo = een functie die de actie terugdraait (of null: geen knop).
function toast(msg, undo = null) { undoFn = undo; $('toast-text').textContent = msg; $('undo').hidden = !undo; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), 3500); }
$('undo').onclick = () => { if (!undoFn) return; undoFn(); undoFn = null; saveAll(); updateToday(); toast('Teruggezet'); };

// Onthoud wat je at voor "Snel toevoegen": nieuwste eerst, geen dubbele, hooguit 6.
function remember(m) {
  state.recent = [{ what: m.what, kcal: m.kcal, p: m.p }, ...state.recent.filter(r => r.what.toLowerCase() !== m.what.toLowerCase())].slice(0, 6);
}

function addMeal(m) {
  state.meals.push(m);
  remember(m);
  const extra = markLogged();
  saveAll(); updateToday();
  toast(`+${fmt(m.kcal)} kcal toegevoegd${extra}`, () => { state.meals = state.meals.filter(x => x !== m); });
}

// Vandaag telt als bijgehouden. Geeft de tekst van een nieuwe mijlpaal terug (of '').
function markLogged() {
  if (!state.logged.includes(day)) state.logged.push(day);
  const { nieuw } = rewards(state, answers, today());
  return nieuw.length ? ` · Mijlpaal: ${nieuw.at(-1).t}` : '';
}

// Snel toevoegen: knoppen met wat je eerder zelf invoerde. Nog niets ingevoerd? Dan geen knoppen.
function renderChips() {
  $('chips').innerHTML = state.recent.map((r, i) => `<button class="chip" data-r="${i}">${r.what}<span>${fmt(r.kcal)}</span></button>`).join('');
  $('chips').querySelectorAll('.chip').forEach(b => b.onclick = () => { const r = state.recent[+b.dataset.r], t = nowH(); addMeal({ t, name: momentAt(t), what: r.what, kcal: r.kcal, p: r.p }); });
}

// Het formulier. i = nummer van een bestaande maaltijd (aanpassen), of null (nieuw).
let editing = null;
const num = v => v.trim() === '' ? 0 : parseFloat(v.replace(',', '.'));
function openFood(i = null) {
  editing = i;
  const m = i === null ? { what: '', kcal: '', p: '', t: nowH() } : state.meals[i];
  $('food-h').textContent = i === null ? 'Zelf invoeren' : 'Aanpassen';
  $('f-what').value = m.what; $('f-kcal').value = m.kcal; $('f-p').value = m.p || '';
  $('f-time').value = hm(m.t);
  $('f-edit').hidden = i === null;
  checkFood();
  sheet(false); $('food').classList.add('show'); $('scrim').classList.add('show');
}
function closeFood() { $('food').classList.remove('show'); $('scrim').classList.remove('show'); }
// Mag je bewaren? Naam ingevuld, kcal een getal van 0 tot 5000, eiwit leeg of 0 tot 300.
function checkFood() {
  const kcal = num($('f-kcal').value), p = num($('f-p').value);
  let err = '';
  if ($('f-kcal').value.trim() !== '' && !(kcal >= 0 && kcal <= 5000)) err = 'Vul bij kcal een getal in tussen 0 en 5000.';
  else if (!(p >= 0 && p <= 300)) err = 'Vul bij eiwit een getal in tussen 0 en 300, of laat het leeg.';
  $('f-err').textContent = err; $('f-err').hidden = !err;
  $('f-save').disabled = !!err || $('f-what').value.trim() === '' || $('f-kcal').value.trim() === '';
}
['f-what', 'f-kcal', 'f-p'].forEach(id => $(id).addEventListener('input', checkFood));
$('food-form').onsubmit = e => {
  e.preventDefault();
  checkFood(); if ($('f-save').disabled) return;
  const [h, mi] = ($('f-time').value || hm(nowH())).split(':').map(Number), t = h + mi / 60;
  const m = { t, name: momentAt(t), what: $('f-what').value.trim(), kcal: Math.round(num($('f-kcal').value)), p: Math.round(num($('f-p').value) * 10) / 10 };
  closeFood();
  if (editing === null) return addMeal(m);
  const old = state.meals[editing];
  state.meals[editing] = m; remember(m);
  saveAll(); updateToday();
  toast('Aangepast', () => { state.meals[state.meals.indexOf(m)] = old; });
};
$('f-del').onclick = () => {
  const m = state.meals[editing];
  state.meals = state.meals.filter(x => x !== m);
  closeFood(); saveAll(); updateToday();
  toast('Weggehaald', () => { state.meals.push(m); });
};
$('f-cancel').onclick = closeFood;

/* ---------- navigation ---------- */
function go(name) {
  if (name === 'plan') renderPlanView($('plan-view'), answers, surplus);
  if (name === 'voortgang') showProgress();
  if (name === 'profiel') renderProfile();
  if (name === 'bronnen') renderSources();
  if (name === 'training') setupLog({ tr: buildTraining(answers), today: today(), save: saveAll });
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  document.querySelectorAll('.nav [data-go]').forEach(b => {
    if (b.dataset.go === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('phone').scrollTop = 0; window.scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
const sheet = open => { $('sheet').classList.toggle('show', open); $('scrim').classList.toggle('show', open); };
$('fab').onclick = () => sheet(true);
$('scrim').onclick = () => { sheet(false); closeFood(); };
$('add-own').onclick = () => openFood();
// Zoeken en barcode (food.js). openSearch komt uit setupFood.
const foodApp = { addMeal, openFood, go, nowH, momentAt };
setupFood(foodApp);
$('add-search').onclick = () => { sheet(false); foodApp.openSearch('zoeken'); };
$('add-barcode').onclick = () => { sheet(false); foodApp.openSearch('barcode'); };

/* ---------- voortgang ---------- */
// Mijlpalen en reeks op Voortgang.
function showRewards() {
  const r = rewards(state, answers, today());
  if (r.nieuw.length) saveAll();
  $('rw-total').textContent = r.total;
  $('rw-streak').textContent = r.streak;
  $('rw-list').innerHTML = MILESTONES.map(m => state.earned[m.id]
    ? `<li class="earned"><b>${m.t}</b><span>${state.earned[m.id].split('-').reverse().slice(0, 2).join('-')}</span></li>`
    : `<li><span>${m.t}</span><span>nog niet</span></li>`).join('');
  $('rw-why').innerHTML = `Je reeks telt de dagen achter elkaar waarop je eten of je gewicht invulde. Een dag overslaan is niet erg: je mijlpalen en je totaal blijven staan. In onderzoek laten spelelementen zoals mijlpalen mensen iets meer bewegen; het effect is klein tot middelgroot en na afloop kleiner <a href="${SRC.mazeas.u}" target="_blank" rel="noopener">(Mazeas e.a. 2022)</a>. Daarom houdt de app het rustig: geen meldingen en geen straf.`;
}

function showProgress() {
  showRewards();
  renderProgress({ state, answers, plan: myPlan, today: today(), makePlan,
    // s = nieuw overschot (Akkoord), null = terug naar normaal is hier niet nodig, undefined = alleen opnieuw tekenen
    onChange: s => {
      if (typeof s === 'number') { surplus = s; myPlan = makePlan(answers, s); state.goal = myPlan.kcal; state.planned = plannedFrom(myPlan); toast(`Je nieuwe dagdoel: ${fmt(myPlan.kcal)} kcal`); }
      saveAll(); updateToday(); showProgress();
    } });
}
// Gewicht van vandaag bewaren. Een tweede keer op dezelfde dag vervangt de eerste.
const kgIn = () => parseFloat($('w-kg').value.replace(',', '.'));
$('w-kg').addEventListener('input', () => {
  const v = kgIn(), ok = v >= 30 && v <= 250, empty = $('w-kg').value.trim() === '';
  $('w-err').hidden = ok || empty; $('w-err').textContent = 'Vul een gewicht in tussen 30 en 250 kg.';
  $('w-save').disabled = !ok;
});
$('w-form').onsubmit = e => {
  e.preventDefault(); if ($('w-save').disabled) return;
  const d = today();
  state.weights = [...state.weights.filter(w => w.d !== d), { d, kg: Math.round(kgIn() * 10) / 10 }];
  $('w-kg').value = ''; $('w-save').disabled = true; $('w-kg').blur();
  const extra = markLogged();
  saveAll(); showProgress(); toast(`Gewicht bewaard${extra}`);
};

/* ---------- bronnen ---------- */
// Alle bronnen uit SRC (plan.js), per groep. Object.entries geeft [sleutel, waarde]-paren.
function renderSources() {
  $('sources').innerHTML = Object.entries(SRC_GROUPS).map(([g, title]) => `
    <div class="card"><div class="h">${title}</div><ol class="src-all">${Object.values(SRC).filter(s => s.g === g)
      .map(s => `<li><span class="use">${s.w}</span><span class="ref">${s.t}</span><a href="${s.u}" target="_blank" rel="noopener">Lees de bron</a></li>`).join('')}</ol></div>`).join('');
}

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
  onDone: a => { setPlan(a); startApp(); toast('Je nieuwe plan staat klaar'); },
  onCancel: () => go('profiel'),
});

// Gegevens wissen: eerst vragen of je het zeker weet.
$('wipe').onclick = () => { $('wipe').hidden = true; $('wipe-confirm').hidden = false; };
$('wipe-no').onclick = () => { $('wipe-confirm').hidden = true; $('wipe').hidden = false; };
$('wipe-yes').onclick = () => {
  clear();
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
  // Oudere versies hadden nog geen 'recent', 'weights', 'surplus', 'checked', 'logged', 'earned' of 'workouts'.
  state.recent = saved.recent || [];
  state.weights = saved.weights || [];
  state.checked = saved.checked || null;
  state.logged = saved.logged || [];
  state.earned = saved.earned || {};
  state.workouts = saved.workouts || [];
  surplus = saved.surplus ?? null;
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
