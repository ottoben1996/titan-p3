// Titan · Programme 3 — moteur (portage de Journal.kt, Evolution.kt, Cancel.kt, Duo.kt, SetCsv.kt)
// Tout est dérivé du journal. Le format stocké reste « titan-p3-1 », compatible avec l'application Android.

import {
  ATHLETES, PLAN, WARM, clock, num, summary, targetOfEx, weighted, kgUnit, weekName, weekShort, MEASURES,
} from './program.js';

export const FORMAT = 'titan-p3-1';
export const RANGS = [
  ['Recrue', 0], ['Combattant', 4], ['Guerrier', 12], ['Élite', 24], ['Champion', 40], ['Titan', 64], ['Légende', 100],
];

/* ---------- fabriques ---------- */
export const newRun = () => ({
  started: 0, finished: 0, logs: {}, skipped: [], custom: {}, timer: null, effort: 0, energy: 0, note: '', pain: '',
});
export const newWeek = () => ({ sessions: {}, values: {}, measured: '', notes: '', coach: '' });
export const newProfile = () => ({ w: 0, d: 0, weeks: {} });
export const newJournal = () => ({
  format: FORMAT, who: 0, profiles: [newProfile(), newProfile()], sound: true, vibration: true, awake: true, voice: false,
});

/* ---------- accès ---------- */
export const done = r => r.finished > 0;
export const pos = r => Object.keys(r.logs).length + r.skipped.length;
export function pWeek(p, w) { return p.weeks[w] ?? null; }
export function pRun(p) { const wk = p.weeks[p.w]; return wk?.sessions[p.d] ?? newRun(); }
export function saveRun(p, run) {
  const wk = p.weeks[p.w] ?? newWeek();
  return { ...p, weeks: { ...p.weeks, [p.w]: { ...wk, sessions: { ...wk.sessions, [p.d]: run } } } };
}
export function saveWeek(p, wk) { return { ...p, weeks: { ...p.weeks, [p.w]: wk } }; }
export function updateProfile(j, p) { return { ...j, profiles: j.profiles.map((old, i) => (i === j.who ? p : old)) }; }
export function updateRun(j, run) { return updateProfile(j, saveRun(j.profiles[j.who], run)); }
export function curDay(j) { return PLAN[j.who][j.profiles[j.who].d]; }
export function selectDay(p, d) { return { ...p, d }; }
export function selectWeek(p, w) {
  const records = p.weeks[w]?.sessions ?? {};
  let d = 0; while (d < 4 && records[d]?.finished > 0) d++; if (d > 3) d = 0;
  return { ...p, w, d };
}
export function target(day, i, run) { return run.custom[i] ?? targetOfEx(day.exercises[i]); }

/* ---------- minuteurs ---------- */
export function left(t, now) {
  if (!t) return 0;
  const s = t.deadline === 0 ? t.paused : Math.ceil((t.deadline - now) / 1000);
  return Math.min(t.total, Math.max(0, s));
}
export function toggleTimer(t, now) {
  if (!t || left(t, now) === 0) return t;
  return t.deadline > 0 ? { ...t, deadline: 0, paused: left(t, now) } : { ...t, deadline: now + t.paused * 1000, paused: 0 };
}
export function adjustTimer(t, now, delta) {
  const remain = Math.min(14400, Math.max(1, left(t, now) + delta));
  return { ...t, total: remain, deadline: now + remain * 1000, paused: 0 };
}
export function timerCaption(t, now) {
  const s = left(t, now);
  const kind = t.rest ? 'Repos' : 'Effort';
  if (s === 0) return t.rest ? 'Repos terminé' : 'À valider';
  if (t.deadline === 0) return kind + ' en pause · ' + clock(s);
  return kind + ' · ' + clock(s);
}

/* ---------- séance ---------- */
export function record(day, run, now, skip = false, actual = null) {
  if (done(run) || pos(run) >= day.steps.length || run.timer?.rest) return run;
  const p = pos(run);
  const step = day.steps[p];
  const e = day.at(p);
  const last = p === day.steps.length - 1;
  const pause = (skip || last || step.side === 0 || (step.round === e.sets && e.group === '')) ? 0 : e.rest;
  const logs = { ...run.logs };
  if (!skip) logs[p] = { actual: actual ?? { ...target(day, step.index, run) }, at: now };
  const skipped = skip ? [...run.skipped, p] : run.skipped;
  return {
    ...run,
    started: run.started === 0 ? now : run.started,
    finished: last ? now : 0,
    logs, skipped,
    timer: pause > 0 ? { rest: true, total: pause, deadline: now + pause * 1000, paused: 0 } : null,
  };
}
export function finish(day, run, now) {
  if (done(run)) return run;
  const p = pos(run);
  const skipped = [...run.skipped];
  for (let i = p; i < day.steps.length; i++) skipped.push(i);
  return { ...run, skipped, finished: now, timer: null };
}
export function undoRun(run) {
  const p = pos(run);
  if (p === 0) return run;
  const logs = { ...run.logs }; delete logs[p - 1];
  const skipped = run.skipped.filter(x => x !== p - 1);
  return { ...run, logs, skipped, timer: null, finished: 0 };
}
export function undoSerie(day, run) {
  const p = pos(run);
  if (p === 0) return run;
  const last = day.steps[p - 1];
  const drop = [];
  for (let i = 0; i < p; i++) if (day.steps[i].index === last.index && day.steps[i].round === last.round) drop.push(i);
  if (!drop.length) return undoRun(run);
  const logs = { ...run.logs }; for (const i of drop) delete logs[i];
  const skipped = run.skipped.filter(x => !drop.includes(x));
  if (Object.keys(logs).length + skipped.length !== drop[0]) return undoRun(run);
  return { ...run, logs, skipped, timer: null, finished: 0 };
}
export function serieRetirable(day, run) {
  const p = pos(run);
  if (p === 0) return 0;
  const last = day.steps[p - 1];
  let n = 0;
  for (let i = 0; i < p; i++) if (day.steps[i].index === last.index && day.steps[i].round === last.round) n++;
  return n;
}
export function jump(run, to) {
  const skipped = [...run.skipped];
  for (let i = pos(run); i < to; i++) skipped.push(i);
  return { ...run, skipped, timer: null };
}
export function expired(j, now) {
  let changed = false;
  const profiles = j.profiles.map(p => {
    const t = pRun(p).timer;
    if (t && (t.rest || t.deadline > 0) && left(t, now) === 0) {
      changed = true;
      const run = pRun(p);
      return saveRun(p, { ...run, timer: t.rest ? null : { ...t, deadline: 0, paused: 0 } });
    }
    return p;
  });
  return changed ? { ...j, profiles } : j;
}

/* ---------- XP et rangs ---------- */
export function comptee(day, run) {
  if (!run || !done(run)) return false;
  const from = WARM.length, to = WARM.length + day.main.length;
  return Object.keys(run.logs).some(k => {
    const i = Number(k);
    return i < day.steps.length && day.steps[i].index >= from && day.steps[i].index < to;
  });
}
export const bilan = wk => !!wk && (Object.keys(wk.values).length > 0 || (wk.measured ?? '') !== '' || (wk.notes ?? '') !== '');
export const completedCount = wk => Object.values(wk?.sessions ?? {}).filter(r => r && r.finished > 0 && Object.keys(r.logs).length > 0).length;
export function weekComptees(wk, u) {
  let n = 0;
  for (let d = 0; d < 4; d++) if (comptee(PLAN[u][d], wk?.sessions?.[d])) n++;
  return n;
}
export function cumul(l) { return l <= 1 ? 0 : (l - 1) * (200 + 25 * (l - 2)) / 2; }
export function coutNiveau(l) { return 100 + 25 * (l - 1); }
export function niveauPour(xp) { let l = 1; while (cumul(l + 1) <= xp) l++; return l; }
export function rangPour(seances) { let i = 0; for (let k = 0; k < RANGS.length; k++) if (seances >= RANGS[k][1]) i = k; return i; }

export function evolution(p, u) {
  const last = Math.max(p.w, ...Object.keys(p.weeks).map(Number), 0);
  const days = PLAN[u];
  let serie = 0, meilleure = 0, finSerie = -1, dernierSerie = 0, dernierFin = -1, xp = 0, seances = 0;
  const gains = [], counts = [];
  for (let week = 0; week <= last; week++) {
    const wk = p.weeks[week] ?? null;
    let n = 0;
    if (wk) for (let d = 0; d < 4; d++) { const run = wk.sessions?.[d]; if (run && comptee(days[d], run)) n++; }
    if (n >= 1) { serie++; finSerie = week; if (serie > meilleure) meilleure = serie; }
    else { if (serie > 0) { dernierSerie = serie; dernierFin = week - 1; } serie = 0; }
    const gain = 25 * n + (n >= 3 ? 20 : 0) + (n === 4 ? 30 : 0) + (n >= 1 ? 10 * Math.min(serie, 4) : 0) + (wk && bilan(wk) ? 15 : 0);
    gains.push(gain); counts.push(n); xp += gain; seances += n;
  }
  const niveau = niveauPour(xp);
  const [lenSerie, finAffichee] = serie > 0 ? [serie, finSerie] : [dernierSerie, dernierFin];
  return {
    seances, xp, niveau, xpNiveau: xp - cumul(niveau), coutNiveau: coutNiveau(niveau), rang: rangPour(seances),
    serie: (lenSerie > 0 && finAffichee >= p.w - 1) ? lenSerie : 0, meilleureSerie: meilleure,
    xpSemaine: gains, seancesSemaine: counts,
    get prochain() { return Math.min(this.rang + 1, RANGS.length - 1); },
    get versProchain() { return this.rang === RANGS.length - 1 ? 0 : RANGS[this.rang + 1][1] - this.seances; },
    get rangMax() { return this.rang === RANGS.length - 1; },
  };
}
export function prochaineRecompense(e) {
  if (e.rangMax) return 'Rang maximal · Légende';
  if (e.versProchain === 1) return 'Sceau ' + RANGS[e.prochain][0] + ' · dans 1 séance';
  return 'Sceau ' + RANGS[e.prochain][0] + ' · dans ' + e.versProchain + ' séances';
}
export function rangFranchi(vu, rang) { return vu >= 0 && rang > vu; }
export function detailSemaine(p, u, week) {
  const days = PLAN[u];
  let serie = 0;
  for (let w = 0; w <= week; w++) {
    const wk = p.weeks[w] ?? null;
    let n = 0;
    if (wk) for (let d = 0; d < 4; d++) if (comptee(days[d], wk.sessions?.[d])) n++;
    if (n >= 1) serie++; else serie = 0;
    if (w === week) {
      if (n === 0) return [];
      const out = [[n === 1 ? 'Séance comptée' : n + ' séances comptées', 25 * n]];
      if (n >= 3) out.push(['Objectif de la semaine', 20]);
      if (n === 4) out.push(['Semaine complète', 30]);
      const s = Math.min(serie, 4);
      out.push(['Série de ' + s + ' semaine' + (s > 1 ? 's' : ''), 10 * s]);
      if (wk && bilan(wk)) out.push(['Bilan de la semaine', 15]);
      return out;
    }
  }
  return [];
}
export function semaineDuRang(p, u, rang) {
  const seuil = RANGS[rang]?.[1] ?? 0;
  if (seuil <= 0) return null;
  const keys = Object.keys(p.weeks).map(Number);
  if (!keys.length) return null;
  const max = Math.max(...keys);
  let total = 0;
  for (let w = 0; w <= max; w++) { total += weekComptees(p.weeks[w], u); if (total >= seuil) return w; }
  return null;
}
export function semaineAtteinte(ev, xpCible) {
  if (xpCible <= 0) return null;
  let sum = 0;
  for (let i = 0; i < ev.xpSemaine.length; i++) { sum += ev.xpSemaine[i]; if (sum >= xpCible) return i; }
  return null;
}
export function cycle(ev, week) {
  const start = Math.floor(week / 8) * 8;
  let sum = 0; const out = [];
  for (let i = 0; i < 8; i++) {
    const idx = start + i;
    const g = ev.xpSemaine[idx];
    if (g !== undefined) sum += g;
    out.push((g !== undefined && idx <= week) ? sum : null);
  }
  return { sum, values: out };
}

/* ---------- Duo ---------- */
export function duoWeek(j) {
  const index = Math.min(...j.profiles.map(p => p.w));
  const weeks = j.profiles.map(p => p.weeks[index] ?? newWeek());
  const previous = Math.min(...j.profiles.map(p => completedCount(p.weeks[index - 1])));
  const targetN = Math.min(3, Math.max(1, previous));
  const counts = weeks.map(w => completedCount(w));
  const achieved = counts.every(n => n >= targetN);
  const goal = targetN === 1 ? 'Une séance chacun' : targetN + ' séances chacun';
  let message;
  if (counts.every(n => n === 4)) message = 'Bravo à tous les deux, les 8 séances sont terminées !';
  else if (achieved) message = 'Bravo à tous les deux, défi relevé !';
  else if (previous >= 3) message = 'Même rythme que la semaine dernière : trois séances chacun, si ça vous va.';
  else if (previous > 0) message = 'Vous aviez chacun terminé au moins ' + previous + (previous === 1 ? ' séance' : ' séances') + ' la semaine dernière.';
  else message = 'Terminez chacun une première séance cette semaine.';
  return { index, weeks, counts, previous, target: targetN, achieved, goal, message };
}

/* ---------- divers ---------- */
export function status(run) {
  if (!run) return 'À faire';
  if (done(run)) return Object.keys(run.logs).length === 0 ? 'Ignorée' : 'Terminée';
  return run.started > 0 ? 'En cours' : 'À faire';
}
export const efforts = n => n === 1 ? '1 effort' : n + ' efforts';
export function exValue(day, run, index) {
  // dernière valeur enregistrée pour un exercice dans une séance
  let last = null;
  const keys = Object.keys(run?.logs ?? {}).map(Number).sort((a, b) => a - b);
  for (const k of keys) if (day.steps[k].index === index) last = run.logs[k].actual;
  return last;
}
export function lastExerciseWeek(p, dayIndex, day, index) {
  for (let w = p.w - 1; w >= 0; w--) {
    const run = p.weeks[w]?.sessions?.[dayIndex];
    if (!run) continue;
    if (Object.keys(run.logs).some(k => day.steps[k]?.index === index)) return w;
  }
  return null;
}

/* ---------- CSV (portage de SetCsv.kt) ---------- */
// Horodatage au format de l'application Android : aaaa-MM-jj HH:mm:ss +HH:MM (ou Z).
function csvStamp(ms, zoneMin) {
  const d = new Date(ms + zoneMin * 60000);
  const p2 = n => String(n).padStart(2, '0');
  const off = zoneMin === 0 ? 'Z' : (zoneMin > 0 ? '+' : '-') + p2(Math.floor(Math.abs(zoneMin) / 60)) + ':' + p2(Math.abs(zoneMin) % 60);
  return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':' + p2(d.getUTCSeconds()) + ' ' + off;
}
export function setsCsv(j, zoneMin) {
  const who = j.who, p = j.profiles[who], days = PLAN[who];
  const rows = [['Profil', 'Cycle', 'Semaine', 'Séance', 'Horodatage', 'Phase', 'Exercice', 'Série ou tour', 'Côté',
    'Unité de charge', 'Charge prévue', 'Charge saisie', 'Répétitions prévues', 'Répétitions saisies',
    'Secondes prévues', 'Secondes saisies']];
  const start = Math.floor(p.w / 8) * 8;
  const zone = zoneMin ?? -new Date().getTimezoneOffset();
  for (let w = start; w < start + 8; w++) {
    const week = p.weeks[w]; if (!week) continue;
    for (const dIdx of Object.keys(week.sessions ?? {}).map(Number).sort((a, b) => a - b)) {
      const run = week.sessions[dIdx]; const day = days[dIdx];
      for (const k of Object.keys(run.logs).map(Number).sort((a, b) => a - b)) {
        const step = day.steps[k]; const ex = day.at(k); const a = run.logs[k].actual;
        const when = run.logs[k].at > 0 ? csvStamp(run.logs[k].at, zone) : '';
        rows.push([ATHLETES[who], Math.floor(w / 8) + 1, w % 8 + 1, dIdx + 1, when, day.section(step.index), ex.name,
          step.round, step.side === 0 ? 'Gauche' : step.side === 1 ? 'Droite' : '',
          weighted(ex) ? kgUnit(ex) : '', weighted(ex) ? num(ex.kg) : '', weighted(ex) ? num(a.kg) : '',
          ex.reps > 0 ? ex.reps : '', ex.reps > 0 ? a.reps : '', ex.seconds > 0 ? ex.seconds : '', ex.seconds > 0 ? a.seconds : '']);
      }
    }
  }
  const esc = v => { const s = String(v); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '\uFEFF' + rows.map(r => r.map(esc).join(';')).join('\r\n') + '\r\n';
}

/* ---------- chargement / validation ---------- */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Journal illisible');
  if (raw.format !== FORMAT) throw new Error('Format inconnu : ' + String(raw.format));
  if (!Array.isArray(raw.profiles) || raw.profiles.length !== 2) throw new Error('Deux profils attendus');
  if (![0, 1].includes(raw.who)) throw new Error('Profil actif invalide');
  const j = { ...newJournal(), ...raw };
  j.profiles = raw.profiles.map((p, u) => {
    const prof = { ...newProfile(), ...p };
    if (!(prof.w >= 0 && prof.w <= 799) || !(prof.d >= 0 && prof.d <= 3)) throw new Error('Semaine invalide');
    prof.weeks = {};
    for (const [k, wk] of Object.entries(p.weeks ?? {})) {
      const w = Number(k);
      if (!(w >= 0 && w <= 799)) throw new Error('Semaine hors limite');
      const week = { ...newWeek(), ...wk };
      week.sessions = {};
      for (const [dk, run] of Object.entries(wk?.sessions ?? {})) {
        const d = Number(dk);
        if (!(d >= 0 && d <= 3)) continue;
        const r = { ...newRun(), ...run };
        r.skipped = Array.isArray(run?.skipped) ? run.skipped.filter(x => Number.isInteger(x)) : [];
        r.logs = {}; for (const [lk, en] of Object.entries(run?.logs ?? {})) r.logs[Number(lk)] = { actual: { kg: 0, reps: 0, seconds: 0, ...(en?.actual ?? {}) }, at: en?.at ?? 0 };
        r.custom = {}; for (const [ck, t] of Object.entries(run?.custom ?? {})) r.custom[Number(ck)] = { kg: 0, reps: 0, seconds: 0, ...t };
        week.sessions[d] = r;
      }
      week.values = {}; for (const [vk, val] of Object.entries(wk?.values ?? {})) week.values[Number(vk)] = Number(val);
      prof.weeks[w] = week;
    }
    return prof;
  });
  return j;
}

export function encode(j) {
  const clean = {
    format: j.format, who: j.who,
    profiles: j.profiles.map(p => ({
      w: p.w, d: p.d,
      weeks: Object.fromEntries(Object.entries(p.weeks).map(([k, wk]) => [k, {
        sessions: Object.fromEntries(Object.entries(wk.sessions).map(([d, r]) => [d, {
          started: r.started, finished: r.finished,
          logs: Object.fromEntries(Object.entries(r.logs).map(([kk, en]) => [kk, { actual: { kg: en.actual.kg, reps: en.actual.reps, seconds: en.actual.seconds }, at: en.at }])),
          skipped: r.skipped,
          custom: Object.fromEntries(Object.entries(r.custom).map(([ck, t]) => [ck, { kg: t.kg, reps: t.reps, seconds: t.seconds }])),
          timer: r.timer ? { rest: r.timer.rest, total: r.timer.total, deadline: r.timer.deadline, paused: r.timer.paused ?? 0 } : null,
          effort: r.effort, energy: r.energy, note: r.note, pain: r.pain,
        }])),
        values: wk.values, measured: wk.measured, notes: wk.notes, coach: wk.coach,
      }])),
    })),
    sound: j.sound, vibration: j.vibration, awake: j.awake, voice: j.voice,
  };
  return JSON.stringify(clean);
}

export { summary, targetOfEx, weekName, weekShort, clock, num, MEASURES };
