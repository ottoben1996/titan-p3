// Titan · Programme 3 — le programme (portage de Program.kt)
// Aucune dépendance : ES module, exécutable dans node et dans le navigateur.

export const ATHLETES = ['Ottman', 'Laura'];
export const MEASURES = ['Poids', 'Tour de taille', 'Buste', 'Bras droit', 'Bras gauche', 'Cuisse droite', 'Cuisse gauche', 'Tour de cou'];

export function unit(i) { return i === 0 ? 'kg' : 'cm'; }
export function num(v) { return Number.isInteger(v) ? String(v) : String(v).replace('.', ','); }
export function clock(s) { const m = Math.floor(s / 60), r = s % 60; return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'); }
export function duration(s) { return s < 60 ? s + ' s' : (s % 60 === 0 ? (s / 60) + ' min' : clock(s)); }
export function weekName(w) { return 'Cycle ' + (Math.floor(w / 8) + 1) + ' · Semaine ' + (w % 8 + 1) + '/8'; }
export function weekShort(w) { return 'C' + (Math.floor(w / 8) + 1) + ' S' + (w % 8 + 1); }

function ex(name, o = {}) {
  return {
    name, sets: o.sets ?? 1, reps: o.reps ?? 0, kg: o.kg ?? 0, seconds: o.seconds ?? 0,
    rest: o.rest ?? 0, cue: o.cue ?? '', group: o.group ?? '', sides: o.sides ?? false, zone: o.zone ?? '',
  };
}
export function weighted(e) { return e.kg > 0; }
export function kgUnit(e) {
  if (e.name === 'Traction assistée') return 'kg d’assistance';
  if (e.cue.includes('par main')) return 'kg / main';
  if (e.cue.includes('par bras') && e.kg > 0) return 'kg / bras';
  return 'kg';
}
export function targetOfEx(e) { return { kg: e.kg, reps: e.reps, seconds: e.seconds }; }
export function summary(e, t = targetOfEx(e)) {
  const parts = [];
  if (t.seconds > 0) parts.push(duration(t.seconds));
  if (t.reps > 0) parts.push(t.reps + ' rép.');
  if (weighted(e)) parts.push(num(t.kg) + ' ' + kgUnit(e));
  return parts.join(' · ') + (e.sides ? ' / côté' : '');
}

const timed = (name, sec, cue, sides = false, sets = 1) => ex(name, { sets, seconds: sec, cue, sides });
const force = (name, reps, kg, rest, zone, cue = '', sets = 4, group = '') => ex(name, { sets, reps, kg, rest, cue, zone, group });
const circuit = (name, sec, reps, rest, kg = 0, cue = 'Poids du corps') => ex(name, { sets: 4, reps, kg, seconds: sec, rest, cue, group: 'Circuit' });

export const WARM = [
  timed('Knee to wall', 30, 'Par jambe', true),
  timed('Rotation de hanche', 30, 'Par côté', true),
  timed('Rotation d’épaule', 30, 'Par bras', true),
  timed('Rameur', 180, 'Allure modérée'),
  ex('Coiffe des rotateurs', { reps: 10, cue: 'Par bras · Élastique ou poulie à 4 kg', sides: true }),
  timed('Équilibre sur bosu', 20, 'Par jambe', true, 3),
];
export const COOL = timed('Tapis de course', 300, 'Marche à 4 km/h');

const moderate = timed('Vélo elliptique', 900, '150 kcal · Allure modérée');
const incline = (min, kcal) => timed('Marche inclinée', min * 60, kcal + ' kcal · 5,5 km/h · Inclinaison 3');
const elliptic = (min, kcal) => timed('Vélo elliptique', min * 60, kcal + ' kcal · Allure modérément élevée');

const rawPlan = [
  [
    ['Full body\n+ cardio', [
      force('Traction assistée', 15, 50, 135, 'Dos', 'Machine · Prise pronation'),
      force('Chest press', 15, 52, 135, 'Pectoraux'),
      force('Soulevé de terre', 15, 24, 135, 'Jambes', 'Kettlebell'),
      elliptic(15, 150),
    ]],
    ['Endurance\nfondamentale', [moderate, incline(35, 300)]],
    ['Full body\n+ cardio', [
      force('Squat sumo', 15, 24, 135, 'Jambes', 'Haltère'),
      force('Développé couché', 15, 18, 135, 'Pectoraux', 'Haltères · Charge par main'),
      force('Rowing buste penché', 15, 30, 135, 'Dos', 'Barre'),
      timed('Climber step', 900, '150 kcal · Allure modérée'),
    ]],
    ['Endurance\nactive', [
      timed('Climber step · Éveil', 300, 'Montée progressive · Allure aisée'),
      timed('Climber step · Travail', 600, '130 kcal au total · Allure modérée'),
      elliptic(35, 300),
    ]],
  ],
  [
    ['Full body\n& CTA', [
      force('Hip thrust', 12, 10, 120, 'Jambes', 'Machine'),
      force('RDL Smith machine', 12, 35, 120, 'Jambes'),
      force('Tirage vertical', 12, 32, 120, 'Dos', 'Prise large'),
      circuit('Gainage commando', 30, 12, 20),
      circuit('Jumping jack', 60, 40, 20),
      circuit('Développé militaire', 30, 18, 45, 6, 'Haltères · Charge par bras'),
    ]],
    ['Full body\n& CTA', [
      force('Fentes bulgares', 12, 10, 120, 'Jambes', '12 par côté · Quadriceps · Charge par main'),
      force('Chest press', 12, 32, 120, 'Pectoraux'),
      force('Traction australienne', 12, 0, 120, 'Dos', 'Poids du corps'),
      circuit('Swing russe', 45, 20, 25, 12, 'Kettlebell'),
      circuit('Mountain climber', 45, 40, 25),
      circuit('Step up alterné', 45, 8, 45, 0, '8 par côté · Box basse'),
    ]],
    ['Full body\n& CTA', [
      force('Leg press inclinée', 12, 90, 120, 'Jambes'),
      force('Adducteurs', 15, 25, 0, 'Jambes', 'Machine · Enchaîner les abducteurs', 3, 'Superset'),
      force('Abducteurs', 15, 50, 90, 'Jambes', 'Machine', 3, 'Superset'),
      force('Tirage horizontal', 12, 32, 120, 'Dos', 'Machine'),
      circuit('Goblet squat', 45, 20, 25, 8, 'Kettlebell'),
      circuit('Pompes sur box basse', 45, 10, 25),
      circuit('Sit-up', 45, 30, 45),
    ]],
    ['Endurance\nsoutenue', [moderate, incline(20, 200), timed('Course sur tapis', 900, '200 kcal · 7 km/h · Sans inclinaison')]],
  ],
];

function buildDay([title, main]) {
  const exercises = [...WARM, ...main, COOL];
  const steps = [];
  let i = 0;
  while (i < exercises.length) {
    const e = exercises[i];
    let end = i + 1;
    if (e.group !== '') while (end < exercises.length && exercises[end].group === e.group) end++;
    for (let r = 1; r <= e.sets; r++) {
      for (let j = i; j < end; j++) {
        if (exercises[j].sides) { steps.push({ index: j, round: r, side: 0 }); steps.push({ index: j, round: r, side: 1 }); }
        else steps.push({ index: j, round: r, side: -1 });
      }
    }
    i = end;
  }
  return {
    title,
    main,
    exercises,
    steps,
    section(idx) {
      if (idx < WARM.length) return 'Échauffement';
      if (idx === exercises.length - 1) return 'Retour au calme';
      if (exercises[idx].group !== '') return exercises[idx].group;
      if (exercises[idx].seconds > 0) return 'Cardio';
      return 'Renforcement';
    },
    at(pos) { return exercises[steps[pos].index]; },
    cleanTitle() { return title.replace(/\n/g, ' '); },
  };
}

export const PLAN = rawPlan.map(days => days.map(buildDay));

export function stepLabel(e, step) {
  const base = (e.group === 'Circuit' ? 'Tour ' : 'Série ') + step.round + '/' + e.sets;
  if (step.side === 0) return base + ' · Gauche';
  if (step.side === 1) return base + ' · Droite';
  return base;
}
