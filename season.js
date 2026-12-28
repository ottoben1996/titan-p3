import * as E from './engine.js';
import * as P from './program.js';

export function overview(j,selected,detail) {
  const u=j.who,p=j.profiles[u],start=Math.floor(p.w/8)*8;
  const w=Number.isInteger(selected) && selected>=start && selected<start+8 ? selected : p.w;
  const days=P.PLAN[u],ev=E.evolution(p,u);
  const total=ev.seancesSemaine.slice(start,start+8).reduce((a,b)=>a+b,0);
  const future=i=>i>p.w && !p.weeks[i];
  const state=(i,d)=>future(i)?'Prévue':E.sessionState(days[d],p.weeks[i]?.sessions[d]);
  const mark=(i,d)=>{
    const s=state(i,d);
    const code=s==='Comptée'?'yes':s==='En cours'?'live':['Non comptée','Échauffement seul'].includes(s)?'short':'empty';
    return `<span aria-hidden="true" class="mark ${code}">${{yes:'✓',live:'Ⅱ',short:'–',empty:'·'}[code]}</span>`;
  };
  let h=`<section class="season"><h2>Cycle ${start/8+1} · ${total}/32 séances comptées</h2>
    <p>${P.ATHLETES[u]} · Semaine active ${p.w%8+1} · Consultation seule</p><div class="seasonGrid">`;
  for(let i=start;i<start+8;i++){
    const label='Semaine '+(i%8+1)+', '+(future(i)?'à venir':(ev.seancesSemaine[i]||0)+' sur 4 comptées');
    h+=`<button data-act="seasonweek" data-w="${i}" aria-pressed="${i===w}" aria-label="${label}">S${i%8+1}${i===p.w?' •':''}
      <span class="marks">${days.map((_,d)=>mark(i,d)).join('')}</span></button>`;
  }
  h+=`</div><p>✓ Comptée　Ⅱ En cours　– Non comptée　· À faire</p>
    <div class="card" aria-live="polite"><h2>Semaine ${w%8+1}${future(w)?' · À venir':''}</h2>`;
  if(!future(w)){
    const parts=E.detailSemaine(p,u,w);
    h+=`<div class="points">+${ev.xpSemaine[w]||0} XP <span>Cumul du cycle · ${E.cycle(ev,w).sum} XP</span></div>
      <button class="link" data-act="explainxp" aria-expanded="${!!detail}">${detail?'Masquer le détail':'D’où viennent mes XP ?'}</button>`;
    if(detail) h+='<p>'+ (parts.map(([k,n])=>k+' · +'+n+' XP').join('<br>')||'Aucun point cette semaine.')+'<br>Cumul arrêté à la semaine consultée.</p>';
  }
  days.forEach((day,d)=>{
    h+=`<div class="sessionLine">${mark(w,d)}<div><b>0${d+1} · ${day.cleanTitle()}</b><p>${state(w,d)}</p></div></div>`;
  });
  if(!future(w)){
    const duo=E.duoWeek(j,w);
    h+=`<hr><h3>Duo · ${duo.goal}</h3>
      <div class="duoLine">${duo.counts.map((n,i)=>'<b>'+P.ATHLETES[i]+' '+n+'/4</b>').join('')}</div>
      <p>${duo.achieved?'Défi relevé à deux.':'Une séance terminée avec au moins une série du bloc principal validée compte pour le défi.'}</p>
      <p>Profils de ce journal · ${P.weekName(w)}</p>`;
  }
  if(w!==p.w) h+=`<button class="action" data-act="seasonweek" data-w="${p.w}">Revenir à la semaine ${p.w%8+1}</button>`;
  return h+'</div></section>';
}

export function preview(before,after) {
  function sessions(p) {
    const map=new Map();
    for(const [w,wk] of Object.entries(p.weeks)) for(const [d,r] of Object.entries(wk.sessions)){
      if(JSON.stringify(r)!==JSON.stringify(E.newRun())) map.set(P.weekShort(+w)+' · séance '+(+d+1),r);
    }
    return map;
  }
  const a=sessions(before),b=sessions(after);
  const added=[...b.keys()].filter(k=>!a.has(k)).length;
  const missing=[...a.keys()].filter(k=>!b.has(k)).length;
  const changed=[...a.keys()].filter(k=>b.has(k)&&JSON.stringify(a.get(k))!==JSON.stringify(b.get(k))).length;
  const lines=[`Séances ajoutées ${added} · modifiées ${changed} · absentes du fichier ${missing}`];
  for(const [source,map] of [['Ici',a],['Fichier',b]]) for(const [label,r] of map){
    if(r.timer && E.left(r.timer,Date.now())>0)lines.push(source+' · '+label+' · '+E.timerCaption(r.timer,Date.now()));
  }
  return lines.join('\n');
}
