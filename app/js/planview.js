// planview.js
// Laat je plan zien: de dagklok, je 3 belangrijkste punten, wat het voor jou betekent,
// je trainingsplan, de getallen met "Waarom?" en de bronnen.
// Wordt gebruikt aan het eind van het beginscherm én op het tabblad Plan.
// De teksten en regels komen letterlijk uit onboarding-test.html.
import { SRC, buildTraining, plan, weeksTo, mealNames, BALANS, WEEK } from './plan.js';
import { fmt, dec, hm, svgEl } from './util.js';

// Bronnen worden genummerd in de volgorde waarin ze in jouw plan voorkomen.
let CITED = [];
const cite = k => { if (!CITED.includes(k)) CITED.push(k); return `<a href="${SRC[k].u}" target="_blank" rel="noopener">[${CITED.indexOf(k) + 1}]</a>`; };

/* ---------- vooruitblik naar streefgewicht ---------- */
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export const inWeeks = w => { const d = new Date(); d.setDate(d.getDate() + Math.round(w * 7)); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
// Tekent de lijn van nu naar je streefgewicht in 'svg' en zet de uitleg in 'txt'.
export function drawProj(A, svg, txt, rFast = 0.005, rSlow = 0.0025, rMid = null) {
  if (A.target === null || A.weight === null || A.target <= A.weight) {
    svg.innerHTML = ''; txt.innerHTML = A.target !== null && A.weight !== null && A.target <= A.weight ? 'Je streefgewicht moet hoger zijn dan je huidige gewicht.' : ''; return;
  }
  const wf = weeksTo(A.weight, A.target, rFast), ws = weeksTo(A.weight, A.target, rSlow);
  const W = 320, H = 150, L = 34, R = 10, T = 14, B = 26;
  const x = w => L + (w / ws) * (W - L - R), y = kg => T + (1 - (kg - A.weight) / (A.target - A.weight)) * (H - T - B);
  const pts = r => { const end = weeksTo(A.weight, A.target, r); return Array.from({ length: 25 }, (_, i) => { const w = end * i / 24; return [x(w).toFixed(1), y(A.weight * Math.pow(1 + r, w)).toFixed(1)]; }); };
  const path = ps => ps.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const fp = pts(rFast), sp = pts(rSlow);
  const line = r => ({ d: path(pts(r)) });
  const f = { d: path(fp) }, s = { d: path(sp) };
  const band = path([...fp, [x(ws).toFixed(1), y(A.target).toFixed(1)], ...sp.slice().reverse()]) + ' Z';
  let ticks = '';
  const months = Math.ceil(ws / 4.35);
  const stepM = months > 12 ? 3 : months > 6 ? 2 : 1;
  for (let m = 0; m <= months; m += stepM) { const w = m * 4.35; if (w > ws) break; const d = new Date(); d.setMonth(d.getMonth() + m); ticks += `<text x="${x(w)}" y="${H - 8}" style="fill:var(--dim)" font-size="10" font-weight="600" text-anchor="middle">${m === 0 ? 'nu' : MONTHS[d.getMonth()]}</text>`; }
  svg.innerHTML = `
    <line x1="${L}" x2="${W - R}" y1="${y(A.target)}" y2="${y(A.target)}" style="stroke:color-mix(in srgb, var(--text) 18%, transparent)" stroke-dasharray="3 4"/>
    <text x="${L - 6}" y="${y(A.target) + 4}" style="fill:var(--soft)" font-size="10.5" font-weight="700" text-anchor="end">${dec(A.target, A.target % 1 ? 1 : 0)}</text>
    <text x="${L - 6}" y="${y(A.weight) + 4}" style="fill:var(--dim)" font-size="10.5" font-weight="600" text-anchor="end">${dec(A.weight, A.weight % 1 ? 1 : 0)}</text>
    <path d="${band}" style="fill:color-mix(in srgb, var(--lime) 12%, transparent)"/>
    <path d="${f.d}" fill="none" style="stroke:color-mix(in srgb, var(--lime) 45%, transparent)" stroke-width="1.5"/>
    <path d="${s.d}" fill="none" style="stroke:color-mix(in srgb, var(--lime) 45%, transparent)" stroke-width="1.5"/>
    ${rMid ? `<path d="${line(rMid).d}" fill="none" style="stroke:var(--lime)" stroke-width="2.5" stroke-linecap="round"/>` : ''}
    <circle cx="${x(0)}" cy="${y(A.weight)}" r="4.5" style="fill:var(--text)"/>
    ${ticks}`;
  txt.innerHTML = rMid
    ? `Bij jouw tempo ben je rond <b>${inWeeks(weeksTo(A.weight, A.target, rMid))}</b> op ${dec(A.target, A.target % 1 ? 1 : 0)} kg. Het kan sneller of langzamer gaan: ieder lichaam is anders.`
    : `Als je het plan volgt, ben je ergens tussen <b>${inWeeks(wf)}</b> en <b>${inWeeks(ws)}</b> op ${dec(A.target, A.target % 1 ? 1 : 0)} kg. Hoe snel precies, hangt af van je training; dat vragen we zo.`;
}

const IC = {
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9h2v6H6zM16 9h2v6h-2zM8 12h8M3 10.5v3M21 10.5v3"/></svg>',
  chair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 4v8h10M7 12v8M17 12v8M7 16h10"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="13" cy="4.5" r="2"/><path d="M11 21l2-6 3 3v4M13 15l-1-6-3 2-2 4M12 9l4 2"/></svg>',
  plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
  slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17l5-5 4 3 7-8"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
};

/* ---------- trainingsplan ---------- */
// Hoe het schema heet, in gewone woorden.
const SPLIT_TXT = { heel: 'Je hele lichaam per training', bovenonder: 'Om en om boven- en onderlichaam', ppl: 'Push, pull en benen', ul: 'Upper/lower: boven- en onderlichaam', fb: 'Full body: je hele lichaam per training', zelf: 'Je eigen schema' };
function renderTraining(q, tr) {
  const placeTxt = { gym: 'in de sportschool', thuisgewicht: 'thuis met halters of elastieken', thuis: 'thuis zonder spullen' }[tr.place];
  const splitTxt = SPLIT_TXT[tr.split].toLowerCase();
  const why = [
    tr.own ? `Je houdt je eigen schema aan. De app telt hoe vaak elke grote spiergroep per week aan bod komt; de WHO en de ACSM raden minstens 2 keer aan ${cite('who')} ${cite('acsm26')}.` : `Elke grote spiergroep krijgt minstens 2 keer per week werk, zoals de WHO en de ACSM aanraden ${cite('who')} ${cite('acsm26')}.`,
    tr.own ? '' : tr.split === 'heel' ? `Met ${tr.days} dagen werkt een training voor je hele lichaam het best ${cite('acsm')}.` : `Met ${tr.days} dagen kun je boven- en onderlichaam afwisselen; elke spiergroep komt dan nog steeds 2 keer per week aan bod ${cite('acsm26')}.`,
    tr.beginner ? `Je begint met 2 sets per oefening; voor beginners geeft dat al bijna evenveel resultaat als meer sets ${cite('acsm')}.` : `Met ${tr.sets} sets per oefening kom je rond de 10 sets per spiergroep per week, het advies voor spiergroei ${cite('acsm26')}.`,
    `Lichte en zware gewichten werken allebei voor spiergroei, zolang je genoeg moeite doet ${cite('acsm26')}. ${tr.easy ? 'Daarom kiezen we gewichten waarmee je ' + tr.reps + ' keer kunt: makkelijker om de techniek te leren en vriendelijker voor je gewrichten.' : ''}`,
    tr.place !== 'gym' ? `Thuis trainen met je eigen gewicht of elastieken werkt ook goed ${cite('acsm26')}.` : '',
    tr.older ? `Vanaf 65 raadt de WHO ook balansoefeningen aan, minstens 3 dagen per week ${cite('who')}. Tot het uiterste gaan levert op deze leeftijd niets extra op; snel opstaan uit een stoel traint de kracht die je dagelijks nodig hebt ${cite('nsca')}.` : '',
    `Mannen en vrouwen krijgen hetzelfde schema: hun spieren groeien even goed ${cite('roberts')}.`,
  ].filter(Boolean).join(' ');
  q('.tp').innerHTML = `
    <div class="dh"><b>Jouw trainingsplan</b><span>${tr.days} dagen per week, ${splitTxt}, ${placeTxt}, ongeveer ${tr.time} minuten</span></div>
    <div class="week">${WEEK.map(d => { const s = tr.sessions.find(x => x.day === d); return `<span class="${s ? 'on' : ''}">${d}</span>`; }).join('')}</div>
    ${tr.low.length ? `<div class="tip"><b>Tip</b> Deze spiergroepen komen minder dan 2 keer per week aan bod: ${tr.low.join(', ')}. De WHO en de ACSM raden minstens 2 keer per week aan ${cite('who')} ${cite('acsm26')}. Zet er bijvoorbeeld een oefening voor op een andere dag.</div>` : ''}
    <div class="sess">${tr.sessions.filter((s, i, all) => all.findIndex(x => x.name === s.name) === i).map(s => `
      <div class="s"><b>${s.name}</b><span class="m">${tr.sets} sets van ${tr.reps} herhalingen</span>
        <ol>${s.ex.map(e => `<li>${e}</li>`).join('')}${s.balance ? `<li class="bal">Balans: ${BALANS.join(', ')}</li>` : ''}</ol></div>`).join('')}
    </div>
    <ul class="rules">
      <li><b>Hoe zwaar?</b> ${tr.effort}</li>
      <li><b>Hoe verder?</b> Haal je bij alle sets het hoogste aantal herhalingen, maak het de volgende keer iets zwaarder.</li>
      ${tr.time <= 30 ? `<li><b>Weinig tijd?</b> Doe twee oefeningen om en om, zonder lange pauze ertussen. Zo bespaar je ongeveer de helft van je tijd ${cite('iversen')}.</li>` : ''}
      ${tr.strong ? `<li><b>Sterker worden</b> Doe voor kracht 2 à 3 sets op ongeveer 80% van wat je maximaal één keer kunt tillen ${cite('acsm26')}.</li>` : ''}
      ${tr.easy ? '<li><b>Techniek</b> Twijfel je hoe een oefening moet? Vraag een trainer om één keer mee te kijken.</li>' : ''}
    </ul>
    <button class="why-btn" aria-expanded="false"><span class="w">Waarom zo?<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6l4 4 4-4"/></svg></span></button>
    <div class="more"><div><p>${why}</p></div></div>`;
  q('.tp .why-btn').onclick = e => { const d = q('.tp'), open = d.getAttribute('open-state') === '1'; d.setAttribute('open-state', open ? '0' : '1'); e.currentTarget.setAttribute('aria-expanded', !open); };
}

/* ---------- wat dit betekent voor jou ---------- */
function renderYou(q, A, p, tr) {
  const items = []; const why = [];
  const age = A.age;
  // 1. Training (sluit aan op het trainingsplan hieronder)
  if (A.goal === 'spier' && A.sessions === 0) {
    items.push({ key: 1, ic: 'dumbbell', t: 'Begin met krachttraining', d: `Je spieren groeien pas als je ze gebruikt; alleen meer eten wordt vooral vet. Je trainingsplan staat hieronder: <strong>${tr.days} keer per week, ${tr.time} minuten</strong>. Tot je traint houden we je overschot klein.` });
    why.push(`De grootste winst zit in beginnen: van niet trainen naar wel trainen ${cite('acsm26')}.`);
  } else if (tr.askedDays > tr.days) {
    items.push({ key: 1, ic: 'dumbbell', t: `${tr.days} krachtdagen is genoeg`, d: `Je kunt ${tr.askedDays} dagen. Om te beginnen zijn <strong>${tr.days} dagen krachttraining</strong> genoeg; zo herstellen je spieren goed. Op de andere dagen kun je wandelen, fietsen of je sport doen.` });
    why.push(`Voor beginners raadt de ACSM 2 à 3 trainingen per week voor het hele lichaam aan ${cite('acsm')}.`);
  } else if (tr.days === 1) {
    items.push({ key: 1, ic: 'dumbbell', t: '1 keer per week werkt ook', d: `Je doet <strong>${tr.sets} sets per oefening</strong>, zodat elke spiergroep genoeg werk krijgt. Lukt een tweede dag, dan groei je sneller.` });
    why.push(`Voor spiergroei telt vooral het totaal aantal sets per week: minstens 4 per spiergroep ${cite('iversen')}. De WHO raadt wel 2 dagen per week aan ${cite('who')}.`);
  } else if (A.goal === 'spier' && A.sessions >= 1 && A.sessions <= 2 && tr.days === 2) {
    items.push({ key: 1, ic: 'dumbbell', t: 'Elke spiergroep 2 keer per week', d: 'Je schema traint alles twee keer per week. Dat is het minimum dat de richtlijnen aanraden.' });
    why.push(`Een overzicht van 10 studies vond meer spiergroei bij 2 keer per week dan bij 1 keer ${cite('freq')}; een latere review vond minder verschil ${cite('grgic')}.`);
  } else if (A.goal === 'spier') {
    items.push({ key: 1, ic: 'dumbbell', t: 'Training en eten sluiten aan', d: `Je traint ${tr.days} keer per week. Met <strong>${p.protein} gram eiwit per dag</strong> krijgen je spieren genoeg bouwstoffen.` });
    why.push(`Het eiwit-advies komt uit onderzoek bij mensen die krachttraining doen ${cite('morton')}.`);
  } else {
    items.push({ key: 1, ic: 'heart', t: 'Rustig en gezond aankomen', d: `Je doel is een gezonder gewicht. Het rustige trainingsschema hieronder helpt om dat vooral als spier aan te komen.` });
    why.push(`Krachttraining wordt voor alle volwassenen aangeraden, minstens 2 dagen per week ${cite('who')}.`);
  }
  // 2. Leeftijd
  if (age >= 65) {
    items.push({ ic: 'heart', t: 'Kracht én balans', d: `Op jouw leeftijd telt balans net zo goed als kracht. Daarom zitten er bij elke training balansoefeningen, en eet je minstens ${Math.round(0.4 * A.weight)} gram eiwit per maaltijd.` });
    why.push(`Ouderen hebben meer eiwit per maaltijd nodig om spier op te bouwen: ongeveer 0,4 gram per kilo, tegenover 0,24 bij jonge mannen ${cite('moore')}.`);
  } else if (age >= 40) {
    items.push({ ic: 'slow', t: 'Rustig opbouwen', d: 'Je krijgt oefeningen met lichtere gewichten en meer herhalingen. Dat werkt even goed voor spiergroei en is vriendelijker voor je gewrichten.' });
  }
  // 3. Je dag
  if (A.work === 'zit') { items.push({ ic: 'chair', t: 'Je zit veel', d: 'Daardoor verbruik je minder en is je dagdoel lager. Om aan te komen hoef je niet extra te bewegen, maar wandelen of fietsen is wel goed voor je gezondheid.' }); why.push(`De WHO raadt naast krachttraining ook 150 tot 300 minuten per week matig bewegen aan, zoals stevig wandelen ${cite('who')}.`); }
  if (A.work === 'zwaar') items.push({ ic: 'walk', t: 'Je werk kost veel energie', d: 'Daarom is je dagdoel hoger. Neem op werkdagen eten mee, zodat je geen momenten overslaat.' });
  // 4. Pijn
  if (A.pain === 'ja') items.push({ ic: 'heart', t: 'Eerst je klachten laten checken', d: 'Een fysiotherapeut kan zeggen welke oefeningen veilig zijn. Je schema gebruikt rustige oefeningen; stop als iets pijn doet.' });
  // Slaap (uit opstaan en slapen)
  const sleepH = 24 - (A.sleep - A.wake);
  if (sleepH < 7) { items.push({ ic: 'slow', t: 'Meer slaap helpt je spieren', d: `Je slaapt ongeveer ${dec(sleepH)} uur. Probeer er minstens 7 van te maken: je spieren herstellen en groeien vooral als je goed slaapt.` }); why.push(`Volwassenen wordt minstens 7 uur slaap per nacht aangeraden ${cite('watson')}. Na één nacht zonder slaap maakte het lichaam 18% minder spiereiwit aan ${cite('lamon')}.`); }
  // Eetlust
  if (A.appetite === 'lastig') { items.push({ ic: 'plate', t: 'Slim meer eten', d: 'Je zit snel vol. Drink een deel van je kcal, zoals een shake of melk: drinken vult minder dan kauwen. Kies ook eten met veel kcal per hap, zoals noten, pindakaas en olijfolie.' }); why.push(`In een studie aten mensen die kcal dronken daarna niet minder, terwijl ze bij vast eten wel minder aten ${cite('dimeglio')}.`); }
  // Andere sport
  if (A.sport > 0) { items.push({ ic: 'walk', t: 'Je sport ook nog', d: `Dat kost extra energie; je dagdoel is daarom hoger. Sporten naast krachttraining remt je spiergroei niet. Eet op sportdagen iets extra's.` }); why.push(`Een meta-analyse van 43 studies vond dat duursport naast krachttraining de spiergroei niet remt ${cite('schumann')}.`); }
  // 5. Eten
  if (A.meals < 4) items.push({ ic: 'plate', t: 'Eén keer meer eten dan nu', d: `Je eet nu meestal ${A.meals} keer per dag. Met minstens 4 keer haal je je eiwit makkelijker. Een tussendoortje zoals kwark of een shake is genoeg.` });
  // 6. Ervaring
  if (A.exp === 'pro') items.push({ ic: 'slow', t: 'Langzaam aankomen', d: 'Je traint al lang. Je spieren groeien nu langzamer, dus een kleiner overschot voorkomt dat je vooral vet aankomt. Heb je al een eigen schema dat werkt, houd dat gerust aan.' });
  if (A.exp === 'terug') { items.push({ ic: 'slow', t: 'Je kracht komt snel terug', d: 'Je hebt eerder getraind. Wat je kwijt bent, haal je meestal sneller terug dan de eerste keer. Begin rustig en bouw elke week op.' }); why.push(`In een studie hadden mensen na 10 weken pauze binnen 5 weken hun oude kracht en spiermassa terug ${cite('halonen')}.`); }
  if (A.diet.includes('vegan')) { items.push({ ic: 'plate', t: 'Plantaardig eiwit werkt ook', d: `Haal je ${p.protein} gram eiwit uit soja, tofu, tempé, peulvruchten of een plantaardige eiwitshake.` }); why.push(`Veganisten en vleeseters die allebei 1,6 gram eiwit per kilo kregen, kwamen evenveel spier en kracht aan ${cite('hevia')}.`); }
  // 7. Ondergewicht
  const bmi = A.weight / Math.pow(A.height / 100, 2);
  if (bmi < 18.5) items.push({ ic: 'heart', t: 'Laat je huisarts meekijken', d: `Je BMI is ${dec(bmi)}. Dat is ondergewicht. Aankomen is dan goed, maar laat een huisarts of diëtist even meekijken.` });

  q('.you').innerHTML = `
    <div class="dh"><b>Wat dit betekent voor jou</b></div>
    <ul>${items.map(i => `<li class="${i.key ? 'key' : ''}"><span class="ic">${IC[i.ic]}</span><span><b>${i.t}</b><span class="d">${i.d}</span></span></li>`).join('')}</ul>
    <button class="why-btn" aria-expanded="false"><span class="w">Waarom?<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6l4 4 4-4"/></svg></span></button>
    <div class="more"><div><p>${why.join(' ')}</p></div></div>`;
  q('.you .why-btn').onclick = e => { const d = q('.you'), open = d.getAttribute('open-state') === '1'; d.setAttribute('open-state', open ? '0' : '1'); e.currentTarget.setAttribute('aria-expanded', !open); };
}

/* ---------- plan tonen ---------- */
function renderPlan(q, A, uid, adjSurplus) {
  CITED = [];
  const p = plan(A, adjSurplus);
  // dagklok met eetmomenten
  const d = q('.plan-dial'); d.innerHTML = '';
  const C = 170, R = 150, RI = 112;
  const pt = (t, r) => { const a = (t / 24) * Math.PI * 2 - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  d.appendChild(svgEl('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: 'color-mix(in srgb, var(--text) 8%, transparent)' }));
  for (let h = 0; h < 24; h += 6) { const [x, y] = pt(h, R - 18); const t = svgEl('text', { x, y, fill: 'var(--dim)', 'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }); t.textContent = h; d.appendChild(t); }
  // wakker-boog
  const [sx, sy] = pt(A.wake, R), [ex, ey] = pt(A.sleep, R);
  const span = A.sleep - A.wake;
  d.appendChild(svgEl('path', { d: `M ${sx} ${sy} A ${R} ${R} 0 ${span > 12 ? 1 : 0} 1 ${ex} ${ey}`, fill: 'none', stroke: 'color-mix(in srgb, var(--text) 30%, transparent)', 'stroke-width': 2 }));
  d.appendChild(svgEl('circle', { cx: C, cy: C, r: RI, fill: 'none', stroke: 'var(--raised)', 'stroke-width': 12 }));
  const circ = 2 * Math.PI * RI;
  const ring = svgEl('circle', { cx: C, cy: C, r: RI, fill: 'none', stroke: 'var(--lime)', 'stroke-width': 12, 'stroke-linecap': 'round', transform: `rotate(-90 ${C} ${C})`, 'stroke-dasharray': circ, 'stroke-dashoffset': circ, style: 'transition: stroke-dashoffset 1200ms cubic-bezier(0.16,1,0.3,1); filter: drop-shadow(0 0 10px color-mix(in srgb, var(--lime) 35%, transparent))' });
  d.appendChild(ring);
  requestAnimationFrame(() => requestAnimationFrame(() => ring.setAttribute('stroke-dashoffset', 0)));
  p.times.forEach((t, i) => {
    const [x, y] = pt(t, R);
    const c = svgEl('circle', { cx: x, cy: y, r: 7, fill: 'var(--text)', stroke: 'var(--canvas)', 'stroke-width': 3, class: 'pop', style: `animation-delay:${500 + i * 120}ms` });
    const ti = svgEl('title', {}); ti.textContent = `Eetmoment om ${hm(t)}`; c.appendChild(ti); d.appendChild(c);
  });
  // teller laten oplopen
  const target = p.kcal, t0 = performance.now();
  (function count(now) { const k = Math.min(1, (now - t0) / 1100); q('.p-kcal').textContent = fmt(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(count); })(t0);

  const WHY = { sterker: 'sterker worden', sport: 'beter worden in je sport', uiterlijk: 'meer gespierd zijn', energie: 'je fitter en energieker voelen', gezond: 'een gezonder gewicht' };
  const ws = A.why.map(w => WHY[w]);
  q('.reason').innerHTML = ws.length ? `Voor ${ws.length > 1 ? ws.slice(0, -1).join(', ') + ' en ' + ws.at(-1) : ws[0]}.` : '';
  const tr = buildTraining(A);
  renderYou(q, A, p, tr);
  renderTraining(q, tr);
  // Top 3: eten, eiwit en training in één oogopslag
  const top = [
    [fmt(p.kcal), '', 'kcal per dag', `Zo kom je ongeveer ${dec(p.rate, 2)} kg per week aan`],
    [p.protein, 'g', 'eiwit per dag', `Verdeeld over ${p.meals} keer, ongeveer ${p.perMeal} g per keer`],
    [tr.days, 'x', 'trainen per week', `${SPLIT_TXT[tr.split]}, ongeveer ${tr.time} minuten`],
  ];
  q('.top3').innerHTML = `<h2>Je 3 belangrijkste punten</h2><ol>${top.map(([n, u, t, d]) => `<li><span class="n">${n}${u ? `<small>${u}</small>` : ''}</span><span class="t">${t}<span>${d}</span></span></li>`).join('')}</ol>`;
  const surplus = Math.round(p.kcal - p.maintain);
  const facts = [
    { v: `${fmt(p.kcal)}<small>kcal per dag</small>`, t: `Je verbruik is ongeveer ${fmt(p.maintain)} kcal, plus ${fmt(surplus)} om aan te komen`,
      why: `Eerst schatten we wat je lichaam in rust verbruikt met de Mifflin-St Jeor-formule: ${fmt(p.bmr)} kcal. Uit een groot overzichtsonderzoek bleek dit de betrouwbaarste formule ${cite('frank')}. Dat doen we keer je activiteit (${dec(p.pal, 2)}, binnen de categorieën van de FAO ${cite('fao')}). Om aan te komen eet je ${Math.round(p.surplusPct * 100)}% meer dan je verbruikt ${cite('iraki')}.${p.untrained ? ' Omdat je nog niet traint, kiezen we de onderkant van het advies: zonder training wordt extra eten vooral vet.' : ''}`,
      src: ['mifflin', 'frank', 'fao', 'iraki'] },
    { v: `${p.protein}<small>gram eiwit per dag</small>`, t: `${dec(p.perKg)} gram per kilo, zo'n ${p.perMeal} gram per eetmoment`,
      why: `Een groot onderzoek met 49 studies vond dat spier vooral groeit tot ongeveer 1,6 gram eiwit per kilo per dag ${cite('morton')}. Het advies is 1,6 tot 2,2 gram ${cite('iraki')}, verdeeld over minstens vier momenten van ongeveer 0,4 gram per kilo ${cite('schoen')}.`,
      src: ['morton', 'iraki', 'schoen'] },
    { v: `${dec(p.rate, 2)}<small>kg per week erbij</small>`, t: `Dat is ${dec(p.ratePct * 100, 2).replace(/0$/, '')}% van je gewicht per week`,
      why: `Rustig aankomen geeft meer spier en minder vet. Voor wie nog niet lang traint is het advies 0,25 tot 0,5% van je gewicht per week; voor ervaren sporters ongeveer 0,25% ${cite('iraki')}.`,
      src: ['iraki'] },
    { v: `${dec(A.target, A.target % 1 ? 1 : 0)}<small>kg rond ${inWeeks(weeksTo(A.weight, A.target, p.ratePct))}</small>`, t: `Je streefgewicht, bij ${dec(p.rate, 2)} kg per week`,
      why: `<span class="proj" style="display:block;margin:0 0 10px"><svg class="proj2" viewBox="0 0 320 150"></svg><span class="proj-t proj2-t" style="display:block"></span></span>Dit is een schatting met een marge, geen belofte. Iedereen komt in een ander tempo aan. Daarom vergelijkt de app na twee weken je weekgemiddelden en stelt hij zo nodig je dagdoel bij. De lichte band laat zien hoe het kan gaan tussen 0,25 en 0,5% per week ${cite('iraki')}.`,
      src: ['iraki'] },
  ];
  q('.facts').innerHTML = facts.map((f, i) => `
    <div class="fact" open-state="0">
      <button aria-expanded="false" aria-controls="${uid}-more-${i}"><span><span class="v">${f.v}</span><br><span class="t">${f.t}</span></span><span class="w">Waarom?<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6l4 4 4-4"/></svg></span></button>
      <div class="more" id="${uid}-more-${i}"><div><p>${f.why}</p><p>Bron: ${f.src.map(k => SRC[k].t.split('(')[0].trim() + ' (' + SRC[k].t.match(/\((\d{4})\)/)[1] + ')').join('; ')}</p></div></div>
    </div>`).join('');
  drawProj(A, q('.proj2'), q('.proj2-t'), 0.005, 0.0025, p.ratePct);
  // Jouw ideale dag: een voorbeeld, geen rooster
  const names = mealNames(p.times);
  const rows = p.times.map((tt, i) => ({ tt, nm: names[i] }));
  const gap = p.times.length > 1 ? (p.times[1] - p.times[0]) : 0;
  q('.day').innerHTML = `
    <div class="dh"><b>Jouw ideale dag</b><span>Een voorbeeld, geen rooster</span></div>
    <ol>${rows.map(r => `<li><span class="tm">rond ${hm(Math.round(r.tt * 4) / 4)}</span><span class="dot"></span><span class="nm">${r.nm}</span><span class="pr">± ${p.perMeal} g eiwit</span></li>`).join('')}</ol>
    <p class="note">${A.meals < 4 ? `Je eet nu meestal ${A.meals} keer per dag. ${4 - A.meals === 1 ? 'Eén tussendoortje erbij helpt' : (4 - A.meals) + ' tussendoortjes erbij helpen'} al. ` : ''}Lukt het een keer niet? Geen probleem: wat telt is wat je over de hele dag eet.</p>
    <button class="why-btn" aria-expanded="false" style="width:100%"><span class="w">Waarom zo?<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6l4 4 4-4"/></svg></span></button>
    <div class="more"><div><p>Je eten verspreiden over de dag, ongeveer elke ${Math.floor(gap) === Math.ceil(gap) ? gap : Math.floor(gap) + ' à ' + Math.ceil(gap)} uur, helpt je spieren. In een studie bij sporters gaf eiwit om de 3 uur meer spieropbouw dan alles in twee keer of in heel veel kleine beetjes ${cite('areta')}. Minstens vier momenten met ongeveer 0,4 gram eiwit per kilo is het advies ${cite('schoen')}. Regelmatig eten hangt ook samen met een gezonder hart en bloed, al is dat nog niet hard bewezen ${cite('stonge')}.</p><p>Bron: Areta e.a. (2013); Schoenfeld &amp; Aragon (2018); St-Onge e.a. (2017)</p></div></div>`;
  q('.day .why-btn').onclick = e => { const d = q('.day'), open = d.getAttribute('open-state') === '1'; d.setAttribute('open-state', open ? '0' : '1'); e.currentTarget.setAttribute('aria-expanded', !open); };
  q('.facts').querySelectorAll('.fact > button').forEach(b => b.onclick = () => {
    const f = b.parentElement, open = f.getAttribute('open-state') === '1';
    f.setAttribute('open-state', open ? '0' : '1'); b.setAttribute('aria-expanded', !open);
  });
  q('.src-sum').textContent = `Bronnen van jouw plan (${CITED.length})`;
  q('.src-list').innerHTML = CITED.map(k => `<li>${SRC[k].t} <a href="${SRC[k].u}" target="_blank" rel="noopener">Lees het onderzoek</a></li>`).join('');
}

// Zet je plan in 'root' (een leeg vak met class="pv"). A = je antwoorden uit het beginscherm.
// De opbouw (HTML) staat in index.html in <template id="tpl-plan">.
let views = 0;
// surplus = een bijgesteld overschot (Voortgang), of leeg.
export function renderPlanView(root, A, surplus = null) {
  if (!root.firstElementChild) root.appendChild(document.getElementById('tpl-plan').content.cloneNode(true));
  CITED = [];
  renderPlan(s => root.querySelector(s), A, 'pv' + (++views), surplus);
}
