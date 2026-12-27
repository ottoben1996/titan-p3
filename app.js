// Titan · Programme 3 — interface web (version 1.6.2)
import * as P from './program.js';
import * as E from './engine.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const KEY = 'titan-p3-web', SEENK = 'titan-p3-vu', META = 'titan-p3-meta';
const TINT = ['#B8F36B', '#8FD3FF'];

/* ---------- stockage ---------- */
function loadJournal() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { /* stockage indisponible */ }
  if (!raw) return E.newJournal();
  try { return E.normalize(JSON.parse(raw)); } catch (e) {
    try { localStorage.setItem(KEY + '-illisible', raw); } catch (e2) { /* rien */ }
    return E.newJournal();
  }
}
function loadSeen() {
  try { const v = JSON.parse(localStorage.getItem(SEENK) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
}
function loadMeta() { try { return JSON.parse(localStorage.getItem(META) || '{}') || {}; } catch (e) { return {}; } }
function saveMeta() { try { localStorage.setItem(META, JSON.stringify(META_D)); } catch (e) { /* rien */ } }
const META_D = loadMeta();

const S = {
  j: loadJournal(), tab: 'seance', page: 'main', dialog: null, promo: null, toast: '', showAll: false, bareme: false,
  histDay: null, installEvt: null, importRaw: null, wake: null,
};

function currentRang(j, u) { return E.evolution(j.profiles[u], u).rang; }
function initSeen() {
  let seen = loadSeen();
  if (!seen || typeof seen !== 'object') seen = {};
  for (const u of [0, 1]) if (typeof seen[u] !== 'number') seen[u] = currentRang(S.j, u);
  S.seen = seen;
  try { localStorage.setItem(SEENK, JSON.stringify(seen)); } catch (e) { /* rien */ }
}
initSeen();

function persist() { try { localStorage.setItem(KEY, E.encode(S.j)); } catch (e) { /* rien */ } }
function save(next) {
  S.j = next;
  persist();
  const u = next.who, ev = E.evolution(next.profiles[u], u), vu = S.seen[u];
  if (typeof vu === 'number' && E.rangFranchi(vu, ev.rang)) {
    S.seen[u] = ev.rang;
    try { localStorage.setItem(SEENK, JSON.stringify(S.seen)); } catch (e) { /* rien */ }
    S.promo = { u, rang: ev.rang };
  }
  render();
}

const j = () => S.j;
const prof = () => S.j.profiles[S.j.who];
const day = () => E.curDay(S.j);
const run = () => E.pRun(prof());
const week = () => E.pWeek(prof(), prof().w) ?? E.newWeek();
const ev = () => E.evolution(prof(), S.j.who);

function toast(msg) { S.toast = msg; render(); clearTimeout(toast._t); toast._t = setTimeout(() => { S.toast = ''; render(); }, 2600); }

/* ---------- minuteurs, son, vibration ---------- */
let tickH = null;
function scheduleTick() {
  const t = run().timer;
  if (t && !tickH) tickH = setInterval(tick, 250);
  if (!t && tickH) { clearInterval(tickH); tickH = null; }
}
function tick() {
  const r = E.pRun(prof());
  if (!r.timer) { scheduleTick(); return; }
  const now = Date.now();
  const next = E.expired(S.j, now);
  if (next !== S.j) {
    if (r.timer.rest) signal();
    S.j = next; persist(); render();
    return;
  }
  const l = E.left(r.timer, now);
  const c = document.getElementById('tclock'); if (c) c.textContent = E.clock(l);
  const cap = document.getElementById('tcap'); if (cap) cap.textContent = E.timerCaption(r.timer, now);
  const fill = document.getElementById('tfill'); if (fill && r.timer.total) fill.style.width = Math.round(100 * (1 - l / r.timer.total)) + '%';
}
let audio = null;
function beep() {
  if (!S.j.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    for (const d of [0, 0.38, 0.76]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.3, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      o.connect(g).connect(audio.destination); o.start(t + d); o.stop(t + d + 0.32);
    }
  } catch (e) { /* audio indisponible */ }
}
function vibrate() { if (S.j.vibration && navigator.vibrate) { try { navigator.vibrate([180, 90, 180]); } catch (e) { /* rien */ } } }
function signal() { beep(); vibrate(); }

async function wake(on) {
  try {
    if (on && S.j.awake && 'wakeLock' in navigator) { S.wake = S.wake || await navigator.wakeLock.request('screen'); }
    else if (!on && S.wake) { S.wake.release(); S.wake = null; }
  } catch (e) { /* refusé */ }
}

/* ---------- icônes ---------- */
const svg = (d, extra = '') => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const IC = {
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.09a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>'),
  fitness: svg('<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>'),
  duo: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  chart: svg('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'),
  x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  back: svg('<path d="m15 18-6-6 6-6"/>'),
  print: svg('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
};
function seal(rang, size = 86, color = TINT[0]) {
  const c = size / 2, r = size * 0.46;
  const letter = E.RANGS[rang][0].slice(0, 1);
  const pts = [];
  const n = Math.max(1, rang);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    pts.push('<circle cx="' + (c + Math.cos(a) * r * 0.79).toFixed(1) + '" cy="' + (c + Math.sin(a) * r * 0.79).toFixed(1) + '" r="' + (size / 52).toFixed(1) + '" fill="' + color + '"/>');
  }
  return '<svg class="seal" style="width:' + size + 'px;height:' + size + 'px" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
    '<circle cx="' + c + '" cy="' + c + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="' + (size / 32).toFixed(1) + '" opacity=".92"/>' +
    '<circle cx="' + c + '" cy="' + c + '" r="' + (r * 0.66).toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="' + (size / 80).toFixed(1) + '" opacity=".5"/>' +
    pts.join('') +
    '<text x="' + c + '" y="' + (c + size * 0.08).toFixed(1) + '" text-anchor="middle" font-size="' + (size * 0.27).toFixed(1) + '" font-weight="800" fill="' + color + '" font-family="system-ui,sans-serif">' + letter + '</text>' +
    '</svg>';
}

/* ---------- navigation & rendu ---------- */
function go(page) {
  S.page = page;
  if (page === 'workout') wake(true); else wake(false);
  render();
}
function render() {
  const app = document.getElementById('app');
  const main = S.page === 'main';
  const viewKey = S.page + ':' + (S.page === 'main' ? S.tab : '');
  if (viewKey !== S._view) { S._view = viewKey; window.scrollTo(0, 0); }
  app.classList.toggle('nodock', !main);
  let html = '';
  if (S.page === 'main') html = S.tab === 'duo' ? vDuo() : S.tab === 'suivi' ? vSuivi() : vHome();
  else if (S.page === 'workout') html = vWorkout();
  else if (S.page === 'recap') html = vRecap();
  else if (S.page === 'evolution') html = vEvolution();
  else if (S.page === 'settings') html = vSettings();
  if (S.promo) html += promoHtml();
  app.innerHTML = html;
  const dock = document.getElementById('dock');
  dock.classList.toggle('on', main);
  dock.innerHTML = main ? dockHtml() : '';
  const modal = document.getElementById('modal');
  modal.classList.toggle('on', !!S.dialog);
  modal.innerHTML = S.dialog ? sheetHtml(S.dialog) : '';
  const t = document.getElementById('toast');
  t.textContent = S.toast || '';
  t.classList.toggle('on', !!S.toast);
  document.body.classList.toggle('nomotion', META_D.motion === true);
  bindHold();
  scheduleTick();
}
function dockHtml() {
  const item = (tab, label, icon) => '<button data-act="tab" data-tab="' + tab + '" class="' + (S.tab === tab ? 'on' : '') + '" aria-label="' + label + '">' + icon + label + '</button>';
  return '<div class="tabs">' + item('seance', 'Séance', IC.fitness) + item('duo', 'Duo', IC.duo) + item('suivi', 'Suivi', IC.chart) + '</div>';
}
function topbar(extra = '') {
  const laura = S.j.who === 1;
  return '<div class="top"><div class="brand">TITAN' + extra + '</div>' +
    '<button class="who' + (laura ? ' laura' : '') + '" data-act="who" aria-label="Changer de profil"><i></i>' + P.ATHLETES[S.j.who] + '</button>' +
    '<button class="iconbtn" data-act="goto" data-p="settings" aria-label="Réglages">' + IC.gear + '</button></div>';
}

/* ---------- accueil / séance ---------- */
function exListHtml(d, mainOnly) {
  let html = '';
  if (mainOnly) {
    d.main.forEach((e) => {
      const i = d.exercises.indexOf(e);
      html += '<li><button class="row grow" style="border:0;text-align:left" data-act="exopen" data-i="' + i + '">' +
        '<span class="grow"><span class="exn" style="display:block">' + esc(e.name) + '</span>' +
        '<span class="exs">' + esc(P.summary(e)) + '</span></span><span class="chev">›</span></button></li>';
    });
  } else {
    let last = '';
    d.exercises.forEach((e, i) => {
      const sec = d.section(i);
      if (sec !== last) { html += '<li style="display:block;border:0;padding:14px 0 2px"><div class="sect" style="margin:0">' + esc(sec) + '</div></li>'; last = sec; }
      html += '<li><button class="row grow" style="border:0;text-align:left" data-act="exopen" data-i="' + i + '">' +
        '<span class="grow"><span class="exn" style="display:block">' + esc(e.name) + '</span>' +
        '<span class="exs">' + esc(P.summary(e)) + '</span></span><span class="chev">›</span></button></li>';
    });
  }
  return html;
}
function vHome() {
  const u = S.j.who, p = prof(), d = day(), r = run(), e = ev();
  const wk = E.pWeek(p, p.w);
  const comptees = E.weekComptees(wk, u);
  const pct = Math.min(100, Math.round(100 * e.xpNiveau / Math.max(1, e.coutNiveau)));
  let html = topbar();
  html += '<button class="band" data-act="goto" data-p="evolution">' +
    '<div class="rankline"><b>' + esc(E.RANGS[e.rang][0].toUpperCase()) + '</b><span>· Niveau ' + e.niveau + '</span></div>' +
    '<div class="xpbar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="xpline"><span>' + e.xpNiveau + ' / ' + e.coutNiveau + ' XP</span><span>' + P.weekName(p.w) + '</span></div>' +
    '<div class="next">' + esc(E.prochaineRecompense(e)) + '</div></button>';
  html += '<div class="weekbar"><button data-act="prevweek" ' + (p.w === 0 ? 'disabled' : '') + ' aria-label="Semaine précédente">‹</button>' +
    '<div class="wk">Semaine ' + (p.w % 8 + 1) + ' sur 8<span class="small" style="display:block">Cycle ' + (Math.floor(p.w / 8) + 1) + '</span></div>' +
    '<button data-act="nextweek" ' + (p.w >= 799 ? 'disabled' : '') + ' aria-label="Semaine suivante">›</button></div>';
  let pills = '';
  for (let i = 0; i < 4; i++) {
    const rr = wk?.sessions?.[i];
    const done = E.comptee(P.PLAN[u][i], rr), part = !done && rr && rr.started > 0;
    pills += '<button class="daypill' + (i === p.d ? ' on' : '') + (done ? ' done' : '') + (part ? ' part' : '') + '" data-act="day" data-d="' + i + '" aria-label="Séance ' + (i + 1) + '">' + (done ? '✓' : pad2(i + 1)) + '</button>';
  }
  html += '<div class="days">' + pills + '</div><div class="daycount">' + comptees + '/4 séances</div>';

  html += '<div class="card">' +
    '<div class="small">Séance ' + pad2(p.d + 1) + ' · ' + esc(E.status(r)) + '</div>' +
    '<div class="h1" style="margin-top:2px">' + esc(d.cleanTitle()) + '</div>' +
    '<div class="row between" style="margin-top:6px"><span class="sub">' + d.main.length + ' exercices</span>' +
    '<button class="link" data-act="showall">' + (S.showAll ? 'Réduire' : 'Tout voir') + '</button></div>' +
    '<ul class="exlist">' + exListHtml(d, !S.showAll) + '</ul>' +
    '<div style="margin-top:16px">' + (E.done(r)
      ? '<button class="btn ghost" data-act="openrecap">Voir le récap</button>'
      : '<button class="btn" data-act="start">' + (r.started > 0 ? 'Reprendre la séance' : 'Démarrer la séance') + '</button>') + '</div>' +
    '</div>';
  if (r.timer?.rest && !E.done(r)) html += '<div class="specline">' + esc(E.timerCaption(r.timer, Date.now())) + ' — <button class="link" data-act="start">reprendre</button></div>';
  return html;
}

/* ---------- séance en cours ---------- */
function vWorkout() {
  const u = S.j.who, p = prof(), d = day(), r = run();
  if (E.done(r)) { return vRecap(); }
  const total = d.steps.length, at = Math.min(E.pos(r), total - 1), step = d.steps[at], e = d.at(at);
  const t = E.target(d, step.index, r);
  const pct = Math.round(100 * (E.pos(r) + 1) / total);
  const now = Date.now();

  let html = '<div class="wk">';
  html += '<div class="wktop"><button class="iconbtn plain" data-act="leave" aria-label="Quitter la séance">' + IC.x + '</button>' +
    '<div class="lbl">Séance ' + pad2(p.d + 1) + ' · ' + esc(d.section(step.index)) + '</div>' +
    '<div class="cnt">' + (E.pos(r) + 1) + ' / ' + total + '</div></div>';
  html += '<div class="bar"><i style="width:' + pct + '%"></i></div>';
  html += '<div class="wkbody"><div class="wksec">' + esc(d.section(step.index)) + '</div>' +
    '<div class="wktitle">' + esc(e.name) + '</div>' +
    '<div class="wkcue">' + esc(e.cue || ' ') + '</div>' +
    '<div class="wkset">' + esc(P.stepLabel(e, step)) + '</div></div>';

  if (r.timer) {
    const rest = r.timer.rest;
    html += '<div class="timerbox' + (rest ? ' rest' : '') + '">' +
      '<div class="tclock" id="tclock">' + P.clock(E.left(r.timer, now)) + '</div>' +
      '<div class="tcap" id="tcap">' + esc(E.timerCaption(r.timer, now)) + '</div>' +
      '<div class="bar" style="margin-top:14px"><i id="tfill" style="width:' + (rest ? Math.round(100 * (1 - E.left(r.timer, now) / Math.max(1, r.timer.total))) : 0) + '%;transition:none"></i></div>' +
      '</div>';
    html += '<div class="actions">';
    if (rest) {
      html += '<div class="chips"><button class="chipbtn" data-act="restadjust" data-delta="-15">−15 s</button>' +
        '<button class="chipbtn primary" data-act="skiprest">Passer le repos</button>' +
        '<button class="chipbtn" data-act="restadjust" data-delta="15">+15 s</button></div>';
      html += '<button class="btn ghost sm" data-act="pause">' + (r.timer.deadline > 0 ? 'Mettre en pause' : 'Reprendre le repos') + '</button>';
      if (E.pos(r) > 0 && r.logs[E.pos(r) - 1]) html += '<div class="linksrow"><button class="link" data-act="undoserie">Annuler la série</button></div>';
    } else {
      html += '<button class="btn ghost sm" data-act="pause">' + (r.timer.deadline > 0 ? 'Mettre en pause' : 'Reprendre le chrono') + '</button>';
      if (E.left(r.timer, now) === 0) html += '<div class="chips"><button class="chipbtn main" data-act="fait">Fait</button></div>';
      else html += '<div class="linksrow"><button class="link" data-act="stoptimer">Arrêter le chrono</button></div>';
    }
    html += '</div>';
    html += '<div class="linksrow"><button class="link" data-act="geneopen">Gêne ?</button>' +
      '<button class="link" data-act="endopen">Terminer la séance…</button></div>';
    return html + '</div>';
  }

  html += '<div class="wktarget">' + esc(P.summary(e, t)) + '</div>';
  const prev = lastWeekLine(d, p, p.d, step.index, e);
  if (prev) html += '<div class="wktargetsmall">' + esc(prev) + '</div>';

  html += '<div class="actions">';
  if (e.reps > 0) {
    html += '<div class="chips"><button class="chipbtn" data-act="delta" data-delta="-2">−2</button>' +
      '<button class="chipbtn" data-act="delta" data-delta="-1">−1</button>' +
      '<button class="chipbtn main" data-act="fait">Fait</button>' +
      '<button class="chipbtn" data-act="delta" data-delta="1">+1</button></div>';
  } else {
    html += '<div class="chips"><button class="chipbtn" data-act="delta" data-delta="-15">−15 s</button>' +
      '<button class="chipbtn' + (t.seconds > 0 ? '' : ' main') + '" data-act="fait">Fait</button>' +
      '<button class="chipbtn" data-act="delta" data-delta="15">+15 s</button></div>';
  }
  if (t.seconds > 0) html += '<button class="btn" data-act="chrono">Lancer le chrono</button>';
  html += '</div>';
  html += '<div class="linksrow">' +
    '<button class="link" data-act="modify">Modifier</button>' +
    '<button class="link" data-act="skip">Ignorer</button>' +
    (E.pos(r) > 0 && r.logs[E.pos(r) - 1] ? '<button class="link" data-act="undoserie">Annuler la série</button>' : '') +
    '</div>';
  html += '<div class="linksrow"><button class="link" data-act="geneopen">Gêne ?</button>' +
    (E.pos(r) > 0 ? '<button class="link" data-act="endopen">Terminer la séance…</button>' : '') +
    '<button class="link danger" data-act="abandonopen">Abandonner la séance</button></div>';
  return html + '</div>';
}
function lastWeekLine(d, p, dIdx, index, e) {
  const w = E.lastExerciseWeek(p, dIdx, d, index);
  if (w == null) return '';
  const v = E.exValue(d, p.weeks[w]?.sessions?.[dIdx], index);
  if (!v) return '';
  return 'Dernière fois · ' + P.weekShort(w) + ' · ' + P.summary(e, v);
}

/* ---------- récap ---------- */
function vRecap() {
  const u = S.j.who, p = prof(), d = day(), r = run(), e = ev();
  const wk = E.pWeek(p, p.w);
  const lignes = E.detailSemaine(p, u, p.w);
  const total = lignes.reduce((a, l) => a + l[1], 0);
  const comp = E.comptee(d, r);
  const dur = r.started > 0 && r.finished > 0 ? Math.max(0, Math.round((r.finished - r.started) / 60000)) : 0;
  let html = '<div class="wk">';
  html += '<div class="wktop"><button class="iconbtn plain" data-act="leave" aria-label="Retour">' + IC.x + '</button>' +
    '<div class="lbl">Séance ' + pad2(p.d + 1) + ' · ' + esc(d.cleanTitle()) + '</div></div>';
  html += '<div class="h1" style="margin:8px 0 4px">' + (r.logs && Object.keys(r.logs).length ? 'Séance terminée' : 'Séance ignorée') + '</div>';
  html += '<div class="sub">' + esc(E.status(r)) + ' · ' + E.efforts(Object.keys(r.logs).length) +
    (r.skipped.length ? ' · ' + r.skipped.length + ' étape' + (r.skipped.length > 1 ? 's' : '') + ' ignorée' + (r.skipped.length > 1 ? 's' : '') : '') +
    (dur > 0 ? ' · ' + dur + ' min' : '') + '</div>';

  html += '<div class="card"><div class="h2" style="margin-top:0">XP de la semaine</div>';
  if (lignes.length) {
    lignes.forEach(l => { html += '<div class="row between"><span class="sub">' + esc(l[0]) + '</span><span class="strong">+' + l[1] + ' XP</span></div>'; });
    html += '<div class="sep"></div><div class="row between"><span class="strong">Cette semaine</span><span class="strong accent">' + total + ' XP</span></div>';
  }
  html += '<div style="margin-top:10px">' + (comp
    ? '<div class="strong accent">Cette séance : +25 XP</div>'
    : '<div class="small">Séance non comptée : aucun exercice principal validé.</div>') + '</div></div>';

  html += '<div class="card"><div class="h2" style="margin-top:0">Mon ressenti</div>';
  html += '<label class="lbl">Effort (0 à 10) — ' + (r.effort || 0) + '/10</label>' +
    '<input class="field" type="range" min="0" max="10" step="1" value="' + (r.effort || 0) + '" data-act="seteffort" aria-label="Effort sur 10">';
  html += '<div class="small" style="margin-top:10px">Énergie</div><div class="chips" style="justify-content:flex-start">';
  for (let i = 1; i <= 5; i++) html += '<button class="chipbtn' + (r.energy === i ? ' primary' : '') + '" data-act="setenergy" data-v="' + i + '">' + i + '</button>';
  html += '</div>';
  html += '<label class="lbl" for="noteR">Note</label><textarea class="field" id="noteR" placeholder="Comment s’est passée la séance ?">' + esc(r.note || '') + '</textarea>';
  html += '<label class="lbl" for="painR">Gêne ou douleur</label><textarea class="field" id="painR" style="min-height:70px" placeholder="Rien de particulier">' + esc(r.pain || '') + '</textarea>';
  html += '<button class="btn sm" style="margin-top:12px" data-act="saveressenti">Enregistrer le ressenti</button>';
  if (r.effort) html += '<div class="small" style="margin-top:6px">Effort enregistré : ' + r.effort + '/10</div>';
  html += '</div>';

  html += '<div class="actions"><button class="btn ghost" data-act="bilanfromrecap">Voir le bilan de la semaine</button>' +
    '<button class="btn" data-act="leave">Retour à l’accueil</button></div>';
  return html + '</div>';
}

/* ---------- suivi ---------- */
function vSuivi() {
  const u = S.j.who, p = prof(), e = ev();
  const wk = E.pWeek(p, p.w) ?? E.newWeek();
  const days = P.PLAN[u];
  const n = E.weekComptees(wk, u);
  const hasBilan = E.bilan(wk);
  const lignes = E.detailSemaine(p, u, p.w);
  const xpWk = lignes.reduce((a, l) => a + l[1], 0);
  let html = topbar();
  html += '<div class="row between"><div class="h1">Mon suivi</div><button class="link" data-act="weeksopen">Historique</button></div>';
  html += '<div class="card"><div class="sub">' + P.weekName(p.w) + '</div>' +
    '<div class="row" style="margin-top:6px;align-items:baseline"><div class="h1">' + n + '/4</div><div class="sub" style="margin-left:8px">séances terminées' + (xpWk ? ' · ' + xpWk + ' XP' : '') + '</div></div>';
  let seg = '';
  for (let i = 0; i < 4; i++) seg += '<i style="flex:1;height:6px;border-radius:999px;background:' + (E.comptee(days[i], wk.sessions?.[i]) ? 'var(--accent)' : '#22302A') + ';display:block"></i>';
  html += '<div class="row" style="gap:5px;margin-top:12px">' + seg + '</div></div>';

  html += '<button class="card tight" style="display:block;width:100%;text-align:left" data-act="goto" data-p="evolution">' +
    '<div class="row between"><div><div class="strong">Mon évolution</div><div class="sub">' + esc(E.RANGS[e.rang][0]) + ' · Niveau ' + e.niveau + ' · ' + e.xp + ' XP</div></div>' +
    '<span class="chev" style="margin:0">›</span></div></button>';

  html += '<button class="card tight" style="display:block;width:100%;text-align:left" data-act="bilanopen">' +
    '<div class="row between"><div><div class="strong">Bilan de la semaine</div>' +
    '<div class="sub">' + (hasBilan ? 'Bilan fait · 15 XP' : (wk.notes ? esc(wk.notes.slice(0, 60)) : 'Écrire mon bilan')) + '</div></div>' +
    '<span class="chev" style="margin:0">›</span></div></button>';

  const hasData = Object.keys(wk.sessions ?? {}).some(d => wk.sessions[d].started > 0 || E.pos(wk.sessions[d]) > 0) || E.bilan(wk);
  html += '<div class="small" style="margin:2px 0 12px">' + (hasData ? 'Semaine enregistrée sur cet appareil' : 'Aucune donnée pour cette semaine') + '</div>';

  html += '<button class="btn ghost" data-act="measuresopen">Saisir mes mesures</button>';
  html += '<div class="row" style="gap:8px;margin-top:10px">' +
    '<button class="btn ghost grow" data-act="curvesopen">Mes courbes</button>' +
    '<button class="btn ghost grow" data-act="pdfopen">Bilans PDF</button></div>';
  html += '<div class="row between" style="margin-top:4px"><button class="link" data-act="csv">Mes séries en CSV</button>' +
    (p.w < 799 ? '<button class="link" data-act="nextopen">Changer de semaine</button>' : '') + '</div>';

  // mesures
  const vals = Object.entries(wk.values || {});
  if (vals.length) {
    html += '<div class="card tight"><div class="strong" style="margin-bottom:4px">Mesures' + (wk.measured ? ' · ' + esc(wk.measured) : '') + '</div>';
    vals.sort((a, b) => a[0] - b[0]).forEach(([i, v]) => { html += '<div class="row between"><span class="sub">' + esc(P.MEASURES[i]) + '</span><span>' + P.num(v) + ' ' + P.unit(Number(i)) + '</span></div>'; });
    html += '</div>';
  }

  // journal de la semaine
  html += '<div class="h2">Journal de la semaine</div><div>';
  days.forEach((d, i) => {
    const r = wk.sessions?.[i];
    const comp = E.comptee(d, r);
    const cls = comp ? 'done' : (r && r.started > 0 ? 'part' : '');
    html += '<button class="jrow" data-act="choseday" data-d="' + i + '">' +
      '<span class="jnum ' + cls + '">' + (comp ? '✓' : pad2(i + 1)) + '</span>' +
      '<span class="grow"><span class="jt" style="display:block">' + esc(d.cleanTitle()) + '</span>' +
      '<span class="js">' + esc(E.status(r)) + (r ? ' · ' + E.efforts(Object.keys(r.logs).length) : '') + (r && r.effort > 0 ? ' · Effort ' + r.effort + '/10' : '') + '</span></span>' +
      '<span class="chev" style="margin:0">›</span></button>';
  });
  html += '</div>';

  // zones
  const zones = {};
  days.forEach((d, di) => {
    const r = wk.sessions?.[di]; if (!r) return;
    Object.keys(r.logs).forEach(k => { const z = d.at(Number(k)).zone; if (z) zones[z] = (zones[z] || 0) + 1; });
  });
  const zk = Object.keys(zones);
  if (zk.length) {
    const max = Math.max(...zk.map(z => zones[z]));
    html += '<div class="h2">Séries par zone</div><div class="card">';
    zk.sort((a, b) => zones[b] - zones[a]).forEach(z => {
      html += '<div class="zone"><span class="zn">' + esc(z) + '</span><span class="zbar"><i style="width:' + Math.round(100 * zones[z] / max) + '%"></i></span><span class="zv">' + zones[z] + '</span></div>';
    });
    html += '</div>';
  }

  // progression par exercice
  const hd = S.histDay == null ? p.d : S.histDay;
  const hday = days[hd];
  let pills = '';
  for (let i = 0; i < 4; i++) pills += '<button class="daypill' + (i === hd ? ' on' : '') + '" data-act="histday" data-d="' + i + '" style="min-height:48px">' + pad2(i + 1) + '</button>';
  html += '<div class="card"><div class="h2" style="margin-top:0">Progression par exercice</div>' +
    '<div class="sub">Cycle ' + (Math.floor(p.w / 8) + 1) + ' · Sélectionne une séance</div>' +
    '<div class="days" style="margin-top:10px">' + pills + '</div>' +
    '<div class="sect" style="margin-top:12px">' + esc(hday.cleanTitle()) + '</div>';
  hday.main.forEach((e2) => {
    const idx = hday.exercises.indexOf(e2);
    const cur = E.exValue(hday, wk.sessions?.[hd], idx);
    const pw = E.lastExerciseWeek(p, hd, hday, idx);
    const pv = pw != null ? E.exValue(hday, p.weeks[pw]?.sessions?.[hd], idx) : null;
    html += '<div style="padding:10px 0;border-top:1px solid var(--edge)"><div class="strong" style="font-size:15px">' + esc(e2.name) + '</div>' +
      '<div class="sub">' + (cur ? esc(P.summary(e2, cur)) : '—') + '</div>' +
      (pw != null && pv ? '<div class="small">' + P.weekShort(pw) + ' · ' + esc(P.summary(e2, pv)) + '</div>' : '') + '</div>';
  });
  html += '</div>';

  html += '<div class="h2">Notes de la semaine</div>';
  if (wk.notes) html += '<p class="sub" style="font-size:15px">' + esc(wk.notes) + '</p>';
  if (wk.coach) html += '<div class="h2" style="font-size:16px">Retour du coach</div><p class="sub" style="font-size:15px">' + esc(wk.coach) + '</p>';
  if (!wk.notes && !wk.coach) html += '<p class="sub">Aucune note pour cette semaine</p>';
  return html;
}

/* ---------- duo ---------- */
function vDuo() {
  const jj = S.j, dw = E.duoWeek(jj);
  const note = dw.counts.every(n => n === 4) ? 'Bravo ' + P.ATHLETES[0] + ' et ' + P.ATHLETES[1] + ' ! Les huit séances sont terminées.'
    : dw.achieved ? 'Bravo ' + P.ATHLETES[0] + ' et ' + P.ATHLETES[1] + ' ! Défi relevé.'
    : (dw.weeks.reduce((a, w, i) => a + Math.max(0, dw.target - dw.counts[i]), 0) === 1 ? 'Il vous reste une séance pour réussir ensemble.' : dw.message);
  let html = topbar();
  html += '<div class="h1" style="margin-bottom:4px">Duo</div>';
  html += '<div class="card"><div class="accent strong" style="font-size:13px">Défi duo · semaine commune · C' + (Math.floor(dw.index / 8) + 1) + ' S' + (dw.index % 8 + 1) + '</div>';
  if (jj.profiles[jj.who].w > dw.index) html += '<div class="small" style="margin-top:3px">Le défi porte sur la semaine où vous êtes tous les deux.</div>';
  html += '<div style="font-size:21px;font-weight:800;margin-top:6px">' + esc(dw.goal) + '</div>';
  html += '<div class="' + (dw.achieved ? 'strong' : 'sub') + '" style="margin-top:4px' + (dw.achieved ? ';color:var(--ink)' : '') + '">' + esc(note) + '</div>';
  [0, 1].forEach((user) => {
    const n = dw.counts[user];
    const other = user !== jj.who;
    const timer = E.pRun(jj.profiles[user]).timer;
    const status = timer ? E.timerCaption(timer, Date.now()) : n >= dw.target ? 'Objectif atteint' : n + 1 === dw.target ? 'Encore une séance' : 'Encore ' + (dw.target - n) + ' séances';
    const color = TINT[user];
    let seg = '';
    for (let k = 0; k < 4; k++) seg += '<i style="flex:1;height:5px;border-radius:999px;display:block;background:' + (k < n ? color : k < dw.target ? color + '5C' : '#1F2A26') + '"></i>';
    html += '<button class="jrow" style="align-items:flex-start' + (other ? '' : ';cursor:default') + '" ' + (other ? 'data-act="switchto" data-u="' + user + '"' : '') + '>' +
      '<span style="width:12px;height:12px;border-radius:50%;background:' + color + ';margin-top:6px;flex:none"></span>' +
      '<span class="grow"><span class="jt" style="display:block">' + P.ATHLETES[user] + ' · ' + n + '/4 séances</span>' +
      '<span class="js" style="color:' + color + '">' + esc(status) + '</span>' +
      '<span class="row" style="gap:4px;margin-top:6px">' + seg + '</span></span></button>';
  });
  const partner = 1 - jj.who;
  if (jj.profiles[jj.who] && E.pRun(prof()).timer?.rest && !E.done(E.pRun(jj.profiles[partner])) && !E.pRun(jj.profiles[partner]).timer) {
    html += '<button class="link" style="margin-top:8px" data-act="switchto" data-u="' + partner + '">Passer à ' + P.ATHLETES[partner] + ' pendant le repos</button>';
  }
  html += '</div>';
  return html;
}

/* ---------- mon évolution ---------- */
function vEvolution() {
  const u = S.j.who, p = prof(), e = ev();
  const cyc = E.cycle(e, p.w);
  const max = Math.max(1, ...cyc.values.filter(v => v != null));
  const nxt = e.coutNiveau - e.xpNiveau;
  const wkLvl = E.semaineAtteinte(e, E.cumul(e.niveau));
  let html = '<div class="top"><button class="iconbtn plain" data-act="back" aria-label="Retour">' + IC.back + '</button>' +
    '<div class="brand" style="text-align:center">Mon évolution</div>' +
    '<div class="who' + (u === 1 ? ' laura' : '') + '" style="pointer-events:none"><i></i>' + P.ATHLETES[u] + '</div></div>';
  html += '<div class="card"><div class="rankcard">' + seal(e.rang, 86, TINT[u]) +
    '<div class="grow"><div class="rname">' + esc(E.RANGS[e.rang][0]) + '</div>' +
    '<div class="sub">Niveau ' + e.niveau + ' · ' + e.xp + ' XP' + (e.rangMax ? '' : ' · Niveau ' + (e.niveau + 1) + ' dans ' + nxt + ' XP') + '</div>' +
    '<div class="pbar"><i style="width:' + Math.min(100, Math.round(100 * e.xpNiveau / Math.max(1, e.coutNiveau))) + '%"></i></div></div></div>' +
    '<div class="sub" style="margin-top:12px">' + e.seances + ' séances · ' + esc(E.prochaineRecompense(e)) + '</div>' +
    (wkLvl != null ? '<div class="sub" style="margin-top:4px">Niveau ' + e.niveau + ' atteint en ' + P.weekName(wkLvl) + '</div>' : '') +
    '<div class="small" style="margin-top:8px">Une semaine sans séance ne retire rien.</div></div>';

  html += '<div class="card"><div class="h2" style="margin-top:0">Le cycle en cours</div>' +
    '<div class="sub">Cumul des 8 semaines du cycle · ' + cyc.sum + ' XP · plafond 205 XP par semaine</div><div class="chart">';
  cyc.values.forEach((v, i) => {
    const h = v == null ? 3 : Math.max(3, Math.round(100 * v / max));
    html += '<div class="col"><span class="val">' + (v == null ? '' : v) + '</span>' +
      '<span class="b' + (v == null ? ' off' : '') + '" style="height:' + h + '%"></span><span class="lbl">S' + (i + 1) + '</span></div>';
  });
  html += '</div></div>';

  html += '<div class="card"><div class="h2" style="margin-top:0">Les 7 rangs</div><div class="sub">Un rang par nombre de séances. Rien ne se perd.</div><ul class="ranks" style="margin-top:10px">';
  E.RANGS.forEach(([name, seuil], r) => {
    const cur = r === e.rang, att = r < e.rang;
    const w = E.semaineDuRang(p, u, r);
    let right = '';
    if (cur) right = 'Rang actuel';
    else if (att || (r === 0)) right = w != null ? 'Atteint · ' + P.weekName(w) : 'Atteint';
    else right = 'Dans ' + (seuil - e.seances) + ' séances';
    html += '<li class="' + (cur ? 'cur' : att ? 'att' : '') + '"><span class="dot"></span>' +
      '<span class="grow"><span class="rn" style="display:block">' + esc(name) + '</span><span class="rs">' + seuil + (seuil > 1 ? ' séances' : ' séance') + '</span></span>' +
      '<span class="rr">' + esc(right) + '</span></li>';
  });
  html += '</ul></div>';

  html += '<button class="link" data-act="bareme">' + (S.bareme ? 'Masquer le barème' : 'Comment ça marche') + '</button>';
  if (S.bareme) {
    html += '<div class="card"><div class="sub" style="line-height:1.7">' +
      '25 XP par séance comptée (terminée avec au moins un exercice principal validé)<br>' +
      '+20 XP si 3 séances dans la semaine<br>' +
      '+30 XP si la semaine est complète (4 séances)<br>' +
      '+10 XP par semaine de série, plafonné à 40 XP (4 semaines)<br>' +
      '+15 XP pour le bilan de la semaine<br>' +
      'Plafond : 205 XP par semaine<br>' +
      'Niveau suivant : 100 XP, puis +25 XP à chaque niveau<br>' +
      'Rangs : 4, 12, 24, 40, 64 et 100 séances comptées</div></div>';
  }
  return html;
}

/* ---------- réglages ---------- */
function vSettings() {
  let html = '<div class="top"><button class="iconbtn plain" data-act="back" aria-label="Retour">' + IC.back + '</button>' +
    '<div class="brand" style="text-align:center">Réglages</div><span style="width:48px"></span></div>';
  const tog = (k, title, sub) => '<div class="row"><div class="grow"><div>' + title + '</div>' + (sub ? '<div class="small">' + sub + '</div>' : '') + '</div>' +
    '<button class="chipbtn' + (S.j[k] ? ' primary' : '') + '" data-act="togg" data-k="' + k + '" style="min-width:74px" aria-pressed="' + !!S.j[k] + '">' + (S.j[k] ? 'Oui' : 'Non') + '</button></div>';
  html += '<div class="card stack">' + tog('sound', 'Signal sonore') + tog('vibration', 'Vibrations') + tog('awake', 'Écran allumé pendant l’effort') + '</div>';
  html += '<div class="card stack"><div class="row"><div class="grow"><div>Réduire les animations</div><div class="small">Suit aussi le réglage Android</div></div>' +
    '<button class="chipbtn' + (META_D.motion ? ' primary' : '') + '" data-act="motion" style="min-width:74px">' + (META_D.motion ? 'Oui' : 'Non') + '</button></div></div>';
  if (S.installEvt) html += '<button class="btn" data-act="install">Installer sur l’écran d’accueil</button>';
  html += '<div class="h2">Sauvegardes</div>';
  html += '<p class="sub">Tes séances restent sur cet appareil, sans compte. Exporte régulièrement une copie avant de changer de téléphone.</p>';
  html += '<div class="small" style="margin:6px 0 10px">Dernier export : ' + (META_D.exportAt ? new Date(META_D.exportAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'jamais') + '</div>';
  html += '<div class="row" style="gap:8px"><button class="btn grow" data-act="exportj">Exporter</button>' +
    '<label class="btn ghost grow" style="cursor:pointer">Importer<input type="file" accept="application/json,.json" data-act="importfile" style="display:none"></label></div>';
  html += '<div class="actions"><button class="btn danger sm" data-act="wipeopen">Effacer toutes les données</button></div>';
  html += '<p class="small" style="margin-top:18px">Titan · Programme 3 — version web 1.6.2 · journal <code>titan-p3-1</code>, compatible avec l’application Android.</p>';
  return html;
}

/* ---------- promotion ---------- */
function promoHtml() {
  const { u, rang } = S.promo;
  const name = E.RANGS[rang][0];
  return '<div class="promo" role="dialog" aria-label="Nouveau rang">' +
    '<div class="kicker">NOUVEAU RANG</div>' + seal(rang, 190, TINT[u]) +
    '<div class="rname">' + esc(name.toUpperCase()) + '</div>' +
    '<div class="sub">Sceau ' + esc(name) + ' débloqué · ' + P.ATHLETES[u] + '</div>' +
    '<button class="btn" data-act="promoclose">Continuer</button></div>';
}

/* ---------- dialogues ---------- */
function sheetHtml(d) {
  const wrap = (inner) => '<div class="sheet" role="dialog" aria-modal="true">' + inner + '</div>';
  const u = S.j.who, p = prof(), dy = day(), r = run(), e2 = ev();
  switch (d.type) {
    case 'end': {
      const remaining = dy.steps.length - E.pos(r), kept = Object.keys(r.logs).length;
      return wrap('<h3>Terminer la séance maintenant ?</h3>' +
        '<p class="txt">' + remaining + ' étape' + (remaining > 1 ? 's' : '') + ' restante' + (remaining > 1 ? 's' : '') + ' ' + (remaining > 1 ? 'seront ignorées' : 'sera ignorée') + '. ' +
        kept + ' série' + (kept > 1 ? 's' : '') + ' validée' + (kept > 1 ? 's' : '') + ' ' + (kept > 1 ? 'sont conservées' : 'est conservée') + '.</p>' +
        '<div class="btns"><button class="btn holdbtn" id="holdFinish" data-act="holdfinish"><i></i><span>Terminer la séance</span></button>' +
        '<button class="btn ghost" data-act="close">Continuer la séance</button></div>' +
        '<p class="small" style="margin-top:10px;text-align:center">Maintiens appuyé 0,8 s pour confirmer</p>');
    }
    case 'gene': {
      const step = dy.steps[Math.min(E.pos(r), dy.steps.length - 1)], ex = dy.exercises[step.index];
      return wrap('<h3>Une gêne sur cette série ?</h3><p class="txt">Écris-le dans ton ressenti, ça n’enlève pas la séance.</p>' +
        '<div class="btns">' +
        '<button class="btn ghost" data-act="genechoix" data-m="c’est déjà le programme">C’est déjà le programme</button>' +
        '<button class="btn ghost" data-act="genechoix" data-m="chargée moins lourd">Je l’ai moins chargée</button>' +
        '<button class="btn ghost" data-act="genechoix" data-m="remplacée par un autre exercice">Je l’ai remplacée par un autre exercice</button>' +
        '</div><button class="link" data-act="close" style="margin-top:12px">Rien de spécial</button>' +
        '<p class="small" style="margin-top:6px">Série : ' + esc(ex.name) + '</p>');
    }
    case 'modify': {
      const step = dy.steps[Math.min(E.pos(r), dy.steps.length - 1)], ex = dy.exercises[step.index];
      const t = E.target(dy, step.index, r);
      let f = '';
      if (P.weighted(ex)) f += '<label class="lbl" for="mk">Charge (' + esc(P.kgUnit(ex)) + ')</label><input class="field" id="mk" type="number" inputmode="decimal" step="0.5" min="0" max="1500" value="' + t.kg + '">';
      if (ex.reps > 0) f += '<label class="lbl" for="mr">Répétitions</label><input class="field" id="mr" type="number" inputmode="numeric" step="1" min="1" max="999" value="' + t.reps + '">';
      if (ex.seconds > 0) f += '<label class="lbl" for="ms">Secondes</label><input class="field" id="ms" type="number" inputmode="numeric" step="1" min="1" max="14400" value="' + t.seconds + '">';
      return wrap('<h3>' + esc(ex.name) + '</h3><p class="txt">' + esc(P.summary(ex, t)) + '</p>' + f +
        '<div class="btns"><button class="btn" data-act="modifysave">Enregistrer</button>' +
        '<button class="btn ghost" data-act="modifyreset">Revenir à la cible du programme</button>' +
        '<button class="btn ghost" data-act="close">Annuler</button></div>');
    }
    case 'abandon': {
      const n = Object.keys(r.logs).length;
      const txt = E.done(r) ? 'La séance terminée sera effacée. Rien ne sera compté.'
        : n === 0 ? 'La séance commencée sera effacée. Rien ne sera compté.'
        : 'Les ' + n + ' série' + (n > 1 ? 's' : '') + ' validée' + (n > 1 ? 's' : '') + ' depuis le début de la séance seront effacées. Rien ne sera compté.';
      return wrap('<h3>' + (E.done(r) ? 'Effacer la séance ?' : 'Abandonner la séance ?') + '</h3><p class="txt">' + txt + '</p>' +
        '<div class="btns"><button class="btn danger" data-act="abandonok">' + (E.done(r) ? 'Effacer la séance' : 'Abandonner la séance') + '</button>' +
        '<button class="btn ghost" data-act="close">Continuer la séance</button></div>');
    }
    case 'bilan': {
      const wk = week();
      return wrap('<h3>Bilan de la semaine</h3><p class="txt">' + P.weekName(p.w) + ' · ' + P.ATHLETES[u] + '</p>' +
        '<label class="lbl" for="bilanNotes">Ton bilan</label><textarea class="field" id="bilanNotes" maxlength="3000" placeholder="Sensations, ce qui a marché, ce que tu veux changer…">' + esc(wk.notes || '') + '</textarea>' +
        (wk.coach ? '<label class="lbl">Retour du coach</label><p class="txt">' + esc(wk.coach) + '</p>' : '') +
        '<div class="btns"><button class="btn" data-act="bilansave">Enregistrer le bilan</button>' +
        (wk.notes ? '<button class="btn ghost" data-act="bilanclear">Effacer le bilan</button>' : '') +
        '<button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'measures': {
      const wk = week();
      let f = '';
      for (let i = 0; i < P.MEASURES.length; i++) f += '<label class="lbl" for="mv' + i + '">' + esc(P.MEASURES[i]) + ' (' + P.unit(i) + ')</label>' +
        '<input class="field" id="mv' + i + '" type="number" inputmode="decimal" step="0.1" min="0.1" max="999" value="' + (wk.values?.[i] ?? '') + '">';
      return wrap('<h3>Saisir mes mesures</h3><p class="txt">' + P.weekName(p.w) + ' · ' + P.ATHLETES[u] + (wk.measured ? ' · ' + esc(wk.measured) : '') + '</p>' + f +
        '<div class="btns"><button class="btn" data-act="measuressave">Enregistrer</button><button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'curves': {
      const cyc = E.cycle(e2, p.w), max = Math.max(1, ...cyc.values.filter(v => v != null));
      let chart = '';
      cyc.values.forEach((v, i) => {
        chart += '<div class="col"><span class="val">' + (v == null ? '' : v) + '</span><span class="b' + (v == null ? ' off' : '') + '" style="height:' + (v == null ? 3 : Math.max(3, Math.round(100 * v / max))) + '%"></span><span class="lbl">S' + (i + 1) + '</span></div>';
      });
      return wrap('<h3>Mes courbes</h3><p class="txt">XP cumulée du cycle en cours · ' + cyc.sum + ' XP</p><div class="chart">' + chart + '</div>' +
        '<div class="btns"><button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'pdf': {
      return wrap('<h3>Bilans PDF</h3><p class="txt">Choisis le bilan à imprimer ou à enregistrer en PDF.</p>' +
        '<div class="btns"><button class="btn" data-act="printpdf" data-w="0">' + P.ATHLETES[0] + '</button>' +
        '<button class="btn" data-act="printpdf" data-w="1">' + P.ATHLETES[1] + '</button>' +
        '<button class="btn ghost" data-act="printpdf" data-w="duo">Duo</button>' +
        '<button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'weeks': {
      const wks = Object.keys(p.weeks).map(Number).sort((a, b) => b - a).slice(0, 40);
      let rows = '';
      wks.forEach(w => {
        const wk = p.weeks[w]; const n = E.weekComptees(wk, u);
        rows += '<button class="jrow" data-act="pickweek" data-w="' + w + '"><span class="jnum' + (n ? ' part' : '') + '">' + pad2(w % 8 + 1) + '</span>' +
          '<span class="grow"><span class="jt" style="display:block">' + P.weekName(w) + '</span><span class="js">' + n + '/4 séances' + (E.bilan(wk) ? ' · bilan fait' : '') + '</span></span></button>';
      });
      if (!rows) rows = '<p class="txt">Aucune semaine enregistrée.</p>';
      return wrap('<h3>Historique</h3><p class="txt">' + P.ATHLETES[u] + '</p><div style="margin-top:8px;max-height:50vh;overflow:auto">' + rows + '</div>' +
        '<div class="btns"><button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'next': {
      return wrap('<h3>Changer de semaine</h3><p class="txt">' + P.weekName(p.w) + '</p>' +
        '<label class="lbl" for="wknum">Aller à la semaine du cycle (1 à 8)</label>' +
        '<div class="chips" style="margin-top:8px;justify-content:flex-start">' +
        [1, 2, 3, 4, 5, 6, 7, 8].map(n => '<button class="chipbtn' + (n === p.w % 8 + 1 ? ' primary' : '') + '" data-act="pickweek" data-w="' + (Math.floor(p.w / 8) * 8 + n - 1) + '">S' + n + '</button>').join('') + '</div>' +
        '<label class="lbl" for="wknum">Cycle</label>' +
        '<div class="chips" style="margin-top:8px;justify-content:flex-start">' +
        '<button class="chipbtn" data-act="cyclego" data-delta="-1">‹ Cycle ' + Math.max(1, Math.floor(p.w / 8)) + '</button>' +
        '<button class="chipbtn" data-act="cyclego" data-delta="1">Cycle ' + (Math.floor(p.w / 8) + 2) + ' ›</button></div>' +
        '<div class="btns"><button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'ex': {
      const ex = dy.exercises[d.i];
      const t = E.target(dy, d.i, r);
      return wrap('<h3>' + esc(ex.name) + '</h3><p class="txt">' + esc(ex.cue || 'Exercice du programme') + '</p>' +
        '<p class="strong" style="margin-top:10px">' + esc(P.summary(ex, t)) + (ex.sets > 1 ? ' · ' + ex.sets + (ex.group === 'Circuit' ? ' tours' : ' séries') : '') + '</p>' +
        '<p class="small" style="margin-top:6px">' + esc(dy.section(d.i)) + '</p>' +
        '<div class="btns"><a class="btn ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(ex.name + ' musculation technique') + '">Chercher une vidéo</a>' +
        '<button class="btn ghost" data-act="close">Fermer</button></div>');
    }
    case 'import':
      return wrap('<h3>Importer un journal ?</h3><p class="txt">Le journal actuel sera remplacé par le fichier importé. Ses séances, notes et mesures seront repris tels quels.</p>' +
        '<div class="btns"><button class="btn" data-act="importok">Remplacer par ce journal</button><button class="btn ghost" data-act="close">Annuler</button></div>');
    case 'wipe':
      return wrap('<h3>Effacer toutes les données ?</h3><p class="txt">Les séances, notes et mesures des deux profils seront supprimées de cet appareil. C’est irréversible.</p>' +
        '<div class="btns"><button class="btn danger" data-act="wipeok">Tout effacer</button><button class="btn ghost" data-act="close">Annuler</button></div>');
    default:
      return wrap('<h3>Oups</h3><button class="btn ghost" data-act="close">Fermer</button>');
  }
}

/* ---------- impression (bilans) ---------- */
function buildPrint(choice) {
  const u = S.j.who;
  const users = choice === 'duo' ? [0, 1] : [Number(choice)];
  const wkLabel = P.weekName(prof().w);
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  let html = '<h1>Titan · Programme 3 — Bilan</h1><p class="muted">' + esc(wkLabel) + ' · ' + esc(today) + '</p>';
  users.forEach((uu) => {
    const p = S.j.profiles[uu], evv = E.evolution(p, uu), wk = E.pWeek(p, p.w) ?? E.newWeek();
    const days = P.PLAN[uu];
    const lignes = E.detailSemaine(p, uu, p.w);
    html += '<h2>' + P.ATHLETES[uu] + ' — ' + E.RANGS[evv.rang][0] + ' · Niveau ' + evv.niveau + ' · ' + evv.xp + ' XP</h2>';
    html += '<p class="muted">' + esc(E.prochaineRecompense(evv)) + ' · ' + evv.seances + ' séances comptées</p>';
    html += '<table><tr><th>Séance</th><th>Statut</th><th>Efforts</th><th>Effort</th><th>Note</th></tr>';
    days.forEach((d, i) => {
      const r = wk.sessions?.[i];
      html += '<tr><td>0' + (i + 1) + ' · ' + esc(d.cleanTitle()) + '</td><td>' + esc(E.status(r)) + '</td><td>' + (r ? Object.keys(r.logs).length : 0) + '</td><td>' + (r && r.effort ? r.effort + '/10' : '') + '</td><td>' + esc((r && r.note ? r.note : '').slice(0, 300)) + '</td></tr>';
    });
    html += '</table>';
    if (lignes.length) html += '<p><b>XP de la semaine :</b> ' + lignes.map(l => esc(l[0]) + ' +' + l[1]).join(' · ') + ' → ' + lignes.reduce((a, l) => a + l[1], 0) + ' XP</p>';
    if (Object.keys(wk.values || {}).length) html += '<p><b>Mesures :</b> ' + Object.entries(wk.values).sort((a, b) => a[0] - b[0]).map(([i, v]) => esc(P.MEASURES[i]) + ' ' + P.num(v) + ' ' + P.unit(Number(i))).join(' · ') + '</p>';
    if (wk.notes) html += '<p><b>Notes de la semaine :</b><br>' + esc(wk.notes).replace(/\n/g, '<br>') + '</p>';
    if (wk.coach) html += '<p><b>Retour du coach :</b><br>' + esc(wk.coach).replace(/\n/g, '<br>') + '</p>';
  });
  document.getElementById('printroot').innerHTML = html;
}

/* ---------- actions ---------- */
function goRecapIfDone(next) {
  const p = next.profiles[next.who];
  return E.done(E.pRun(p));
}
const ACT = {
  tab(el) { S.tab = el.dataset.tab; S.page = 'main'; render(); },
  goto(el) { go(el.dataset.p); },
  back() { go('main'); },
  who() { save({ ...S.j, who: 1 - S.j.who }); },
  switchto(el) { const u = Number(el.dataset.u); if (u !== S.j.who) save({ ...S.j, who: u }); },
  prevweek() { const p = prof(); if (p.w > 0) save(E.updateProfile(S.j, E.selectWeek(p, p.w - 1))); },
  nextweek() { const p = prof(); if (p.w < 799) save(E.updateProfile(S.j, E.selectWeek(p, p.w + 1))); },
  day(el) { save(E.updateProfile(S.j, E.selectDay(prof(), Number(el.dataset.d)))); },
  histday(el) { S.histDay = Number(el.dataset.d); render(); },
  showall() { S.showAll = !S.showAll; render(); },
  openrecap() { go('recap'); },
  leave() { go('main'); },
  start() { go('workout'); },
  exopen(el) { S.dialog = { type: 'ex', i: Number(el.dataset.i) }; render(); },
  close() { S.dialog = null; render(); },
  bareme() { S.bareme = !S.bareme; render(); },
  promoclose() { S.promo = null; render(); },

  /* --- séance --- */
  fait() {
    const d = day(), r = run();
    if (E.pos(r) >= d.steps.length) return;
    const next = E.updateRun(S.j, E.record(d, r, Date.now(), false));
    S.page = goRecapIfDone(next) ? 'recap' : 'workout';
    if (S.page === 'recap') wake(false);
    save(next);
  },
  delta(el) {
    const d = day(), r = run(), at = E.pos(r);
    if (at >= d.steps.length) return;
    const step = d.steps[at], ex = d.at(at), t = E.target(d, step.index, r);
    const dv = Number(el.dataset.delta);
    const actual = ex.reps > 0 ? { ...t, reps: Math.min(999, Math.max(1, t.reps + dv)) } : { ...t, seconds: Math.min(14400, Math.max(1, t.seconds + dv)) };
    const next = E.updateRun(S.j, E.record(d, r, Date.now(), false, actual));
    S.page = goRecapIfDone(next) ? 'recap' : 'workout';
    if (S.page === 'recap') wake(false);
    save(next);
  },
  skip() {
    const d = day(), r = run();
    const next = E.updateRun(S.j, E.record(d, r, Date.now(), true));
    S.page = goRecapIfDone(next) ? 'recap' : 'workout';
    save(next);
  },
  undoserie() {
    const d = day(), r = run();
    if (E.serieRetirable(d, r) === 0) return;
    save(E.updateRun(S.j, E.undoSerie(d, r)));
  },
  chrono() {
    const d = day(), r = run(), at = E.pos(r);
    const step = d.steps[at], t = E.target(d, step.index, r);
    if (!t.seconds) return;
    const now = Date.now();
    save(E.updateRun(S.j, { ...r, timer: { rest: false, total: t.seconds, deadline: now + t.seconds * 1000, paused: 0 } }));
  },
  pause() {
    const r = run();
    if (!r.timer) return;
    save(E.updateRun(S.j, { ...r, timer: E.toggleTimer(r.timer, Date.now()) }));
  },
  restadjust(el) {
    const r = run(); if (!r.timer) return;
    const now = Date.now(), dv = Number(el.dataset.delta);
    if (E.left(r.timer, now) + dv <= 0) { save(E.updateRun(S.j, { ...r, timer: null })); return; }
    save(E.updateRun(S.j, { ...r, timer: E.adjustTimer(r.timer, now, dv) }));
  },
  skiprest() { const r = run(); if (r.timer) save(E.updateRun(S.j, { ...r, timer: null })); },
  stoptimer() { const r = run(); if (r.timer) save(E.updateRun(S.j, { ...r, timer: null })); },
  modify() { S.dialog = { type: 'modify' }; render(); },
  modifysave() {
    const d = day(), r = run(), at = E.pos(r);
    const step = d.steps[at], ex = d.at(at), t = E.target(d, step.index, r);
    const kgEl = document.getElementById('mk'), rpEl = document.getElementById('mr'), scEl = document.getElementById('ms');
    const nt = { ...t };
    if (kgEl) nt.kg = Math.min(1500, Math.max(0, Number(kgEl.value) || 0));
    if (rpEl) nt.reps = Math.min(999, Math.max(1, Math.round(Number(rpEl.value) || t.reps)));
    if (scEl) nt.seconds = Math.min(14400, Math.max(1, Math.round(Number(scEl.value) || t.seconds)));
    const custom = { ...r.custom, [step.index]: nt };
    S.dialog = null;
    save(E.updateRun(S.j, { ...r, custom }));
  },
  modifyreset() {
    const d = day(), r = run(), at = Math.min(E.pos(r), d.steps.length - 1), step = d.steps[at];
    const custom = { ...r.custom }; delete custom[step.index];
    S.dialog = null;
    save(E.updateRun(S.j, { ...r, custom }));
  },
  endopen() { S.dialog = { type: 'end' }; render(); },
  holdfinish() { /* géré par bindHold */ },
  geneopen() { S.dialog = { type: 'gene' }; render(); },
  genechoix(el) {
    const d = day(), r = run(), at = Math.min(E.pos(r), d.steps.length - 1), ex = d.at(at);
    const date = new Date().toISOString().slice(0, 10);
    let pain = (r.pain || '');
    const add = 'à ' + date + ' : ' + ex.name + ' — ' + el.dataset.m + ' ; ';
    pain = (pain + add).slice(0, 1000);
    S.dialog = null;
    save(E.updateRun(S.j, { ...r, pain }));
  },
  abandonopen() { S.dialog = { type: 'abandon' }; render(); },
  abandonok() {
    const d = day(), r = run(), u = S.j.who;
    const wasDone = E.done(r);
    const before = E.evolution(prof(), u);
    const next = E.updateRun(S.j, E.newRun());
    const after = E.evolution(next.profiles[u], u);
    let msg = 'Séance annulée.';
    if (wasDone) {
      const lost = before.xp - after.xp;
      msg = 'Séance effacée · −' + lost + ' XP' + (after.rang !== before.rang ? ' · rang recalculé : ' + E.RANGS[after.rang][0] : '');
    }
    S.dialog = null; S.page = 'main'; S.tab = 'seance';
    S.toast = msg;
    save(next);
    clearTimeout(toast._t); toast._t = setTimeout(() => { S.toast = ''; render(); }, 2600);
  },

  /* --- récap --- */
  seteffort(el) { const r = run(); save(E.updateRun(S.j, { ...r, effort: Number(el.value) || 0 })); },
  setenergy(el) { const r = run(); save(E.updateRun(S.j, { ...r, energy: Number(el.dataset.v) || 0 })); },
  saveressenti() {
    const r = run();
    const noteEl = document.getElementById('noteR'), painEl = document.getElementById('painR');
    const next = E.updateRun(S.j, { ...r, note: (noteEl?.value || '').slice(0, 2000), pain: (painEl?.value || '').slice(0, 1000) });
    save(next); toast('Ressenti enregistré.');
  },
  bilanfromrecap() { S.tab = 'suivi'; S.page = 'main'; render(); },

  /* --- suivi --- */
  bilanopen() { S.dialog = { type: 'bilan' }; render(); },
  bilansave() {
    const v = (document.getElementById('bilanNotes')?.value || '').slice(0, 3000);
    S.dialog = null;
    save(E.updateProfile(S.j, E.saveWeek(prof(), { ...week(), notes: v })));
  },
  bilanclear() {
    S.dialog = null;
    save(E.updateProfile(S.j, E.saveWeek(prof(), { ...week(), notes: '' })));
  },
  measuresopen() { S.dialog = { type: 'measures' }; render(); },
  measuressave() {
    const wk = week(); const values = { ...wk.values };
    let any = false;
    for (let i = 0; i < P.MEASURES.length; i++) {
      const el = document.getElementById('mv' + i); if (!el) continue;
      const raw = el.value.trim();
      if (raw === '') { delete values[i]; continue; }
      const num = Number(raw.replace(',', '.'));
      if (Number.isFinite(num) && num >= 0.1 && num <= 999) { values[i] = Math.round(num * 10) / 10; any = true; }
    }
    const measured = any ? new Date().toISOString().slice(0, 10) : wk.measured;
    S.dialog = null;
    save(E.updateProfile(S.j, E.saveWeek(prof(), { ...wk, values, measured })));
  },
  curvesopen() { S.dialog = { type: 'curves' }; render(); },
  pdfopen() { S.dialog = { type: 'pdf' }; render(); },
  printpdf(el) { S.dialog = null; render(); buildPrint(el.dataset.w); setTimeout(() => window.print(), 60); },
  csv() {
    const csv = E.setsCsv(S.j);
    download('titan-series-' + P.ATHLETES[S.j.who].toLowerCase() + '.csv', csv, 'text/csv');
  },
  weeksopen() { S.dialog = { type: 'weeks' }; render(); },
  pickweek(el) {
    const w = Math.min(799, Math.max(0, Number(el.dataset.w) || 0));
    S.dialog = null;
    save(E.updateProfile(S.j, E.selectWeek(prof(), w)));
  },
  nextopen() { S.dialog = { type: 'next' }; render(); },
  cyclego(el) {
    const p = prof(); const cyc = Math.floor(p.w / 8) + Number(el.dataset.delta);
    if (cyc < 0 || cyc > 99) return;
    S.dialog = null;
    save(E.updateProfile(S.j, E.selectWeek(p, cyc * 8 + p.w % 8)));
  },
  choseday(el) {
    const d = Number(el.dataset.d);
    const p = prof();
    const next = E.updateProfile(S.j, E.selectDay(p, d));
    const r = E.pRun(next.profiles[next.who]);
    S.page = E.done(r) ? 'recap' : 'main'; S.tab = 'seance';
    save(next);
  },

  /* --- réglages --- */
  togg(el) { const k = el.dataset.k; save({ ...S.j, [k]: !S.j[k] }); },
  motion() { META_D.motion = !META_D.motion; saveMeta(); render(); },
  install() { if (S.installEvt) { S.installEvt.prompt(); S.installEvt = null; } },
  exportj() {
    const now = Date.now(); META_D.exportAt = now; saveMeta();
    const d = new Date(now);
    download('titan-p3-' + P.ATHLETES[S.j.who].toLowerCase() + '-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + '.json', E.encode(S.j), 'application/json');
    toast('Journal exporté.');
  },
  importok() {
    try {
      const next = E.normalize(JSON.parse(S.importRaw));
      S.dialog = null; S.importRaw = null;
      // sauvegarde de l'ancien journal avant remplacement
      try { localStorage.setItem(KEY + '-avant-import', E.encode(S.j)); } catch (e) { /* rien */ }
      initSeenFor(next);
      save(next); toast('Journal importé.');
    } catch (e) { S.dialog = null; render(); toast('Import impossible : ' + (e.message || 'fichier invalide')); }
  },
  wipeopen() { S.dialog = { type: 'wipe' }; render(); },
  wipeok() {
    S.dialog = null;
    S.j = E.newJournal(); persist();
    S.seen = { 0: 0, 1: 0 };
    try { localStorage.setItem(SEENK, JSON.stringify(S.seen)); } catch (e) { /* rien */ }
    S.tab = 'seance'; S.page = 'main';
    render(); toast('Données effacées.');
  },
};
function initSeenFor(jj) { const seen = { 0: currentRang(jj, 0), 1: currentRang(jj, 1) }; S.seen = seen; try { localStorage.setItem(SEENK, JSON.stringify(seen)); } catch (e) { /* rien */ } }

function download(name, content, mime) {
  const blob = new Blob([content], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ---------- appui long 0,8 s ---------- */
function bindHold() {
  const el = document.getElementById('holdFinish');
  if (!el) return;
  let timer = null, t0 = 0;
  const reset = () => { clearTimeout(timer); timer = null; el.classList.remove('holding'); el.querySelector('i').style.width = '0'; };
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    el.classList.add('holding');
    t0 = Date.now();
    timer = setTimeout(() => {
      reset();
      const d = day(), r = run();
      S.dialog = null; S.page = 'recap'; wake(false);
      save(E.updateRun(S.j, E.finish(d, r, Date.now())));
    }, 800);
  });
  el.addEventListener('pointerup', () => { if (Date.now() - t0 < 800) reset(); });
  el.addEventListener('pointercancel', reset);
  el.addEventListener('pointerleave', reset);
}

/* ---------- événements ---------- */
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'importfile' || act === 'seteffort') return;
  const fn = ACT[act];
  if (fn) { ev.preventDefault(); fn(el); }
});
document.addEventListener('change', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'seteffort') { ACT.seteffort(el); return; }
  if (el.dataset.act === 'importfile') {
    const f = el.files && el.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { S.importRaw = String(rd.result || ''); el.value = ''; S.dialog = { type: 'import' }; render(); };
    rd.onerror = () => { toast('Lecture du fichier impossible.'); };
    rd.readAsText(f);
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (S.dialog) { S.dialog = null; render(); }
    else if (S.promo) { S.promo = null; render(); }
    else if (S.page === 'workout' || S.page === 'recap') go('main');
    else if (S.page !== 'main') go('main');
  }
});
window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); S.installEvt = ev; if (S.page === 'settings') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.j) { const next = E.expired(S.j, Date.now()); if (next !== S.j) { S.j = next; persist(); render(); } } });

/* démarrage */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne indisponible */ }); });
}
render();
