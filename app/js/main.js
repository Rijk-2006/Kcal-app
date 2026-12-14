// main.js
// Hier komt alles samen: de schermen tekenen en reageren op knoppen.
import { profile, state, quick, found } from './data.js';
import { calcPlan } from './plan.js';
import { load, save } from './storage.js';

/* ---------- bewaren ---------- */
// De datum van vandaag, bijvoorbeeld '2026-12-14'.
const today = () => new Date().toISOString().slice(0, 10);

// Bij het opstarten: haal bewaarde gegevens op.
// Je profiel blijft altijd staan; maaltijden alleen als ze van vandaag zijn.
const saved = load();
if (saved) {
  Object.assign(profile, saved.profile);
  if (saved.date === today()) {
    state.meals = saved.meals;
    state.planned = saved.planned;
  }
}

// Alles in één keer bewaren.
function saveAll() {
  save({ date: today(), profile, meals: state.meals, planned: state.planned });
}
const fmt = n => Math.round(n).toLocaleString('nl-NL');
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const $ = id => document.getElementById(id);

/* ---------- plan scherm ---------- */
function renderPlan() {
  const c = calcPlan(profile);
  state.goal = c.goal;
  saveAll();   // je profiel bewaren elke keer dat je iets aanpast
  $('calc').innerHTML = `
    <div><span>Rustverbruik</span><span>${fmt(c.bmr)} kcal</span></div>
    <div><span>Met beweging (x ${profile.act.toLocaleString('nl-NL')})</span><span>${fmt(c.tdee)} kcal</span></div>
    <div><span>Extra om aan te komen</span><span>+${fmt(c.extra)} kcal</span></div>
    <div><span>Eiwit per dag</span><span>${c.protein} g</span></div>
    <div class="total"><span>Dagdoel</span><span>${fmt(c.goal)} kcal</span></div>`;
  document.querySelectorAll('.stepper').forEach(s => {
    const k = s.dataset.k, v = profile[k];
    s.querySelector('output').textContent = k === 'weight' ? v.toLocaleString('nl-NL', { minimumFractionDigits: 1 }) + ' kg' : k === 'height' ? v + ' cm' : v + ' jaar';
  });
  $('pace-v').textContent = profile.pace.toLocaleString('nl-NL', { minimumFractionDigits: 2 }) + ' kg';
  $('pace').style.setProperty('--fill', ((profile.pace - 0.1) / 0.4 * 100) + '%');
  updateToday();
}
document.querySelectorAll('.stepper').forEach(s => {
  const [minus, , plus] = s.children; const k = s.dataset.k, st = parseFloat(s.dataset.step);
  const bump = d => { profile[k] = Math.round((profile[k] + d) * 10) / 10; renderPlan(); };
  minus.onclick = () => bump(-st); plus.onclick = () => bump(st);
});
const pick = (wrap, key, parse) => wrap.querySelectorAll('button').forEach(b => b.onclick = () => {
  wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  profile[key] = parse(b.dataset.v); renderPlan();
});
pick($('sex'), 'sex', v => v); pick($('act'), 'act', parseFloat);
$('pace').oninput = e => { profile.pace = parseFloat(e.target.value); renderPlan(); };

/* ---------- dial ---------- */
const C = 170, R_OUT = 154, R_IN = 112, R_LBL = 136;
const ang = t => (t / 24) * Math.PI * 2 - Math.PI / 2;
const pt = (t, r) => [C + r * Math.cos(ang(t)), C + r * Math.sin(ang(t))];
let ring, circ = 2 * Math.PI * R_IN, prevP = 0;
function drawDial() {
  const d = $('dial'); d.innerHTML = '';
  d.appendChild(el('circle', { cx: C, cy: C, r: R_OUT, fill: 'none', stroke: 'rgba(255,236,214,0.08)', 'stroke-width': 1 }));
  for (let h = 0; h < 24; h++) {
    const major = h % 6 === 0; const [x1, y1] = pt(h, R_OUT - (major ? 5 : 2.5)); const [x2, y2] = pt(h, R_OUT + (major ? 5 : 2.5));
    d.appendChild(el('line', { x1, y1, x2, y2, stroke: major ? 'rgba(255,236,214,0.35)' : 'rgba(255,236,214,0.12)', 'stroke-width': major ? 1.5 : 1 }));
  }
  [[0, '0'], [6, '6'], [12, '12'], [18, '18']].forEach(([h, s]) => { const [x, y] = pt(h, R_LBL); const t = el('text', { x, y, fill: '#5F574D', 'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }); t.textContent = s; d.appendChild(t); });
  const [sx, sy] = pt(0, R_OUT), [ex, ey] = pt(state.now, R_OUT);
  d.appendChild(el('path', { d: `M ${sx} ${sy} A ${R_OUT} ${R_OUT} 0 ${state.now > 12 ? 1 : 0} 1 ${ex} ${ey}`, fill: 'none', stroke: 'rgba(255,236,214,0.28)', 'stroke-width': 2 }));
  const [a1, b1] = pt(state.now, R_OUT - 9), [a2, b2] = pt(state.now, R_OUT + 9);
  d.appendChild(el('line', { x1: a1, y1: b1, x2: a2, y2: b2, stroke: '#F5EEE4', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  state.planned.forEach(m => { const [x, y] = pt(m.t, R_OUT); d.appendChild(el('circle', { cx: x, cy: y, r: 5.5, fill: '#14110E', stroke: '#978D80', 'stroke-width': 1.5, 'stroke-dasharray': '2.5 2.5' })); });
  state.meals.forEach(m => { const [x, y] = pt(m.t, R_OUT); const c = el('circle', { cx: x, cy: y, r: 5.5, fill: '#F5EEE4', stroke: '#14110E', 'stroke-width': 3 }); const ti = el('title'); ti.textContent = `${m.name}, ${fmt(m.kcal)} kcal`; c.appendChild(ti); d.appendChild(c); });
  d.appendChild(el('circle', { cx: C, cy: C, r: R_IN, fill: 'none', stroke: '#28231D', 'stroke-width': 12 }));
  ring = el('circle', { class: 'ring-progress glow', cx: C, cy: C, r: R_IN, fill: 'none', stroke: '#B6EE3C', 'stroke-width': 12, 'stroke-linecap': 'round', transform: `rotate(-90 ${C} ${C})`, 'stroke-dasharray': circ, 'stroke-dashoffset': circ * (1 - prevP) });
  d.appendChild(ring);
}
function updateToday() {
  const eaten = state.meals.reduce((s, m) => s + m.kcal, 0);
  const prot = state.meals.reduce((s, m) => s + m.p, 0);
  const left = Math.max(0, state.goal - eaten), p = Math.min(1, eaten / state.goal);
  drawDial(); requestAnimationFrame(() => requestAnimationFrame(() => ring.setAttribute('stroke-dashoffset', circ * (1 - p)))); prevP = p;
  $('left').textContent = fmt(left); $('eaten').textContent = fmt(eaten); $('goal1').textContent = fmt(state.goal);
  const pg = calcPlan(profile).protein;
  const mac = [
    { n: 'Eiwit', v: prot, g: pg, cls: 'eiwit' },
    { n: 'Koolhydraten', v: Math.round(eaten * 0.5 / 4), g: Math.round(state.goal * 0.5 / 4) },
    { n: 'Vet', v: Math.round(eaten * 0.28 / 9), g: Math.round(state.goal * 0.28 / 9) },
  ];
  $('macros').innerHTML = mac.map(m => `<div class="${m.cls || ''}"><div class="n">${m.n}</div><div class="v">${m.v}<span> / ${m.g} g</span></div><div class="bar"><i style="width:${Math.min(100, m.v / m.g * 100)}%"></i></div></div>`).join('');
  const nxt = state.planned[0];
  if (nxt) { $('next-time').textContent = hm(nxt.t); $('next-name').textContent = nxt.name; $('next-hint').textContent = `Mik op ± ${fmt(Math.min(left, nxt.kcal))} kcal en ${Math.max(0, Math.round((pg - prot) / 2))} g eiwit`; }
  else { $('next-time').textContent = 'Klaar'; $('next-name').textContent = 'Alles gepland is gegeten'; $('next-hint').textContent = left ? `Nog ${fmt(left)} kcal over` : 'Dagdoel gehaald'; }
  $('log').innerHTML = [...state.meals].sort((a, b) => a.t - b.t).map(m => `<li><span class="t">${hm(m.t)}</span><span class="w"><b>${m.name}<i class="src">${m.src}</i></b><span>${m.what}</span></span><span class="k">${fmt(m.kcal)}</span></li>`).join('');
  $('log-count').textContent = state.meals.length + ' momenten';
}
const hm = t => { const h = Math.floor(t), m = Math.round((t - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };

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
quick.forEach(q => { const b = document.createElement('button'); b.className = 'chip'; b.innerHTML = `${q.name}<span>${q.kcal}</span>`; b.onclick = () => addMeal({ t: state.now, name: 'Snel toegevoegd', what: q.name, kcal: q.kcal, p: q.p, src: 'Snel' }, `+${q.kcal} kcal toegevoegd`); $('chips').appendChild(b); });
function toast(msg) { $('toast-text').textContent = msg; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), 3500); }
$('undo').onclick = () => {
  if (!last) return;
  state.meals = state.meals.filter(m => m !== last);
  if (last.restore) state.planned.unshift(last.restore);
  last = null;
  // OPDRACHT 3: ook hier bewaren, anders komt weggehaald eten terug na verversen.
  saveAll(); 
  updateToday();
  toast('Weggehaald');
};

/* ---------- navigation ---------- */
function go(name) {
  if (name === 'profiel') name = 'plan';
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
}
$('take').onclick = () => $('cam').click();
$('cam').onchange = e => { const f = e.target.files[0]; if (f) analyse(URL.createObjectURL(f)); };
$('demo').onclick = () => analyse(null);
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
  const restore = state.planned.shift();
  addMeal({ t: 18.5, name: 'Avondeten', what: 'Kip, rijst, broccoli, pindasaus', kcal, p, src: 'Foto', restore }, `Avondeten toegevoegd: ${fmt(kcal)} kcal`);
  go('vandaag');
};
document.querySelectorAll('.seg[aria-label] button').forEach(b => b.onclick = () => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)));

/* ---------- voortgang ---------- */
(function chart() {
  const svg = $('chart');
  const noise = [0.3,-0.2,0.1,0.4,-0.3,0.0,0.2,-0.1,0.3,-0.4,0.1,0.2,-0.2,0.0,0.3,-0.1,0.2,-0.3,0.1,0.4,-0.2,0.0,0.2,-0.1,0.3,-0.2,0.1,0.0];
  const days = noise.map((n, i) => 67.8 + i * (0.6 / 27) + n * 0.6);
  const avg = days.map((_, i) => { const s = days.slice(Math.max(0, i - 6), i + 1); return s.reduce((a, b) => a + b, 0) / s.length; });
  const W = 400, H = 150, min = 67.0, max = 69.2;
  const x = i => 6 + i * ((W - 12) / 27), y = v => H - 10 - ((v - min) / (max - min)) * (H - 24);
  svg.innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5EEE4" stop-opacity=".16"/><stop offset="1" stop-color="#F5EEE4" stop-opacity="0"/></linearGradient></defs>`;
  const line = avg.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  svg.appendChild(el('path', { d: `${line} L${x(27)} ${H} L${x(0)} ${H}Z`, fill: 'url(#g)' }));
  days.forEach((v, i) => svg.appendChild(el('circle', { cx: x(i), cy: y(v), r: 2.2, fill: '#5F574D' })));
  svg.appendChild(el('path', { d: line, fill: 'none', stroke: '#F5EEE4', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
  svg.appendChild(el('circle', { cx: x(27), cy: y(avg[27]), r: 4.5, fill: '#B6EE3C' }));
})();
(function heat() {
  const on = [1,1,0,0,1,1,1, 1,1,1,1,0,0,1, 0,1,1,1,1,1,1, 1,1,1,1,1,1,1, 1,1,1,1,1,0,0];
  $('heat').innerHTML = on.map((v, i) => `<i class="${v && i < 33 ? 'on' : ''} ${i === 32 ? 'today' : ''}" style="${i > 32 ? 'opacity:.35' : ''}"></i>`).join('');
})();

renderPlan();

/* ---------- service worker ---------- */
// Meld de service worker aan, zodat de app ook zonder internet werkt.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
