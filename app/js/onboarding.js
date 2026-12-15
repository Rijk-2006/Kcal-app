// onboarding.js
// Het beginscherm: de vragen die je de eerste keer beantwoordt, en daarna je plan.
// Alles komt uit onboarding-test.html, alleen nu als onderdeel van de echte app.
//
// Gebruik (in main.js):
//   startOnboarding({ answers, replan, onDone, onCancel })
//     answers  = antwoorden die al ingevuld moeten staan (bij "Plan opnieuw maken")
//     replan   = true als je al een plan hebt (dan kun je ook terug naar de app)
//     onDone   = functie die je antwoorden krijgt als je op "Start mijn eerste dag" tikt
//     onCancel = functie voor de knop "Terug naar de app"
import { renderPlanView, drawProj } from './planview.js';
import { hm, svgEl } from './util.js';

/* ---------- antwoorden ---------- */
// Zo staan de antwoorden als je nog niets hebt ingevuld. null = nog niet gekozen.
export const NEW_ANSWERS = { appetite: null, sport: null, pref: null, days: null, place: null, time: null, pain: null, why: [], target: 74, meals: 3, goal: null, sex: null, age: 20, height: 180, weight: 68, work: null, sessions: null, exp: null, wake: 7.5, sleep: 23.5, diet: [], safety: [], own: null, ownDays: [] };
// A = de antwoorden van nu. Alle knoppen hieronder schrijven hierin.
const A = { ...NEW_ANSWERS };

const ob = document.getElementById('ob');
const $ = s => ob.querySelector(s);
let steps = [], cur = 0, QUESTIONS = 0, ready = false, callbacks = {};

/* ---------- starten ---------- */
export function startOnboarding({ answers = {}, replan = false, onDone, onCancel } = {}) {
  if (!ready) { setup(); ready = true; }
  callbacks = { onDone, onCancel };
  // Begin met lege antwoorden en zet daar de bekende antwoorden overheen.
  // Lijstjes (why, diet, safety) kopiëren we, zodat we de bewaarde versie niet per ongeluk aanpassen.
  Object.assign(A, NEW_ANSWERS, answers);
  for (const k of ['why', 'diet', 'safety']) A[k] = [...(A[k] || [])];
  A.ownDays = (A.ownDays || []).map(d => [...d]);
  // Oude antwoorden (van voor stappenplan 6) hebben nog geen eigen schema: die hadden het schema van de app.
  if (replan && !A.own) A.own = 'nee';
  $('#ob-cancel').hidden = !replan;
  $('#start').textContent = replan ? 'Bewaar mijn nieuwe plan' : 'Start mijn eerste dag';
  syncUI();
  document.body.classList.add('in-ob');
  ob.hidden = false;
  show(0);
}

function close() {
  ob.hidden = true;
  document.body.classList.remove('in-ob');
}

/* ---------- stappen ---------- */
function show(i, dir = 1) {
  steps[cur].classList.remove('on', 'back-anim');
  cur = i;
  const s = steps[cur];
  s.classList.toggle('back-anim', dir < 0);
  s.classList.add('on');
  const isQ = cur > 0 && cur < steps.length - 1;
  $('#bar').hidden = cur === 0;
  $('#prog-t').textContent = isQ ? `Vraag ${cur} van ${QUESTIONS}` : 'Klaar';
  const done = Math.min(1, (cur - 1 + (isQ ? 0 : 1)) / QUESTIONS);
  $('#prog-arc').setAttribute('stroke-dashoffset', 69.1 * (1 - Math.max(0, done)));
  if (s.dataset.step === 'leefstijl') $('#pref-wrap').hidden = A.place !== 'gym';
  if (s.dataset.step === 'plan') renderPlanView($('#ob-plan'), A);
  window.scrollTo(0, 0); ob.scrollTop = 0;
  check();
}

/* ---------- mag je door? ---------- */
function check() {
  const s = steps[cur].dataset.step;
  if (s === 'trainplan') ownDays();
  if (s === 'streef') drawProj(A, $('#proj'), $('#proj-t'));
  const ok = {
    doel: !!A.goal, reden: A.why.length > 0, streef: A.target !== null && A.target > A.weight, jij: !!A.sex && A.age !== null && A.height !== null && A.weight !== null, dag: !!A.work, training: A.sessions !== null && !!A.exp,
    trainplan: !!A.days && !!A.place && !!A.time && !!A.pain && !!A.own && (A.own !== 'zelf' || [...Array(A.days)].every((_, i) => A.ownDays[i]?.length > 0)), leefstijl: !!A.appetite && A.sport !== null && (A.place !== 'gym' || !!A.pref), ritme: A.meals !== null && A.sleep - A.wake >= 10, wensen: A.diet.length > 0, check: A.safety.length > 0,
  }[s];
  const btn = steps[cur].querySelector('[data-next]');
  if (btn) btn.disabled = ok === false;
}

/* ---------- zelf samenstellen: per trainingsdag je oefeningen kiezen ---------- */
// De sleutels (knie, duwH, ...) zijn de bewegingspatronen uit plan.js. In je plan komt de oefening die bij jouw plek past.
const MOVES = { knie: 'Squat of beenpers', heup: 'Deadlift of hip thrust', been1: 'Lunge of split squat', duwH: 'Bankdrukken of push-up', duwV: 'Schouderpers', trekH: 'Roeien', trekV: 'Lat pulldown of optrekken', romp: 'Plank' };
function ownDays() {
  const box = $('#own-days');
  box.hidden = A.own !== 'zelf' || !A.days;
  if (box.hidden) return;
  box.innerHTML = [...Array(A.days)].map((_, i) => `<p class="label">Dag ${i + 1}</p><div class="chips" data-day="${i}">${Object.entries(MOVES).map(([k, t]) => `<button class="opt small" data-v="${k}" aria-pressed="${!!A.ownDays[i]?.includes(k)}"><span><b>${t}</b></span></button>`).join('')}</div>`).join('');
  box.querySelectorAll('[data-day] .opt').forEach(b => b.onclick = () => {
    const i = +b.parentElement.dataset.day, d = A.ownDays[i] ||= [], k = b.dataset.v;
    A.ownDays[i] = d.includes(k) ? d.filter(x => x !== k) : [...d, k];
    check();
  });
}

/* ---------- vriendelijke meldingen ---------- */
// Wat de app zegt als een getal buiten de grenzen valt: kort, met de reden erbij.
function message(k, v, min, max, unit) {
  if (isNaN(v)) return 'Vul een getal in, bijvoorbeeld ' + { age: '20', height: '180', weight: '68,5', target: '74' }[k] + '.';
  const low = v < min;
  const texts = {
    age: low
      ? 'Deze app is voor volwassenen, want jongeren groeien nog. Je huisarts of een diëtist helpt je graag verder.'
      : 'Boven de 80 is de formule minder betrouwbaar. Je huisarts kan je beter advies geven.',
    height: low
      ? 'Zo kort kan de formule niet goed rekenen. Klopt het getal? Vul je lengte in centimeters in.'
      : 'Zo lang kan de formule niet goed rekenen. Klopt het getal? Vul je lengte in centimeters in.',
    weight: low
      ? 'Onder de 40 kg is een app niet genoeg. Een huisarts of diëtist helpt je veilig aankomen.'
      : 'Boven de 160 kg is de formule minder betrouwbaar. Een diëtist kan je beter helpen.',
    meals: low
      ? 'Vul minstens 1 in. Een schatting is goed.'
      : 'Meer dan 10 keer is veel. Klopt het getal?',
    target: low
      ? 'Je streefgewicht moet hoger zijn dan 40 kg.'
      : 'Kies een streefgewicht onder de 200 kg.',
  };
  return texts[k] || `Vul een getal in tussen ${min} en ${max} ${unit}.`;
}

function safetyNotice() {
  const s = A.safety.filter(v => v !== 'geen');
  $('#notice').hidden = s.length === 0;
  $('#notice-t').innerHTML = s.includes('eetstoornis')
    ? 'Kcal tellen kan een eetstoornis versterken. Praat erover met je huisarts. Anoniem chatten met lotgenoten en hulpverleners kan via <a href="https://www.proud2bme.nl" target="_blank" rel="noopener">proud2bme.nl</a>.'
    : 'Zij kunnen een plan maken dat rekening houdt met jouw situatie. Je kunt de app daarna gewoon gebruiken.';
  $('[data-step="check"] [data-next]').textContent = s.length ? 'Ik begrijp het, maak mijn plan' : 'Maak mijn plan';
}

// Elke stepper (− getal +) krijgt een functie die het getal opnieuw tekent. Die bewaren we hier.
const redraw = [];

/* ---------- knoppen zetten zoals de antwoorden zijn ---------- */
// Nodig bij "Plan opnieuw maken": dan staan je oude antwoorden al aangevinkt.
function syncUI() {
  ob.querySelectorAll('[data-single]').forEach(g => {
    const v = A[g.dataset.single];
    let found = false;
    g.querySelectorAll('.opt').forEach(b => { const on = v !== null && String(v) === b.dataset.v; found ||= on; b.setAttribute('aria-pressed', on); });
    // Een getal dat niet bij de knoppen staat (bijvoorbeeld 10 minuten), komt in "Of typ zelf".
    const own = g.dataset.own && g.nextElementSibling;
    if (own) {
      own.querySelector('input').value = v !== null && !found ? v : '';
      own.classList.remove('bad'); own.querySelector('.err').hidden = true;
    }
  });
  ob.querySelectorAll('[data-multi]').forEach(g => g.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', A[g.dataset.multi].includes(b.dataset.v))));
  ob.querySelectorAll('.num').forEach(r => { r.classList.remove('bad'); const e = r.querySelector('.err'); if (e) e.hidden = true; });
  redraw.forEach(f => f());
  $('#pain-note').hidden = A.pain !== 'ja';
  safetyNotice();
}

/* ---------- eenmalig: alle knoppen laten werken ---------- */
function setup() {
  steps = [...ob.querySelectorAll('.step')];
  QUESTIONS = steps.length - 2; // zonder welkom en plan
  ob.querySelectorAll('[data-next]').forEach(b => b.onclick = () => show(cur + 1));
  $('#back').onclick = () => show(Math.max(0, cur - 1), -1);
  $('#ob-cancel').onclick = () => { close(); callbacks.onCancel?.(); };
  $('#start').onclick = () => {
    const answers = JSON.parse(JSON.stringify(A));   // een losse kopie van je antwoorden
    close();
    callbacks.onDone?.(answers);
  };

  /* keuzes */
  ob.querySelectorAll('[data-single]').forEach(g => g.querySelectorAll('.opt').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      g.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b));
      const key = g.dataset.single; const v = b.dataset.v;
      A[key] = ['sessions', 'meals', 'days', 'time', 'sport'].includes(key) ? +v : v;
      if (key === 'pain') $('#pain-note').hidden = v !== 'ja';
      check();
    };
  }));
  // Zelf een getal invullen (bijvoorbeeld 10 minuten), naast de vaste keuzes.
  ob.querySelectorAll('[data-own]').forEach(g => {
    const [min, max, unit] = g.dataset.own.split(','), key = g.dataset.single;
    const row = document.createElement('div');
    row.className = 'num own';
    row.innerHTML = `<span class="k">Of typ zelf</span><div class="own-box"><label class="field"><input inputmode="numeric" enterkeyhint="done" placeholder="${min}–${max}" aria-label="Zelf invullen in ${unit}"><small>${unit}</small></label></div><p class="err" hidden></p>`;
    g.after(row);
    const input = row.querySelector('input'), err = row.querySelector('.err');
    input.addEventListener('input', () => {
      const v = parseInt(input.value, 10), ok = v >= +min && v <= +max;
      g.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', ok && +b.dataset.v === v));
      A[key] = ok ? v : null;
      row.classList.toggle('bad', input.value !== '' && !ok);
      err.hidden = input.value === '' || ok;
      err.textContent = `Vul een getal in tussen ${min} en ${max} ${unit}.`;
      check();
    });
    // Kies je toch een knop, dan maken we het invulvak leeg.
    g.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => { input.value = ''; row.classList.remove('bad'); err.hidden = true; }));
  });
  ob.querySelectorAll('[data-multi]').forEach(g => {
    const key = g.dataset.multi, none = g.dataset.none;
    g.querySelectorAll('.opt').forEach(b => {
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        if (none && b.dataset.v === none) g.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', 'false'));
        else if (none) g.querySelector(`[data-v="${none}"]`).setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on);
        A[key] = [...g.querySelectorAll('.opt[aria-pressed="true"]')].map(x => x.dataset.v);
        if (key === 'safety') safetyNotice();
        check();
      };
    });
  });

  /* steppers */
  // Getallen kun je met - en + aanpassen, of zelf intypen (tik op het getal).
  ob.querySelectorAll('.stepper').forEach(s => {
    const k = s.dataset.k, st = +s.dataset.step, min = +s.dataset.min, max = +s.dataset.max, unit = s.dataset.unit;
    const isTime = unit === 'time';
    const decimals = st < 1 && !isTime ? 1 : 0;
    const [minus, out, plus] = s.children;
    const row = s.closest('.num');
    let input = null;
    if (!isTime) {
      const field = document.createElement('label');
      field.className = 'field';
      field.innerHTML = `<input inputmode="${decimals ? 'decimal' : 'numeric'}" enterkeyhint="done" aria-label="${row.querySelector('.k').textContent} in ${unit}"><small>${unit}</small>`;
      out.replaceWith(field);
      input = field.querySelector('input');
      const err = document.createElement('p'); err.className = 'err'; err.hidden = true; row.appendChild(err);
      const commit = () => {
        const v = parseFloat(input.value.replace(',', '.'));
        if (isNaN(v) || v < min || v > max) {
          row.classList.add('bad'); err.hidden = false;
          err.textContent = message(k, v, min, max, unit);
          A[k] = null;
        } else {
          row.classList.remove('bad'); err.hidden = true;
          A[k] = Math.round(v * 10 ** decimals) / 10 ** decimals;
        }
        check();
      };
      input.addEventListener('input', commit);
      input.addEventListener('blur', () => { if (A[k] !== null) draw(); });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
      input.addEventListener('focus', () => input.select());
    }
    const draw = () => {
      if (isTime) out.textContent = hm(A[k]);
      else input.value = A[k] === null ? '' : A[k].toLocaleString('nl-NL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    };
    redraw.push(draw);
    let timer;
    const bump = d => {
      const base = A[k] === null ? (min + max) / 2 : A[k];
      A[k] = Math.min(max, Math.max(min, Math.round((base + d) * 100) / 100));
      row.classList.remove('bad'); const e = row.querySelector('.err'); if (e) e.hidden = true;
      draw(); check();
    };
    const hold = d => { bump(d); timer = setTimeout(function rep() { bump(d); timer = setTimeout(rep, 70); }, 380); };
    [[minus, -st], [plus, st]].forEach(([b, d]) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); hold(d); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => clearTimeout(timer)));
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bump(d); } });
    });
  });

  /* welkom-animatie */
  const g = $('#welcome-dots');
  [8, 12.5, 16, 19.5].forEach((t, i) => {
    const a = (t / 24) * Math.PI * 2 - Math.PI / 2;
    g.appendChild(svgEl('circle', { cx: 150 + 138 * Math.cos(a), cy: 150 + 138 * Math.sin(a), r: 6.5, fill: 'var(--text)', class: 'pop', style: `animation-delay:${900 + i * 160}ms` }));
  });
}
