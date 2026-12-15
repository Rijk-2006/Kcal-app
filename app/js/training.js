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

// Stappenplan 9: oefeningen die je vaak overslaat. We kijken naar de dagen waarop je trainde.
// Stond een oefening die dag in je plan en deed je hem niet, dan telt dat als overgeslagen.
// Van de laatste 3 keer dat hij in je plan stond 2 keer of vaker overgeslagen: dan komt hij onderaan.
export function skipped(tr, workouts) {
  const seen = {}, miss = {};
  const days = [...new Set(workouts.map(w => w.d))].sort().reverse();   // nieuwste dag eerst
  for (const d of days) {
    const [y, m, dd] = d.split('-').map(Number);
    const s = sessionToday(tr, new Date(y, m - 1, dd));
    if (!s) continue;                    // op die dag stond niets in je plan
    for (const ex of s.ex) {
      if ((seen[ex] ??= 0) >= 3) continue;
      seen[ex]++;
      if (!workouts.some(w => w.d === d && w.ex === ex)) miss[ex] = (miss[ex] ?? 0) + 1;
    }
  }
  return Object.keys(miss).filter(ex => miss[ex] >= 2);
}

// ctx = { tr (je trainingsplan), today ('2026-12-15'), save() }
export function setupLog(ctx) {
  const sel = $('t-ex');
  // Alle oefeningen uit je plan, plus oefeningen die je eerder bijhield (als je plan intussen veranderde).
  // Volgorde: eerst de training van vandaag, dan de rest. Wat je vaak overslaat, staat onderaan.
  const fromPlan = ctx.tr.sessions.flatMap(s => s.ex), todayEx = sessionToday(ctx.tr)?.ex ?? [];
  const skip = skipped(ctx.tr, state.workouts);
  const list = [...new Set([...todayEx, ...fromPlan, ...state.workouts.map(w => w.ex)])];
  const all = [...list.filter(e => !skip.includes(e)), ...list.filter(e => skip.includes(e))];
  const keep = sel.value;
  sel.innerHTML = all.map(e => `<option>${e}</option>`).join('');
  sel.value = all.includes(keep) ? keep : all[0];
  $('t-skip').hidden = !skip.length;
  $('t-skip').textContent = `Je slaat ${skip.join(' en ')} vaak over, dus die staat onderaan. Past een oefening niet bij je? Kies je eigen oefeningen via Profiel → Plan opnieuw maken → Zelf samenstellen.`;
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
  const prev = before.filter(w => w.d === last);
  $('t-last').textContent = last ? `Vorige keer (${short(last)}): ${prev.map(setText).join(', ')}` : '';

  // Meegroeien: haalde je vorige keer bij alle sets het hoogste aantal herhalingen uit je plan, dan mag het zwaarder.
  const top = parseInt(ctx.tr.reps.split('–')[1], 10);
  const up = prev.length > 0 && prev.every(w => w.r >= top);
  $('t-up').hidden = !up;
  $('t-up').innerHTML = !up ? '' : `<b>Tijd om zwaarder te gaan.</b> Vorige keer haalde je bij alle sets ${top} herhalingen, het hoogste aantal uit je plan. ` +
    (prev.some(w => w.kg > 0) ? 'Maak het vandaag iets zwaarder.' : 'Kies vandaag een moeilijkere variant, of neem iets zwaars mee, zoals een rugzak.');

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
