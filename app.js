// Titan · Programme 3 — interface web (version 1.7.0, portage fidèle de l'interface Compose Android)
import { writer, Conflict } from './storage.js';
import { overview, preview } from './season.js';
import * as P from './program.js';
import * as E from './engine.js';
import * as PR from './progress.js';
import * as K from './skins.js';
import { coachingTip, guidance, VIDEOS, DEMOS } from './coach.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const $ = s => document.querySelector(s);
const KEY = 'titan-p3-web', SEENK = 'titan-p3-vu', META = 'titan-p3-meta';

const hex = h => h.replace('#', '');
function rgba(h, a) {
  const c = hex(h);
  return 'rgba(' + parseInt(c.slice(0, 2), 16) + ',' + parseInt(c.slice(2, 4), 16) + ',' + parseInt(c.slice(4, 6), 16) + ',' + a + ')';
}
function lerpW(h, t) {
  const c = hex(h);
  return '#' + [0, 2, 4].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) + (255 - parseInt(c.slice(i, i + 2), 16)) * t).toString(16).padStart(2, '0')).join('');
}

/* ---------- icônes (Material Symbols / Icons.Default) ---------- */
const PATHS = {
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  refresh: 'M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  play: 'M8 5v14l11-7z',
  check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  drop: 'M7 10l5 5 5-5z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  date: 'M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z',
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
  close: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
};
function ic(name, size, cls) {
  const s = size || 24;
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
}
const LOGO = '<svg viewBox="0 0 35 26" width="35" height="26" fill="none" stroke="#fff" stroke-width="2.4" aria-hidden="true">'
  + '<rect x="1.05" y="2.08" width="19.25" height="21.84" rx="8.52"/><rect x="14" y="2.08" width="19.25" height="21.84" rx="5.24"/></svg>';

/* ---------- texte ---------- */
function T(s, size = 15, color = '#fff', bold = false, o = {}) {
  const st = `font-size:${size}px;line-height:${+(size * 1.24).toFixed(1)}px;letter-spacing:${+(-size * .022).toFixed(2)}px;color:${color};`
    + (bold ? 'font-weight:700;' : '') + (o.center ? 'text-align:center;' : '') + (o.st || '');
  return `<span class="t" style="${st}">${esc(s).replace(/\n/g, '<br>')}</span>`;
}

/* ---------- stockage ---------- */
let LOAD_BROKEN = null, initialRaw=null;
function loadJournal() {
  let raw = null;
  try { raw = initialRaw = localStorage.getItem(KEY); } catch (e) { /* stockage indisponible */ }
  if (raw===null) return E.newJournal();
  try { return E.normalize(JSON.parse(raw)); } catch (e) {
    // Comme l'application Android : l'original reste intact, on affiche l'écran de restauration
    // au lieu de repartir sur un journal vide qui l'effacerait.
    LOAD_BROKEN = { raw, err: String((e && e.message) || e).slice(0, 160) };
    try { localStorage.setItem(KEY + '-illisible', raw); } catch (e2) { /* rien */ }
    return E.newJournal();
  }
}
function loadSeen() {
  try { const v = JSON.parse(localStorage.getItem(SEENK) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
}
function loadMeta() { try { return JSON.parse(localStorage.getItem(META) || '{}') || {}; } catch (e) { return {}; } }
const META_D = loadMeta();
function saveMeta() { try { localStorage.setItem(META, JSON.stringify(META_D)); } catch (e) { /* rien */ } }

const S = {
  j: loadJournal(), broken: LOAD_BROKEN, page: 'home', returnPage: 'home', sheet: null, sh: {}, promo: null,
  toast: '', now: Date.now(), seen: null, importRaw: null, installEvt: null, wake: null,
  _view: '', _bdKey: '', _promoKey: null, histDay: null, curveOpen: false, _cycle: {}, bareme: false,
  restNotes: !!META_D.restNotes,
};

function currentRang(j, u) { return E.evolution(j.profiles[u], u).rang; }
function setSeen(seen) {
  S.seen = seen;
  try { localStorage.setItem(SEENK, JSON.stringify(seen)); } catch (e) { /* rien */ }
}
function initSeen() {
  if (S.broken) return;
  let seen = loadSeen();
  if (!seen || typeof seen !== 'object') seen = {};
  for (const u of [0, 1]) if (typeof seen[u] !== 'number') seen[u] = currentRang(S.j, u);
  S.seen = seen;
  try { localStorage.setItem(SEENK, JSON.stringify(seen)); } catch (e) { /* rien */ }
}
function initSeenFor(jj) { setSeen({ 0: currentRang(jj, 0), 1: currentRang(jj, 1) }); }
initSeen();

const journalWriter=writer(KEY, initialRaw);
let saving=0, revision=0, failed=false, conflict=false, restoring=false;
function saveStatus() {
  const box=document.getElementById('storageStatus');
  box.hidden=!(failed||conflict||restoring||saving);
  box.innerHTML=conflict
    ? 'Journal modifié ailleurs. Cette fenêtre ne peut plus écraser la nouvelle version. <button data-act="exportlocal">Exporter ma copie</button><button data-act="reload">Relire le journal</button>'
    : failed ? 'Enregistrement en attente. <button data-act="retry">Réessayer</button><button data-act="exportlocal">Exporter ma copie</button>'
    : restoring ? 'Restauration en cours…' : 'Enregistrement…';
}
function persist() {
  if(S.broken||conflict||restoring) return;
  const stamp=++revision, journal=S.j;
  saving++; saveStatus();
  journalWriter.write(E.encode(journal)).then(()=>{
    if(stamp===revision){
      failed=false;
      checkPromotion();
      if(S.promo)render();
    }
  }).catch(err=>{
    if(err instanceof Conflict) conflict=true;
    if(stamp===revision) failed=true;
  }).finally(()=>{saving--;saveStatus();});
}
window.addEventListener('beforeunload',event=>{
  if(failed||saving||restoring){event.preventDefault();event.returnValue='';}
});
window.addEventListener('storage',event=>{
  if(event.key!==KEY && event.key!==null)return;
  if(journalWriter.current())return;
  // Conserver les saisies de la fenêtre obsolète pour un export manuel.
  conflict=true;
  saveStatus();
});
function checkPromotion() {
  if (S.broken) return;
  const u = S.j.who, ev0 = E.evolution(S.j.profiles[u], u), vu = S.seen[u];
  if (typeof vu === 'number' && E.rangFranchi(vu, ev0.rang)) S.promo = { u, rang: ev0.rang };
  if (ev0.rang > (typeof vu === 'number' ? vu : -1)) setSeen({ ...S.seen, [u]: ev0.rang });
}
function commit(next) { if (S.broken||conflict||restoring) return; S.j = next; persist(); }
function save(next) { commit(next); render(); }

const j = () => S.j;
const prof = () => S.j.profiles[S.j.who];
const day = () => E.curDay(S.j);
const run = () => E.pRun(prof());
const week = () => E.pWeek(prof(), prof().w) ?? E.newWeek();
const ev = () => E.evolution(prof(), S.j.who);
const accent = () => K.tint(S.j.who);
const weekCount = wk => Object.values(wk?.sessions ?? {}).reduce((a, r) => a + Object.keys(r?.logs ?? {}).length, 0);

function toast(msg) {
  S.toast = msg; render();
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { S.toast = ''; render(); }, 4000);
}

/* ---------- minuteurs, son, vibration ---------- */
let tickH = null;
function anyTimer() { return S.j.profiles.some(p => !!E.pRun(p).timer); }
function scheduleTick() {
  if (anyTimer() && !tickH) tickH = setInterval(tick, 500);
  if (!anyTimer() && tickH) { clearInterval(tickH); tickH = null; }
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
function vibrate(pattern) { if (S.j.vibration && navigator.vibrate) { try { navigator.vibrate(pattern || [180, 90, 180]); } catch (e) { /* rien */ } } }
function signal() { beep(); vibrate(); }

async function wake(on) {
  try {
    if (on && S.j.awake && !document.hidden && 'wakeLock' in navigator && !S.wake && !S.waking) {
      S.waking=true;
      try {
        const lock=await navigator.wakeLock.request('screen');
        if(document.hidden || !['tempo','duo'].includes(S.page) || !S.j.awake){await lock.release();return;}
        S.wake=lock;lock.onrelease=()=>{if(S.wake===lock)S.wake=null;};
      } finally {S.waking=false;}
    }
    else if (!on && S.wake) { S.wake.release(); S.wake = null; }
  } catch (e) { /* refusé */ }
}

function tick() {
  if(conflict||restoring||S.broken)return;
  const now = Date.now();
  S.now = now;
  const next = E.expired(S.j, now);
  if (next !== S.j) {
    const rests = S.j.profiles.map((p,u)=>({u,t:E.pRun(p).timer})).filter(({t})=>t?.rest && E.left(t,now)===0);
    S.j = next; persist();
    if (rests.length) { signal(); toast('Repos terminé'); if (document.hidden) for(const {u,t} of rests) notifyRest(u,t); }
    if (!document.hidden) render();
    return;
  }
  if (document.hidden) return;
  voiceCount(now);
  if (anyTimer()) render();
}
/* ---------- décompte vocal, notifications de fin de repos ---------- */
function voiceCount(now) {
  const t = E.pRun(prof()).timer;
  if (!S.j.voice || S.page !== 'tempo' || S.sheet || !t || !t.deadline) return;
  const left = E.left(t, now);
  if (left == null || left < 1 || left > 3) return;
  const key = t.deadline + ':' + left;
  if (voiceCount.last === key) return;
  voiceCount.last = key;
  try {
    if (!('speechSynthesis' in window)) return;
    const w = left === 3 ? 'Trois' : left === 2 ? 'Deux' : 'Un';
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(w);
    u.lang = 'fr-FR'; u.rate = 1;
    const v = speechSynthesis.getVoices().find(x => x.lang === 'fr-FR') || speechSynthesis.getVoices().find(x => x.lang.startsWith('fr'));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { /* voix indisponible */ }
}
function notifyState() { return 'Notification' in window ? Notification.permission : 'unsupported'; }
async function pushNote(title,body,tag) {
  try {
    const options={body,tag,icon:'icons/icon-192.png'};
    const registration=await navigator.serviceWorker?.getRegistration();
    if(registration?.active) await registration.showNotification(title,options);
    else {
      const n=new Notification(title,options);
      n.onclick=()=>{window.focus();n.close();};
    }
    return true;
  }catch{return false;}
}
function notifyRest(u,t) {
  if(!S.restNotes || notifyState()!=='granted')return;
  pushNote('Titan · Repos terminé','Retourne à ta séance quand tu es prêt.','titan-rest-'+u+'-'+t.deadline);
}
function extendRest(t, now) {
  const rem = Math.min(14400, E.left(t, now) + 15);
  return t.deadline === 0 ? { ...t, total: rem, paused: rem } : { ...t, total: rem, deadline: now + rem * 1000 };
}
/* ---------- composants ---------- */
function topBar(o = {}) {
  const u = S.j.who, other = 1 - u;
  const left = o.back
    ? `<button class="iconkey glass" data-act="back" aria-label="Retour">${ic('back')}</button>`
    : `<span class="brand">${LOGO}<b>TITAN</b></span>`;
  const chip = `<button class="chip glass" data-act="who" aria-label="Passer à ${P.ATHLETES[other]}"><i class="dot"></i>${T(P.ATHLETES[u], 14, '#fff', true)}${ic('refresh', 17)}</button>`;
  return `<div class="top">${left}${o.home ? '<span style="width:10px;flex:none"></span>' : '<span class="grow"></span>'}${chip}${o.home ? '<span class="grow"></span>' : '<span style="width:8px;flex:none"></span>'}${o.end || ''}</div>`;
}

function daysHtml() {
  const u = S.j.who, p = prof(), wk = E.pWeek(p, p.w);
  let h = '<div class="days glass" role="tablist" aria-label="Séances de la semaine">';
  for (let i = 0; i < 4; i++) {
    const on = p.d === i, r = wk?.sessions?.[i];
    let mark = '';
    if (r) { if (E.done(r)) mark = E.comptee(P.PLAN[u][i], r) ? ' ✓' : ' –'; else if (r.started > 0) mark = ' •'; }
    h += `<button class="${on ? 'on' : ''}" data-act="day" data-d="${i}" role="tab" aria-selected="${on}">${(on ? 'Séance ' : '') + '0' + (i + 1) + mark}</button>`;
  }
  return h + '</div>';
}

function dockHtml(page) {
  const idx = page === 'duo' ? 1 : page === 'week' ? 2 : 0;
  const ac = accent();
  const tabs = [['home', 'Séance', ic('home')], ['duo', 'Duo', `<span class="duoic">${ic('person', 20, 'a')}${ic('person', 18, 'b')}</span>`], ['week', 'Suivi', ic('date')]];
  let h = `<div class="dock glass"><span class="ind" style="left:calc(4px + ${idx} * ((100% - 8px) / 3));background:linear-gradient(90deg,${rgba(ac, .23)},${rgba(ac, .10)})"></span>`;
  for (const [key, title, icon] of tabs) {
    const on = page === key;
    h += `<button class="${on ? 'on' : ''}" data-act="goto" data-p="${key}" role="tab" aria-selected="${on}">${icon}<span>${title}</span></button>`;
  }
  return h + '</div>';
}

function bandHtml() {
  const e = ev(), ac = accent(), skin = K.SKINS[e.rang];
  return `<button class="band" data-act="goto" data-p="evolution" aria-label="${esc(skin.nom)}, niveau ${e.niveau}, ${e.xpNiveau} XP sur ${e.coutNiveau}">`
    + `<span class="row" style="display:flex">${K.sceauSvg(e.rang, 30)}<span style="width:9px;flex:none"></span>`
    + `<span class="lead">${esc(skin.nom.toUpperCase())}</span>`
    + T(' · Niveau ' + e.niveau, 14, 'var(--soft)')
    + `<span class="grow"></span>`
    + T(e.xpNiveau + ' / ' + e.coutNiveau + ' XP', 13, 'var(--soft)', false, { st: 'font-variant-numeric:tabular-nums;' })
    + `</span><span style="display:block;height:7px"></span>${K.railXp(e.xpNiveau, e.coutNiveau, ac)}<span style="display:block;height:6px"></span>`
    + T(E.prochaineRecompense(e), 13, ac, true) + '</button>';
}

function equipmentSvg(e, color) {
  const s = 22;
  if (e.seconds > 0) {
    const pts = [[.05, .52], [.28, .52], [.40, .15], [.60, .87], [.73, .52], [.95, .52]]
      .map(([x, y]) => (x * s).toFixed(1) + ',' + (y * s).toFixed(1)).join(' ');
    return `<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="${pts}"/></svg>`;
  }
  const L = (a, b, c, d) => `<line x1="${(a * s).toFixed(1)}" y1="${(b * s).toFixed(1)}" x2="${(c * s).toFixed(1)}" y2="${(d * s).toFixed(1)}"/>`;
  return `<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round">`
    + L(.1, .5, .9, .5) + L(.23, .24, .23, .76) + L(.77, .24, .77, .76) + L(.08, .37, .08, .63) + L(.92, .37, .92, .63) + '</svg>';
}

function exerciseLine(index, e) {
  const d = day(), r = run(), ac = accent();
  const total = d.steps.filter(st => st.index === index).length;
  const dn = PR.entries(d, r, index).length;
  let tile;
  if (dn === total && total > 0) tile = `<svg class="chk" viewBox="0 0 24 24" fill="${ac}" width="24" height="24"><path d="${PATHS.check}"/></svg>`;
  else if (dn > 0) tile = T(String(dn), 15, ac, true);
  else tile = equipmentSvg(e, ac);
  return `<button class="exline" data-act="sheet" data-s="exercise:${index}" aria-label="Ouvrir ${esc(e.name)}">`
    + `<span class="tile" style="background:${rgba(ac, .12)}">${tile}</span>`
    + `<span class="grow">${T(e.name, 16, '#fff', true)}<span style="display:block">${T(e.sets + ' × ' + P.summary(e, E.target(d, index, r)), 13, 'var(--soft)')}</span></span>`
    + T('›', 24, 'var(--soft)') + '</button><hr>';
}

function arcPath(c, r, startDeg, sweepDeg, color, sw) {
  const a0 = startDeg * Math.PI / 180, a1 = (startDeg + sweepDeg) * Math.PI / 180;
  const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0);
  const x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
  const large = Math.abs(sweepDeg) > 180 ? 1 : 0;
  return `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${color}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>`;
}

function dialHtml(e, t, step, label, timer, left) {
  const ac = accent(), u = S.j.who;
  const timed = timer != null || t.seconds > 0;
  const frac = timer ? left / timer.total : 1;
  const size = 254, c = 127, radius = size * 0.472, sw = radius * 0.078;
  let svg = `<defs><radialGradient id="dg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${ac}" stop-opacity=".12"/><stop offset="100%" stop-color="${ac}" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="127" cy="127" r="${radius.toFixed(1)}" fill="url(#dg)"/>`;
  for (let i = 0; i < 80; i++) {
    const a = 2 * Math.PI * i / 80, dx = Math.sin(a), dy = Math.cos(a), major = i % 5 === 0;
    svg += `<line x1="${(c + dx * radius * 0.89).toFixed(1)}" y1="${(c + dy * radius * 0.89).toFixed(1)}" x2="${(c + dx * radius * (major ? 0.81 : 0.855)).toFixed(1)}" y2="${(c + dy * radius * (major ? 0.81 : 0.855)).toFixed(1)}" stroke="#fff" stroke-opacity="${major ? '.62' : '.22'}" stroke-width="1.25" stroke-linecap="round"/>`;
  }
  if (timer) {
    svg += `<circle cx="127" cy="127" r="${radius.toFixed(1)}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="${sw.toFixed(1)}"/>`;
    if (frac > 0) {
      if (frac >= 0.999) svg += `<circle cx="127" cy="127" r="${radius.toFixed(1)}" fill="none" stroke="${ac}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>`;
      else svg += arcPath(c, radius, -90, 360 * Math.min(1, frac), ac, sw);
      const a = 2 * Math.PI * Math.min(1, frac);
      svg += `<circle cx="${(c + Math.sin(a) * radius).toFixed(1)}" cy="${(c - Math.cos(a) * radius).toFixed(1)}" r="2.4" fill="#fff"/>`;
    }
  } else {
    const sets = Math.max(1, e.sets), sweep = 360 / sets;
    for (let it = 0; it < sets; it++) svg += arcPath(c, radius, -86 + sweep * it, Math.max(1, sweep - 8), it < step.round ? ac : 'rgba(255,255,255,.14)', sw);
  }
  const value = timed ? P.clock(left) : (P.weighted(e) ? P.num(t.kg) : String(t.reps));
  const vsize = value.length >= 7 ? 31 : value.length >= 6 ? 40 : value.length >= 5 ? 48 : value.length >= 4 ? 57 : 68;
  const sub = (timer && timer.rest) ? 'avant la suite'
    : (t.seconds > 0 && t.kg > 0) ? P.num(t.kg) + ' ' + P.kgUnit(e)
    : t.seconds > 0 ? (left === 0 ? 'Terminé' : 'min / s')
    : P.weighted(e) ? P.kgUnit(e) : 'répétitions';
  return `<button class="dial" data-act="sheet" data-s="target:${step.index}" ${timer ? 'disabled' : ''} aria-label="Adapter la cible">`
    + `<svg viewBox="0 0 254 254" aria-hidden="true">${svg}</svg>`
    + `<span class="inner">${T(label, 14, ac, true, { center: true })}<span class="dialval" style="font-size:${vsize}px;line-height:${Math.round(vsize * 1.27)}px">${esc(value)}</span>${T(sub, 15, 'var(--soft)', false, { center: true })}</span></button>`;
}

function targetCardHtml(e, t, step, label, timer, left) {
  const ac = accent();
  let h = `<div class="targetcard" ${timer ? '' : `role="button" tabindex="0" data-act="sheet" data-s="target:${step.index}" aria-label="Adapter la cible"`}>`;
  h += T(label, 15, ac, true) + '<div style="display:block">'
    + T((timer != null || t.seconds > 0) ? P.clock(timer ? left : t.seconds) : P.summary(e, t), 30, '#fff', true) + '</div>';
  if (t.seconds > 0 && !(timer && timer.rest) && (t.reps > 0 || t.kg > 0)) h += `<div style="display:block">${T(P.summary(e, t), 15, 'var(--soft)')}</div>`;
  if (timer) {
    h += `<div style="height:8px"></div><div class="lin big"><i style="width:${Math.round(100 * left / Math.max(1, timer.total))}%;transition:none"></i></div>`;
  }
  return h + '</div>';
}

function pairCards() {
  const jj = S.j;
  let h = '<div class="pairrow" style="width:100%;margin-bottom:12px">';
  for (const i of [0, 1]) {
    const p = jj.profiles[i], r = E.pRun(p), d = P.PLAN[i][p.d], tone = K.tint(i), chosen = jj.who === i;
    const ratio = Math.min(1, E.pos(r) / d.steps.length);
    const caption = r.timer ? E.timerCaption(r.timer, S.now) : E.status(r);
    h += `<button class="pair${chosen ? ' on' : ''}" data-act="switchto" data-u="${i}" aria-label="Sélectionner ${P.ATHLETES[i]}" style="--tone:${tone}">`
      + `<img src="${K.portraitSrc(i)}" alt=""><span class="shade"></span>`
      + (chosen ? `<span class="chk">${ic('check')}</span>` : '')
      + `<span class="body" style="display:block">${T(P.ATHLETES[i], 19, '#fff', true)}<span style="display:block">${T('S' + (p.w % 8 + 1) + ' · Séance 0' + (p.d + 1), 13, '#fff', true)}</span>`
      + `<span style="display:block">${T(caption, 14, tone, true)}</span>`
      + `<span style="display:block;height:6px"></span>`
      + `<span class="lin" style="display:block;height:4px"><i style="width:${Math.round(ratio * 100)}%;background:${tone};transition:none"></i></span></span></button>`;
  }
  return h + '</div>';
}

/* ---------- dialogues : en-tête commun ---------- */
function sheetHeader(title, sub1, sub2) {
  let h = `<div style="height:6px"></div>` + `<div style="display:block">${T(title, 24, '#fff', true)}</div>`;
  if (sub1) h += `<div style="display:block">${sub1}</div>`;
  return h;
}
/* ---------- ACCUEIL ---------- */
function homeView() {
  const u = S.j.who, p = prof(), d = day(), r = run(), wk = E.pWeek(p, p.w), ac = K.tint(u);
  const comptees = E.weekComptees(wk, u);
  const top = topBar({ home: true, end: `<button class="iconkey glass" data-act="goto" data-p="settings" aria-label="Réglages">${ic('settings')}</button>` });
  const title = d.title;
  const size = title.length > 20 ? 36 : 46;
  const parts = title.split('\n');
  const l1 = parts[0].toUpperCase(), l2 = parts.length > 1 ? parts.slice(1).join(' ').toUpperCase() : '';
  let v = '<div class="pad22"><div style="height:12px"></div>';
  v += `<button class="wkpill" data-act="sheet" data-s="weeks" aria-label="Choisir la semaine, cycle ${Math.floor(p.w / 8) + 1}">${T('C' + (Math.floor(p.w / 8) + 1), 13, ac, true)}${T('   /   ', 13, 'var(--soft)')}${T('Semaine ' + (p.w % 8 + 1) + ' sur 8', 13, '#fff', true)}${ic('drop')}</button>`;
  v += '<div style="height:4px"></div>' + bandHtml() + '<div style="height:10px"></div>';
  v += `<div class="disp" style="font-size:${size}px;line-height:${size + 5}px;letter-spacing:-.6px;color:#fff">${esc(l1)}${l2 ? '<br><span style="color:' + ac + '">' + esc(l2) + '</span>' : ''}</div>`;
  v += '<div style="height:12px"></div></div>';
  v += daysHtml();
  v += '<div class="pad21">';
  v += `<button class="statline row" data-act="goto" data-p="week" aria-label="Ouvrir mon suivi" style="width:100%;text-align:left">${T(comptees + '/4 séances', 14, '#fff', true)}<span class="seg4">`;
  for (let i = 0; i < 4; i++) v += `<i class="${wk?.sessions?.[i] && E.comptee(P.PLAN[u][i], wk.sessions[i]) ? 'on' : ''}"></i>`;
  v += `</span>${T('Suivi  ›', 14, ac, true)}</button>`;
  for(const [i,other] of Object.entries(wk?.sessions||{})){
    if(+i!==p.d && other.started>0 && !E.done(other))v+=`<button class="link" data-act="resumeother" data-d="${i}">Reprendre 0${+i+1} · ${esc(P.PLAN[u][i].at(E.pos(other)).name)}</button>`;
  }
  if (r.started > 0 && !E.done(r)) {
    const at = Math.min(E.pos(r), d.steps.length - 1);
    const cur = d.steps[at], ce = d.at(at);
    const last=Math.max(-1,...Object.keys(r.logs).map(Number));
    const previous=last<0?'Aucune série validée':'Validé · '+d.at(last).name+' · '+P.stepLabel(d.at(last),d.steps[last]);
    const caption = r.timer ? E.timerCaption(r.timer, S.now) : 'Étape ' + (E.pos(r) + 1) + ' sur ' + d.steps.length;
    v += `<button class="resume" data-act="start" style="background:${rgba(ac, .11)}"><span class="play">${ic('play')}</span>`
      + `<span class="grow"><span style="display:block">${T(P.ATHLETES[u]+" · "+previous,13,"var(--soft)")}<br>${T(ce.name + ' · ' + P.stepLabel(ce, cur), 15, '#fff', true)}</span>`
      + `<span style="display:block">${T(caption, 14, ac, true)}</span></span></button><div style="height:8px"></div>`;
  }
  v += `<div class="row"><span class="grow">${T(d.main.length + ' exercices', 21, '#fff', true)}</span><button class="link" data-act="sheet" data-s="plan">Tout voir</button></div>`;
  d.main.forEach(e => { v += exerciseLine(d.exercises.indexOf(e), e); });
  v += '<div style="height:8px"></div>' + T('Échauffement et retour au calme inclus', 13, 'var(--soft)') + '<div style="height:8px"></div></div>';
  let tail = '<div class="cta">';
  if (comptees === 4 && p.w<799) tail += `<button class="link" data-act="nextweek">Passer à la semaine ${(p.w + 1) % 8 + 1} sur 8  ›</button><div style="height:6px"></div>`;
  tail += `<button class="action" data-act="start">${E.done(r) ? ic('check') : ic('play')}<span>${E.done(r) ? 'Voir ma séance' : r.started > 0 ? 'Reprendre la séance' : 'Démarrer avec '+P.ATHLETES[u]}</span></button></div>` + dockHtml('home');
  return { top, view: v, tail };
}

/* ---------- SUIVI ---------- */
function weekEmpty(wk) {
  return !wk || (Object.keys(wk.sessions ?? {}).length === 0 && Object.keys(wk.values ?? {}).length === 0
    && !(wk.measured || '') && !(wk.notes || '') && !(wk.coach || ''));
}

function picker(act, labels, index) {
  let h = `<span class="pickwrap"><select class="picker" data-act="${act}" aria-label="Choisir">`;
  labels.forEach((lab, i) => { h += `<option value="${i}"${i === index ? ' selected' : ''}>${esc(lab)}</option>`; });
  return h + '</select></span>';
}

let gid = 0;
function progressCurve(values, unit) {
  const observed = values.filter(v => v != null);
  if (!observed.length) return '<div style="height:12px"></div>' + T('Aucun relevé dans ce cycle.', 15, 'var(--soft)');
  const low = Math.min(...observed), high = Math.max(...observed), range = high - low;
  let latest = 0; values.forEach((v, i) => { if (v != null) latest = i; });
  const key = values.map(v => v == null ? 'n' : v).join(',') + '|' + unit;
  if (!S.curve || S.curve.key !== key) S.curve = { key, focus: latest };
  const focus = Math.min(7, Math.max(0, S.curve.focus));
  const active = values[focus];
  const ac = accent();
  let h = '<div class="row" style="align-items:center;margin-top:12px">';
  h += `<span class="grow"><span style="display:block">${T(active != null ? P.num(active) + ' ' + unit : '—', 24, '#fff', true)}</span><span style="display:block">${T((focus === latest ? 'Dernier relevé' : active == null ? 'Aucun relevé' : 'Relevé') + ' · S' + (focus + 1), 13, 'var(--soft)')}</span></span>`;
  if (range > 0) h += `<span style="display:flex;flex-direction:column;align-items:flex-end">${T('Max.  ' + P.num(high) + ' ' + unit, 13, 'var(--soft)')}${T('Min.  ' + P.num(low) + ' ' + unit, 13, 'var(--soft)')}</span>`;
  h += '</div><div style="height:12px"></div>';
  const id = 'cg' + (++gid);
  const X = i => 320 * (i + 0.5) / 8;
  const Y = v => range === 0 ? 48 : 96 * (1 - (v - low) / range);
  let svg = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ac}" stop-opacity=".28"/><stop offset="100%" stop-color="${ac}" stop-opacity="0"/></linearGradient></defs>`;
  for (let i = 0; i < 8; i++) svg += `<line x1="${X(i).toFixed(1)}" y1="0" x2="${X(i).toFixed(1)}" y2="96" stroke="${i === focus ? rgba(ac, .7) : 'rgba(255,255,255,.14)'}" stroke-width="1"/>`;
  for (let i = 0; i < 7; i++) {
    const a = values[i], b = values[i + 1];
    if (a != null && b != null) {
      svg += `<path d="M${X(i).toFixed(1)} 96 L${X(i).toFixed(1)} ${Y(a).toFixed(1)} L${X(i + 1).toFixed(1)} ${Y(b).toFixed(1)} L${X(i + 1).toFixed(1)} 96 Z" fill="url(#${id})"/>`;
      svg += `<line x1="${X(i).toFixed(1)}" y1="${Y(a).toFixed(1)}" x2="${X(i + 1).toFixed(1)}" y2="${Y(b).toFixed(1)}" stroke="${ac}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
  }
  values.forEach((v, i) => {
    if (v == null) return;
    if (i === focus) svg += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="10" fill="${rgba(ac, .32)}"/><circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5" fill="#fff"/>`;
    else svg += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="${ac}"/>`;
  });
  h += `<div class="curve"><svg viewBox="0 0 320 96" preserveAspectRatio="none" style="height:116px;padding:10px 0;box-sizing:border-box;overflow:visible">${svg}</svg><div class="labels">`;
  values.forEach((v, i) => {
    h += `<button class="lab${i === focus ? ' on' : ''}${v != null ? ' has' : ''}" data-act="curve" data-i="${i}" style="height:44px" aria-label="Semaine ${i + 1}, ${v == null ? 'aucun relevé' : P.num(v) + ' ' + unit}"><b>S${i + 1}</b></button>`;
  });
  h += '</div></div><div style="height:12px"></div>';
  const first = values[0], last = values[7];
  h += T('S1  ' + (first != null ? P.num(first) : '—') + '    ·    S8  ' + (last != null ? P.num(last) : '—') + '    ' + unit, 14, 'var(--soft)');
  if (first != null && last != null) h += `<div style="display:block">${T('Écart S1 → S8   ' + PR.delta(last, first) + ' ' + unit, 15, ac, true)}</div>`;
  return h;
}

function weeklySummary() {
  const u = S.j.who, p = prof(), wk = week(), ac = K.tint(u);
  const saved = Object.keys(wk.values ?? {}).length;
  let bars = '';
  for (let slot = 0; slot < 4; slot++) {
    const r = wk.sessions?.[slot], d = P.PLAN[u][slot];
    let f = 0;
    if (r) { if (E.done(r)) f = E.comptee(d, r) ? 1 : 0; else if (Object.keys(r.logs ?? {}).length > 0) f = E.pos(r) / d.steps.length; }
    bars += `<span><i style="width:${Math.round(f * 100)}%"></i></span>`;
  }
  return `<button class="sumcard glass" data-act="sheet" data-s="weeks" aria-label="Sélection de la semaine">`
    + `<span class="row" style="display:flex"><span class="grow">${T(P.weekName(p.w), 16, ac, true)}</span>${ic('drop', 24, 'caret')}</span>`
    + '<span style="display:block;height:10px"></span>'
    + `<span class="row" style="display:flex;align-items:flex-end">${T(E.weekComptees(wk, u) + '/4', 32, '#fff', true)}<span style="padding-bottom:4px">${T(' séances terminées', 15, 'var(--soft)')}</span></span>`
    + '<span style="display:block;height:9px"></span>'
    + `<span class="bar4">${bars}</span>`
    + '<span style="display:block;height:10px"></span>'
    + T(E.efforts(weekCount(wk)) + '   ·   ' + saved + '/' + P.MEASURES.length + ' mesures', 14, 'var(--soft)') + '</button>';
}

function evolutionShortcut() {
  const e = ev(), skin = K.SKINS[e.rang];
  return `<button class="row" data-act="goto" data-p="evolution" aria-label="Ouvrir mon évolution" style="width:100%;text-align:left;border-radius:18px;background:var(--panel);padding:12px 14px">`
    + K.sceauSvg(e.rang, 34) + `<span style="width:10px;flex:none"></span>`
    + `<span class="grow"><span style="display:block">${T('Mon évolution', 15, '#fff', true)}</span><span style="display:block">${T(skin.nom + ' · Niveau ' + e.niveau + ' · ' + e.xp + ' XP', 13, 'var(--soft)')}</span></span>`
    + T('›', 24, 'var(--soft)') + '</button>';
}

function bilanCard() {
  const u = S.j.who, p = prof(), e = ev(), ac = K.tint(u), wk = week();
  const doneN = e.seancesSemaine[p.w] ?? 0;
  const bilanOn = E.bilan(wk);
  if (doneN < 1 && !bilanOn) return '';
  let h = '<div style="height:8px"></div><div class="card" role="button" tabindex="0" data-act="sheet" data-s="notes" aria-label="Ouvrir le bilan de la semaine">';
  h += `<div class="row"><span class="grow"><span style="display:block">${T('Bilan de la semaine', 16, '#fff', true)}</span>`
    + `<span style="display:block">${T(bilanOn ? 'Bilan fait · 15 XP' : doneN + ' séance' + (doneN > 1 ? 's' : '') + ' · 15 XP à gagner', 13, bilanOn ? ac : 'var(--soft)', bilanOn)}</span></span>`;
  h += bilanOn ? T('›', 24, 'var(--soft)') : `<button class="link" data-act="sheet" data-s="notes">Écrire mon bilan</button>`;
  h += '</div>';
  if (!bilanOn) h += `<div style="display:block">${T('Une note ou une mesure suffit.', 13, 'var(--soft)')}</div>`;
  return h + '</div>';
}

function weeklyShortcut(title, pdf, token) {
  return `<button class="shortcut" data-act="sheet" data-s="${token}">${pdf ? ic('list') : ic('date')}<div style="height:6px"></div><div class="row" style="min-height:38px">${T(title, 15, '#fff', true)}</div></button>`;
}

function measurementsSummary() {
  const p = prof(), wk = week(), prev = E.pWeek(p, p.w - 1), u = S.j.who;
  const rows = P.MEASURES.map((_, i) => i).filter(i => (i in (wk.values ?? {})) || (prev && i in (prev.values ?? {})));
  let h = '<div class="card">' + T('Mensurations', 19, '#fff', true);
  const sub = Object.keys(wk.values ?? {}).length === 0 ? 'Aucune mesure cette semaine'
    : !(wk.measured || '') ? 'Relevé sans date' : 'Relevé du ' + (wk.measured || '').split('-').reverse().join('/');
  h += `<div style="display:block">${T(sub, 14, 'var(--soft)')}</div>`;
  if (rows.length) {
    h += '<div style="height:12px"></div>';
    h += `<div class="row">${T('Mesure', 13, 'var(--soft)', false, { st: 'flex:1 1 0;' })}<span class="mcell" style="width:86px;flex:none">${T('Relevé', 13, 'var(--soft)', false, { center: true })}</span>${prev ? `<span class="mcell" style="width:64px;flex:none">${T('Écart', 13, 'var(--soft)', false, { center: true })}</span>` : ''}</div>`;
    rows.forEach(i => {
      const val = wk.values[i];
      h += `<div class="row" style="padding:6px 0">${T(P.MEASURES[i], 15, '#fff', false, { st: 'flex:1 1 0;' })}<span class="mcell" style="width:86px;flex:none">${T(val != null ? P.num(val) + ' ' + P.unit(i) : '—', 15, '#fff', true, { center: true })}</span>${prev ? `<span class="mcell" style="width:64px;flex:none">${T(val != null ? PR.delta(val, prev.values?.[i]) : '—', 14, 'var(--soft)', false, { center: true })}</span>` : ''}</div>`;
    });
    if (prev) h += `<div style="display:block">${T('Écart avec la semaine précédente', 12, 'var(--soft)')}</div>`;
  }
  const cyc = Math.floor(p.w / 8);
  const hasCycle = Object.entries(p.weeks).some(([idx, w2]) => Math.floor(Number(idx) / 8) === cyc && Object.keys(w2.values ?? {}).length > 0);
  if (hasCycle) {
    h += `<button class="link" data-act="togglecurve" style="margin-left:-10px">${S.curveOpen ? 'Masquer la courbe' : 'Voir l’évolution du cycle'}</button>`;
    if (S.curveOpen) {
      const series = P.MEASURES.map((_, metric) => Array.from({ length: 8 }, (_, it) => p.weeks[cyc * 8 + it]?.values?.[metric] ?? null));
      let metric = series.findIndex(row => row.some(v => v != null)); if (metric < 0) metric = 0;
      const k = u + ':' + p.w + ':' + cyc;
      if (S.measKey !== k) { S.measKey = k; S.measMetric = metric; }
      const mi = Math.min(P.MEASURES.length - 1, Math.max(0, S.measMetric ?? metric));
      h += picker('measmetric', P.MEASURES, mi) + progressCurve(series[mi], P.unit(mi));
    }
  }
  return h + '</div>';
}

function exerciseProgress() {
  const u = S.j.who, p = prof(), ac = K.tint(u);
  const key = u + ':' + p.w + ':' + p.d;
  if (S.histKey !== key) { S.histKey = key; S.histDay = p.d; }
  const di = S.histDay ?? p.d;
  const d = P.PLAN[u][di], run0 = p.weeks[p.w]?.sessions?.[di] ?? null;
  let h = '<div class="card">' + T('Progression par exercice', 19, '#fff', true);
  h += `<div style="display:block">${T('Cycle ' + (Math.floor(p.w / 8) + 1) + ' · Sélectionne une séance', 14, 'var(--soft)')}</div>`;
  h += '<div style="height:12px"></div><div class="dpicker">';
  for (let n = 0; n < 4; n++) h += `<button class="${di === n ? 'on' : ''}" data-act="histday" data-d="${n}" role="tab" aria-selected="${di === n}">0${n + 1}</button>`;
  h += '</div><div style="height:12px"></div>' + T(d.cleanTitle(), 15, ac, true);
  d.main.forEach((e, k) => {
    const index = P.WARM.length + k;
    const val = r => { const sets = PR.setsOf(d, r, index).map(([, en]) => en); const pk = sets.length ? PR.peakFor(e, sets) : null; return pk != null ? PR.historyValue(e, pk) : null; };
    const prevW = E.lastExerciseWeek(p, di, d, index);
    const prior = prevW != null ? val(p.weeks[prevW]?.sessions?.[di] ?? null) : null;
    h += `<button class="row" data-act="sheet" data-s="dayHistory:${index}:${di}" style="width:100%;text-align:left;padding:12px 0" aria-label="Voir l’historique">`
      + `<span class="grow"><span style="display:block">${T(e.name, 16, '#fff', true)}</span><span style="display:block">${T(PR.historyMetric(e) + ' · ' + (val(run0) ?? '—'), 14, 'var(--soft)')}</span>`
      + (prevW != null && prior ? `<span style="display:block">${T('C' + (Math.floor(prevW / 8) + 1) + ' S' + (prevW % 8 + 1) + ' · ' + prior, 13, 'var(--soft)')}</span>` : '') + '</span>'
      + T('›', 24, 'var(--soft)') + '</button>';
    if (k !== d.main.length - 1) h += '<hr>';
  });
  return h + '</div>';
}

function weekView() {
  const u = S.j.who, p = prof(), ac = K.tint(u), wk = week();
  const top = topBar({ end: `<button class="iconkey glass" data-act="goto" data-p="settings" aria-label="Réglages">${ic('settings')}</button>` });
  let v = '<div class="pad">';
  v += `<div class="row"><span class="grow">${T('Mon suivi', 30, '#fff', true)}</span><button class="link" data-act="sheet" data-s="weeks">Historique</button></div>`;
  v += '<div style="height:8px"></div>' + weeklySummary();
  v += '<div style="height:8px"></div>' + evolutionShortcut();
  v += bilanCard();
  v += `<div style="padding-top:7px">${T(weekEmpty(wk) ? 'Aucune donnée pour cette semaine' : 'Semaine enregistrée sur cet appareil', 13, 'var(--soft)')}</div>`;
  v += '<div style="height:12px"></div>';
  v += `<button class="action" data-act="sheet" data-s="measure">${ic('edit')}<span>Saisir mes mesures</span></button>`;
  v += '<div style="height:8px"></div><div class="row" style="gap:8px;align-items:stretch">'
    + `<span class="grow">${weeklyShortcut('Mes courbes', false, 'progress')}</span>`
    + `<span class="grow">${weeklyShortcut('Bilans PDF', true, 'reports')}</span></div>`;
  v += `<div class="row" style="justify-content:space-between"><button class="link" data-act="csv" style="margin-left:-10px">Mes séries en CSV</button>${p.w < 799 ? `<button class="link" data-act="sheet" data-s="next" style="margin-right:-10px">Changer de semaine</button>` : ''}</div>`;
  v += measurementsSummary();
  v += '<div style="height:12px"></div>' + T('Journal de la semaine', 20, '#fff', true);
  P.PLAN[u].forEach((d, i) => {
    const r = wk.sessions?.[i] ?? E.newRun();
    const completed = E.comptee(P.PLAN[u][i], r);
    v += `<button class="jrow" data-act="choseday" data-d="${i}" aria-label="Séance ${i + 1}">`
      + (completed
        ? `<span class="num done">${ic('check')}</span>`
        : `<span class="num">${T('0' + (i + 1), 14, r.started > 0 ? ac : 'var(--soft)', true)}</span>`)
      + `<span class="grow"><span style="display:block">${T(d.cleanTitle(), 16, '#fff', true)}</span>`
      + `<span style="display:block">${T(E.sessionState(d,r) + ' · ' + E.efforts(Object.keys(r.logs ?? {}).length) + (r.effort > 0 ? ' · Effort ' + r.effort + '/10' : ''), 14, 'var(--soft)')}</span></span>`
      + T('›', 24, '#fff') + '</button><hr>';
  });
  v += '<div style="height:12px"></div>';
  const zs = PR.zones(wk, u), zk = Object.keys(zs);
  if (zk.length) {
    const max = Math.max(...zk.map(z => zs[z]));
    v += T('Séries par zone', 19, '#fff', true);
    zk.sort((a, b) => zs[b] - zs[a]).forEach(z => {
      v += `<div class="zrow">${T(z, 14, 'var(--soft)', false, { st: 'flex:1.3 1 0;' })}<span class="zbar"><i style="width:${Math.round(100 * zs[z] / max)}%"></i></span><span style="width:34px;flex:none;text-align:center">${T(String(zs[z]), 14, '#fff', true, { center: true })}</span></div>`;
    });
    v += '<div style="height:12px"></div>';
  }
  v += exerciseProgress();
  v += '<div style="height:12px"></div>' + T('Notes de la semaine', 19, '#fff', true);
  if ((wk.notes || '').trim() !== '') v += `<div style="display:block">${T(wk.notes, 15, 'var(--soft)')}</div>`;
  if ((wk.coach || '').trim() !== '') v += `<div style="display:block;height:12px"></div>` + T('Retour du coach', 16, '#fff', true) + `<div style="display:block">${T(wk.coach, 15, 'var(--soft)')}</div>`;
  if (!(wk.notes || '').trim() && !(wk.coach || '').trim()) v += `<div style="display:block">${T('Aucune note pour cette semaine', 14, 'var(--soft)')}</div>`;
  v += '<div style="height:18px"></div></div>';
  return { top, view: v, tail: dockHtml('week') };
}

/* ---------- MON ÉVOLUTION ---------- */
function cycleXp(e, wk) {
  const cyc = E.cycle(e, wk);
  const vals = cyc.values.filter(v => v != null);
  const max = Math.max(1, vals.length ? Math.max(...vals) : 0);
  const cur = wk % 8;
  const vide = cyc.sum === 0 && cyc.values.every(v => v == null);
  let h = T('Le cycle en cours', 19, '#fff', true);
  h += `<div style="display:block">${T('Cumul jusqu’à S' + (cur+1) + ' · ' + cyc.sum + ' XP · plafond 205 XP par semaine', 13, 'var(--soft)')}</div><div style="height:10px"></div>`;
  if (vide) h += T('Le cycle commence avec ta première séance.', 14, 'var(--soft)');
  else {
    h += '<div class="chart8">';
    for (let i = 0; i < 8; i++) {
      const v = cyc.values[i], isCur = i === cur;
      const pct = v == null ? 4 : Math.max(6, 100 * v / max);
      h += `<div class="c"><div class="area"><span class="bar${v == null ? '' : isCur ? ' cur' : ' past'}" style="height:${pct.toFixed(1)}%"></span></div><div style="height:4px"></div>${T('S' + (i + 1), 11, isCur ? '#fff' : 'var(--soft)', isCur, { center: true })}</div>`;
    }
    h += '</div>';
  }
  return h;
}

function rangsEchelle(e, p, u) {
  let h = T('Les 7 rangs', 19, '#fff', true);
  h += `<div style="display:block">${T('Un rang par nombre de séances. Rien ne se perd.', 13, 'var(--soft)')}</div><div style="height:6px"></div>`;
  K.SKINS.forEach((skin, i) => {
    const atteint = i <= e.rang, courant = i === e.rang;
    const manque = Math.max(1, skin.seuil - e.seances);
    const w = (atteint && i > 0) ? E.semaineDuRang(p, u, i) : null;
    const date = w != null ? ' · ' + P.weekName(w) : '';
    h += `<div class="rankrow"><span style="opacity:${atteint ? 1 : .32};display:inline-flex;flex:none">${K.sceauSvg(i, 40)}</span><span style="width:12px;flex:none"></span>`
      + `<span class="grow"><span style="display:block">${T(skin.nom, 16, courant ? skin.clair : '#fff', courant)}</span><span style="display:block">${T(skin.seuil + (skin.seuil > 1 ? ' séances' : ' séance'), 13, 'var(--soft)')}</span></span>`
      + T(courant ? 'Rang actuel' : atteint ? 'Atteint' + date : 'Dans ' + manque, 13, courant ? skin.clair : 'var(--soft)', courant) + '</div>';
    if (i < K.SKINS.length - 1) h += '<hr>';
  });
  return h;
}

function evolutionView() {
  const u = S.j.who, p = prof(), e = ev(), ac = K.tint(u), skin = K.SKINS[e.rang];
  const top = topBar({ back: true, end: '' });
  const sn = E.semaineAtteinte(e, e.xp - e.xpNiveau);
  let v = '<div class="pad">' + T('Mon évolution', 30, '#fff', true) + '<div style="height:10px"></div>';
  v += `<div class="tabs"><button data-act="ranktab" aria-pressed="${!S.season}">Rang</button><button data-act="seasontab" aria-pressed="${!!S.season}">Saison</button></div>`;
  if(S.season) return {top,view:v+overview(S.j,S.selectedWeek,S.xpOpen)+'</div>',tail:''};
  v += `<div class="card"><div class="row" style="align-items:center">${K.portraitSceau(u, e.rang, 108)}<span style="width:14px;flex:none"></span>`
    + `<span class="grow"><span class="disp" style="display:block;font-size:34px;line-height:38px;color:#fff">${esc(skin.nom.toUpperCase())}</span>`
    + `<span style="display:block">${T('Niveau ' + e.niveau + ' · ' + e.xp + ' XP', 15, skin.clair, true)}</span><span style="display:block;height:8px"></span>`
    + K.railXp(e.xpNiveau, e.coutNiveau, ac) + `<span style="display:block;height:5px"></span>`
    + `<span style="display:block">${T('Niveau ' + (e.niveau + 1) + ' dans ' + Math.max(0, e.coutNiveau - e.xpNiveau) + ' XP', 13, 'var(--soft)')}</span></span></div>`;
  v += `<div style="height:12px"></div>${T(e.seances + ' séance' + (e.seances > 1 ? 's' : '') + ' · ' + E.prochaineRecompense(e).replace(/^./, c => c.toLowerCase()), 14, '#fff', true)}`;
  if (e.niveau > 1 && sn != null) v += `<div style="display:block">${T('Niveau ' + e.niveau + ' atteint en ' + P.weekName(sn), 13, 'var(--soft)')}</div>`;
  v += `<div style="height:4px"></div><div style="display:block">${T('Une semaine sans séance ne retire rien.', 13, 'var(--soft)')}</div></div>`;
  v += '<div style="height:14px"></div>' + cycleXp(e, p.w);
  v += '<div style="height:16px"></div>' + rangsEchelle(e, p, u);
  v += `<div style="height:8px"></div><button class="link" data-act="bareme" style="margin-left:-10px">${S.bareme ? 'Masquer le barème' : 'Comment ça marche'}</button>`;
  if (S.bareme) {
    v += '<div class="card bareme">';
    [['25 XP', 'séance terminée (au moins un exercice principal validé)'], ['20 XP', 'semaine avec au moins 3 séances'],
      ['30 XP', 'semaine complète (4 séances)'], ['10 à 40 XP', 'série de semaines actives : 10 XP par semaine, plafond 40'],
      ['15 XP', 'bilan de la semaine : une note ou une mesure suffit']].forEach(([gain, quoi]) => {
      v += `<div class="row" style="align-items:flex-start;padding:4px 0"><span style="width:88px;flex:none">${T(gain, 14, ac, true)}</span><span class="grow">${T(quoi, 14, 'var(--soft)')}</span></div>`;
    });
    v += `<div style="height:6px"></div><div style="display:block">${T('Maximum 205 XP par semaine. Aucun point pour les charges, les records ou le temps.', 13, 'var(--soft)')}</div></div>`;
  }
  v += '<div style="height:20px"></div></div>';
  return { top, view: v, tail: '' };
}

/* ---------- RÉGLAGES ---------- */
function settingsView() {
  const top = topBar({ back: true, end: '' });
  const sw = (k, on) => `<button class="sw${on ? ' on' : ''}" data-act="togg" data-k="${k}" role="switch" aria-checked="${!!on}" aria-label="${k}"><i></i></button>`;
  const ac = accent();
  let v = '<div class="pad">' + T('Réglages', 30, '#fff', true) + '<div style="height:12px"></div>';
  v += '<div class="card">';
  if(!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) {
    v+=S.installEvt?'<button class="action" data-act="install">Installer Titan</button>':
      '<p>'+T('Installation · Sur iPhone, ouvre Partager dans Safari puis Sur l’écran d’accueil. Sur Android, utilise Installer dans le menu du navigateur.',14,'var(--soft)')+'</p>';
  }
  [['sound', 'Signal sonore'], ['vibration', 'Vibrations'], ['awake', 'Écran allumé pendant l’effort']].forEach(([k, title]) => {
    v += `<div class="setrow"><span class="grow">${T(title, 15, '#fff')}</span>${sw(k, S.j[k])}</div>`;
  });
  v += `<hr><div class="setrow"><span class="grow"><span style="display:block">${T('Réduire les animations', 15, '#fff')}</span><span style="display:block">${T('Suit aussi le réglage de l’appareil', 12, 'var(--soft)')}</span></span><button class="sw${META_D.motion ? ' on' : ''}" data-act="motion" role="switch" aria-checked="${!!META_D.motion}" aria-label="Réduire les animations"><i></i></button></div>`;
  v += `<hr><div class="setrow"><span class="grow">${T('Décompte vocal', 15, '#fff')}</span>${sw('voice', S.j.voice)}</div>`;
  v += `<div style="display:block">${T('La voix française de l’appareil annonce les 3 dernières secondes du chrono du profil actif, sur l’écran de séance.', 13, 'var(--soft)')}</div><div style="height:12px"></div>`;
  v += `<hr><div class="setrow"><span class="grow">${T('Notifications de fin de repos', 15, '#fff')}</span>${sw('restnotes', !!S.restNotes)}</div>`;
  v += `<div style="display:block">${T('En arrière-plan, une alerte par profil indique la prochaine série.', 13, 'var(--soft)')}</div>`;
  if (S.restNotes && notifyState() !== 'granted') v += `<div style="display:block">${T('Le navigateur bloque encore les notifications de Titan. Ton choix est conservé ; autorise-les dans les réglages.', 13, 'var(--soft)')}</div>`;
  v += `<div class="colink"><button class="link" data-act="tryalert">Essayer l’alerte</button></div>`;
  v += '</div>';
  v += '<div style="height:20px"></div>' + T('Sauvegardes', 22, '#fff', true);
  v += `<div style="display:block">${T('Les séances et mesures restent sur cet appareil. Exporte régulièrement une copie des deux profils avant de changer de téléphone.', 15, 'var(--soft)')}</div>`;
  const last = META_D.exportAt;
  v += `<div style="display:block">${T(last ? 'Dernier export : ' + new Date(last).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Dernier export : jamais', 14, 'var(--soft)')}</div>`;
  v += '<div style="height:12px"></div>';
  v += `<button class="action" data-act="exportj">Exporter les deux profils</button>`;
  v += '<div style="height:8px"></div>';
  v += `<label class="action ghost" style="cursor:pointer">Restaurer une sauvegarde<input type="file" accept="application/json,.json" data-act="importfile" style="display:none"></label>`;
  v += '<div style="height:12px"></div>';
  v += `<div style="display:block">${T('Titan conserve une copie par jour d’utilisation, sur sept jours enregistrés. La désinstallation efface aussi ces copies.', 14, 'var(--soft)')}</div>`;
  if (META_D.copyFailed) v += `<div style="display:block">${T('Copie locale indisponible. Vérifie l’espace libre et exporte les profils.', 14, ac)}</div>`;
  v += `<div style="display:block"><button class="link" data-act="sheet" data-s="copies" style="margin-left:-12px">Voir les copies locales</button></div>`;
  v += '<div style="height:12px"></div>';
  v += `<div style="display:block">${T('Les fichiers JSON de Titan P3 contiennent des données personnelles en clair. Conserve-les dans un emplacement privé.', 14, 'var(--soft)')}</div>`;
  v += '<div style="height:24px"></div>' + T('Titan · Programme 3', 17, '#fff', true);
  v += `<div style="display:block">${T('Coach Adrien Selva · Version 1.7.0 — version web', 14, 'var(--soft)')}</div>`;
  v += `<div style="display:block">${T('Verre LiquidDroid Portable · NiladriHazra · Apache 2.0', 13, 'var(--soft)')}</div>`;
  v += `<div style="display:block"><button class="link" data-act="sheet" data-s="licenses" style="margin-left:-12px">Licences</button></div>`;
  v += '<div style="height:24px"></div></div>';
  return { top, view: v, tail: '' };
}
/* ---------- SÉANCE ---------- */
function sessionRecapHtml() {
  const sum = PR.sessionSummary(S.j);
  if (!sum) return '';
  const jj = S.j, p = prof(), d = day(), r = run(), ac = K.tint(jj.who);
  const lignes = E.detailSemaine(p, jj.who, p.w);
  const comptee = E.comptee(d, r);
  let h = '<div class="card">';
  h += `<div class="row" style="gap:12px;align-items:flex-start"><span class="grow"><span style="display:block">${T('Efforts validés', 14, 'var(--soft)')}</span><span style="display:block">${T(sum.totals.efforts + ' / ' + d.steps.length, 24, '#fff', true)}</span></span>`
    + `<span class="grow"><span style="display:block">${T('Temps chrono', 14, 'var(--soft)')}</span><span style="display:block">${T(sum.totals.timedSeconds > 0 ? P.duration(sum.totals.timedSeconds) : '—', 24, '#fff', true)}</span></span></div>`;
  if (sum.skipped > 0) h += `<div style="display:block">${T(sum.skipped === 1 ? '1 étape ignorée' : sum.skipped + ' étapes ignorées', 14, 'var(--soft)')}</div>`;
  if (sum.previous) {
    const pr = sum.previous;
    h += '<div style="height:8px"></div>' + T('Même séance en ' + P.weekShort(pr.week) + ' · ' + E.efforts(pr.totals.efforts) + (pr.totals.timedSeconds > 0 ? ' · ' + P.duration(pr.totals.timedSeconds) : ''), 14, 'var(--soft)');
  }
  if (sum.peaks.length) {
    h += '<div style="height:12px"></div><hr><div style="height:12px"></div>' + T('Charges maximales', 16, '#fff', true);
    sum.peaks.forEach(pk => {
      h += `<div style="height:8px"></div><div class="row" style="gap:10px"><span class="grow"><span style="display:block">${T(pk.exercise.name, 14, '#fff')}</span>`
        + (pk.isRecord ? `<span style="display:block">${T('Record · avant ' + P.num(pk.earlierPeak) + ' ' + P.kgUnit(pk.exercise), 13, ac, true)}</span>` : '')
        + `</span>${T(P.num(pk.kg) + ' ' + P.kgUnit(pk.exercise), 15, pk.isRecord ? ac : '#fff', true)}</div>`;
    });
  }
  h += '<div style="height:12px"></div><hr><div style="height:12px"></div>';
  if (lignes.length) {
    h += T('XP de la semaine', 16, '#fff', true);
    lignes.forEach(([lib, xp]) => {
      h += `<div style="height:8px"></div><div class="row" style="gap:10px"><span class="grow">${T(lib, 14, '#fff')}</span>${T('+' + xp + ' XP', 15, '#fff', true)}</div>`;
    });
    h += '<div style="height:10px"></div>' + T('Cette semaine · ' + lignes.reduce((a, l) => a + l[1], 0) + ' XP', 15, ac, true);
  }
  h += '<div style="height:8px"></div>' + T(comptee ? 'Cette séance : +25 XP' : 'Séance non comptée : aucun exercice principal validé', 13, comptee ? ac : 'var(--soft)');
  return h + '</div>';
}

function setListHtml() {
  const r = run(), d = day();
  const ks = Object.keys(r.logs ?? {}).map(Number).sort((a, b) => b - a);
  if (!ks.length) return '';
  let h = '<div style="height:8px"></div>' + T('Séries enregistrées', 19, '#fff', true);
  for (const n of ks) {
    const e = d.at(n), en = r.logs[n];
    h += `<button class="setrowlog" data-act="sheet" data-s="log:${n}"><span class="grow"><span style="display:block">${T(e.name + ' · ' + P.stepLabel(e, d.steps[n]), 14, '#fff', true)}</span>`
      + `<span style="display:block">${T(P.summary(e, en.actual), 14, 'var(--soft)')}</span></span><span style="color:var(--soft);display:inline-flex">${ic('edit')}</span></button><hr>`;
  }
  return h;
}

function previousLoadHtml(index) {
  const jj = S.j, p = prof(), d = day(), r = run(), e = d.exercises[index];
  if (!P.weighted(e) || r.timer != null || E.done(r)) return '';
  const last = PR.lastSetLoad(jj, index);
  const advice = PR.loadAdvice(jj, index);
  const kg = E.target(d, index, r).kg;
  const ac = accent(), st = d.steps[E.pos(r)];
  let h = '<div style="width:100%;text-align:center">';
  h += `<div>${T('Coach ' + P.num(e.kg) + ' · Cible ' + P.num(kg) + ' ' + P.kgUnit(e), 14, '#fff', true, { center: true })}</div>`;
  if (last) {
    const prior = p.weeks[last.week]?.sessions?.[p.d];
    const actual = prior?.logs?.[E.pos(r)]?.actual;
    const priorLabel = P.weekShort(last.week);
    if (actual) h += `<div>${T(priorLabel + ' · ' + P.stepLabel(e, st) + ' · ' + P.summary(e, actual), 14, 'var(--soft)', false, { center: true })}</div>`;
    if (!actual || actual.kg !== last.kg) h += `<div>${T(priorLabel + ' · Dernière série · ' + P.num(last.kg) + ' ' + P.kgUnit(e), 14, 'var(--soft)', false, { center: true })}</div>`;
  }
  let reuse = null;
  if (last) {
    const prior = p.weeks[last.week]?.sessions?.[p.d];
    if (last.kg !== kg && last.kg !== e.kg && last.kg !== (advice?.kg ?? null)
      && (prior?.pain || '').trim() === '' && (r.pain || '').trim() === '') reuse = last;
  }
  const canReset = kg !== e.kg && (advice?.kg ?? null) !== e.kg;
  if (advice) {
    h += `<div style="height:8px"></div><div class="card" style="text-align:left">`;
    h += `<div style="display:block">${T(advice.title, 15, ac, true)}</div><div style="display:block">${T(advice.detail, 14, 'var(--soft)')}</div>`;
    if (advice.kg != null) {
      const origin = advice.kg === e.kg ? 'Charge du coach' : 'Charge déjà utilisée';
      h += `<div style="display:block">${T(origin + ' · Séries restantes uniquement', 13, 'var(--soft)')}</div>`;
      h += `<button class="link" data-act="advice" style="margin-left:-10px">Appliquer ${P.num(advice.kg)} ${P.kgUnit(e)}</button>`;
    }
    h += '</div>';
  }
  if (reuse || canReset) {
    h += `<div class="row" style="justify-content:center">`;
    if (reuse) h += `<button class="link grow" data-act="reuse" data-kg="${reuse.kg}">${T('Reprendre ' + P.num(reuse.kg) + ' ' + P.kgUnit(e), 14, ac, true, { center: true })}</button>`;
    if (canReset) h += `<button class="link grow" data-act="coachload">${T('Charge du coach', 14, ac, true, { center: true })}</button>`;
    h += '</div>';
  }
  return h + '</div>';
}

function duoProgressHtml() {
  const jj = S.j, ch = E.duoWeek(jj), ac = K.tint(jj.who);
  const remaining = ch.weeks.reduce((a, w, i) => a + Math.max(0, ch.target - ch.counts[i]), 0);
  let h = '<div style="width:100%"><div class="card">';
  h += `<div style="display:block">${T('Défi duo · semaine commune · ' + P.weekShort(ch.index), 13, ac, true)}</div>`;
  if (jj.profiles[jj.who].w > ch.index) h += `<div style="display:block;padding-top:3px">${T('Le défi porte sur la semaine où vous êtes tous les deux.', 13, 'var(--soft)')}</div>`;
  h += `<div style="display:block;padding-top:5px">${T(ch.goal, 21, '#fff', true)}</div>`;
  h+='<div>'+T('Une séance terminée avec au moins une série du bloc principal compte pour le défi.',13,'var(--soft)')+'</div>';
  const note = ch.weeks.every((w, i) => ch.counts[i] === 4) ? 'Bravo ' + P.ATHLETES[0] + ' et ' + P.ATHLETES[1] + ' ! Les huit séances sont terminées.'
    : ch.achieved ? 'Bravo ' + P.ATHLETES[0] + ' et ' + P.ATHLETES[1] + ' ! Défi relevé.'
    : remaining === 1 ? 'Il vous reste une séance pour réussir ensemble.'
    : ch.message;
  h += `<div style="display:block;padding-top:4px">${T(note, 14, ch.achieved ? '#fff' : 'var(--soft)', ch.achieved)}</div>`;
  for (const user of [0, 1]) {
    const color = K.tint(user), other = user !== jj.who, timer = E.pRun(jj.profiles[user]).timer;
    const n = ch.counts[user];
    const status = timer ? E.timerCaption(timer, S.now) : n >= ch.target ? 'Objectif atteint' : n + 1 === ch.target ? 'Encore une séance' : 'Encore ' + (ch.target - n) + ' séances';
    const inner = `<span style="width:44px;height:44px;flex:none;border-radius:50%;border:2px solid ${color};overflow:hidden;display:inline-block"><img src="${K.portraitSrc(user)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block"></span>`
      + `<span class="grow"><span style="display:block">${T(P.ATHLETES[user] + '   ·   ' + n + '/4 séances', 15, '#fff', true)}</span><span style="display:block">${T(status, 13, color)}</span><span style="display:block;height:5px"></span><span class="bar4" style="gap:4px">`;
    let bars = '';
    for (let k = 0; k < 4; k++) {
      const bg = k < n ? color : k < ch.target ? rgba(color, .36) : 'var(--edge)';
      bars += `<span style="height:5px;background:${bg};border-radius:999px;display:block;flex:1 1 0"></span>`;
    }
    const row = `<div class="row${other ? ' clk' : ''}" ${other ? `role="button" tabindex="0" data-act="switchto" data-u="${user}" aria-label="Passer à ${P.ATHLETES[user]}"` : ''} style="gap:12px;padding-top:12px">${inner}${bars}</span></span></div>`;
    h += row;
  }
  const partner = 1 - jj.who, otherRun = E.pRun(jj.profiles[partner]);
  if (run().timer?.rest === true && !E.done(otherRun) && otherRun.timer == null) {
    h += `<div class="row" style="justify-content:center;padding-top:8px"><button class="link" data-act="switchto" data-u="${partner}">Passer à ${P.ATHLETES[partner]} pendant le repos</button></div>`;
  }
  return h + '</div><div style="height:12px"></div></div>';
}

function workoutActions() {
  const d = day(), r = run(), at = Math.min(E.pos(r), d.steps.length - 1);
  const t = E.target(d, d.steps[at].index, r);
  const timer = r.timer, lft = timer ? E.left(timer, S.now) : 0;
  let h = '<div class="wa"><hr><div style="height:10px"></div>';
  if (E.done(r)) h += `<button class="action" data-act="goto" data-p="week"><span>Bilan de la semaine</span></button>`;
  else if (timer && lft > 0) {
    h += `<div class="two"><span class="grow"><button class="action" data-act="pause"><span>${timer.deadline > 0 ? 'Pause' : 'Reprendre'}</span></button></span>`
      + `<span style="flex:1.25 1 0">${timer.rest ? `<button class="action ghost" data-act="passrest"><span>Passer le repos</span></button>` : `<button class="action ghost" data-act="sheet" data-s="early"><span>Terminer plus tôt</span></button>`}</span></div>`;
  } else if (timer?.rest === true) h += `<button class="action" data-act="passrest">${ic('play')}<span>Passer le repos</span></button>`;
  else if (t.seconds > 0 && timer == null) h += `<button class="action" data-act="chrono">${ic('play')}<span>Lancer le chrono</span></button>`;
  else h += `<button class="action" data-act="log">${ic('check')}<span>Valider la série</span></button>`;
  if (r.started > 0) {
    h += '<div class="links">';
    if (!E.done(r)) h += `<button class="link" data-act="sheet" data-s="gene">Gêne ?</button>`;
    h += `<button class="link" data-act="sheet" data-s="abandon">${E.done(r) ? 'Effacer cette séance' : 'Abandonner la séance'}</button></div>`;
  }
  return h + '<div style="height:10px"></div></div>';
}

function trainingView(duo) {
  const u = S.j.who, p = prof(), r = run(), d = day(), ac = K.tint(u);
  const top = topBar({ back: true, end: `<button class="iconkey glass" data-act="sheet" data-s="plan" aria-label="Exercices et journal">${ic('list')}</button>` });
  let v = '<div class="pad18" style="display:flex;flex-direction:column;align-items:center">';
  if (duo) v += pairCards();
  if(!E.done(r)&&!r.started) {
    v+=T(P.ATHLETES[u],26,'#fff',true)+'<br>'+T(d.cleanTitle(),19)+'<br>'+T('Démarre cette séance pour valider des séries.',15,'var(--soft)');
    if(duo)v+=duoProgressHtml();
    return {top,view:v+'</div>',tail:`<div class="wa"><button class="action" data-act="startprofile">Démarrer avec ${P.ATHLETES[u]}</button></div>`};
  }
  if (E.done(r)) {
    const logs = Object.keys(r.logs ?? {}).length;
    const feedback = r.effort > 0 || r.energy > 0 || (r.pain || '').trim() !== '' || (r.note || '').trim() !== '';
    v += '<div style="height:16px"></div>' + T('Séance 0' + (p.d + 1), 16, ac, true);
    v += `<div style="display:block">${T(logs === 0 ? 'Séance ignorée' : 'Séance terminée', 29, '#fff', true, { center: true })}</div>`;
    v += '<div style="height:12px"></div>' + sessionRecapHtml() + '<div style="height:12px"></div>';
    v += `<button class="action ghost" data-act="sheet" data-s="feedback" style="width:100%">${ic('edit')}<span>${feedback ? 'Modifier mon ressenti' : 'Ajouter mon ressenti'}</span></button>`;
    v += `<div class="row" style="justify-content:center"><button class="link" data-act="undo">Corriger la dernière étape</button></div>`;
    if (r.logs[E.pos(r) - 1]) v += `<div class="row" style="justify-content:center"><button class="link" data-act="undoserie">Annuler la dernière série</button></div>`;
    v += setListHtml() + '<div style="height:20px"></div>';
  } else {
    const total = d.steps.length, at = Math.min(E.pos(r), total - 1), step = d.steps[at], e = d.at(at);
    const t = E.target(d, step.index, r), timer = r.timer, rest = timer?.rest === true;
    const lft = timer ? E.left(timer, S.now) : 0;
    const label = (timer && lft > 0 && timer.deadline === 0) ? 'En pause' : rest ? 'Repos' : P.stepLabel(e, step);
    v += `<div class="row" style="width:100%"><span class="grow">${T('Séance 0' + (p.d + 1) + '  ·  ' + d.section(step.index), 14, ac, true)}</span>${T((E.pos(r) + 1) + ' / ' + total, 14, 'var(--soft)', true)}</div>`;
    v += '<div style="height:7px"></div>' + `<div class="lin"><i style="width:${Math.round(100 * (E.pos(r) + 1) / total)}%"></i></div>`;
    v += '<div style="height:11px"></div>';
    v += `<div style="display:block;width:100%;text-align:center">${T(rest ? 'Repos' : e.name, duo ? 26 : 31, '#fff', true, { center: true })}</div>`;
    if (rest || (e.cue || '').trim() !== '') v += '<div style="height:4px"></div>' + `<div style="display:block;width:100%;text-align:center">${T(rest ? 'Ensuite · ' + e.name + ' · ' + P.stepLabel(e, step) : e.cue, 15, 'var(--soft)', false, { center: true })}</div>`;
    v += '<div style="height:10px"></div>';
    const hasVid = Object.prototype.hasOwnProperty.call(VIDEOS, e.name);
    v += `<button class="guide glass" data-act="sheet" data-s="guide:${step.index}">`
      + `<span class="grow"><span style="display:block">${T(hasVid ? 'Vidéo et conseils' : 'Conseils d’exécution', 13, ac, true)}</span><span style="display:block">${T(coachingTip(d, E.pos(r)), 14, '#fff')}</span></span>`
      + (hasVid ? `<span class="pa" style="background:${rgba(ac, .15)};color:${ac}">${ic('play')}</span>` : T('›', 24, ac, true)) + '</button>';
    v += '<div style="height:10px"></div>';
    if (!duo) v += dialHtml(e, t, step, label, timer, lft);
    else v += targetCardHtml(e, t, step, label, timer, lft);
    if (timer == null && !rest && (t.seconds > 0 || t.reps > 0)) {
      v += '<div style="height:8px"></div><div class="chips" style="width:100%">';
      if (t.seconds > 0) v += `<button class="chipbtn" data-act="sec" data-d="-15">−15 s</button><button class="chipbtn" data-act="fait">Fait</button><button class="chipbtn" data-act="sec" data-d="15">+15 s</button>`;
      else v += `<button class="chipbtn" data-act="rep" data-d="-2">−2</button><button class="chipbtn" data-act="rep" data-d="-1">−1</button><button class="chipbtn" data-act="fait">Fait</button><button class="chipbtn" data-act="rep" data-d="1">+1</button>`;
      v += '</div>';
    }
    if (timer != null && lft > 0) {
      if (rest) {
        v += '<div class="row" style="justify-content:center;gap:2px">'
          + `<button class="link" data-act="rest15">+ 15 s</button>`
          + (r.logs[E.pos(r) - 1] ? `<button class="link" data-act="undoserie">Annuler la série</button>` : '') + '</div>';
      } else v += '<div class="row" style="justify-content:center"><button class="link" data-act="restart">Recommencer</button></div>';
    } else if (!rest) {
      if (t.reps > 0) {
        v += '<div style="height:8px"></div><div class="row" style="justify-content:center;gap:14px">'
          + `<button class="counter" data-act="reps" data-d="-1" aria-label="Retirer une répétition">−</button>`
          + `<button data-act="sheet" data-s="target:${step.index}" aria-label="Adapter la cible">${T(t.reps + ' rép.', 18, '#fff', true)}</button>`
          + `<button class="counter" data-act="reps" data-d="1" aria-label="Ajouter une répétition">+</button></div>`;
      }
      v += '<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="link" data-act="sheet" data-s="target:' + step.index + '">Modifier</button>'
        + (r.logs[E.pos(r) - 1] ? `<button class="link" data-act="undoserie">Annuler la série</button>` : '')
        + '<button class="link" data-act="sheet" data-s="skip">Ignorer</button></div>';
    }
    if (!rest) {
      if (P.weighted(e) && timer == null) v += previousLoadHtml(step.index) + '<div style="height:8px"></div>';
      else {
        const pw = E.lastExerciseWeek(p, p.d, d, step.index);
        const pr = pw != null ? p.weeks[pw]?.sessions?.[p.d] : null;
        const ks = pr ? PR.entries(d, pr, step.index) : [];
        if (ks.length) v += `<div style="display:block;width:100%;text-align:center">${T('Dernière fois · ' + P.summary(e, pr.logs[ks[ks.length - 1]].actual), 14, 'var(--soft)', false, { center: true })}</div>`;
      }
      v += `<div style="display:block;width:100%;text-align:center">${T(e.rest > 0 ? 'Repos prévu · ' + P.clock(e.rest) : 'Enchaînement sans pause', 14, 'var(--soft)', false, { center: true })}</div>`;
      v += `<div class="row" style="justify-content:center"><button class="link" data-act="sheet" data-s="history:${step.index}">Historique de l’exercice</button></div>`;
    }
    if (E.pos(r) > 0) v += `<div class="row" style="justify-content:center"><button class="link" data-act="sheet" data-s="end">Terminer la séance…</button></div>`;
    v += '<div style="height:22px"></div>';
  }
  if (duo) v += duoProgressHtml();
  return { top, view: v + '</div>', tail: workoutActions() };
}
/* ---------- FEUILLES (Dialogues.kt, Progress.kt, ExerciseHistory.kt) ---------- */
const today = () => { const t = new Date(); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); };
function parseDec(s) { const t = String(s ?? '').trim().replace(',', '.'); if (t === '') return null; const v = Number(t); return Number.isFinite(v) ? v : null; }
function isDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '').trim()); if (!m) return false;
  const dt = new Date(+m[1], +m[2] - 1, +m[3]); return dt.getFullYear() === +m[1] && dt.getMonth() === +m[2] - 1 && dt.getDate() === +m[3];
}
function runHistory(d, r, index) {
  const e = d.exercises[index], ks = PR.entries(d, r, index);
  const missed = (r.skipped || []).filter(k => d.steps[k]?.index === index).length;
  return ks.map(n => {
    const step = d.steps[n], tag = step.side === 0 ? 'G' : step.side === 1 ? 'D' : '';
    return step.round + tag + '. ' + P.summary(e, r.logs[n].actual).replace(/ \/ côté$/, '');
  }).join('   /   ') + (missed > 0 ? '   (' + missed + ' ignoré·es)' : '');
}

function videoHtml(e) {
  const v = VIDEOS[e.name]; if (!v) return '';
  const sh = S.sh, ac = accent();
  if (sh.vidKey !== e.name) { sh.vidKey = e.name; sh.vid = false; }
  const id = (v.url.match(/watch\?v=([A-Za-z0-9_-]{11})/) || [])[1];
  let h = '<div style="width:100%">';
  if (id) {
    const label = sh.vid ? 'Fermer le lecteur' : 'Charger la vidéo YouTube';
    h += `<button class="row" data-act="vidtoggle" style="width:100%;border-radius:18px;background:${rgba(ac, .13)};padding:14px;text-align:left">`
      + `<span style="width:38px;height:38px;border-radius:50%;background:${ac};color:var(--night);display:inline-flex;align-items:center;justify-content:center;flex:none">${sh.vid ? ic('close', 24) : ic('play', 24)}</span>`
      + `<span style="width:12px;flex:none"></span><span class="grow"><span style="display:block">${T(label, 16, '#fff', true)}</span><span style="display:block">${T(v.publisher + ' · ' + v.language, 14, 'var(--soft)')}</span></span></button>`;
    if (sh.vid) h += '<div style="height:8px"></div>' + `<div style="border-radius:18px;overflow:hidden;background:#000;aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(e.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%;height:100%;border:0;display:block"></iframe></div>`;
  } else {
    h += `<div style="display:block">${T(v.publisher + ' · ' + v.language, 14, 'var(--soft)')}</div>`;
  }
  h += `<div class="row" style="justify-content:flex-start"><a class="link" href="${esc(v.url)}" target="_blank" rel="noopener">Ouvrir sur YouTube ↗</a></div>`;
  return h + '</div>';
}

function demoHtml(e) {
  const sh = S.sh, dm = DEMOS[e.name], ac = accent();
  if (sh.demoKey !== e.name) { sh.demoKey = e.name; sh.demoEnd = false; sh.demoPlay = false; }
  const end = !!sh.demoEnd, reduce = META_D.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let h = '<div class="card" style="padding:10px">';
  h += `<img id="demoimg" src="${end ? dm[1] : dm[0]}" alt="${esc(e.name + (end ? ' · position d’arrivée' : ' · position de départ'))}" style="width:100%;height:204px;object-fit:contain;background:var(--night);border-radius:15px;display:block">`;
  h += '<div style="height:8px"></div><div class="row" style="gap:4px">';
  ['Départ', 'Arrivée'].forEach((lab, i) => {
    const on = end === (i === 1);
    h += `<button style="flex:1 1 0;min-height:48px;border-radius:999px;background:${on ? '#fff' : 'var(--night)'};color:${on ? 'var(--night)' : '#fff'};font-size:14px;font-weight:700;letter-spacing:-.31px;text-align:center" data-act="demo" data-e="${i}" role="tab" aria-selected="${on}">${lab}</button>`;
  });
  if (!reduce) h += `<button id="demoplay" style="flex:1 1 0;min-height:48px;border-radius:999px;background:${ac};color:var(--night);font-size:14px;font-weight:700;letter-spacing:-.31px;text-align:center" data-act="demoplay">${sh.demoPlay ? 'Pause' : 'Lecture'}</button>`;
  h += '</div><div style="height:8px"></div>' + `<div style="display:block;text-align:center">${T(e.name === 'Coiffe des rotateurs' ? 'Variante à la poulie · Visuels WorkoutX' : 'Visuels WorkoutX · workoutxapp.com', 12, 'var(--soft)', false, { center: true })}</div></div>`;
  return h;
}

function targetSheet(n, log) {
  const d = day(), r = run(), sh = S.sh;
  // Série disparue entre l'ouverture de la feuille et son rendu (annulation, changement de profil…) :
  // on retombe sur la cible de l'exercice au lieu de planter.
  if (log && !(r.logs && r.logs[n])) { log = false; n = (d.steps[n] || d.steps[0]).index; }
  const index = log ? d.steps[n].index : n;
  const e = d.exercises[index], ac = accent();
  const current = log ? r.logs[n].actual : E.target(d, index, r);
  const key = n + ':' + (log ? 1 : 0) + ':' + index;
  if (sh.tKey !== key) { sh.tKey = key; sh.kg = P.num(current.kg); sh.reps = String(current.reps); sh.sec = String(current.seconds); sh.tError = false; }
  let h = `<div style="display:block">${T(log ? 'Corriger la série' : 'Adapter la cible', 23, '#fff', true)}</div>`;
  h += `<div style="display:block">${T(e.name, 17, ac, true)}</div>`;
  h += `<div style="display:block">${T('Consigne du coach · ' + P.summary(e), 14, 'var(--soft)')}</div>`;
  const fld = (label, name, val) => `<label class="fld"><input type="text" inputmode="decimal" autocomplete="off" placeholder=" " data-f="${name}" value="${esc(val)}"><span class="fl">${esc(label)}</span></label>`;
  if (P.weighted(e)) h += fld('Charge (' + P.kgUnit(e) + ')', 'kg', sh.kg ?? '');
  if (e.reps > 0) h += fld('Répétitions', 'reps', sh.reps ?? '');
  if (e.seconds > 0) h += fld('Durée en secondes', 'sec', sh.sec ?? '');
  if (sh.tError) h += `<div style="display:block">${T('Vérifie les valeurs saisies', 14, '#FF9776')}</div>`;
  if (!log) h += `<div style="display:block">${T('Cette modification s’applique aux séries restantes de cette séance.', 14, 'var(--soft)')}</div>`;
  h += '<div style="height:12px"></div>';
  h += `<button class="action" data-act="tsave" data-n="${n}" data-log="${log ? 1 : 0}"><span>Enregistrer</span></button>`;
  return h;
}

function measurementSheet(notesFirst) {
  const p = prof(), current = E.pWeek(p, p.w) ?? E.newWeek(), sh = S.sh, ac = accent();
  if (sh.mKey !== notesFirst + ':' + S.j.who + ':' + p.w) {
    sh.mKey = notesFirst + ':' + S.j.who + ':' + p.w;
    sh.mVals = P.MEASURES.map((_, i) => current.values?.[i] != null ? P.num(current.values[i]) : '');
    sh.mDate = current.measured || today();
    sh.mNotes = current.notes || '';
    sh.mCoach = current.coach || '';
    sh.mError = '';
    sh.mConfirm = false;
  }
  let h = `<div style="display:block">${T(notesFirst ? 'Notes de la semaine' : 'Mensurations', 24, '#fff', true)}</div>`;
  h += `<div style="display:block">${T(P.ATHLETES[S.j.who] + ' · ' + P.weekName(p.w), 15, ac)}</div>`;
  if (!notesFirst) {
    h += '<div style="height:12px"></div>' + `<div style="display:block">${T('Laisse vides les mesures non relevées.', 14, 'var(--soft)')}</div>`;
    h += `<label class="fld has-trail"><input type="text" inputmode="numeric" autocomplete="off" placeholder=" " maxlength="10" data-f="mDate" value="${esc(sh.mDate ?? '')}"><span class="fl">Date · AAAA-MM-JJ</span>`
      + `<button class="trail link" data-act="today" type="button" style="min-height:36px">Aujourd’hui</button></label>`;
    P.MEASURES.forEach((label, i) => {
      h += `<label class="fld"><input type="text" inputmode="decimal" autocomplete="off" placeholder=" " maxlength="7" data-f="mV${i}" value="${esc(sh.mVals[i] ?? '')}"><span class="fl">${esc(label + ' (' + P.unit(i) + ')')}</span></label>`;
    });
  }
  h += `<label class="fld"><textarea rows="2" maxlength="3000" placeholder=" " data-f="mNotes">${esc(sh.mNotes ?? '')}</textarea><span class="fl">Notes de la semaine</span></label>`;
  h += `<label class="fld"><textarea rows="2" maxlength="3000" placeholder=" " data-f="mCoach">${esc(sh.mCoach ?? '')}</textarea><span class="fl">Retour du coach</span></label>`;
  if (sh.mError) h += `<div style="display:block">${T(sh.mError, 14, ac)}</div>`;
  h += '<div style="height:12px"></div>';
  h += `<button class="action" data-act="msave" data-notes="${notesFirst ? 1 : 0}"><span>${sh.mConfirm ? 'Confirmer l’effacement' : 'Enregistrer la semaine'}</span></button>`;
  return h;
}

function exerciseHistoryHtml(index, dayIndex) {
  const jj = S.j, p = prof(), ac = accent(), sh = S.sh;
  const day = P.PLAN[jj.who][dayIndex], e = day.exercises[index];
  const weeks = PR.exerciseWeeks(jj, dayIndex, index);
  const current = p.w % 8, peak = weeks[current].peak;
  const key = jj.who + ':' + p.w + ':' + dayIndex + ':' + index;
  if (sh.histKey !== key) {
    sh.histKey = key;
    let ex = -1; for (let i = 0; i <= current; i++) if (weeks[i].peak != null) ex = i;
    sh.expanded = ex;
  }
  const expanded = sh.expanded ?? -1;
  let h = `<div style="display:block">${T(e.name, 24, '#fff', true)}</div>`;
  h += `<div style="display:block">${T(P.ATHLETES[jj.who] + ' · Cycle ' + (Math.floor(p.w / 8) + 1) + ' · Séance 0' + (dayIndex + 1), 15, ac, true)}</div>`;
  h += `<div style="display:block">${T(day.cleanTitle(), 14, 'var(--soft)')}</div>`;
  h += '<div style="height:12px"></div><div class="card">';
  h += `<div style="display:block">${T(PR.historyMetric(e) + ' · S' + (current + 1), 15, 'var(--soft)')}</div>`;
  h += `<div style="display:block">${T(peak == null ? 'Aucun relevé' : PR.historyValue(e, peak), 22, '#fff', true)}</div>`;
  h += `<div style="display:block">${T(PR.historyComparison(e, weeks, current), 14, 'var(--soft)')}</div>`;
  const peaks = weeks.map(w => w.peak).filter(v => v != null);
  if (peaks.length) {
    const largest = Math.max(...peaks);
    let ch = '<div class="row" style="align-items:flex-end;width:100%">';
    weeks.forEach((week, i) => {
      const col = i === current ? ac : 'var(--soft)', v = week.peak;
      ch += '<span style="flex:1 1 0;display:flex;flex-direction:column;align-items:center">';
      if (v == null) ch += T('—', 13, 'var(--soft)');
      else if (v === 0) ch += T('0', 13, col);
      else ch += `<span style="display:block;width:14px;height:${(largest > 0 ? 64 * v / largest : 0).toFixed(1)}px;background:${col};border-radius:999px"></span>`;
      ch += '<span style="display:block;height:5px"></span>' + T('S' + (i + 1), 13, col, i === current) + '</span>';
    });
    ch += '</div>';
    h += '<div style="height:12px"></div>' + ch;
  }
  h += '</div><div style="height:16px"></div>' + `<div style="display:block">${T('Séries du cycle', 18, '#fff', true)}</div>`;
  weeks.forEach((week, i) => {
    const open = expanded === i;
    h += `<div class="row" style="min-height:52px;padding:8px 0;width:100%" ${week.peak != null ? `role="button" tabindex="0" data-act="histexp" data-i="${i}"` : ''}>`;
    h += `<span class="grow"><span style="display:block">${T('Semaine ' + week.number, 15, i === current ? ac : '#fff', true)}</span>`;
    if (week.sets.size) h += `<span style="display:block">${T(E.efforts(week.sets.size), 13, 'var(--soft)')}</span>`;
    if (week.skipped > 0) h += `<span style="display:block">${T('Étapes ignorées · ' + week.skipped, 13, 'var(--soft)')}</span>`;
    h += `</span><span style="flex:1.25 1 0;display:flex;justify-content:flex-end">${T(week.peak != null ? PR.historyValue(e, week.peak) : 'Aucun relevé', 14, week.peak == null ? 'var(--soft)' : '#fff')}</span>`;
    if (week.peak != null) h += T(open ? '  −' : '  +', 18, ac, true);
    h += '</div>';
    if (open) {
      for (const [n, entry] of week.sets) {
        h += `<div style="display:block">${T(P.stepLabel(e, day.steps[n]), 14, ac, true)}</div>`;
        h += `<div style="display:block">${T(P.summary(e, entry.actual).replace(/ \/ côté$/, ''), 14, 'var(--soft)')}</div><div style="height:8px"></div>`;
      }
    }
    h += '<hr>';
  });
  return h;
}

function bodyMeasures(p, cycle, sh) {
  const ac = accent();
  const values = P.MEASURES.map((_, metric) => Array.from({ length: 8 }, (_, it) => p.weeks[cycle * 8 + it]?.values?.[metric] ?? null));
  if (sh.metric == null) { const first = values.findIndex(row => row.some(v => v != null)); sh.metric = first < 0 ? 0 : first; }
  const metric = Math.min(P.MEASURES.length - 1, Math.max(0, sh.metric));
  let h = '<div class="card">' + picker('pmetric', P.MEASURES, metric) + progressCurve(values[metric], P.unit(metric)) + '</div>';
  h += '<div style="height:18px"></div>' + `<div style="display:block">${T('De la semaine 1 à la semaine 8', 18, '#fff', true)}</div>`;
  h += `<div style="display:block">${T('Un tiret indique une mesure absente.', 13, 'var(--soft)')}</div><div style="height:12px"></div>`;
  h += `<div class="row">${T('Mesure', 13, 'var(--soft)', false, { st: 'flex:1.7 1 0;' })}${['S1', 'S8', 'Écart'].map(l => T(l, 13, 'var(--soft)', false, { center: true, st: 'flex:1 1 0;' })).join('')}</div>`;
  values.forEach((list, i) => {
    const first = list[0], last = list[7];
    h += `<button class="mrow" data-act="pmetricset" data-i="${i}" aria-label="Voir la courbe">`
      + T(P.MEASURES[i] + ' (' + P.unit(i) + ')', 14, metric === i ? ac : '#fff', metric === i, { st: 'flex:1.7 1 0;' })
      + T(first != null ? P.num(first) : '—', 14, 'var(--soft)', false, { center: true, st: 'flex:1 1 0;' })
      + T(last != null ? P.num(last) : '—', 14, 'var(--soft)', false, { center: true, st: 'flex:1 1 0;' })
      + T(last != null ? PR.delta(last, first) : '—', 14, '#fff', true, { center: true, st: 'flex:1 1 0;' }) + '</button><hr>';
  });
  return h;
}

function loadRecords(jj, cycle, sh) {
  const ac = accent();
  const series = PR.cycleLoads(jj, cycle);
  if (!series.length) return '';
  if (sh.loadIndex == null) { const f = series.findIndex(s => s.values.some(v => v != null)); sh.loadIndex = f < 0 ? 0 : f; }
  const index = Math.min(series.length - 1, Math.max(0, sh.loadIndex));
  const cur = series[index];
  let h = '<div class="card">' + picker('pload', series.map(s => s.title), index);
  h += `<div style="display:block">${T(PR.historyMetric(cur.exercise) + ' par semaine', 14, 'var(--soft)')}</div>`;
  h += progressCurve(cur.values, P.kgUnit(cur.exercise)) + '</div>';
  h += '<div style="height:18px"></div>' + `<div style="display:block">${T('Records du cycle', 18, '#fff', true)}</div>`;
  h += `<div style="display:block">${T('Meilleure charge validée par exercice et par séance, hors assistance.', 13, 'var(--soft)')}</div>`;
  const records = series.filter(s => s.record != null);
  if (!records.length) h += '<div style="height:12px"></div>' + T('Valide une série avec charge pour voir ton premier relevé.', 14, 'var(--soft)');
  records.forEach(item => {
    const best = item.record;
    h += `<button class="row" data-act="pload" data-i="${series.indexOf(item)}" style="width:100%;text-align:left;padding:11px 0">`
      + `<span class="grow"><span style="display:block">${T(item.title, 15, item === cur ? ac : '#fff', true)}</span><span style="display:block">${T('Semaine ' + (item.values.indexOf(best) + 1), 13, 'var(--soft)')}</span></span>`
      + T(PR.historyValue(item.exercise, best), 15, '#fff', true) + '</button><hr>';
  });
  return h;
}

function sessionCalendar(jj, cycle, sh) {
  const ac = accent();
  const entries = PR.calendarSessions(jj.profiles[jj.who], cycle);
  let h = `<div style="display:block">${T(entries.length + ' / 32 séances terminées', 19, '#fff', true)}</div>`;
  if (!entries.length) return h + '<div style="height:12px"></div>' + T('Les séances terminées apparaîtront à leur date de fin.', 15, 'var(--soft)');
  const ym = dt => dt.getFullYear() * 12 + dt.getMonth();
  const months = [...new Set(entries.map(e2 => ym(e2.date)))].sort((x, y) => y - x);
  const label = mm => new Date(Math.floor(mm / 12), mm % 12, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  if (sh.month == null || sh.month >= months.length) sh.month = 0;
  const month = months[sh.month];
  const byDay = {};
  entries.filter(e2 => ym(e2.date) === month).forEach(e2 => { (byDay[e2.date.getDate()] ??= []).push(e2); });
  const dim = new Date(Math.floor(month / 12), month % 12 + 1, 0).getDate();
  const days = Object.keys(byDay).map(Number);
  if (sh.day == null || sh.dayKey !== month) { sh.dayKey = month; sh.day = days.length ? Math.max(...days) : 1; }
  h += '<div style="height:12px"></div><div class="card">' + picker('pmonth', months.map(label), sh.month);
  h += '<div class="calgrid"><div class="calrow calhead">' + ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map(s => `<span>${T(s, 13, 'var(--soft)', false, { center: true })}</span>`).join('') + '</div>';
  const first = new Date(Math.floor(month / 12), month % 12, 1);
  const off = (first.getDay() + 6) % 7;
  const rows = Math.ceil((off + dim) / 7);
  for (let row = 0; row < rows; row++) {
    h += '<div class="calrow">';
    for (let col = 0; col < 7; col++) {
      const dd = row * 7 + col + 1 - off;
      if (dd < 1 || dd > dim) { h += '<span style="min-height:40px"></span>'; continue; }
      const cnt = (byDay[dd] ?? []).length, on = dd === sh.day;
      h += `<button class="cell" data-act="pday" data-d="${dd}" ${cnt ? '' : 'disabled'} style="border-radius:12px;background:${cnt ? (on ? ac : rgba(ac, .18)) : 'transparent'}">${T(String(dd), 14, cnt ? (on ? '#090A0E' : ac) : 'var(--soft)', cnt > 0)}</button>`;
    }
    h += '</div>';
  }
  h += '</div><div style="height:12px"></div>' + `<div style="display:block">${T(sh.day + ' ' + label(month), 16, '#fff', true)}</div>`;
  (byDay[sh.day] ?? []).forEach(s2 => {
    h += '<div style="height:8px"></div>' + `<div style="display:block">${T('S' + (s2.week + 1) + ' · Séance 0' + (s2.day + 1) + ' · ' + E.efforts(s2.count), 14, ac, true)}</div>`
      + `<div style="display:block">${T(P.PLAN[jj.who][s2.day].cleanTitle(), 15, '#fff')}</div>`;
  });
  return h + '</div>';
}

function sheetHtml(token) {
  const parts = token.split(':');
  const type = parts[0];
  const a = parts.slice(1).map(x => Number(x));
  const jj = S.j, p = prof(), d = day(), r = run(), ac = accent(), sh = S.sh;
  const sp = n => `<div style="height:${n == null ? 12 : n}px"></div>`;
  const blk = c => `<div style="display:block">${c}</div>`;
  const act = (label, a2, ghost, attrs) => `<button class="action${ghost ? ' ghost' : ''}" data-act="${a2}"${attrs || ''}><span>${esc(label)}</span></button>`;
  const lnk = (label, a2, attrs) => `<button class="link" data-act="${a2}"${attrs || ''}>${esc(label)}</button>`;
  const clink = h2 => `<div class="row" style="justify-content:center">${h2}</div>`;

  switch (type) {
    case 'progress': {
      const cycles = [...new Set([...Object.keys(p.weeks).map(k => Math.floor(Number(k) / 8)), Math.floor(p.w / 8)])].sort((x, y) => y - x);
      const key = jj.who + ':' + p.w;
      if (sh.pKey !== key) { sh.pKey = key; sh.tab = 0; sh.cycle = Math.floor(p.w / 8); sh.metric = null; sh.loadIndex = null; sh.month = null; sh.day = null; }
      const cycle = cycles.includes(sh.cycle) ? sh.cycle : Math.floor(p.w / 8);
      const tab = sh.tab ?? 0;
      let h = `<div class="row" style="justify-content:flex-end">${lnk('Fermer', 'sheetclose')}</div>`;
      h += `<div style="display:block">${T('Ma progression', 26, '#fff', true)}</div>`;
      h += `<div class="row"><span class="grow">${T(P.ATHLETES[jj.who], 17, ac, true)}</span>`;
      h += cycles.length > 1 ? picker('pcycle', cycles.map(c => 'Cycle ' + (c + 1)), cycles.indexOf(cycle)) : T('Cycle ' + (cycle + 1), 16, 'var(--soft)');
      h += '</div>' + sp(12);
      h += '<div class="tabsw">';
      ['Mesures', 'Charges', 'Séances'].forEach((lab, i) => {
        h += `<button class="${tab === i ? 'on' : ''}" data-act="ptab" data-i="${i}" role="tab" aria-selected="${tab === i}">${lab}</button>`;
      });
      h += '</div>' + sp(12);
      const k2 = jj.who + ':' + cycle;
      if (sh.k2 !== k2) { sh.k2 = k2; sh.metric = null; sh.loadIndex = null; sh.month = null; sh.day = null; }
      if (tab === 0) h += bodyMeasures(p, cycle, sh);
      else if (tab === 1) h += loadRecords(jj, cycle, sh);
      else h += sessionCalendar(jj, cycle, sh);
      return h;
    }
    case 'copies': {
      const list = copyList();
      let h = `<div style="display:block">${T('Copies locales', 23, '#fff', true)}</div><div style="height:12px"></div>`;
      h += `<div style="display:block">${T('Sélectionne une date pour vérifier le contenu des deux profils avant de restaurer.', 15, 'var(--soft)')}</div>`;
      if (sh.err) h += `<div style="display:block">${T('Cette copie est illisible. Choisis une autre date.', 14, ac)}</div>`;
      if (!list.length) h += '<div style="height:12px"></div>' + T('Aucune copie sur cet appareil.', 15, 'var(--soft)');
      list.forEach(c => {
        h += '<div style="height:12px"></div><hr>' + sp(12);
        h += `<div style="display:block">${T('Copie quotidienne', 16, '#fff', true)}</div>`;
        h += `<div class="row"><button class="link" data-act="copyopen" data-k="${esc(c.key)}" style="margin-left:-10px">${esc(c.label)}</button></div>`;
      });
      return h + clink(lnk('Fermer', 'sheetclose'));
    }
    case 'reports': {
      let h = `<div style="display:block">${T('Bilans PDF', 24, '#fff', true)}</div>`;
      h += `<div style="display:block">${T(P.weekName(p.w), 16, ac, true)}</div>` + sp(18);
      h += `<div style="display:block">${T(P.ATHLETES[jj.who], 19, '#fff', true)}</div>`;
      h += `<div style="display:block">${T('Séances, records et évolution des mesures.', 15, 'var(--soft)')}</div>` + sp(12);
      h += act('Enregistrer mon bilan', 'exportpdf') + clink(lnk('Partager mon bilan', 'sharepdf'));
      h += '<div style="height:12px"></div><hr><div style="height:12px"></div>';
      h += `<div style="display:block">${T('Ottman et Laura', 19, '#fff', true)}</div>`;
      h += `<div style="display:block">${T('Le bilan Duo inclut les notes et les mensurations des deux profils pour la même semaine.', 15, 'var(--soft)')}</div>` + sp(12);
      [0, 1].forEach(u => {
        const wk = jj.profiles[u].weeks?.[p.w] ?? null;
        h += `<div style="display:block">${T(P.ATHLETES[u] + ' · ' + (wk == null ? 'Aucune donnée' : E.weekComptees(wk,u) + '/4 séances'), 14, 'var(--soft)')}</div>`;
      });
      h += sp(12) + act('Enregistrer le bilan Duo', 'exportduo', true) + clink(lnk('Partager le bilan Duo', 'shareduo'));
      h += '<div style="height:12px"></div><hr><div style="height:12px"></div>';
      h += `<div style="display:block">${T('Tableur · Cycle ' + (Math.floor(p.w / 8) + 1), 18, '#fff', true)}</div>`;
      h += `<div style="display:block">${T(P.ATHLETES[jj.who] + ' · Séries validées, objectifs et valeurs saisies. Le fichier exclut les notes et les mensurations.', 14, 'var(--soft)')}</div>`;
      h += `<div class="row"><button class="link" data-act="csv" style="margin-left:-10px">Exporter mes séries en CSV</button></div>`;
      return h;
    }
    case 'plan': {
      let h = `<div style="display:block">${T('Plan de séance', 24, '#fff', true)}</div>` + sp(12) + daysHtml() + sp(12);
      d.exercises.forEach((e, n) => {
        if (n === 0 || d.section(n) !== d.section(n - 1)) h += sp(12) + `<div style="display:block">${T(d.section(n), 16, ac, true)}</div>`;
        h += exerciseLine(n, e);
      });
      return h + sp(12) + setListHtml();
    }
    case 'guide': case 'technique': {
      const i = a[0], e = d.exercises[i];
      let h = `<div class="row" style="align-items:center"><span class="grow">${T(d.section(i), 14, ac, true)}</span>`
        + (type === 'technique' ? `<button class="link" data-act="sheet" data-s="exercise:${i}">Retour à la fiche</button>` : `<button class="link" data-act="sheetclose">Fermer</button>`) + '</div>';
      h += `<div style="display:block">${T(e.name, 25, '#fff', true)}</div>`;
      h += `<div style="display:block">${T(P.summary(e, E.target(d, i, r)), 16, 'var(--soft)')}</div>`;
      if ((e.cue || '').trim() !== '') h += `<div style="display:block">${T(e.cue, 14, 'var(--soft)')}</div>`;
      h += sp(12) + videoHtml(e);
      if (DEMOS[e.name]) h += demoHtml(e) + sp(12);
      h += `<div style="display:block">${T('Conseils d’exécution', 19, '#fff', true)}</div>`;
      guidance(e).forEach((line, n) => {
        h += `<div class="row" style="padding-top:12px;align-items:flex-start"><span style="width:34px;flex:none">${T('0' + (n + 1), 15, ac, true)}</span><span class="grow">${T(line, 16, '#fff')}</span></div>`;
      });
      h += sp(20) + (type === 'technique' ? act('Retour à l’exercice', 'sheet', false, ` data-s="exercise:${i}"`) : act('Retour à la séance', 'sheetclose'));
      return h;
    }
    case 'exercise': {
      const i = a[0], e = d.exercises[i];
      let h = `<div style="display:block">${T(e.name, 24, '#fff', true)}</div>`;
      h += `<div style="display:block">${T(d.section(i) + ' · ' + e.sets + ' séries', 15, ac)}</div>` + sp(12);
      h += `<div style="display:block">${T(P.summary(e, E.target(d, i, r)), 21, '#fff', true)}</div>`;
      if ((e.cue || '') !== '') h += `<div style="display:block">${T(e.cue, 16, 'var(--soft)')}</div>`;
      h += `<div style="display:block">${T(e.rest > 0 ? 'Repos · ' + P.clock(e.rest) : 'Sans pause', 15, 'var(--soft)')}</div>`;
      h += `<div class="row"><button class="link" data-act="sheet" data-s="technique:${i}" style="margin-left:-10px">${VIDEOS[e.name] ? 'Vidéo et conseils' : 'Conseils d’exécution'}</button></div>` + sp(12);
      if (PR.entries(d, r, i).length) h += `<div style="display:block">${T(runHistory(d, r, i), 15, 'var(--soft)')}</div>`;
      let pos = null;
      for (let k = E.pos(r); k < d.steps.length; k++) if (d.steps[k].index === i) { pos = k; break; }
      if (pos != null) {
        if (r.timer == null || d.steps[E.pos(r)].index !== i) h += `<div class="row"><button class="link" data-act="sheet" data-s="target:${i}" style="margin-left:-10px">Adapter la cible</button></div>`;
        h += act(pos === E.pos(r) ? 'Reprendre ici' : 'Commencer ici', 'starthere', false, ` data-pos="${pos}"`);
      }
      h += clink(lnk('Historique de l’exercice', 'sheet', ` data-s="exerciseHistory:${i}"`));
      h += clink(lnk('Retour au plan', 'sheet', ` data-s="plan"`));
      return h;
    }
    case 'history': case 'exerciseHistory': case 'dayHistory': {
      const i = a[0];
      const dayIndex = type === 'dayHistory' ? Number(parts[parts.length - 1]) : p.d;
      let h = type === 'exerciseHistory'
        ? `<div class="row"><button class="link" data-act="sheet" data-s="exercise:${i}" style="margin-left:-10px">‹ Retour à la fiche</button></div>`
        : `<div class="row" style="justify-content:flex-end"><button class="link" data-act="sheetclose">Fermer</button></div>`;
      return h + exerciseHistoryHtml(i, dayIndex);
    }
    case 'jump': {
      const i = a[0];
      return `<div style="display:block">${T('Passer ' + (i - E.pos(r)) + ' étapes ?', 22, '#fff', true)}</div>`
        + `<div style="display:block">${T('Les étapes précédentes non validées apparaîtront comme ignorées. La série suivante sera « ' + d.at(i).name + ' ».', 15, 'var(--soft)')}</div>` + sp(12)
        + act('Continuer ici', 'jumpto', false, ` data-i="${i}"`) + clink(lnk('Annuler', 'sheetclose'));
    }
    case 'target': return targetSheet(a[0], false);
    case 'log': return targetSheet(a[0], true);
    case 'early': {
      const step = d.steps[E.pos(r)], t = r.timer;
      const shown = t ? Math.max(1, t.total - E.left(t, S.now)) : 1;
      return `<div style="display:block">${T('Arrêter le chrono ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T('Seul le temps écoulé sera enregistré. La durée prévue reste inchangée pour la suite.', 15, 'var(--soft)')}</div>` + sp(12)
        + act('Enregistrer ' + P.clock(shown), 'earlysave') + clink(lnk('Revenir au chrono', 'sheetclose'));
    }
    case 'skip':
      return `<div style="display:block">${T('Ignorer cette étape ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T('Elle ne sera pas comptée comme réalisée.', 15, 'var(--soft)')}</div>` + sp(12)
        + act('Ignorer', 'skipgo') + clink(lnk('Annuler', 'sheetclose'));
    case 'abandon': {
      const n = Object.keys(r.logs ?? {}).length, isDone = E.done(r);
      const txt = n === 0 ? 'Aucune série n’est encore validée. La séance reviendra à « Démarrer la séance ».'
        : isDone ? 'Les ' + n + ' série' + (n > 1 ? 's' : '') + ' enregistrée' + (n > 1 ? 's' : '') + ' et le ressenti seront effacés. La séance redeviendra à faire.'
        : 'Les ' + n + ' série' + (n > 1 ? 's' : '') + ' validée' + (n > 1 ? 's' : '') + ' depuis le début de la séance seront effacées. Rien ne sera compté.';
      return `<div style="display:block">${T(isDone ? 'Effacer cette séance ?' : 'Abandonner la séance ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T(txt, 15, 'var(--soft)')}</div>` + sp(12)
        + act(isDone ? 'Effacer la séance' : 'Abandonner la séance', 'abandongo') + clink(lnk('Continuer la séance', 'sheetclose'));
    }
    case 'end': {
      const remaining = d.steps.length - E.pos(r), kept = Object.keys(r.logs ?? {}).length;
      return `<div style="display:block">${T('Terminer la séance maintenant ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T(remaining + ' étape' + (remaining > 1 ? 's' : '') + ' restante' + (remaining > 1 ? 's' : '') + ' ' + (remaining > 1 ? 'seront ignorées' : 'sera ignorée') + '. ' + kept + ' série' + (kept > 1 ? 's' : '') + ' validée' + (kept > 1 ? 's' : '') + ' ' + (kept > 1 ? 'sont conservées' : 'est conservée') + '.', 15, 'var(--soft)')}</div>` + sp(12)
        + `<button class="action holdbtn" data-act="hold" aria-label="Maintiens appuyé 0,8 s pour confirmer : Terminer la séance"><i></i><span>Terminer la séance</span></button>`
        + clink(lnk('Continuer la séance', 'sheetclose'));
    }
    case 'gene': {
      const ex = d.steps[E.pos(r)] ? d.exercises[d.steps[E.pos(r)].index].name : 'Série';
      return `<div style="display:block">${T('Une gêne sur cette série ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T('Écris-le dans ton ressenti, ça n’enlève pas la séance.', 15, 'var(--soft)')}</div>` + sp(12)
        + `<div class="stack">`
        + act('C’est déjà le programme', 'gene', true, ` data-t="c’est déjà le programme" data-ex="${esc(ex)}"`)
        + act('Je l’ai moins chargée', 'gene', true, ` data-t="chargée moins lourd" data-ex="${esc(ex)}"`)
        + act('Je l’ai remplacée par un autre exercice', 'gene', true, ` data-t="remplacée par un autre exercice" data-ex="${esc(ex)}"`)
        + '</div>' + sp(4) + clink(lnk('Rien de spécial', 'sheetclose'));
    }
    case 'feedback': {
      const key = 'fb:' + S.j.who + ':' + prof().w + ':' + prof().d;
      if (sh.fbKey !== key) { sh.fbKey = key; sh.effort = r.effort; sh.energy = r.energy; sh.pain = r.pain; sh.note = r.note; }
      const sl = (name, val, max) => `<input type="range" min="0" max="${max}" step="1" value="${val}" data-sl="${name}" style="--p:${val * 100 / max}%">`;
      let h = `<div style="display:block">${T('Comment ça s’est passé ?', 23, '#fff', true)}</div>`;
      h += `<div style="display:block">${T('Séries conservées · Ressenti facultatif', 15, 'var(--soft)')}</div>` + sp(16);
      h += `<div style="display:block">${T('Effort  ' + (sh.effort > 0 ? sh.effort : '—') + ' / 10', 15, '#fff')}</div>` + sl('effort', sh.effort ?? 0, 10);
      h += `<div style="display:block">${T('Énergie  ' + (sh.energy > 0 ? sh.energy : '—') + ' / 5', 15, '#fff')}</div>` + sl('energy', sh.energy ?? 0, 5);
      h += `<label class="fld"><textarea rows="2" maxlength="1000" placeholder=" " data-f="fbPain">${esc(sh.pain ?? '')}</textarea><span class="fl">Gêne ou douleur</span></label>`;
      h += `<label class="fld"><textarea rows="2" maxlength="2000" placeholder=" " data-f="fbNote">${esc(sh.note ?? '')}</textarea><span class="fl">Notes de séance</span></label>`;
      h += sp(12) + act('Enregistrer le ressenti', 'fbsave');
      return h;
    }
    case 'weeks': {
      const cycle = sh.wCycle ?? Math.floor(p.w / 8);
      const cy = Math.max(0, Math.min(99, cycle));
      if (sh.wKey !== jj.who) { sh.wKey = jj.who; sh.wCycle = Math.floor(p.w / 8); }
      let h = `<div style="display:block">${T('Historique · ' + P.ATHLETES[jj.who], 22, '#fff', true)}</div>`;
      h += `<div class="row" style="justify-content:space-between"><button class="link" data-act="wcycle" data-d="-1" style="margin-left:-10px">‹ Avant</button>`
        + `<span>${T('Cycle ' + (cy + 1), 18, '#fff', true)}</span><button class="link" data-act="wcycle" data-d="1" style="margin-right:-10px">Après ›</button></div>`;
      for (let n = 0; n < 8; n++) {
        const i = cy * 8 + n, wk = p.weeks[i];
        h += `<button class="wrow" data-act="chooseweek" data-w="${i}"><span class="grow">${T('Semaine ' + (n + 1), 17, i === p.w ? ac : '#fff', true)}<span style="display:block">${T(wk == null ? 'Aucun relevé' : E.weekComptees(wk,jj.who) + '/4 séances · ' + E.efforts(weekCount(wk)), 14, 'var(--soft)')}</span></span>`;
        if (wk?.values?.[0] != null) h += `<span style="margin-left:8px">${T(P.num(wk.values[0]) + ' kg', 15, '#fff')}</span>`;
        h += `<span style="margin-left:8px">${T(i === p.w ? '   ✓' : '   ›', 18, '#fff')}</span></button><hr>`;
      }
      return h;
    }
    case 'next':
      return `<div style="display:block">${T('Passer à la semaine suivante ?', 23, '#fff', true)}</div>`
        + `<div style="display:block">${T('Les mesures et les séries de ' + P.ATHLETES[jj.who] + ' restent accessibles dans l’historique. ' + P.weekName(p.w + 1) + ' sera sélectionnée.', 15, 'var(--soft)')}</div>` + sp(12)
        + (p.w < 799 ? act('Continuer', 'nextgo') : '') + clink(lnk('Annuler', 'sheetclose'));
    case 'measure': return measurementSheet(false);
    case 'notes': return measurementSheet(true);
    case 'confirmImport': {
      const other = S.importRaw; if (!other) return '';
      let h = `<div style="display:block">${T('Remplacer les deux profils ?', 22, '#fff', true)}</div>`;
      other.journal.profiles.forEach((x, u) => {
        if(!S.broken)h+='<hr><div>'+T(P.ATHLETES[u],17,ac,true)+'</div><div>'+T(preview(S.j.profiles[u],x),14,'var(--soft)')+'</div>';
        const count = Object.keys(x.weeks ?? {}).length;
        const eff = Object.values(x.weeks ?? {}).reduce((s, w2) => s + weekCount(w2), 0);
        h += `<div style="display:block">${T(P.ATHLETES[u] + ' · ' + count + ' ' + (count === 1 ? 'semaine' : 'semaines') + ' · ' + E.efforts(eff), 15, '#fff')}</div>`;
      });
      h += sp(12) + `<div style="display:block">${T(S.broken ? 'Le fichier illisible sera conservé à part.' : 'Une copie des deux profils actuels sera conservée sur cet appareil avant le remplacement.', 15, 'var(--soft)')}</div>`;
      if(S.restoreError) h+='<div role="alert">'+T(S.restoreError,15,ac,true)+'</div>';
      if(S.broken) h+=clink(lnk('Exporter le fichier illisible','exportlocal'));
      else h += clink(lnk('Exporter d’abord', 'exportj'));
      h += act(S.restoreError?'Réessayer':'Remplacer et restaurer', 'restorego') + clink(lnk('Annuler', 'cancelimport'));
      return h;
    }
    case 'licenses': {
      let h = '';
      for (const [name, txt] of LICENSES) h += `<div style="display:block">${T(name, 18, '#fff', true)}</div><div style="display:block">${T(txt, 13, 'var(--soft)')}</div><div style="height:8px"></div>`;
      return h;
    }
  }
  return '';
}
/* ---------- copie quotidienne locale (LocalCopies.kt) ---------- */
const COPY_PREFIX = 'titan-p3-copie-';
function copyList() {
  const out = [];
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith(COPY_PREFIX)) continue;
    const rest = k.slice(COPY_PREFIX.length);
    const m = /^(\d{4})-(\d{2})-(\d{2})(-avant)?$/.exec(rest);
    const date = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(0);
    out.push({
      key: k, date,
      title: m && m[4] ? 'Avant la dernière restauration' : 'Copie quotidienne',
      label: m ? date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : rest,
    });
  }
  return out.sort((a, b) => b.date - a.date);
}
function dailyCopy() {
  if (S.broken) return;
  try {
    const key = COPY_PREFIX + today();
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, E.encode(S.j));
      const keys = Object.keys(localStorage).filter(k => k.startsWith(COPY_PREFIX) && !k.endsWith('-avant')).sort();
      while (keys.length > 7) localStorage.removeItem(keys.shift());
    }
  } catch (e) { /* stockage plein : la copie sera simplement absente */ }
}

/* ---------- exports ---------- */
let LICENSES = [['liquiddroid-LICENSE.txt', 'Texte indisponible hors ligne.'], ['anton-LICENSE.txt', 'Texte indisponible hors ligne.']];
async function loadLicenses() {
  try {
    const res = await Promise.all(['liquiddroid-LICENSE.txt', 'anton-LICENSE.txt'].map(f => fetch('licences/' + f).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })));
    LICENSES = [['liquiddroid-LICENSE.txt', res[0]], ['anton-LICENSE.txt', res[1]]];
    if (S.sheet === 'licenses') render();
  } catch (e) { /* hors ligne */ }
}
function stamp() { return today(); }
function download(name, text, type) {
  const blob = new Blob([text], { type: type || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function exportJson() {
  try {
    download('Titan-P3-sauvegarde-' + stamp() + '.json', E.encode(S.j), 'application/json');
    META_D.exportAt = Date.now(); saveMeta();
    toast('Sauvegarde des deux profils enregistrée');
  } catch (e) { toast('Échec de l’écriture. Vérifie l’espace disponible.'); }
}
function exportCsv() {
  const rows = E.setsCsv(S.j);
  if (rows.replace(/^\uFEFF/, '').split('\r\n').filter(Boolean).length <= 1) { toast('Aucune série enregistrée pour ce cycle.'); return; }
  try {
    download('Titan-P3-series-C' + (Math.floor(prof().w / 8) + 1) + '.csv', rows, 'text/csv;charset=utf-8');
    toast('Séries du cycle enregistrées en CSV');
  } catch (e) { toast('Échec de l’écriture du fichier CSV.'); }
}
function buildPrint(duo) {
  const who = S.j.who, users = duo ? [0, 1] : [who];
  const wkLabel = P.weekName(prof().w);
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  let html = '<h1>Titan · Programme 3 — Bilan</h1><p class="muted">' + esc(wkLabel) + ' · ' + esc(dateStr) + '</p>';
  users.forEach(uu => {
    const pp = S.j.profiles[uu], evv = E.evolution(pp, uu), wk = E.pWeek(pp, prof().w) ?? E.newWeek();
    const days = P.PLAN[uu], lignes = E.detailSemaine(pp, uu, prof().w);
    html += '<h2>' + P.ATHLETES[uu] + ' — ' + K.SKINS[evv.rang].nom + ' · Niveau ' + evv.niveau + ' · ' + evv.xp + ' XP</h2>';
    html += '<p class="muted">' + esc(E.prochaineRecompense(evv)) + ' · ' + evv.seances + ' séances comptées</p>';
    html += '<p>'+E.weekComptees(wk,uu)+'/4 séances comptées</p>';
    html += '<table><tr><th>Séance</th><th>Statut</th><th>Efforts</th><th>Effort</th><th>Note</th></tr>';
    days.forEach((d, i) => {
      const r = wk.sessions?.[i];
      html += '<tr><td>0' + (i + 1) + ' · ' + esc(d.cleanTitle()) + '</td><td>' + esc(E.sessionState(d,r)) + '</td><td>' + (r ? Object.keys(r.logs).length : 0) + '</td><td>' + (r && r.effort ? r.effort + '/10' : '') + '</td><td>' + esc((r && r.note ? r.note : '').slice(0, 300)) + '</td></tr>';
    });
    html += '</table>';
    if (lignes.length) html += '<p><b>XP de la semaine :</b> ' + lignes.map(l => esc(l[0]) + ' +' + l[1]).join(' · ') + ' → ' + lignes.reduce((a, l) => a + l[1], 0) + ' XP</p>';
    const vals = Object.entries(wk.values || {}).sort((a, b) => a[0] - b[0]);
    if (vals.length) html += '<p><b>Mesures :</b> ' + vals.map(([i, v]) => esc(P.MEASURES[i]) + ' ' + P.num(v) + ' ' + P.unit(Number(i))).join(' · ') + '</p>';
    if (wk.notes) html += '<p><b>Notes de la semaine :</b><br>' + esc(wk.notes).replace(/\n/g, '<br>') + '</p>';
    if (wk.coach) html += '<p><b>Retour du coach :</b><br>' + esc(wk.coach).replace(/\n/g, '<br>') + '</p>';
    const series = PR.cycleLoads(S.j, Math.floor(pp.w / 8));
    const recs = series.filter(it => it.day === pp.d && it.record != null);
    if (recs.length) html += '<p><b>Charges maximales du cycle (séance 0' + (pp.d + 1) + ') :</b> ' + recs.map(it => esc(it.exercise.name) + ' ' + PR.historyValue(it.exercise, it.record)).join(' · ') + '</p>';
  });
  return html;
}
function openPrint(duo) {
  document.getElementById('printroot').innerHTML = buildPrint(duo);
  setTimeout(() => window.print(), 60);
}
function reportText(duo) {
  return buildPrint(duo).replace(/<h1>(.*?)<\/h1>/, '$1\n').replace(/<h2>(.*?)<\/h2>/g, '\n$1\n').replace(/<p[^>]*>(.*?)<\/p>/g, '$1').replace(/<tr>|<\/tr>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<\/?(b|br|table)[^>]*>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').trim();
}
async function sharePdf(duo) {
  const text = reportText(duo);
  if (navigator.share) {
    try { await navigator.share({ title: 'Titan · Programme 3 — Bilan', text }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  toast('Partage impossible. Enregistre le PDF sur l’appareil.');
  openPrint(duo);
}

/* ---------- promotion ---------- */
function promoHtml() {
  const pr = S.promo; if (!pr) return '';
  const skin = K.SKINS[pr.rang], e = E.evolution(S.j.profiles[pr.u], pr.u);
  const reduce = META_D.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<div class="promo${reduce ? '' : ' flipin'}"><div class="kicker">NOUVEAU RANG</div><div style="height:18px"></div>`
    + `<div class="flip">${K.portraitSceau(pr.u, pr.rang, 168)}</div><div style="height:20px"></div>`
    + `<div class="rname">${esc(skin.nom.toUpperCase())}</div><div style="height:6px"></div>`
    + T(e.seances + ' séance' + (e.seances > 1 ? 's' : '') + ' · Niveau ' + e.niveau, 15, 'var(--soft)', false, { center: true })
    + `<div style="height:4px"></div>` + T('Sceau ' + skin.nom + ' débloqué', 14, skin.clair, true, { center: true })
    + `<div style="height:26px"></div><button class="action" data-act="promoclose" style="width:100%"><span>Continuer</span></button></div>`;
}

/* ---------- navigation et actions ---------- */
function go(name) {
  if (name !== S.page) {
    S.returnPage = (S.page === 'week' && ['settings', 'tempo', 'evolution'].includes(name)) ? 'week' : 'home';
    S.page = name;
  }
  S.sheet = null; S.sh = {};
  render();
}
function openSheet(token) { S.sheet = token; S.sh = {}; render(); }
function closeSheet() { S.sheet = null; S.sh = {}; render(); }
function choose(d) { commit(E.expired(E.updateProfile(S.j, E.selectDay(prof(), d)), Date.now())); render(); }
function switchTo(u) {
  if (u === S.j.who) return;
  S.selectedWeek=null; S.xpOpen=false;
  S.now = Date.now();
  commit(E.expired({ ...S.j, who: u }, S.now));
  S.sheet = null; S.sh = {};
  render();
}
function start(duo) {
  const r = run();
  if (!E.done(r)&&r.started === 0) commit(E.updateRun(S.j, { ...r, started: Date.now() }));
  go(duo ? 'duo' : 'tempo');
}
function log(skip) {
  const r = run();
  if (!r.started || E.done(r) || E.pos(r) >= day().steps.length) return;
  save(E.updateRun(S.j, E.record(day(), r, Date.now(), skip)));
}
function live(actual) {
  const r = run();
  if (!r.started || E.done(r) || r.timer != null) return;
  save(E.updateRun(S.j, E.record(day(), r, Date.now(), false, actual)));
}
function nextWeek() {
  const p = prof();
  if (p.w>=799 || E.weekComptees(E.pWeek(p, p.w), S.j.who) < 4) return;
  const next = E.selectWeek(p, p.w + 1);
  commit(E.expired(E.updateProfile(S.j, next), Date.now()));
  toast('Semaine ' + (next.w % 8 + 1) + ' sur 8 commencée.');
}
function abandon() {
  const jj = S.j, wasDone = E.done(run());
  const before = wasDone ? E.evolution(prof(), jj.who) : null;
  commit(E.updateRun(jj, E.newRun()));
  go('home');
  if (before) {
    const after = E.evolution(prof(), jj.who);
    const lost = Math.max(0, before.xp - after.xp);
    toast('Séance effacée · −' + lost + ' XP' + (before.rang > after.rang ? ' · rang recalculé : ' + K.SKINS[after.rang].nom : ''));
  } else toast('Séance annulée.');
}
function addPain(motif, ex) {
  const r = run();
  if(motif==='c’est déjà le programme'){
    const note=[r.note,ex+' — '+motif].filter(Boolean).join('\n');
    if(note.length>2000){toast('Note pleine. Modifie le ressenti.');return;}
    S.sheet=null;S.sh={};save(E.updateRun(S.j,{...r,note}));return;
  }
  const line = 'à ' + today() + ' : ' + ex + ' — ' + motif + ' ;';
  const old = (r.pain || '').trimEnd();
  let pain;
  if (old === '') pain = line.slice(0, 1000);
  else if (old.length + 1 + line.length <= 1000) pain = old + ' ' + line;
  else {
    const room = 1000 - line.length - 1;
    let kept = '';
    if (room > 0) {
      const raw = old.slice(0, room);
      const idx = raw.lastIndexOf(' ');
      kept = raw.includes(' ') ? raw.slice(0, idx) : raw;
      if (kept.trim() === '') kept = raw;
    }
    pain = kept.trim() === '' ? line.slice(0, 1000) : kept + ' ' + line;
  }
  S.sheet = null; S.sh = {};
  save(E.updateRun(S.j, { ...r, pain: pain.slice(0, 1000) }));
}
function saveTarget(n, isLog) {
  const d = day(), r = run(), sh = S.sh, ac = P;
  const index = isLog ? d.steps[n].index : n, e = d.exercises[index];
  const kg = parseDec(sh.kg);
  const reps = /^\d+$/.test(String(sh.reps).trim()) ? Number(String(sh.reps).trim()) : NaN;
  const sec = /^\d+$/.test(String(sh.sec).trim()) ? Number(String(sh.sec).trim()) : NaN;
  let ok = kg != null && kg >= 0 && kg <= 1500 && (P.weighted(e) || kg === 0);
  if (ok) ok = e.reps > 0 ? (reps >= 1 && reps <= 999) : reps === 0;
  if (ok) ok = e.seconds > 0 ? (sec >= 1 && sec <= 14400) : sec === 0;
  if (!ok) { sh.tError = true; render(); return; }
  const t = { kg, reps, seconds: sec };
  let run2;
  if (isLog) run2 = { ...r, logs: { ...r.logs, [n]: { ...r.logs[n], actual: t } } };
  else {
    const custom = { ...r.custom };
    const base = P.targetOfEx(e);
    if (t.kg === base.kg && t.reps === base.reps && t.seconds === base.seconds) delete custom[index]; else custom[index] = t;
    run2 = { ...r, custom };
  }
  S.sheet = null; S.sh = {};
  save(E.updateRun(S.j, run2));
}
function saveMeasurement(notesFirst) {
  const jj = S.j, p = prof(), current = E.pWeek(p, p.w) ?? E.newWeek(), sh = S.sh;
  let next = current;
  if (!notesFirst) {
    const entries = {};
    for (let i = 0; i < P.MEASURES.length; i++) {
      const raw = String(sh.mVals[i] ?? '').trim();
      if (raw === '') continue;
      const v = parseDec(raw);
      if (v == null || v < 0.1 || v > 999) { sh.mError = 'Vérifie « ' + P.MEASURES[i] + ' » (entre 0,1 et 999 ' + P.unit(i) + ')'; sh.mConfirm = false; render(); return; }
      entries[i] = v;
    }
    if (Object.keys(entries).length === 0) next = { ...current, values: {}, measured: '' };
    else {
      if (!isDate(sh.mDate)) { sh.mError = 'Date invalide · AAAA-MM-JJ'; sh.mConfirm = false; render(); return; }
      next = { ...current, values: entries, measured: String(sh.mDate).trim() };
    }
  }
  const removed = Object.keys(current.values ?? {}).map(Number).filter(k => !(k in next.values));
  if (removed.length && !sh.mConfirm) {
    sh.mError = 'Mesures qui seront effacées · ' + removed.map(k => P.MEASURES[k]).join(', ');
    sh.mConfirm = true; render(); return;
  }
  const wk = { ...next, notes: sh.mNotes ?? '', coach: sh.mCoach ?? '' };
  S.sheet = null; S.sh = {};
  save(E.updateProfile(jj, E.saveWeek(p, wk)));
}
function importFile(input) {
  const file = input.files && input.files[0]; if (!file) return;
  if(file.size>32000000){toast('Fichier trop volumineux.');return;}
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const jj = E.normalize(JSON.parse(String(reader.result)));
      S.restoreError=''; S.importRaw = { journal: jj, broken: false };
      S.sheet = 'confirmImport'; S.sh = {};
      render();
    } catch (e) { toast(e instanceof SyntaxError?'JSON illisible.':String(e.message).slice(0,170)); }
  };
  reader.onerror = () => toast('Lecture impossible. Vérifie le fichier Titan P3.');
  reader.readAsText(file);
  input.value = '';
}
async function restoreFrom() {
  const other=S.importRaw;
  if (!other || restoring || conflict) return;
  if (failed || saving) {toast('Enregistre ou exporte la saisie en attente avant de restaurer.');return;}
  const next=E.expired(other.journal,Date.now());
  const backup=S.broken ? {key:KEY+'-illisible',content:S.broken.raw}
    : {key:COPY_PREFIX+today()+'-avant',content:E.encode(S.j)};
  restoring=true; saveStatus();
  try {
    await journalWriter.write(E.encode(next),backup);
  } catch(err) {
    conflict=err instanceof Conflict;
    S.restoreError='Restauration impossible. Libère de l’espace ou exporte le journal, puis réessaie.';
    render();
    return;
  } finally { restoring=false; saveStatus(); }
  S.sheet=null; S.importRaw=null; S.sh={}; S.promo=null; S.restoreError='';
  S.broken=null; S._bdKey=''; S.j=next; initSeenFor(next);
  S.page='home'; S.season=false;
  toast('Les deux profils ont été restaurés.');
}

const ACT = {
  reload: () => { if((!failed && !S.sheet) || confirm('Quitter la saisie locale et relire le journal ?')){failed=false;location.reload();} },
  retry: () => persist(),
  exportlocal: () => S.broken ? download('Titan-illisible.json', S.broken.raw, 'application/json') : exportJson(),
  ranktab: () => {S.season=false;render();},
  seasontab: () => {S.season=true;S.selectedWeek=prof().w;S.xpOpen=false;render();},
  seasonweek: el => {S.selectedWeek=Number(el.dataset.w);S.xpOpen=false;render();},
  explainxp: () => {S.xpOpen=!S.xpOpen;render();},
  resumeother: el => {choose(+el.dataset.d);start(false);},
  startprofile: () => start(S.page==='duo'),
  goto: el => go(el.dataset.p),
  back: () => go(S.returnPage),
  who: () => switchTo(1 - S.j.who),
  switchto: el => switchTo(Number(el.dataset.u)),
  day: el => choose(Number(el.dataset.d)),
  choseday: el => { choose(Number(el.dataset.d)); go(E.done(run()) ? 'tempo' : 'home'); },
  sheet: el => openSheet(el.dataset.s),
  sheetclose: () => closeSheet(),
  start: () => start(false),
  starthere: el => { const pos = Number(el.dataset.pos); if (pos === E.pos(run())) start(S.page === 'duo'); else openSheet('jump:' + pos); },
  nextweek: () => nextWeek(),
  nextgo: () => { const p = prof(); if (p.w >= 799) { closeSheet(); return; } const next = E.selectWeek(p, p.w + 1); S.sheet = null; S.sh = {}; commit(E.expired(E.updateProfile(S.j, next), Date.now())); go('home'); },
  exportraw: () => {
    if (!S.broken) return;
    try { download('Titan-P3-illisible.json', S.broken.raw, 'application/json'); toast('Journal illisible exporté'); }
    catch (e) { toast('Échec de l’écriture. Vérifie l’espace disponible.'); }
  },
  togg: el => {
    const k = el.dataset.k;
    if (k === 'restnotes') {
      S.restNotes = !S.restNotes; META_D.restNotes = S.restNotes; saveMeta();
      if (S.restNotes && notifyState() === 'default' && 'Notification' in window) Notification.requestPermission().then(() => render());
      render(); return;
    }
    save({ ...S.j, [k]: !S.j[k] });
  },
  motion: () => { META_D.motion = !META_D.motion; saveMeta(); render(); },
  tryalert: async () => {
    if (notifyState() === 'granted') {
      const ok = await pushNote('Titan · Repos terminé', 'Essai · ton alerte de fin de repos fonctionne.', 'titan-test');
      toast(ok ? 'Alerte de fin de repos envoyée (essai).' : 'Notifications bloquées : autorise-les d’abord.');
      return;
    }
    if (notifyState() === 'default' && 'Notification' in window) {
      Notification.requestPermission().then(async r => { render(); if (r === 'granted') { const ok = await pushNote('Titan · Repos terminé', 'Essai · ton alerte de fin de repos fonctionne.', 'titan-test'); toast(ok ? 'Alerte de fin de repos envoyée (essai).' : 'Notifications bloquées : autorise-les d’abord.'); } else toast('Notifications bloquées : autorise-les d’abord.'); });
      return;
    }
    toast('Notifications bloquées : autorise-les d’abord.');
  },
  install: async () => { if (S.installEvt) { try { S.installEvt.prompt(); } catch (e) { /* rien */ } S.installEvt = null; render(); } },
  exportj: () => exportJson(),
  csv: () => exportCsv(),
  exportpdf: () => { closeSheet(); openPrint(false); },
  exportduo: () => { closeSheet(); openPrint(true); },
  sharepdf: () => { closeSheet(); sharePdf(false); },
  shareduo: () => { closeSheet(); sharePdf(true); },
  promoclose: () => { S.promo = null; render(); },
  /* séance */
  log: () => log(false),
  fait: () => live(null),
  skipgo: () => { closeSheet(); log(true); },
  chrono: () => {
    const d = day(), r = run();
    const step = d.steps[Math.min(E.pos(r), d.steps.length - 1)];
    const t = E.target(d, step.index, r);
    if (!(t.seconds > 0)) return;
    const now = Date.now(); S.now = now;
    save(E.updateRun(S.j, { ...r, started: r.started > 0 ? r.started : now, timer: { rest: false, total: t.seconds, deadline: now + t.seconds * 1000, paused: 0 } }));
  },
  pause: () => { const now = Date.now(); S.now = now; save(E.updateRun(S.j, { ...run(), timer: E.toggleTimer(run().timer, now) })); },
  passrest: () => { const r = run(); if (!r.timer) return; save(E.updateRun(S.j, { ...r, timer: null })); },
  restart: () => { const r = run(); if (!r.timer) return; save(E.updateRun(S.j, { ...r, timer: null })); },
  rest15: () => { const now = Date.now(), r = run(); if (!r.timer) return; save(E.updateRun(S.j, { ...r, timer: extendRest(r.timer, now) })); },
  reps: el => { const d = day(), r = run(), at = E.pos(r), step = d.steps[at], e = d.exercises[step.index];
    const t = E.target(d, step.index, r);
    const updated = { ...t, reps: Math.min(999, Math.max(1, t.reps + Number(el.dataset.d))) };
    const base = P.targetOfEx(e), custom = { ...r.custom };
    if (updated.kg === base.kg && updated.reps === base.reps && updated.seconds === base.seconds) delete custom[step.index]; else custom[step.index] = updated;
    save(E.updateRun(S.j, { ...r, custom })); },
  rep: el => { const d = day(), r = run(), at = E.pos(r), t = E.target(d, d.steps[at].index, r);
    live({ kg: t.kg, reps: Math.min(999, Math.max(1, t.reps + Number(el.dataset.d))), seconds: t.seconds }); },
  sec: el => { const d = day(), r = run(), at = E.pos(r), t = E.target(d, d.steps[at].index, r);
    live({ kg: t.kg, reps: t.reps, seconds: Math.min(14400, Math.max(1, t.seconds + Number(el.dataset.d))) }); },
  undoserie: () => save(E.updateRun(S.j, E.undoSerie(day(), run()))),
  undo: () => save(E.updateRun(S.j, E.undoRun(run()))),
  abandongo: () => { S.sheet = null; S.sh = {}; abandon(); },
  earlysave: () => {
    const d = day(), r = run(), t = r.timer, now = Date.now(), S0 = S;
    if (!t) { closeSheet(); return; }
    const step = d.steps[E.pos(r)];
    const elapsed = Math.max(1, t.total - E.left(t, now));
    const actual = { ...E.target(d, step.index, r), seconds: elapsed };
    S.sheet = null; S.sh = {};
    save(E.updateRun(S.j, E.record(d, r, now, false, actual)));
  },
  jumpto: el => { const i = Number(el.dataset.i); S.sheet = null; S.sh = {}; save(E.updateRun(S.j, E.jump(run(), i))); start(S.page === 'duo'); },
  gene: el => addPain(el.dataset.t, el.dataset.ex),
  advice: () => { const d = day(), r = run(), index = d.steps[E.pos(r)].index; const adv = PR.loadAdvice(S.j, index); if (!adv || adv.kg == null) return; const nr = PR.withSetLoad(d, r, index, adv.kg); if (nr) save(E.updateRun(S.j, nr)); },
  reuse: el => { const d = day(), r = run(), index = d.steps[E.pos(r)].index; const last = PR.lastSetLoad(S.j, index); if (!last) return; const nr = PR.withSetLoad(d, r, index, last.kg); if (nr) save(E.updateRun(S.j, nr)); },
  coachload: () => { const d = day(), r = run(), index = d.steps[E.pos(r)].index; const e = d.exercises[index]; const nr = PR.withSetLoad(d, r, index, e.kg); if (nr) save(E.updateRun(S.j, nr)); },
  /* feuilles */
  ptab: el => { S.sh.tab = Number(el.dataset.i); render(); },
  pcycle: el => { const p = prof(); const cycles = [...new Set([...Object.keys(p.weeks).map(k => Math.floor(Number(k) / 8)), Math.floor(p.w / 8)])].sort((x, y) => y - x); S.sh.cycle = cycles[Number(el.value)] ?? Math.floor(p.w / 8); render(); },
  pmetric: el => { S.sh.metric = Number(el.value); render(); },
  measmetric: el => { S.measMetric = Number(el.value); render(); },
  pload: el => { if (el.value === undefined || el.type === 'select-one') S.sh.loadIndex = Number(el.value); else S.sh.loadIndex = Number(el.dataset.i); render(); },
  pmonth: el => { S.sh.month = Number(el.value); S.sh.day = null; render(); },
  pmetricset: el => { S.sh.metric = Number(el.dataset.i); render(); },
  pday: el => { S.sh.day = Number(el.dataset.d); render(); },
  curve: el => { S.curve.focus = Number(el.dataset.i); render(); },
  histexp: el => { const i = Number(el.dataset.i); S.sh.expanded = S.sh.expanded === i ? -1 : i; render(); },
  togglecurve: () => { S.curveOpen = !S.curveOpen; render(); },
  curvefocus: () => {},
  histday: el => { S.histDay = Number(el.dataset.d); render(); },
  wcycle: el => { const p = prof(); S.sh.wCycle = Math.min(99, Math.max(0, (S.sh.wCycle ?? Math.floor(p.w / 8)) + Number(el.dataset.d))); render(); },
  chooseweek: el => { const i = Number(el.dataset.w); const next = E.selectWeek(prof(), i); S.sheet = null; S.sh = {}; save(E.updateProfile(S.j, next)); },
  vidtoggle: () => { S.sh.vid = !S.sh.vid; render(); },
  bareme: () => { S.bareme = !S.bareme; render(); },
  demo: el => { S.sh.demoEnd = Number(el.dataset.e) === 1; S.sh.demoPlay = false; render(); },
  demoplay: () => { S.sh.demoPlay = !S.sh.demoPlay; render(); },
  today: () => { S.sh.mDate = today(); S.sh.mError = ''; S.sh.mConfirm = false; render(); },
  msave: el => saveMeasurement(el.dataset.notes === '1'),
  tsave: el => saveTarget(Number(el.dataset.n), el.dataset.log === '1'),
  fbsave: () => { const r = run(), sh = S.sh; S.sheet = null; S.sh = {}; save(E.updateRun(S.j, { ...r, effort: Number(sh.effort) || 0, energy: Number(sh.energy) || 0, note: sh.note ?? '', pain: sh.pain ?? '' })); },
  copyopen: el => {
    try {
      const jj = E.normalize(JSON.parse(localStorage.getItem(el.dataset.k) || 'null'));
      S.restoreError=''; S.importRaw = { journal: jj, broken: false }; S.sheet = 'confirmImport'; S.sh = {}; render();
    } catch (e) { S.sh.err = true; render(); }
  },
  cancelimport: () => { S.importRaw = null; closeSheet(); },
  restorego: () => restoreFrom(),
};

/* ---------- rendu ---------- */
const appEl = $('#app'), topEl = $('#top'), viewEl = $('#view'), tailEl = $('#tail'), backdropEl = $('#backdrop');
const sheetRoot = $('#sheetRoot'), sheetEl = $('#sheet'), promoRoot = $('#promoRoot'), snackEl = $('#snack');

function pageKey() {
  const p = prof(), r = run();
  if (S.page === 'home') return `h:${S.j.who}:${p.w}:${p.d}`;
  if (S.page === 'week') return `w:${S.j.who}:${p.w}`;
  if (S.page === 'evolution') return `e:${S.j.who}:${p.w}`;
  if (S.page === 'settings') return 's';
  if (S.page === 'duo') return `d:${S.j.who}:${p.w}:${p.d}:${E.pos(r)}:${r.timer ? 1 : 0}`;
  return `t:${S.j.who}:${p.w}:${p.d}:${E.pos(r)}:${r.timer ? (r.timer.rest ? 1 : 2) : 0}`;
}
function updateDimmer() {
  if (S.page !== 'home') return;
  const el = document.getElementById('dimmer'); if (!el) return;
  el.style.opacity = String(Math.min(0.88, Math.max(0, viewEl.scrollTop / 158)));
}
let demoH = null;
function demoTick() {
  if (!S.sheet || !S.sheet.startsWith('guide:')) return;
  S.sh.demoEnd = !S.sh.demoEnd;
  const e = day().exercises[Number(S.sheet.split(':')[1])], dm = DEMOS[e.name]; if (!dm) return;
  const im = document.getElementById('demoimg');
  if (im) { im.src = S.sh.demoEnd ? dm[1] : dm[0]; im.alt = e.name + (S.sh.demoEnd ? ' · position d’arrivée' : ' · position de départ'); }
  const b0 = sheetEl.querySelector('[data-act="demo"][data-e="0"]'), b1 = sheetEl.querySelector('[data-act="demo"][data-e="1"]');
  for (const [b, on] of [[b0, !S.sh.demoEnd], [b1, S.sh.demoEnd]]) if (b) {
    b.style.background = on ? '#fff' : 'var(--night)'; b.style.color = on ? 'var(--night)' : '#fff'; b.setAttribute('aria-selected', String(!!on));
  }
}
function syncDemo() {
  const on = !!(S.sheet && S.sheet.startsWith('guide:') && S.sh.demoPlay);
  if (on && !demoH) demoH = setInterval(demoTick, 1400);
  if (!on && demoH) { clearInterval(demoH); demoH = null; }
}
function bindHold() {
  const btn = sheetEl.querySelector('.holdbtn'); if (!btn) return;
  const bar = btn.querySelector('i');
  const reduce = META_D.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = null, t0 = 0, done = false, timer = null;
  const finish = () => {
    if (done) return; done = true;
    if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer);
    if (bar) bar.style.width = '100%';
    S.sheet = null; S.sh = {};
    save(E.updateRun(S.j, E.finish(day(), run(), Date.now())));
    closeSheet();
  };
  const step = t => {
    const f = Math.min(1, (t - t0) / 800);
    if (bar) bar.style.width = (f * 100) + '%';
    if (f >= 1) finish(); else raf = requestAnimationFrame(step);
  };
  const down = ev => {
    ev.preventDefault(); t0 = performance.now(); done = false;
    if (reduce) { if (bar) bar.style.width = '100%'; timer = setTimeout(finish, 800); }
    else raf = requestAnimationFrame(step);
  };
  const up = () => { if (!done) { if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer); if (bar) bar.style.width = '0'; } };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); finish(); } });
}

function brokenView() {
  const b = S.broken;
  const top = topBar({ home: true, end: '' });
  let v = '<div class="pad22"><div style="height:12px"></div>';
  v += `<div style="display:block">${T('Lecture du journal impossible', 24, '#fff', true)}</div><div style="height:10px"></div>`;
  v += `<div style="display:block">${T('L’original est conservé. Restaure une sauvegarde Titan P3 pour reprendre.', 15, 'var(--soft)')}</div>`;
  if (b && b.err) v += `<div style="display:block">${T('Cause : ' + b.err, 13, 'var(--soft)')}</div>`;
  v += '<div style="height:18px"></div>';
  v += `<button class="action" data-act="exportraw"><span>Exporter le journal illisible</span></button>`;
  v += '<div style="height:8px"></div>';
  v += `<label class="action ghost" style="cursor:pointer"><span>Restaurer un fichier</span><input type="file" accept="application/json,text/plain,.json" data-act="importfile" style="display:none"></label>`;
  v += '<div style="height:12px"></div>';
  v += `<div style="display:block">${T('Titan conserve une copie par jour d’utilisation, sur sept jours enregistrés. La désinstallation efface aussi ces copies.', 14, 'var(--soft)')}</div>`;
  v += `<button class="link" data-act="sheet" data-s="copies" style="margin-left:-12px">Voir les copies locales</button>`;
  v += '<div style="height:24px"></div></div>';
  return { top, view: v, tail: '' };
}

function render() {
  const u = S.j.who, ac = K.tint(u), root = document.documentElement.style;
  root.setProperty('--accent', ac);
  root.setProperty('--accent-lt', lerpW(ac, .19));
  root.setProperty('--tone', ac);
  document.body.classList.toggle('nomotion', !!(META_D.motion || matchMedia('(prefers-reduced-motion: reduce)').matches));

  let v;
  if (S.broken) v = brokenView();
  else if (S.page === 'home') v = homeView();
  else if (S.page === 'week') v = weekView();
  else if (S.page === 'evolution') v = evolutionView();
  else if (S.page === 'settings') v = settingsView();
  else if (S.page === 'duo') v = trainingView(true);
  else v = trainingView(false);

  const bdKey = (S.broken ? 'broken' : S.page) + ':' + u;
  if (bdKey !== S._bdKey) {
    S._bdKey = bdKey;
    if (S.broken) backdropEl.innerHTML = `<div class="dimmer" id="dimmer"></div>`;
    else if (S.page === 'home') backdropEl.innerHTML = `<img class="hero" src="${K.portraitSrc(u)}" alt=""><div class="hero-v"></div><div class="hero-h"></div><div class="dimmer" id="dimmer"></div>`;
    else backdropEl.innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(750px 750px at 350px 0px, ${rgba(ac, .23)} 0%, rgba(0,0,0,0) 100%)"></div>`;
  }

  const viewKey = pageKey();
  const keepScroll = viewKey === S._view ? viewEl.scrollTop : 0;
  S._view = viewKey;
  topEl.innerHTML = v.top;
  viewEl.innerHTML = v.view;
  tailEl.innerHTML = v.tail;
  viewEl.scrollTop = keepScroll;
  updateDimmer();

  if (S.sheet) {
    const body = sheetEl.querySelector('.body');
    const keepSheet = (S._sheet === S.sheet && body) ? body.scrollTop : 0;
    sheetRoot.classList.add('on');
    let sheetBody;
    try { sheetBody = sheetHtml(S.sheet); }
    catch (err) {
      console.error(err);
      sheetBody = `<div style="display:block">${T('Cette feuille n’a pas pu s’ouvrir.', 18, '#fff', true)}</div>`
        + `<div style="height:12px"></div><button class="action" data-act="sheetclose">Fermer</button>`;
    }
    sheetEl.innerHTML = `<div class="handle"></div><div class="body">${sheetBody}</div>`;
    S._sheet = S.sheet;
    if (keepSheet) { const nb = sheetEl.querySelector('.body'); if (nb) nb.scrollTop = keepSheet; }
    bindHold();
  } else {
    sheetRoot.classList.remove('on'); sheetEl.innerHTML = ''; S._sheet = null;
  }
  syncDemo();

  if (S.promo) {
    const key = S.promo.rang + ':' + S.promo.u;
    if (S._promoKey !== key) {
      S._promoKey = key;
      promoRoot.innerHTML = promoHtml();
      if (S.j.vibration) { try { navigator.vibrate && navigator.vibrate(20); } catch (e) { /* rien */ } }
    }
    promoRoot.classList.add('on');
  } else { promoRoot.classList.remove('on'); promoRoot.innerHTML = ''; S._promoKey = null; }

  snackEl.textContent = S.toast || '';
  snackEl.classList.toggle('on', !!S.toast);

  const training = S.page === 'tempo' || S.page === 'duo';
  if (training && S.j.awake) wake(true); else wake(false);
  scheduleTick();
}

/* ---------- gestion des événements ---------- */
const SKIP_ACTS = new Set(['hold', 'importfile']);
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if(restoring || (conflict && !['exportlocal','reload'].includes(a))){ev.preventDefault();return;}
  if (SKIP_ACTS.has(a)) return;
  if (el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  ev.preventDefault();
  try { if (ACT[a]) ACT[a](el); } catch (err) { console.error(err); toast('Action impossible.'); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.matches('select[data-act]')) { try { if (ACT[el.dataset.act]) ACT[el.dataset.act](el); } catch (err) { console.error(err); } }
  if (el.matches('input[type="file"][data-act]')) importFile(el);
});
document.addEventListener('input', ev => {
  const el = ev.target, f = el.dataset.f;
  if (f) {
    const sh = S.sh;
    if (f === 'kg') sh.kg = el.value;
    else if (f === 'reps') sh.reps = el.value;
    else if (f === 'sec') sh.sec = el.value;
    else if (f === 'mDate') { sh.mDate = el.value.slice(0, 10); sh.mError = ''; sh.mConfirm = false; }
    else if (f.startsWith('mV')) { sh.mVals[Number(f.slice(2))] = el.value; sh.mError = ''; sh.mConfirm = false; }
    else if (f === 'mNotes') { sh.mNotes = el.value; sh.mError = ''; sh.mConfirm = false; }
    else if (f === 'mCoach') { sh.mCoach = el.value; sh.mError = ''; sh.mConfirm = false; }
    else if (f === 'fbPain') sh.pain = el.value;
    else if (f === 'fbNote') sh.note = el.value;
  }
  const sl = el.dataset.sl;
  if (sl === 'effort' || sl === 'energy') {
    const v = Number(el.value), max = sl === 'effort' ? 10 : 5;
    S.sh[sl] = v;
    el.style.setProperty('--p', (v * 100 / max) + '%');
    const lbl = el.previousElementSibling;
    if (lbl && lbl.firstElementChild) lbl.innerHTML = T((sl === 'effort' ? 'Effort  ' : 'Énergie  ') + (v > 0 ? v : '—') + ' / ' + max, 15, '#fff');
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    const el = document.activeElement;
    if (el && el.dataset && el.dataset.act && el.getAttribute('role') === 'button') { ev.preventDefault(); try { if (ACT[el.dataset.act]) ACT[el.dataset.act](el); } catch (err) { console.error(err); } }
    return;
  }
  if (ev.key === 'Escape') {
    if (S.promo) { S.promo = null; render(); }
    else if (S.sheet) closeSheet();
    else if (S.page !== 'home') go(S.returnPage);
  }
});

/* ---------- démarrage ---------- */
initSeen();
dailyCopy();
loadLicenses();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {wake(false);return;}
  S.now = Date.now();
  if (S.broken||conflict||restoring) { render(); return; }
  const updated = E.expired(S.j, S.now);
  if (updated !== S.j) { S.j = updated; persist(); }
  render();
  if ((S.page === 'tempo' || S.page === 'duo') && S.j.awake) wake(true);
});
window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); S.installEvt = ev; if (S.page === 'settings') render(); });
window.addEventListener('resize', () => { if (S.page === 'tempo' || S.page === 'duo') render(); else if (S.page === 'settings' && S.installEvt) render(); });
if ('serviceWorker' in navigator) {
  // Une nouvelle version publiée (sw.js modifié) prend la main : on recharge une fois pour que
  // les modules déjà chargés ne restent pas en mémoire. Jamais au premier chargement.
  const alreadyControlled = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!alreadyControlled || reloading) return;
    if(failed||conflict||saving||restoring||S.sheet||['tempo','duo'].includes(S.page)||S.j.profiles.some(p=>E.pRun(p).started&&!E.done(E.pRun(p)))){
      toast('Mise à jour prête. Elle s’appliquera à la prochaine ouverture.');return;
    }
    reloading = true;
    location.reload();
  });
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne non disponible */ }); });
}
render();

