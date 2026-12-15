// training.js
// Stappenplan 7: het trainingslogboek. Per oefening je sets (herhalingen en gewicht) en een grafiek.
// Een set staat in state.workouts als { d: '2026-12-15', ex: 'Beenpers', r: 10, kg: 60 }. kg 0 = eigen gewicht.
import { state } from './data.js';
import { WEEK } from './plan.js';
import { dayNum } from './progress.js';
import { dec, svgEl as el } from './util.js';

const $ = id => document.getElementById(id);
const short = d => d.split('-').reverse().slice(0, 2).join('-');       // '2026-12-15' → '15-12'
export const setText = s => `${s.r} × ${s.kg ? dec(s.kg, s.kg % 1 ? 1 : 0) + ' kg' : 'eigen gewicht'}`;

// De training die volgens je plan vandaag is (of undefined op een rustdag).
export const sessionToday = (tr, date = new Date()) => tr.sessions.find(s => s.day === WEEK[(date.getDay() + 6) % 7]);

// ctx = { tr (je trainingsplan), today ('2026-12-15'), save() }
export function setupLog(ctx) {
  const sel = $('t-ex');
  // Alle oefeningen uit je plan, plus oefeningen die je eerder bijhield (als je plan intussen veranderde).
  const fromPlan = ctx.tr.sessions.flatMap(s => s.ex);
  const all = [...new Set([...fromPlan, ...state.workouts.map(w => w.ex)])];
  const keep = sel.value;
  sel.innerHTML = all.map(e => `<option>${e}</option>`).join('');
  sel.value = all.includes(keep) ? keep : (sessionToday(ctx.tr)?.ex[0] ?? all[0]);
  sel.onchange = () => show(ctx);

  $('t-form').onsubmit = e => {
    e.preventDefault();
    const r = Number($('t-reps').value), kgTxt = $('t-kg').value.trim().replace(',', '.');
    const kg = kgTxt === '' ? 0 : Number(kgTxt);
    const ok = Number.isInteger(r) && r >= 1 && r <= 100 && kg >= 0 && kg <= 500;
    $('t-err').hidden = ok;
    $('t-err').textContent = 'Vul herhalingen in (1 tot 100) en een gewicht van 0 tot 500 kg. Train je met je eigen gewicht? Vul 0 in of laat het leeg.';
    if (!ok) return;
    state.workouts.push({ d: ctx.today, ex: sel.value, r, kg });
    $('t-reps').value = '';            // het gewicht laten we staan: de volgende set is vaak even zwaar
    ctx.save(); show(ctx);
  };
  show(ctx);
}

function show(ctx) {
  const ex = $('t-ex').value, t = ctx.today;
  const mine = state.workouts.filter(w => w.ex === ex);
  $('t-empty').hidden = mine.length > 0;
  $('t-card').hidden = mine.length === 0;

  // Vorige keer: de laatste dag vóór vandaag met deze oefening.
  const before = mine.filter(w => w.d < t), last = before.at(-1)?.d;
  $('t-last').textContent = last ? `Vorige keer (${short(last)}): ${before.filter(w => w.d === last).map(setText).join(', ')}` : '';

  // Vandaag, met een knop Weghalen per set.
  const todays = state.workouts.map((w, i) => ({ ...w, i })).filter(w => w.ex === ex && w.d === t);
  $('t-today').innerHTML = todays.map((w, n) => `<li><span>Set ${n + 1}</span><b>${setText(w)}</b><button class="link" data-i="${w.i}" aria-label="Weghalen: ${setText(w)}">Weghalen</button></li>`).join('');
  $('t-today').querySelectorAll('button').forEach(b => b.onclick = () => { state.workouts.splice(+b.dataset.i, 1); ctx.save(); show(ctx); });

  drawLog(mine, t);
  $('t-why').textContent = 'Elke stip is je zwaarste set van die dag (bij oefeningen met je eigen gewicht: de meeste herhalingen). Gaat de lijn omhoog, dan word je sterker. Boven de invulvakken zie je wat je vorige keer deed, zodat je weet waar je begint.';
}

// De grafiek: per dag je zwaarste set, de laatste 8 weken. Zonder gewicht (alles 0 kg) tellen de herhalingen.
function drawLog(sets, today) {
  const svg = $('t-chart'); svg.innerHTML = '';
  const t = dayNum(today), useKg = sets.some(w => w.kg > 0);
  const byDay = {};
  for (const w of sets) if (dayNum(w.d) > t - 56) byDay[w.d] = Math.max(byDay[w.d] ?? 0, useKg ? w.kg : w.r);
  const pts = Object.entries(byDay).sort(([a], [b]) => a < b ? -1 : 1);
  if (!pts.length) return;
  const W = 400, H = 150, vals = pts.map(p => p[1]);
  const min = Math.min(...vals) * 0.9, max = Math.max(...vals) * 1.1 || 1;
  const first = dayNum(pts[0][0]), span = Math.max(7, t - first);
  const x = d => 44 + (dayNum(d) - first) / span * (W - 54), y = v => 10 + (1 - (v - min) / (max - min || 1)) * (H - 30);
  const unit = useKg ? ' kg' : 'x';
  [Math.max(...vals), Math.min(...vals)].forEach(v => { const tx = el('text', { x: 0, y: y(v) + 4, fill: 'var(--dim)', 'font-size': 11 }); tx.textContent = dec(v, v % 1 ? 1 : 0) + unit; svg.appendChild(tx); });
  if (pts.length > 1) svg.appendChild(el('path', { d: pts.map(([d, v], i) => `${i ? 'L' : 'M'}${x(d)} ${y(v)}`).join(' '), fill: 'none', stroke: 'var(--soft)', 'stroke-width': 2 }));
  pts.forEach(([d, v]) => svg.appendChild(el('circle', { cx: x(d), cy: y(v), r: 4, fill: 'var(--text)' })));
}
