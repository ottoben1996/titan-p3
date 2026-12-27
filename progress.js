// Titan · Programme 3 — calculs d'affichage (portage de Report.kt, ExerciseHistory.kt, Progress.kt,
// PreviousLoad.kt, CoachProgress.kt, SessionRecap.kt)
import { ATHLETES, WARM, PLAN, duration, kgUnit, num, summary, targetOfEx, weighted } from './program.js';
import {
  curDay, done, pos, pRun, pWeek, target, lastExerciseWeek, newWeek,
} from './engine.js';

export function entries(day, run, index) {
  if (!run || !run.logs) return [];
  return Object.keys(run.logs).map(Number).filter(k => day.steps[k]?.index === index).sort((a, b) => a - b);
}
export function setsOf(day, run, index) {
  return entries(day, run, index).map(k => [k, run.logs[k]]);
}

export function delta(v, old) {
  if (old == null) return '—';
  const n = Math.round((v - old) * 100) / 100;
  return (n > 0 ? '+' : '') + num(n);
}

export function peakFor(e, sets) {
  let best = null;
  for (const s of sets) {
    const a = s.actual ?? s;
    const v = weighted(e) ? a.kg : (e.seconds > 0 ? a.seconds : a.reps);
    if (v != null && (best === null || v > best)) best = v;
  }
  return best;
}

export function historyMetric(e) {
  if (kgUnit(e) === 'kg d’assistance') return 'Assistance maximale';
  if (weighted(e)) return 'Charge maximale';
  if (e.seconds > 0) return 'Effort le plus long';
  return 'Répétitions maximales par série';
}
function historyUnit(e) {
  if (weighted(e)) return kgUnit(e);
  if (e.seconds > 0) return 's';
  return 'rép.';
}
export function historyValue(e, v) {
  if (!weighted(e) && e.seconds > 0) return duration(v);
  return num(v) + ' ' + historyUnit(e);
}

export function exerciseWeeks(j, dayIndex, index) {
  const p = j.profiles[j.who];
  const day = PLAN[j.who][dayIndex];
  const e = day.exercises[index];
  const start = Math.floor(p.w / 8) * 8;
  const out = [];
  for (let off = 0; off < 8; off++) {
    const run = p.weeks[start + off]?.sessions?.[dayIndex] ?? null;
    const sets = new Map(setsOf(day, run, index));
    const peak = peakFor(e, [...sets.values()]);
    const skipped = (run?.skipped ?? []).filter(k => day.steps[k]?.index === index).length;
    out.push({ number: off + 1, peak, sets, skipped });
  }
  return out;
}

export function historyComparison(e, weeks, selected) {
  const value = weeks[selected].peak;
  let previous = null;
  for (let i = selected - 1; i >= 0; i--) if (weeks[i].peak != null) { previous = weeks[i]; break; }
  if (!previous && value == null) return 'Aucun relevé jusqu’à cette semaine.';
  if (!previous) return 'Premier relevé du cycle.';
  if (value == null) return 'Dernier relevé en S' + previous.number + ' · ' + historyValue(e, previous.peak);
  return 'Écart avec S' + previous.number + ' · ' + delta(value, previous.peak) + ' ' + historyUnit(e);
}

export function zones(wk, u) {
  const out = {};
  for (const [d, run] of Object.entries(wk?.sessions ?? {})) {
    for (const k of Object.keys(run?.logs ?? {})) {
      const z = PLAN[u][Number(d)]?.at(Number(k))?.zone;
      if (z) out[z] = (out[z] || 0) + 1;
    }
  }
  return out;
}

/* ---------- précédente charge et conseils ---------- */
export function lastSetLoad(j, index) {
  const p = j.profiles[j.who], day = curDay(j);
  if (!weighted(day.exercises[index])) return null;
  const week = lastExerciseWeek(p, p.d, day, index);
  if (week == null) return null;
  const session = p.weeks[week]?.sessions?.[p.d];
  if (!session) return null;
  const ks = entries(day, session, index);
  if (!ks.length) return null;
  const last = session.logs[ks[ks.length - 1]];
  return { week, kg: last.actual.kg };
}

function sameTarget(a, b) { return a.kg === b.kg && a.reps === b.reps && a.seconds === b.seconds; }

export function withSetLoad(day, run, index, kg) {
  const before = target(day, index, run);
  if (before.kg === kg) return null;
  const updated = { kg, reps: before.reps, seconds: before.seconds };
  const custom = { ...run.custom };
  if (sameTarget(updated, targetOfEx(day.exercises[index]))) delete custom[index]; else custom[index] = updated;
  return { ...run, custom };
}

export function changeSetLoad(j, index, coach) {
  const p = j.profiles[j.who], day = curDay(j), run = pRun(p);
  if (run.timer !== null || done(run) || day.steps[pos(run)]?.index !== index) return null;
  const e = day.exercises[index];
  if (!weighted(e)) return null;
  const kg = coach ? e.kg : (lastSetLoad(j, index)?.kg ?? null);
  if (kg == null) return null;
  return withSetLoad(day, run, index, kg);
}

export function loadAdvice(j, index) {
  const p = j.profiles[j.who], day = curDay(j), run = pRun(p);
  const exercise = day.exercises[index];
  if (!exercise || !weighted(exercise) || done(run) || run.timer !== null || day.steps[pos(run)]?.index !== index) return null;
  const week = lastExerciseWeek(p, p.d, day, index);
  if (week == null) return null;
  const prior = p.weeks[week]?.sessions?.[p.d];
  if (!prior) return null;
  if ((prior.pain || '').trim() !== '' || (run.pain || '').trim() !== '') {
    return { title: 'Charge à revoir', detail: 'Le champ « Gêne ou douleur » est renseigné. Vérifie la charge avec ton coach.', kg: null };
  }
  if (kgUnit(exercise) === 'kg d’assistance') return null;
  const logged = entries(day, prior, index).map(k => prior.logs[k].actual);
  const expected = day.steps.filter(s => s.index === index).length;
  const baseline = logged.length ? logged[logged.length - 1].kg : null;
  if (baseline == null) return null;
  if (!done(prior) || logged.length !== expected || !(baseline > 0)) return null;
  const t = target(day, index, run);
  if (!(t.kg > 0)) return null;
  const meetsGoal = x => x.reps >= exercise.reps && x.seconds >= exercise.seconds;
  const complete = logged.filter(meetsGoal).length;
  const feedback = [
    prior.effort > 0 ? 'effort ' + prior.effort + '/10' : null,
    prior.energy > 0 ? 'énergie ' + prior.energy + '/5' : null,
  ].filter(Boolean).join(' · ');
  const objective = exercise.seconds > 0 ? 'répétitions et durée' : 'répétitions';
  const evidence = [complete + '/' + expected + ' séries à l’objectif de ' + objective, feedback].filter(s => s !== '').join(' · ');
  const difficult = prior.effort >= 9 || (prior.energy >= 1 && prior.energy <= 2) || complete < expected;
  const feelsEasy = r => r.effort >= 1 && r.effort <= 5 && r.energy >= 4 && r.energy <= 5;
  const easy = feelsEasy(prior) && complete === expected;
  const earlier = [];
  for (let w = Math.max(0, p.w - 8); w < week; w++) {
    const past = p.weeks[w]?.sessions?.[p.d];
    if (!past) continue;
    if (!done(past) || (past.pain || '').trim() !== '' || (past.energy >= 1 && past.energy <= 2) || past.effort >= 9) continue;
    const sets = entries(day, past, index).map(k => past.logs[k].actual);
    if (sets.length === expected && sets.every(meetsGoal)) earlier.push(Math.min(...sets.map(s => s.kg)));
  }
  const known = [exercise.kg, ...logged.filter(meetsGoal).map(s => s.kg), ...earlier];
  if (difficult) {
    const lighterList = known.filter(v => v > 0 && v < baseline);
    const lighter = lighterList.length ? Math.max(...lighterList) : null;
    const option = lighter != null ? lighter : (complete === expected && baseline < t.kg ? baseline : null);
    return { title: 'Séance exigeante', detail: evidence, kg: option != null && option < t.kg ? option : null };
  }
  if (!easy) return null;
  const preceding = p.weeks[p.w - 2]?.sessions?.[p.d];
  let confirmed = week === p.w - 1 && logged.every(s => s.kg === baseline) && !!preceding && done(preceding)
    && (preceding.pain || '').trim() === '' && feelsEasy(preceding);
  if (confirmed) {
    const sets = entries(day, preceding, index).map(k => preceding.logs[k].actual);
    confirmed = sets.length === expected && sets.every(s => s.kg === baseline && meetsGoal(s));
  }
  if (!confirmed) {
    return {
      title: 'Séance ressentie comme facile',
      detail: evidence + '\nHausse après deux semaines de suite avec toutes les séries réussies à la même charge, sans gêne, effort 1–5 et énergie 4–5.',
      kg: null,
    };
  }
  if (entries(day, run, index).length > 0 || t.reps !== exercise.reps || t.seconds !== exercise.seconds || t.kg !== baseline) {
    return { title: 'Séance ressentie comme facile', detail: evidence, kg: null };
  }
  const options = known.filter(v => v > baseline && v <= baseline * 1.05);
  const option = options.length ? Math.min(...options) : null;
  return { title: 'Séance ressentie comme facile', detail: evidence, kg: option };
}

/* ---------- résumé de séance ---------- */
function totals(run) {
  const ls = Object.values(run.logs ?? {});
  return { efforts: ls.length, timedSeconds: ls.reduce((a, e) => a + (e.actual.seconds || 0), 0) };
}

export function sessionSummary(j) {
  const p = j.profiles[j.who], day = curDay(j), run = pRun(p);
  if (!done(run) || Object.keys(run.logs).length === 0) return null;
  const history = Object.entries(p.weeks)
    .map(([k, wk]) => [Number(k), wk])
    .filter(([week]) => week < p.w)
    .map(([week, wk]) => { const past = wk.sessions?.[p.d]; return past && Object.keys(past.logs).length ? [week, past] : null; })
    .filter(Boolean);
  const doneHist = history.filter(([, past]) => done(past)).sort((a, b) => b[0] - a[0]);
  const previous = doneHist.length ? { week: doneHist[0][0], totals: totals(doneHist[0][1]) } : null;
  const peakOf = (r, index) => {
    const ks = entries(day, r, index);
    if (!ks.length) return null;
    const mx = Math.max(...ks.map(k => r.logs[k].actual.kg));
    return mx > 0 ? mx : null;
  };
  const peaks = [];
  day.exercises.forEach((ex, index) => {
    if (!weighted(ex) || kgUnit(ex) === 'kg d’assistance') return;
    const kg = peakOf(run, index);
    if (kg == null) return;
    const bests = history.map(([, past]) => peakOf(past, index)).filter(v => v != null);
    const best = bests.length ? Math.max(...bests) : null;
    peaks.push({ exercise: ex, kg, earlierPeak: best, isRecord: best != null && kg > best });
  });
  peaks.sort((a, b) => (b.isRecord ? 1 : 0) - (a.isRecord ? 1 : 0));
  return { totals: totals(run), skipped: run.skipped.length, previous, peaks };
}

/* ---------- progression par exercice (écran Ma progression) ---------- */
export function cycleLoads(j, cycle) {
  const who = j.who, p = j.profiles[who], days = PLAN[who];
  const out = [];
  days.forEach((day, dayIndex) => {
    day.main.forEach((e, offset) => {
      if (!weighted(e)) return;
      const index = WARM.length + offset;
      const values = [];
      for (let week = 0; week < 8; week++) {
        const run = p.weeks[cycle * 8 + week]?.sessions?.[dayIndex] ?? null;
        const sets = setsOf(day, run, index).map(([, en]) => en);
        values.push(sets.length ? peakFor(e, sets) : null);
      }
      const record = kgUnit(e) === 'kg d’assistance' ? null
        : (values.filter(v => v != null).length ? Math.max(...values.filter(v => v != null)) : null) || null;
      out.push({ day: dayIndex, exercise: e, values, title: '0' + (dayIndex + 1) + ' · ' + e.name, record: record && record > 0 ? record : null });
    });
  });
  return out;
}

/** Séances terminées du cycle, avec leur date de fin (heure locale). */
export function calendarSessions(p, cycle) {
  const out = [];
  for (let week = 0; week < 8; week++) {
    const wk = p.weeks[cycle * 8 + week];
    if (!wk) continue;
    for (const [d, run] of Object.entries(wk.sessions ?? {})) {
      if (!done(run) || !Object.keys(run.logs ?? {}).length) continue;
      out.push({ date: new Date(run.finished), week, day: Number(d), count: Object.keys(run.logs).length });
    }
  }
  return out.sort((a, b) => a.date - b.date);
}

export { ATHLETES, summary, pWeek, newWeek };
