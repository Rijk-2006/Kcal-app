// progress.js
// Het scherm Voortgang: je gewicht invullen, de grafiek, en na twee weken een voorstel om je plan bij te stellen.
// De regel komt uit Iraki e.a. (2019), tabel 1 (zie surplusRange en rateBand in plan.js).
import { surplusRange, rateBand, SRC } from './plan.js';
import { fmt, dec, svgEl as el } from './util.js';

const $ = id => document.getElementById(id);
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

// '2026-12-15' → een dagnummer, zodat je dagen kunt aftrekken. (UTC, dan telt zomertijd niet mee.)
export const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const short = s => { const [, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1]}`; };
const avg = xs => xs.reduce((a, b) => a + b, 0) / xs.length;

// Vergelijkt het gemiddelde van de laatste 7 dagen met dat van de 7 dagen daarvoor.
// Geeft terug hoeveel dagen je al weegt, en (als dat kan) het tempo in kg en in % per week.
export function weekly(weights, today) {
  const t = dayNum(today);
  const ago = w => t - dayNum(w.d);
  const days = weights.length ? Math.max(...weights.map(ago)) : 0;
  const now = weights.filter(w => ago(w) <= 6).map(w => w.kg);
  const prev = weights.filter(w => ago(w) >= 7 && ago(w) <= 13).map(w => w.kg);
  const r = { days, now: now.length ? avg(now) : null, enough: days >= 14 && now.length >= 2 && prev.length >= 2 };
  if (r.enough) { r.kg = r.now - avg(prev); r.pct = r.kg / avg(prev) * 100; }
  return r;
}

// Is er een voorstel? 'up' = meer eten, 'down' = minder eten, null = geen voorstel.
export function proposal(a, p, w) {
  if (!w.enough) return null;
  const [lo, hi] = rateBand(a), [sLo, sHi] = surplusRange(a);
  if (w.pct <= lo && p.surplusPct < sHi) return { dir: 'up', surplus: sHi };
  if (w.pct > hi && p.surplusPct > sLo) return { dir: 'down', surplus: sLo };
  return null;
}

const cite = k => `<a href="${SRC[k].u}" target="_blank" rel="noopener">Iraki e.a. (2019)</a>`;
const pct = x => dec(x * 100, x * 100 % 1 ? 1 : 0) + '%';

// Tekent het scherm. ctx = { state, answers, plan, today, makePlan, onChange(nieuwOverschot) }
export function renderProgress(ctx) {
  const { state, answers: a, plan: p, today } = ctx;
  const ws = [...state.weights].sort((x, y) => dayNum(x.d) - dayNum(y.d));
  const w = weekly(ws, today);
  $('w-empty').hidden = ws.length > 0;
  $('w-stats').hidden = ws.length === 0;
  $('w-list-card').hidden = ws.length === 0;

  if (ws.length) {
    $('w-avg').innerHTML = `${dec(w.now ?? ws.at(-1).kg)}<small>kg</small>`;
    drawChart(ws, today);
    const [lo, hi] = rateBand(a);
    const band = a.exp === 'pro' ? 'ongeveer 0,25%' : '0,25 tot 0,5%';
    let s;
    if (w.days < 14) s = `Nog ${14 - w.days} ${14 - w.days === 1 ? 'dag' : 'dagen'} tot de app je weekgemiddelden kan vergelijken.`;
    else if (!w.enough) s = 'Weeg je minstens 2 keer per week. Dan kan de app je weekgemiddelden vergelijken.';
    else {
      s = `Je kwam de laatste week ${w.kg < 0 ? 'af' : 'aan'}: ${dec(Math.abs(w.kg), 2)} kg (${dec(w.pct, 2)}% van je gewicht). Het advies is ${band} per week.`;
      if (w.pct > lo && w.pct <= hi) s += ' Je zit op schema.';
    }
    $('w-status').textContent = s;
    $('w-why').innerHTML = `Eén weging zegt weinig: je gewicht schommelt van dag tot dag. Daarom vergelijkt de app het gemiddelde van de laatste 7 dagen met dat van de 7 dagen daarvoor. Rustig aankomen geeft meer spier en minder vet: ${band} van je gewicht per week ${cite('iraki')}.`;
  }

  // Voorstel om bij te stellen: hooguit één keer per twee weken (na Akkoord of Zo laten).
  const pr = proposal(a, p, w);
  const rested = !state.checked || dayNum(today) - dayNum(state.checked) >= 14;
  $('w-adjust').hidden = !(pr && rested);
  if (pr && rested) {
    const next = ctx.makePlan(a, pr.surplus);
    $('w-adjust-t').innerHTML = `Je kwam de laatste twee weken ${pr.dir === 'up' ? 'langzamer' : 'sneller'} aan dan het advies (${dec(w.pct, 2)}% per week). Voorstel: je dagdoel van ${fmt(p.kcal)} naar <b>${fmt(next.kcal)} kcal</b>. Dat is ${pct(pr.surplus)} boven je verbruik in plaats van ${pct(p.surplusPct)}, ${pr.dir === 'up' ? 'de bovenkant' : 'de onderkant'} van het advies ${cite('iraki')}.`;
    $('w-yes').onclick = () => { state.checked = today; ctx.onChange(pr.surplus); };
    $('w-no').onclick = () => { state.checked = today; ctx.onChange(null); };
  }

  $('w-list').innerHTML = [...ws].reverse().map(x => `<li><span>${short(x.d)}</span><b>${dec(x.kg)} kg</b><button class="link" data-d="${x.d}" aria-label="Weghalen: ${short(x.d)}, ${dec(x.kg)} kg">Weghalen</button></li>`).join('');
  $('w-list').querySelectorAll('button').forEach(b => b.onclick = () => { state.weights = state.weights.filter(x => x.d !== b.dataset.d); ctx.onChange(undefined); });
}

// De grafiek: een stip per weging en een lijn voor het gemiddelde van de 7 dagen ervoor. Hooguit 8 weken.
function drawChart(ws, today) {
  const t = dayNum(today), from = t - 55;
  const pts = ws.filter(x => dayNum(x.d) >= from);
  const svg = $('w-chart'); svg.innerHTML = '';
  if (!pts.length) return;
  const W = 400, H = 150, kgs = pts.map(x => x.kg);
  const min = Math.min(...kgs) - 0.5, max = Math.max(...kgs) + 0.5;
  const first = dayNum(pts[0].d), span = Math.max(7, t - first);
  const x = d => 30 + (dayNum(d) - first) / span * (W - 40), y = kg => 10 + (1 - (kg - min) / (max - min)) * (H - 30);
  [max - 0.5, min + 0.5].forEach(v => { const tx = el('text', { x: 0, y: y(v) + 4, fill: 'var(--dim)', 'font-size': 11 }); tx.textContent = dec(v); svg.appendChild(tx); });
  const trend = pts.map(p => avg(ws.filter(q => dayNum(q.d) <= dayNum(p.d) && dayNum(q.d) > dayNum(p.d) - 7).map(q => q.kg)));
  if (pts.length > 1) svg.appendChild(el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d)} ${y(trend[i])}`).join(' '), fill: 'none', stroke: 'var(--text)', 'stroke-width': 2 }));
  pts.forEach(p => svg.appendChild(el('circle', { class: 'day', cx: x(p.d), cy: y(p.kg), r: 3, fill: 'var(--dim)' })));
}
