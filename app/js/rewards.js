// rewards.js
// Beloningen: mijlpalen en reeksen. Zonder druk of straf:
// - een mijlpaal die je haalt, houd je (ook als je gewicht later weer wat zakt);
// - een gat in je reeks geeft geen melding; je totaal aantal dagen telt gewoon door;
// - heb je vandaag nog niets ingevuld, dan telt je reeks tot en met gisteren.
// Waarom klein en rustig? Spelelementen helpen in onderzoek een beetje, en na afloop minder (Mazeas e.a. 2022).
import { weekly, dayNum } from './progress.js';

export const MILESTONES = [
  { id: 'eerste', t: 'Eerste dag bijgehouden' },
  { id: 'dagen7', t: '7 dagen bijgehouden' },
  { id: 'reeks7', t: '7 dagen op rij bijgehouden' },
  { id: 'dagen30', t: '30 dagen bijgehouden' },
  { id: 'weeg14', t: 'Twee weken gewogen' },
  { id: 'kg1', t: '1 kg aangekomen (weekgemiddelde)' },
  { id: 'half', t: 'Je bent halverwege je streefgewicht' },
  { id: 'doel', t: 'Streefgewicht bereikt' },
];

// Rekent alles uit. Geeft ook 'nieuw' terug: mijlpalen die je net gehaald hebt (en zet ze in state.earned).
export function rewards(state, a, today) {
  // Een dag telt als je eten of je gewicht invulde. Oudere gegevens hebben nog geen 'logged': dan tellen de wegingen.
  const days = new Set([...state.logged, ...state.weights.map(w => w.d)]);
  const nums = new Set([...days].map(dayNum));
  let d = dayNum(today); if (!nums.has(d)) d--;
  let streak = 0; while (nums.has(d)) { streak++; d--; }
  const ws = [...state.weights].sort((x, y) => dayNum(x.d) - dayNum(y.d));
  const w = weekly(ws, today);
  const gained = ws.length && w.days >= 7 && w.now !== null ? w.now - ws[0].kg : 0;
  const reached = {
    eerste: days.size >= 1, dagen7: days.size >= 7, reeks7: streak >= 7, dagen30: days.size >= 30,
    weeg14: w.enough, kg1: gained >= 1,
    half: a.target > (ws[0]?.kg ?? Infinity) && gained >= (a.target - ws[0].kg) / 2,
    doel: a.target > (ws[0]?.kg ?? Infinity) && w.days >= 7 && w.now >= a.target,
  };
  const nieuw = MILESTONES.filter(m => reached[m.id] && !state.earned[m.id]);
  nieuw.forEach(m => state.earned[m.id] = today);
  return { streak, total: days.size, nieuw };
}
