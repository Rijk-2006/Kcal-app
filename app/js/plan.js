// plan.js
// Rekent uit hoeveel je per dag moet eten om aan te komen.
// Dit is een 'functie': je stopt er gegevens in (profile) en je krijgt een antwoord terug.

// Formule van Mifflin-St Jeor:
//   rustverbruik = 10 x gewicht + 6,25 x lengte - 5 x leeftijd + 5 (man) of - 161 (vrouw)
//   dagverbruik  = rustverbruik x hoe actief je bent
//   dagdoel      = dagverbruik + extra om aan te komen (1 kg lichaamsgewicht = ongeveer 7700 kcal)
export function calcPlan(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.act;
  const goal = Math.round((tdee + p.pace * 7700 / 7) / 10) * 10;
  const protein = Math.round(p.weight * 1.8);
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), extra: goal - Math.round(tdee), goal, protein };
}
