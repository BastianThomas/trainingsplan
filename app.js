/* Trainingsplan Web-App */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o??null));
const rid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const ds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const wdi=d=>(d.getDay()+6)%7;
const monday=d=>addD(d,-wdi(d));
const fmt=d=>`${pad(d.getDate())}.${pad(d.getMonth()+1)}.`;
const fmtY=d=>fmt(d)+d.getFullYear();
const isoW=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const today=()=>ds(new Date());
const WD=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const WS=['Mo','Di','Mi','Do','Fr','Sa','So'];
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const KT={check:{l:'Nur abhaken'},kg:{l:'kg × Wdh',a:'kg',b:'Wdh'},sec:{l:'Sekunden',b:'Sek'},reps:{l:'Wiederholungen',b:'Wdh'},band:{l:'Band × Wdh',a:'Band',b:'Wdh'},ergo:{l:'Stufe × Min',a:'Stufe',b:'Min'}};
const KIND={kraft:'Krafttraining',mobi:'Mobilität / Fußball',rest:'Pause'};
const KN={g:'gut',m:'mäßig',r:'Stopp'};

/* Startplan aus der Druckvorlage. Feste IDs, damit Häkchen auch ohne gespeicherten Plan passen. */
const T=(id,name,kind,items)=>({id,name,kind,items:items.map(([n,t,k='check',s=0,p2,p3],i)=>{const o={id:id+(i+1),n,t,k,s};if(p2)o.p2=p2;if(p3)o.p3=p3;return o})});
const UP2={t:'3 × 8–10 · mehr Gewicht',s:3},UP3={t:'4 × 8',s:4};
const DEF={v:1,start:'2026-12-21',week:['fb','a','fb','o','p','b','s'],templates:[
T('fb','Fußball · morgens Mobilität','mobi',[['Fersen-Rutschen','15 × links'],['Quadrizeps anspannen','10 × 5 Sek. links'],['Faszienrolle Oberschenkel','1 Min. pro Bein'],['Hüftbeuger dehnen','2 × 30 Sek. pro Seite'],['Beinrückseite dehnen','2 × 30 Sek. pro Seite'],['Brücke','2 × 12'],['Fußballtraining mit den Kids','abends'],['Knie abends gekühlt','wenn nötig']]),
T('a','Beine & Stabilität · Tag A','kraft',[['Aufwärmen','Ergo 6–8 Min. + Mobi'],['Beinpresse beidbeinig','3 × 12','kg',3,null,{t:'4 × 8–10 · schwerer',s:4}],['Beinpresse nur links','3 × 10','kg',3,{t:'4 × 10',s:4},{t:'4 × 8–10 · schwerer',s:4}],['Beinpresse nur rechts','2 × 10','kg',2],['Beinstrecker oben, links','3 × 12–15 · 2 Sek. halten','kg',3,{t:'4 × 12–15 · 2 Sek. halten',s:4}],['Rumän. Kreuzheben','3 × 10 · Kurzhanteln','kg',3],['Bein seitlich (Kabel) li / re','3 × 12 pro Seite','kg',3],['Beinbeuger','2 × 12 · nur angenehmer Bereich','kg',2],['Wadenheben','3 × 15','kg',3],['Seitstütz li / re','3 × 20–30 Sek. pro Seite','sec',3],['Ausklang','Ergo 5–10 Min. + Dehnen']]),
T('o','Oberkörper & Rumpf','kraft',[['Aufwärmen','Ergo 6–8 Min. + Schultern'],['Bankdrücken (KH)','3 × 10','kg',3,UP2,UP3],['Latzug','3 × 10–12','kg',3,UP2,UP3],['Schulterdrücken sitzend','3 × 10','kg',3,UP2,UP3],['Rudern einarmig','3 × 10 pro Seite','kg',3,UP2,UP3],['Trizepsdrücken (Seil)','3 × 12','kg',3,UP2],['Bizeps-Curls','3 × 12 · SZ oder Scott','kg',3,UP2],['Ab Roller kniend','3 × 6–10 · Matte unters Knie','reps',3],['Unterarmstütz','3 × 30–45 Sek.','sec',3]]),
T('p','Pause','rest',[['Erholt, kein Krafttraining',''],['Spaziergang','optional, 20–30 Min.'],['Ergo locker','optional ab Phase 3, 20 Min.']]),
T('b','Beine & Stabilität · Tag B','kraft',[['Aufwärmen','Ergo 6–8 Min. + Mobi'],['Wandsitzen flach','3 × 30–45 Sek. · 45–60°','sec',3,{t:'3 × bis 60 Sek. · 45–60°',s:3}],['Beinpresse nur links','3 × 10','kg',3,{t:'4 × 10',s:4},{t:'4 × 8–10 · schwerer',s:4}],['Beinpresse nur rechts','2 × 10','kg',2],['Hüftheben (Hip Thrust)','3 × 12 · Bank + Kurzhantel','kg',3],['Bein nach hinten (Kabel) li / re','3 × 12 pro Seite','kg',3],['Beinstrecker oben, beide','3 × 12 · 2 Sek. halten','kg',3],['Einbeinstand links','3 × 30 Sek. · an der Sprossenwand','sec',3,null,{t:'3 × 30 Sek. · frei oder auf Kissen',s:3}],['Pallof Press li / re','3 × 10 pro Seite','kg',3],['Dead Bug','3 × 8 pro Seite','reps',3],['Ausklang','Ergo 5–10 Min. + Dehnen']]),
T('s','Oberkörper + Ergometer','kraft',[['Aufwärmen','Ergo 6–8 Min. + Schultern'],['Schrägbankdrücken (KH)','3 × 10','kg',3,UP2,UP3],['Klimmzug (Band) / TRX-Rudern','3 × 6–10','band',3],['Seitheben','3 × 12–15 · leicht','kg',3],['Rudern am Kabel','3 × 12','kg',3,UP2,UP3],['Liegestütze','3 × so viele wie sauber','reps',3],['Hammer-Curls','3 × 12','kg',3],['Slam-Ball-Drehung','3 × 10 pro Seite · 5 kg','reps',3],['Ergometer locker','20–30 Min.','ergo',1,{t:'25–30 Min.',s:1},{t:'30–40 Min.',s:1}]])
]};

const S={plan:null,days:{},view:'',sel:null,wo:0,edit:false,tsel:null,range:'m',ro:0,ex:'Beinpresse nur links',plim:30,mode:'wait'};
const P=()=>S.plan||DEF;
const mutPlan=()=>(S.plan||(S.plan=clone(DEF)));
const tplById=id=>P().templates.find(t=>t.id===id);
const day=k=>S.days[k]||(S.days[k]={date:k});
const effTplId=k=>{const d=S.days[k];if(d&&d.tpl&&tplById(d.tpl))return d.tpl;const id=P().week[wdi(pd(k))];return tplById(id)?id:(P().templates[0]||{}).id};
const effTpl=k=>tplById(effTplId(k))||{id:'',name:'Kein Plan',kind:'rest',items:[]};
const weekNo=k=>{const s=monday(pd(P().start||DEF.start));return Math.floor((monday(pd(k))-s)/6048e5)+1};
const phaseOf=w=>w<1?0:w<=4?1:w<=8?2:3;
function effItems(k){
  const d=S.days[k],w=weekNo(k),ph=phaseOf(w),first=(w===5||w===9);
  const base=(d&&d.items)||effTpl(k).items||[];
  return base.map(it=>{const o={...it};const up=ph>=3&&it.p3?it.p3:ph>=2&&it.p2?it.p2:null;
    if(up){if(up.t)o.t=up.t;if(up.s!=null)o.s=up.s;o.ph=(ph>=3&&it.p3)?3:2;o.nw=first&&((ph===2&&it.p2)||(ph===3&&it.p3))}return o});
}
function info(k){
  const d=S.days[k]||{},items=effItems(k),done=d.done||{};
  const n=items.length,dn=items.filter(i=>done[i.id]).length,tpl=effTpl(k);
  return {d,items,n,dn,tpl,complete:!!d.fin||(n>0&&dn===n),active:!!d.fin||dn>0,pct:n?Math.round(dn/n*100):0};
}
function lastSets(name,before){
  const ks=Object.keys(S.days).filter(k=>k<before).sort().reverse();
  for(const k of ks){const ss=S.days[k].sets||{};for(const id in ss){const e=ss[id];if(e&&e.n===name&&e.v&&e.v.some(r=>r&&(r[0]||r[1])))return {k,v:e.v}}}
  return null;
}
const setTxt=(k,r)=>{if(!r)return'';const[a,b]=r;if(!a&&!b)return'';
  if(k==='kg')return `${a||'–'} kg × ${b||'–'}`;if(k==='sec')return `${b} s`;if(k==='reps')return `${b}`;if(k==='band')return `${a||'–'} × ${b||'–'}`;if(k==='ergo')return `Stufe ${a||'–'} · ${b||'–'} Min`;return ''};

/* Speichern: sofort lokal, dann in deine eigene Supabase-Datenbank */
let sb=null,uid=null,pending=new Set();
const q={},dirty=new Set();
const LK=()=>'tp-cache-'+uid,PK=()=>'tp-pending-'+uid;
function status(t){$('#st').textContent=t}
function cacheLocal(){try{localStorage.setItem(LK(),JSON.stringify({plan:S.plan,days:S.days}));localStorage.setItem(PK(),JSON.stringify([...pending]))}catch(e){}}
function save(id){dirty.add(id);pending.add(id);cacheLocal();status('Speichert …');const e=q[id]||(q[id]={});clearTimeout(e.t);e.t=setTimeout(()=>flush(id),450)}
const bodyOf=id=>id==='plan'?S.plan:S.days[id.slice(2)];
async function write(id,body){
  const {error}=await sb.from('entries').upsert({user_id:uid,id,body:clone(body),updated_at:new Date().toISOString()},{onConflict:'user_id,id'});
  if(error)throw error;
}
async function flush(id){
  const e=q[id]||(q[id]={});if(e.busy){e.again=1;return}e.busy=1;
  try{const b=bodyOf(id);if(b)await write(id,b);pending.delete(id);cacheLocal();status(pending.size?'Speichert …':'Gespeichert')}
  catch(err){status(navigator.onLine?'Nicht gespeichert, neuer Versuch folgt':'Offline, wird später gespeichert')}
  e.busy=0;if(e.again){e.again=0;flush(id)}else dirty.delete(id);
}
function flushAll(){[...pending].forEach(id=>{if(!dirty.has(id))flush(id)})}
let pulling=false;
async function pull(){
  if(!sb||!uid||pulling)return;pulling=true;
  try{
    let rows=[];for(let from=0;;from+=1000){const {data,error}=await sb.from('entries').select('id,body').range(from,from+999);if(error)throw error;rows=rows.concat(data);if(data.length<1000)break}
    const seen=new Set(),busy=id=>dirty.has(id)||pending.has(id);
    for(const r of rows){seen.add(r.id);if(busy(r.id)||!r.body||typeof r.body!=='object')continue;
      if(r.id==='plan')S.plan=r.body;else if(/^d-\d{4}-\d\d-\d\d$/.test(r.id))S.days[r.id.slice(2)]=r.body}
    for(const k of Object.keys(S.days)){const id='d-'+k;if(!seen.has(id)&&!busy(id))delete S.days[k]}
    if(!seen.has('plan')&&!busy('plan'))S.plan=null;
    cacheLocal();status(pending.size?'Speichert …':'Gespeichert');soft();
  }catch(e){status(navigator.onLine?'Datenbank nicht erreichbar':'Offline')}
  pulling=false;
}
const saveDay=k=>save('d-'+k);


/* Darstellung */
let pend=false;
function soft(){const a=document.activeElement;if(a&&$('#main').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){pend=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend){const a=document.activeElement;if(!(a&&$('#main').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){pend=false;render()}}},50));
function route(){const h=location.hash.slice(1);S.view=['woche','heute','protokoll','auswertung','plaene'].includes(h)?h:(innerWidth>=900?'woche':'heute');
  document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===S.view))}
function render(){
  const m=$('#main');const y=scrollY;
  m.innerHTML=({woche:vWeek,heute:vDay,protokoll:vLog,auswertung:vStats,plaene:vPlans})[S.view]();
  if(S.view==='auswertung')drawCharts();
  scrollTo(0,y);
}
const kneeHtml=(k,cur)=>`<div class="knee" role="group" aria-label="Knie heute"><span>Knie heute</span>${Object.entries(KN).map(([v,l])=>`<button class="kn ${v} ${cur===v?'on':''}" data-act="knee" data-date="${k}" data-v="${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div>`;
function phaseBanner(k){
  const w=weekNo(k),ph=phaseOf(w);
  if(w===5||w===9)return `<div class="banner new"><h3>Neu diese Woche: Phase ${ph}</h3><p style="margin:4px 0 0">${ph===2?'Beinpresse links und Beinstrecker links jetzt 4 Sätze, Wandsitzen bis 60 Sek., Oberkörper 3 × 8–10 mit mehr Gewicht, Ergometer 25–30 Min.':'Beinpresse 4 × 8–10 schwerer, Einbeinstand frei oder auf Kissen, Oberkörper-Grundübungen 4 × 8, Ergometer 30–40 Min.'} Geänderte Übungen sind grün umrahmt. Nur wechseln, wenn das Knie 2 Wochen ruhig war, sonst die Vorgaben im Plan zurückstellen.</p></div>`;
  if(w===4||w===8||w===12)return `<div class="banner"><b>Leichte Woche (Woche ${w}):</b> an Beintagen 1 Satz weniger pro Übung.</div>`;
  if(w<1)return `<div class="banner"><b>Vor dem Planstart.</b> Woche 1 beginnt am ${fmtY(monday(pd(P().start)))}. Das kannst du unter Pläne ändern.</div>`;
  return '';
}
const phaseLbl=w=>w<1?'Vor dem Start':w>12?`Woche ${w} · Phase 3+`:`Woche ${w} · Phase ${phaseOf(w)}`;

function weekWeight(mon){let v=null;for(let i=0;i<7;i++){const d=S.days[ds(addD(mon,i))];if(d&&d.weight!=null)v=d.weight}return v}
function vWeek(){
  const mon=addD(monday(new Date()),7*S.wo),sun=addD(mon,6),mk=ds(mon),w=weekNo(mk);
  const ks=[...Array(7)].map((_,i)=>ds(addD(mon,i)));
  const kr=ks.filter(k=>effTpl(k).kind==='kraft'),tr=kr.filter(k=>info(k).active).length;
  const ww=weekWeight(mon);
  return `<div class="nav"><button class="nb" data-act="wk" data-d="-1" aria-label="Vorige Woche">‹</button><h1>Woche ${fmt(mon)} bis ${fmtY(sun)}</h1><button class="nb" data-act="wk" data-d="1" aria-label="Nächste Woche">›</button>${S.wo?'<button class="btn" data-act="wk" data-d="0">Diese Woche</button>':''}</div>
  <div class="meta"><span class="pill">KW ${isoW(mon)}</span><span class="pill ph">${phaseLbl(w)}</span><span class="pill">${tr} von ${kr.length} Krafteinheiten</span><label class="pill">Körpergewicht <input id="wkw" data-f="wkw" data-date="${mk}" inputmode="decimal" value="${ww==null?'':String(ww).replace('.',',')}" placeholder="–"> kg</label></div>
  ${phaseBanner(mk)}
  <div class="week">${ks.map(dayCard).join('')}</div>`;
}
function dayCard(k){
  const d=pd(k),f=info(k),dd=f.d,nw=f.items.some(i=>i.nw);
  return `<section class="day k-${f.tpl.kind} ${k===today()?'today':''} ${f.complete?'complete':''} ${nw?'new':''}">
  <button class="dh" data-act="open" data-date="${k}"><b>${WD[wdi(d)]}</b><span>${fmt(d)}</span></button>
  <div class="tn">${esc(f.tpl.name)}${nw?'<span class="tag">Neu</span>':''}</div>
  <div class="prog"><i style="width:${f.pct}%"></i></div><div class="pn">${f.dn} von ${f.n} erledigt</div>
  <ul class="mini">${f.items.map(it=>{const on=!!(dd.done&&dd.done[it.id]);return `<li class="${it.nw?'nw':''}"><button data-act="tog" data-date="${k}" data-id="${esc(it.id)}" class="${on?'on':''}" aria-pressed="${on}"><span class="cb"></span><span>${esc(it.n)}<small>${esc(it.t)}</small></span></button></li>`}).join('')}</ul>
  ${kneeHtml(k,dd.knee)}
  <div class="acts"><button class="btn ${f.complete?'ok':''}" data-act="fin" data-date="${k}">${dd.fin?'Erledigt ✓':'Erledigt'}</button><button class="btn" data-act="move" data-date="${k}">Verschieben</button><button class="btn" data-act="open" data-date="${k}">Öffnen</button></div>
  </section>`;
}

function vDay(){
  const k=S.sel||today(),d=pd(k),f=info(k),dd=f.d,w=weekNo(k);
  const done=dd.done||{};
  const open=f.items.filter(i=>!done[i.id]),fin=f.items.filter(i=>done[i.id]).sort((a,b)=>done[a.id]-done[b.id]);
  let body;
  if(S.edit){
    body=`<div class="card"><h2>Diesen Tag bearbeiten</h2>
    <label class="fl">Plan für ${WD[wdi(d)]}, ${fmt(d)}<select data-f="daytpl" data-date="${k}">${P().templates.map(t=>`<option value="${esc(t.id)}" ${t.id===f.tpl.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
    ${itemEditor('day:'+k,(dd.items||f.tpl.items||[]))}
    <div class="acts"><button class="btn ok" data-act="edit">Fertig</button>${dd.items?`<button class="btn" data-act="day2tpl" data-date="${k}">Änderungen in „${esc(f.tpl.name)}“ übernehmen</button><button class="btn danger" data-act="dayreset" data-date="${k}">Auf Plan zurücksetzen</button>`:''}</div>
    <p><small>Änderungen hier gelten nur für diesen Tag. Mit „übernehmen“ landen sie im Plan für alle folgenden Wochen.</small></p></div>`;
  }else{
    body=`<div class="exl">${open.map(it=>exCard(k,it,dd,false)).join('')||(f.n?'<div class="banner"><b>Alles erledigt.</b> Stark!</div>':'<p class="empty">Für diesen Tag sind keine Übungen geplant.</p>')}</div>
    ${fin.length?`<div class="sep">Erledigt (${fin.length})</div><div class="exl">${fin.map(it=>exCard(k,it,dd,true)).join('')}</div>`:''}`;
  }
  return `<div class="dayview">
  <div class="dhd"><div class="nav"><button class="nb" data-act="day" data-d="-1" aria-label="Voriger Tag">‹</button><button class="nb" data-act="day" data-d="1" aria-label="Nächster Tag">›</button>${k!==today()?'<button class="btn" data-act="day" data-d="0">Heute</button>':''}<span style="flex:1"></span><button class="btn" data-act="edit">${S.edit?'Fertig':'Bearbeiten'}</button></div>
  <div class="big" style="margin-top:12px">${WD[wdi(d)]}</div>
  <p>${fmtY(d)} · KW ${isoW(d)} · ${phaseLbl(w)}</p>
  <p><b>${esc(f.tpl.name)}</b> · ${f.dn} von ${f.n} erledigt</p>
  <div class="prog"><i style="width:${f.pct}%"></i></div></div>
  ${phaseBanner(k)}
  ${dd.knee==='r'?'<div class="banner warn"><b>Knie auf Stopp:</b> Beinarbeit für heute beenden. Bei Schwellung über 2 Tage, Blockieren oder Schmerz in Ruhe Arzt oder Physio fragen.</div>':''}
  ${f.tpl.kind==='kraft'&&!S.edit?'<p><small>Linkes Knie: unter Last nie über 90° beugen · Beinpresse 3 Sek. ablassen · Gelb = leichter machen, Rot = Beinarbeit für heute beenden.</small></p>':''}
  ${body}
  <div class="card" style="margin-top:14px">${kneeHtml(k,dd.knee)}
  <div class="row" style="margin-top:12px"><label class="pill">Körpergewicht <input data-f="dw" data-date="${k}" inputmode="decimal" value="${dd.weight==null?'':String(dd.weight).replace('.',',')}" placeholder="–"> kg</label></div>
  <label class="fl" style="margin-top:12px">Notiz<textarea data-f="note" data-date="${k}" placeholder="Wie lief es?">${esc(dd.note||'')}</textarea></label>
  <div class="acts" style="margin-top:12px"><button class="btn ${dd.fin?'ok':'pri'}" data-act="fin" data-date="${k}">${dd.fin?'Einheit erledigt ✓':'Einheit abschließen'}</button><button class="btn" data-act="move" data-date="${k}">Verschieben</button></div></div>
  </div>`;
}
function exCard(k,it,dd,on){
  const kt=KT[it.k]||KT.check;let sets='';
  if(kt.b){
    const cur=(dd.sets&&dd.sets[it.id]&&dd.sets[it.id].v)||[],last=lastSets(it.n,k),lv=last?last.v:[];
    const nS=Math.max(it.s||1,cur.length);
    sets=`<div class="sets">${[...Array(nS)].map((_,i)=>{const c=cur[i]||[],l=(lv[i]&&(lv[i][0]||lv[i][1]))?lv[i]:([...lv].reverse().find(r=>r&&(r[0]||r[1]))||[]);
      const cell=(j,lab)=>{const has=c[j]!=null&&c[j]!=='';const v=has?c[j]:(l[j]??'');return `<input data-f="set" data-date="${k}" data-id="${esc(it.id)}" data-i="${i}" data-j="${j}" inputmode="decimal" aria-label="Satz ${i+1} ${lab}" value="${esc(v)}" class="${has?'':'pre'}" placeholder="–"><em>${lab}</em>`};
      return `<div class="set"><span>Satz ${i+1}</span>${kt.a?cell(0,kt.a):''}${cell(1,kt.b)}</div>`}).join('')}
      <div class="row"><button class="lnk" data-act="addset" data-date="${k}" data-id="${esc(it.id)}">+ Satz</button>${last?`<small>Vorgeschlagen von ${fmt(pd(last.k))}, einfach überschreiben</small>`:''}</div></div>`;
  }
  return `<article class="ex ${on?'on':''} ${it.nw?'nw':''}"><button class="tick ${on?'on':''}" data-act="tog" data-date="${k}" data-id="${esc(it.id)}" aria-pressed="${on}" aria-label="${esc(it.n)} abhaken"></button>
  <div class="exb"><h3>${esc(it.n)}${it.nw?`<span class="tag">Neu ab Phase ${it.ph}</span>`:''}</h3><p>${esc(it.t)}</p>${sets}</div></article>`;
}

function itemEditor(scope,items){
  return `<div class="ied" data-scope="${esc(scope)}">${items.map((it,i)=>`<div class="ir">
  <input type="text" aria-label="Übung" placeholder="Übung" data-f="it" data-i="${i}" data-p="n" value="${esc(it.n)}">
  <input type="text" aria-label="Vorgabe" placeholder="Vorgabe, z. B. 3 × 10" data-f="it" data-i="${i}" data-p="t" value="${esc(it.t)}">
  <select aria-label="Art" data-f="it" data-i="${i}" data-p="k">${Object.entries(KT).map(([v,o])=>`<option value="${v}" ${it.k===v?'selected':''}>${o.l}</option>`).join('')}</select>
  <input type="number" min="0" max="10" aria-label="Sätze" data-f="it" data-i="${i}" data-p="s" value="${it.s||0}">
  <span class="mv"><button data-act="iup" data-i="${i}" aria-label="Nach oben">↑</button><button data-act="idn" data-i="${i}" aria-label="Nach unten">↓</button><button data-act="idel" data-i="${i}" aria-label="Löschen">✕</button></span>
  <details ${it.p2||it.p3?'':''}><summary>Vorgaben für Phase 2 und 3${it.p2||it.p3?' (gesetzt)':''}</summary>${[2,3].map(p=>{const o=it['p'+p]||{};return `<div class="pg"><b>Phase ${p}</b><input type="text" placeholder="wie vorher" aria-label="Vorgabe Phase ${p}" data-f="it" data-i="${i}" data-p="p${p}t" value="${esc(o.t||'')}"><input type="number" min="0" max="10" placeholder="Sätze" aria-label="Sätze Phase ${p}" data-f="it" data-i="${i}" data-p="p${p}s" value="${o.s??''}"></div>`}).join('')}</details>
  </div>`).join('')}<div><button class="btn" data-act="iadd">+ Übung hinzufügen</button></div></div>`;
}
function scopeItems(scope){
  if(scope.startsWith('tpl:')){const t=mutPlan().templates.find(t=>t.id===scope.slice(4));return [t.items,'plan']}
  const k=scope.slice(4),D=day(k);if(!D.items){D.items=clone(effTpl(k).items||[]);D.tpl=effTplId(k)}return [D.items,'d-'+k];
}

function vLog(){
  const names=new Set();Object.values(S.days).forEach(d=>Object.values(d.sets||{}).forEach(e=>e&&e.n&&names.add(e.n)));
  const ks=Object.keys(S.days).filter(k=>{const f=info(k);return f.active||f.d.weight!=null||f.d.note||f.d.knee}).sort().reverse();
  const flt=S.lex||'';
  const list=ks.filter(k=>!flt||Object.values(S.days[k].sets||{}).some(e=>e&&e.n===flt));
  return `<h1>Protokoll</h1><div class="meta"><label class="fl">Übung filtern<select data-f="lex"><option value="">Alle Tage</option>${[...names].sort().map(n=>`<option ${n===flt?'selected':''}>${esc(n)}</option>`).join('')}</select></label></div>
  ${list.length?list.slice(0,S.plim).map(k=>{const f=info(k),d=f.d,ss=d.sets||{};
    const rows=Object.entries(ss).filter(([,e])=>e&&e.v&&e.v.some(r=>r&&(r[0]||r[1]))&&(!flt||e.n===flt)).map(([,e])=>`<tr><td>${esc(e.n)}</td><td>${e.v.map(r=>esc(setTxt(e.k,r))).filter(Boolean).join(' · ')}</td></tr>`).join('');
    return `<div class="card"><div class="row" style="justify-content:space-between"><button class="dh" style="width:auto" data-act="open" data-date="${k}"><b>${WD[wdi(pd(k))]}, ${fmtY(pd(k))}</b></button><span>${f.complete?'<span class="tag" style="background:var(--g);color:#fff">Erledigt</span>':''}${d.knee?`<span class="tag" style="background:var(--${d.knee==='g'?'g':d.knee==='m'?'y':'r'});color:${d.knee==='m'?'#10132b':'#fff'}">Knie ${KN[d.knee]}</span>`:''}</span></div>
    <p style="margin:2px 0 8px">${esc(f.tpl.name)} · ${f.dn} von ${f.n} Übungen${d.weight!=null?` · ${String(d.weight).replace('.',',')} kg Körpergewicht`:''}</p>
    ${rows?`<table class="lg"><tbody>${rows}</tbody></table>`:''}${d.note?`<p><small>Notiz:</small> ${esc(d.note)}</p>`:''}</div>`}).join('')+(list.length>S.plim?'<button class="btn" data-act="more">Ältere Tage zeigen</button>':''):'<p class="empty">Noch keine Einträge. Hake in der Tagesansicht Übungen ab oder trage Sätze ein, dann erscheinen sie hier.</p>'}`;
}

function rangeOf(){
  const n=new Date(),o=S.ro;let a,b,l;
  if(S.range==='m'){a=new Date(n.getFullYear(),n.getMonth()+o,1);b=new Date(a.getFullYear(),a.getMonth()+1,0);l=`${MON[a.getMonth()]} ${a.getFullYear()}`}
  else if(S.range==='q'){const q0=Math.floor(n.getMonth()/3)+o;a=new Date(n.getFullYear(),q0*3,1);b=new Date(a.getFullYear(),a.getMonth()+3,0);l=`${Math.floor(a.getMonth()/3)+1}. Quartal ${a.getFullYear()}`}
  else{a=new Date(n.getFullYear()+o,0,1);b=new Date(a.getFullYear(),11,31);l=String(a.getFullYear())}
  return {a,b,l,ak:ds(a),bk:ds(b)};
}
function vStats(){
  const R=rangeOf(),ks=[];for(let d=R.a;d<=R.b;d=addD(d,1))ks.push(ds(d));
  let kraft=0,mobi=0,ex=0,kn={g:0,m:0,r:0};const wts=[];
  ks.forEach(k=>{const f=info(k);if(f.active){if(f.tpl.kind==='kraft')kraft++;else if(f.tpl.kind==='mobi')mobi++}ex+=f.dn;if(f.d.knee)kn[f.d.knee]++;if(f.d.weight!=null)wts.push({x:pd(k),y:f.d.weight})});
  const weeks=[];for(let m=monday(R.a);m<=R.b;m=addD(m,7)){let c=0,pl=0;for(let i=0;i<7;i++){const k=ds(addD(m,i));if(k<R.ak||k>R.bk)continue;const f=info(k);if(f.tpl.kind==='kraft'){pl++;if(f.active)c++}}weeks.push({w:isoW(m),c,pl})}
  const mx=Math.max(1,...weeks.map(w=>Math.max(w.c,w.pl)));
  const allW=Object.keys(S.days).sort().filter(k=>S.days[k].weight!=null);
  const wNow=allW.length?S.days[allW[allW.length-1]].weight:null;
  const dW=wts.length>1?wts[wts.length-1].y-wts[0].y:null;
  const names=new Set();Object.values(S.days).forEach(d=>Object.values(d.sets||{}).forEach(e=>e&&e.n&&(e.k==='kg'||e.k==='ergo'||e.k==='sec'||e.k==='reps')&&names.add(e.n)));
  if(!names.has(S.ex)&&names.size)S.ex=[...names][0];
  const knT=kn.g+kn.m+kn.r;
  const fN=v=>v==null?'–':String(Math.round(v*10)/10).replace('.',',');
  return `<div class="nav"><div class="seg" role="group" aria-label="Zeitraum">${[['m','Monat'],['q','Quartal'],['y','Jahr']].map(([v,l])=>`<button data-act="rng" data-v="${v}" class="${S.range===v?'on':''}">${l}</button>`).join('')}</div>
  <button class="nb" data-act="ro" data-d="-1" aria-label="Früher">‹</button><button class="nb" data-act="ro" data-d="1" aria-label="Später">›</button></div>
  <h1 style="margin-top:14px">${kraft} ${kraft===1?'Krafteinheit':'Krafteinheiten'} im ${S.range==='y'?'Jahr ':''}${esc(R.l)}</h1>
  <div class="figs"><div class="fig hi"><b>${kraft}</b><span>Krafteinheiten</span></div><div class="fig"><b>${mobi}</b><span>Mobilität und Fußball</span></div><div class="fig"><b>${ex}</b><span>Übungen erledigt</span></div><div class="fig"><b>${fN(wNow)}</b><span>kg aktuell${dW!=null?` · ${dW>0?'+':''}${fN(dW)} kg im Zeitraum`:''}</span></div></div>
  <div class="card"><h2>Krafteinheiten pro Woche</h2><small>Dunkel = gemacht, hell = geplant</small>
  <div class="bars">${weeks.map(w=>`<div class="bc"><div class="bt" style="height:${w.pl/mx*100}%;${w.pl?'':'background:none'}"><b>${w.c||''}</b><div class="bv" style="height:${w.pl?w.c/Math.max(w.pl,w.c)*100:0}%"></div></div><span>KW ${w.w}</span></div>`).join('')}</div></div>
  <div class="card"><h2>Körpergewicht</h2>${wts.length?`<svg class="lc" data-c="w"></svg>`:'<p class="empty">Noch kein Gewicht in diesem Zeitraum. Trag es in der Wochen- oder Tagesansicht ein.</p>'}</div>
  <div class="card"><h2>Kraftsteigerung</h2>${names.size?`<label class="fl">Übung<select data-f="sex">${[...names].sort().map(n=>`<option ${n===S.ex?'selected':''}>${esc(n)}</option>`).join('')}</select></label><svg class="lc" data-c="x"></svg><small>Höchster Wert pro Tag (kg, bei Sekunden oder Wiederholungen die höchste Zahl)</small>`:'<p class="empty">Sobald du Sätze einträgst, siehst du hier den Verlauf.</p>'}</div>
  <div class="card"><h2>Knie-Ampel</h2>${knT?[['g','gut','var(--g)'],['m','mäßig','var(--y)'],['r','Stopp','var(--r)']].map(([v,l,c])=>`<div class="kb"><span>${l}</span><i style="width:${kn[v]/knT*100}%;background:${c}"></i><b>${kn[v]}</b></div>`).join(''):'<p class="empty">Noch keine Knie-Einträge in diesem Zeitraum.</p>'}</div>`;
}
let chartData={};
function drawCharts(){
  const R=rangeOf();
  const w=[];const x=[];
  Object.keys(S.days).sort().forEach(k=>{if(k<R.ak||k>R.bk)return;const d=S.days[k];if(d.weight!=null)w.push({x:pd(k),y:d.weight});
    Object.values(d.sets||{}).forEach(e=>{if(!e||e.n!==S.ex)return;const j=(e.k==='kg'||e.k==='ergo')?(e.k==='ergo'?1:0):1;const vals=(e.v||[]).map(r=>num(r&&r[j])).filter(v=>v!=null);if(vals.length)x.push({x:pd(k),y:Math.max(...vals)})})});
  chartData={w:{p:w,u:'kg'},x:{p:x,u:''},a:R.a,b:R.b};
  document.querySelectorAll('svg.lc').forEach(s=>{ro.observe(s);drawLine(s)});
}
function drawLine(svg){
  const c=chartData[svg.dataset.c];if(!c)return;const p=c.p,W=svg.clientWidth||600,H=220,L=44,Rt=14,Tp=14,B=28;
  if(!p.length){svg.innerHTML=`<text x="${L}" y="${H/2}">Noch keine Werte in diesem Zeitraum</text>`;return}
  const t0=+chartData.a,t1=+chartData.b+864e5;let y0=Math.min(...p.map(v=>v.y)),y1=Math.max(...p.map(v=>v.y));
  const pdg=Math.max(1,(y1-y0)*.15);y0-=pdg;y1+=pdg;
  const X=t=>L+(t-t0)/(t1-t0)*(W-L-Rt),Y=v=>Tp+(1-(v-y0)/(y1-y0))*(H-Tp-B);
  const tk=[y0+pdg,(y0+y1)/2,y1-pdg].map(v=>Math.round(v*10)/10);
  const d=p.map((v,i)=>(i?'L':'M')+X(+v.x).toFixed(1)+','+Y(v.y).toFixed(1)).join('');
  const xl=[chartData.a,new Date((t0+t1)/2),chartData.b];
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=tk.map(v=>`<line x1="${L}" x2="${W-Rt}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${String(v).replace('.',',')}</text>`).join('')
   +xl.map((t,i)=>`<text x="${X(+t)}" y="${H-8}" text-anchor="${i===0?'start':i===2?'end':'middle'}">${fmt(t)}</text>`).join('')
   +`<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
   +p.map(v=>`<circle cx="${X(+v.x)}" cy="${Y(v.y)}" r="4.5" fill="var(--card)" stroke="var(--blue)" stroke-width="2.5"><title>${fmtY(v.x)}: ${String(v.y).replace('.',',')} ${c.u}</title></circle>`).join('')
   +`<text x="${X(+p[p.length-1].x)}" y="${Math.max(12,Y(p[p.length-1].y)-10)}" text-anchor="end" style="font-weight:700;fill:var(--ink)">${String(p[p.length-1].y).replace('.',',')} ${c.u}</text>`;
}
const ro=new ResizeObserver(es=>es.forEach(e=>drawLine(e.target)));

function vPlans(){
  const pl=P(),ts=pl.templates;if(!ts.find(t=>t.id===S.tsel))S.tsel=(ts[0]||{}).id;const t=ts.find(t=>t.id===S.tsel);
  const tOpts=sel=>ts.map(t=>`<option value="${esc(t.id)}" ${t.id===sel?'selected':''}>${esc(t.name)}</option>`).join('');
  return `<h1>Pläne</h1><p><small>Hier änderst du deine Standardwoche und die Trainingspläne. Einzelne Tage bearbeitest du direkt in der Tagesansicht.</small></p>
  <div class="card"><h2>Standardwoche</h2><div class="wkgrid">${WD.map((w,i)=>`<label>${w}<select data-f="wkday" data-i="${i}">${tOpts(pl.week[i])}</select></label>`).join('')}</div></div>
  <div class="card"><h2>Trainingspläne</h2><div class="chips">${ts.map(x=>`<button class="btn ${x.id===S.tsel?'on':''}" data-act="tsel" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="btn" data-act="tnew">+ Neuer Plan</button></div>
  ${t?`<div class="wkgrid"><label>Name<input type="text" data-f="tname" value="${esc(t.name)}"></label><label>Art<select data-f="tkind">${Object.entries(KIND).map(([v,l])=>`<option value="${v}" ${t.kind===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
  ${itemEditor('tpl:'+t.id,t.items)}
  <div class="acts"><button class="btn" data-act="tdup">Duplizieren</button><button class="btn danger" data-act="tdel">Plan löschen</button></div>`:''}</div>
  <div class="card"><h2>Planstart und Phasen</h2><label class="fl">Woche 1 beginnt in der Woche vom<input type="date" data-f="start" value="${esc(pl.start)}"></label>
  <p>Die App wechselt selbst: Phase 1 in Woche 1 bis 4, Phase 2 in Woche 5 bis 8, Phase 3 ab Woche 9. In der ersten Woche einer neuen Phase sind die geänderten Übungen grün umrahmt. Die Vorgaben je Phase stellst du pro Übung unter „Vorgaben für Phase 2 und 3“ ein.</p></div>
  <div class="card"><h2>Daten</h2><p>${`Deine Daten liegen in deiner eigenen Supabase-Datenbank und sind auf iPhone und iPad gleich. Angemeldet als <b>${esc(S.email)}</b>. Ohne Netz speichert die App erst auf dem Gerät und gleicht später ab.`}</p>
  <div class="acts"><button class="btn" data-act="export">Als Datei sichern</button><label class="btn">Aus Datei laden<input type="file" accept="application/json,.json" data-f="import" hidden></label><button class="btn" data-act="logout">Abmelden</button></div></div>`;
}

/* Dialoge */
function sheet(h){$('#shc').innerHTML=h;$('#sheet').hidden=false;const b=$('#shc button');b&&b.focus()}
function closeSheet(){$('#sheet').hidden=true;$('#shc').innerHTML=''}
let askCb=null;
function ask(msg,ok){return new Promise(r=>{askCb=r;sheet(`<h2>${esc(msg)}</h2><div class="acts"><button class="btn danger" data-act="askok">${esc(ok)}</button><button class="btn" data-act="askno">Abbrechen</button></div>`)})}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'){closeSheet();if(askCb){askCb(false);askCb=null}}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden){closeSheet();if(askCb){askCb(false);askCb=null}}});
function moveSheet(k){
  const mon=monday(pd(k)),opts=[];for(let i=0;i<14;i++){const o=ds(addD(mon,i));if(o!==k)opts.push(o)}
  sheet(`<h2>${WD[wdi(pd(k))]}, ${fmt(pd(k))} verschieben</h2><p><small>Die Einheit tauscht den Platz mit dem gewählten Tag, inklusive Häkchen und Einträgen.</small></p>
  <div class="opts">${opts.map(o=>`<button class="btn" data-act="swap" data-a="${k}" data-b="${o}"><span><b>${WD[wdi(pd(o))]}, ${fmt(pd(o))}</b><small>${esc(effTpl(o).name)}</small></span></button>`).join('')}</div>
  <h3 style="margin-top:16px">Oder anderen Plan für diesen Tag</h3><div class="opts">${P().templates.map(t=>`<button class="btn" data-act="settpl" data-a="${k}" data-id="${esc(t.id)}">${esc(t.name)}</button>`).join('')}</div>
  <div class="acts" style="margin-top:14px"><button class="btn" data-act="close">Schließen</button></div>`);
}
const MV=['tpl','items','done','sets','knee','fin','note'];
function swap(a,b){
  const A=day(a),B=day(b),ta=effTplId(a),tb=effTplId(b);
  for(const f of MV){const x=A[f];A[f]=B[f];B[f]=x;if(A[f]===undefined)delete A[f];if(B[f]===undefined)delete B[f]}
  A.tpl=tb;B.tpl=ta;saveDay(a);saveDay(b);
}

/* Klicks */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,k=b.dataset.date;
  if(a==='tog'){const D=day(k);D.done=D.done||{};const id=b.dataset.id;
    if(D.done[id])delete D.done[id];else{D.done[id]=Date.now();commitPre(k,id)}saveDay(k);render();return}
  if(a==='fin'){const D=day(k);D.fin=!D.fin;if(!D.fin)delete D.fin;saveDay(k);render();return}
  if(a==='knee'){const D=day(k);if(D.knee===b.dataset.v)delete D.knee;else D.knee=b.dataset.v;saveDay(k);render();return}
  if(a==='wk'){const d=+b.dataset.d;S.wo=d?S.wo+d:0;render();return}
  if(a==='day'){const d=+b.dataset.d;S.sel=d?ds(addD(pd(S.sel||today()),d)):null;render();return}
  if(a==='open'){S.sel=k===today()?null:k;S.edit=false;location.hash='heute';return}
  if(a==='edit'){S.edit=!S.edit;render();return}
  if(a==='move'){moveSheet(k);return}
  if(a==='swap'){swap(b.dataset.a,b.dataset.b);closeSheet();render();return}
  if(a==='settpl'){const D=day(b.dataset.a);D.tpl=b.dataset.id;delete D.items;saveDay(b.dataset.a);closeSheet();render();return}
  if(a==='close'){closeSheet();return}
  if(a==='askok'||a==='askno'){closeSheet();if(askCb){askCb(a==='askok');askCb=null}return}
  if(a==='addset'){const D=day(k),id=b.dataset.id,it=effItems(k).find(i=>i.id===id);D.sets=D.sets||{};const e2=D.sets[id]||(D.sets[id]={n:it.n,k:it.k,v:[]});
    const n=Math.max(it.s||1,e2.v.length);while(e2.v.length<n)e2.v.push(['','']);e2.v.push(['','']);saveDay(k);render();return}
  if(a==='more'){S.plim+=30;render();return}
  if(a==='rng'){S.range=b.dataset.v;S.ro=0;render();return}
  if(a==='ro'){S.ro+=+b.dataset.d;render();return}
  if(a==='day2tpl'){const D=day(k),t=mutPlan().templates.find(t=>t.id===effTplId(k));if(!t)return;
    if(!await ask(`Änderungen in den Plan „${t.name}“ übernehmen? Das gilt dann für alle Tage mit diesem Plan.`,'Übernehmen'))return;
    t.items=clone(D.items);delete D.items;save('plan');saveDay(k);render();return}
  if(a==='dayreset'){if(!await ask('Diesen Tag auf den Plan zurücksetzen? Deine Änderungen an den Übungen für diesen Tag gehen verloren.','Zurücksetzen'))return;
    const D=day(k);delete D.items;saveDay(k);render();return}
  const ied=b.closest('[data-scope]');
  if(ied&&/^i(up|dn|del|add)$/.test(a)){const [arr,key]=scopeItems(ied.dataset.scope),i=+b.dataset.i;
    if(a==='iadd')arr.push({id:rid(),n:'Neue Übung',t:'3 × 10',k:'kg',s:3});
    if(a==='idel'){if(!await ask(`„${arr[i].n}“ entfernen?`,'Entfernen'))return;arr.splice(i,1)}
    if(a==='iup'&&i>0)arr.splice(i-1,0,arr.splice(i,1)[0]);
    if(a==='idn'&&i<arr.length-1)arr.splice(i+1,0,arr.splice(i,1)[0]);
    save(key);render();if(a==='iadd'){const ins=document.querySelectorAll(`[data-scope="${CSS.escape(ied.dataset.scope)}"] input[data-p="n"]`);const l=ins[ins.length-1];l&&(l.focus(),l.select())}return}
  if(a==='tsel'){S.tsel=b.dataset.id;render();return}
  if(a==='tnew'){const p=mutPlan(),id=rid();p.templates.push({id,name:'Neuer Plan',kind:'kraft',items:[{id:rid(),n:'Aufwärmen',t:'Ergo 6–8 Min.',k:'check',s:0}]});S.tsel=id;save('plan');render();return}
  if(a==='tdup'){const p=mutPlan(),t=p.templates.find(t=>t.id===S.tsel),id=rid();const c=clone(t);c.id=id;c.name=t.name+' (Kopie)';c.items.forEach(i=>i.id=rid());p.templates.push(c);S.tsel=id;save('plan');render();return}
  if(a==='tdel'){const p=mutPlan();if(p.templates.length<2)return;const t=p.templates.find(t=>t.id===S.tsel);
    if(!await ask(`Plan „${t.name}“ löschen?`,'Löschen'))return;p.templates=p.templates.filter(x=>x!==t);const fb=(p.templates.find(x=>x.kind==='rest')||p.templates[0]).id;
    p.week=p.week.map(w=>w===t.id?fb:w);save('plan');render();return}
  if(a==='export'){doExport();return}
});
function commitPre(k,id){
  const it=effItems(k).find(i=>i.id===id);if(!it||!KT[it.k]||!KT[it.k].b)return;
  const card=[...document.querySelectorAll(`input[data-f="set"][data-date="${k}"]`)].filter(x=>x.dataset.id===id);if(!card.length)return;
  const D=day(k);D.sets=D.sets||{};const e=D.sets[id]||(D.sets[id]={n:it.n,k:it.k,v:[]});
  card.forEach(x=>{const i=+x.dataset.i,j=+x.dataset.j;while(e.v.length<=i)e.v.push(['','']);if(e.v[i][j]===''||e.v[i][j]==null)e.v[i][j]=x.value.trim()});
}

/* Eingaben */
document.addEventListener('input',e=>{
  const x=e.target,f=x.dataset.f,k=x.dataset.date;if(!f)return;
  if(f==='set'){const D=day(k),id=x.dataset.id,it=effItems(k).find(i=>i.id===id);if(!it)return;D.sets=D.sets||{};
    const en=D.sets[id]||(D.sets[id]={n:it.n,k:it.k,v:[]});en.n=it.n;en.k=it.k;const i=+x.dataset.i,j=+x.dataset.j;
    while(en.v.length<=i)en.v.push(['','']);en.v[i][j]=x.value.trim();
    /* übrige vorgeschlagene Werte dieses Satzes mit übernehmen */
    document.querySelectorAll(`input[data-f="set"][data-date="${k}"][data-i="${i}"]`).forEach(y=>{if(y.dataset.id===id&&y!==x&&(en.v[i][+y.dataset.j]===''||en.v[i][+y.dataset.j]==null)&&y.value){en.v[i][+y.dataset.j]=y.value.trim();y.classList.remove('pre')}});
    x.classList.remove('pre');saveDay(k);return}
  if(f==='note'){const D=day(k);D.note=x.value;if(!D.note)delete D.note;saveDay(k);return}
  if(f==='dw'||f==='wkw'){let t=k;if(f==='wkw'){const mon=pd(k),td=today();t=(td>=k&&td<=ds(addD(mon,6)))?td:k;
      for(let i=0;i<7;i++){const o=ds(addD(mon,i));if(o!==t&&S.days[o]&&S.days[o].weight!=null){delete S.days[o].weight;saveDay(o)}}}
    const D=day(t),v=num(x.value);if(v==null)delete D.weight;else D.weight=v;saveDay(t);return}
  if(f==='it'){const ied=x.closest('[data-scope]');const [arr,key]=scopeItems(ied.dataset.scope),it=arr[+x.dataset.i],p=x.dataset.p;if(!it)return;
    if(p==='s')it.s=Math.max(0,Math.min(10,parseInt(x.value)||0));
    else if(/^p[23][ts]$/.test(p)){const pk=p.slice(0,2),o=it[pk]||{};if(p[2]==='t'){if(x.value.trim())o.t=x.value;else delete o.t}else{const n=parseInt(x.value);if(isFinite(n))o.s=n;else delete o.s}if(Object.keys(o).length)it[pk]=o;else delete it[pk]}
    else it[p]=x.value;
    save(key);return}
  if(f==='tname'){const t=mutPlan().templates.find(t=>t.id===S.tsel);t.name=x.value;save('plan');return}
});
document.addEventListener('change',async e=>{
  const x=e.target,f=x.dataset.f,k=x.dataset.date;if(!f)return;
  if(f==='daytpl'){const D=day(k);D.tpl=x.value;delete D.items;saveDay(k);render();return}
  if(f==='wkday'){mutPlan().week[+x.dataset.i]=x.value;save('plan');render();return}
  if(f==='tkind'){mutPlan().templates.find(t=>t.id===S.tsel).kind=x.value;save('plan');return}
  if(f==='start'){if(x.value){mutPlan().start=x.value;save('plan');render()}return}
  if(f==='lex'){S.lex=x.value;render();return}
  if(f==='sex'){S.ex=x.value;drawCharts();return}
  if(f==='tname'){render();return}
  if(f==='it'&&x.dataset.p==='k'){render();return}
  if(f==='import'){const file=x.files&&x.files[0];x.value='';if(file)doImport(file);return}
});

async function doExport(){
  const data=JSON.stringify({app:'trainingsplan',v:1,exportiert:new Date().toISOString(),plan:P(),days:S.days},null,1);
  const name=`training-${today()}.json`,blob=new Blob([data],{type:'application/json'});
  try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});status('Datei gesichert');return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);status('Datei gesichert');
}
async function doImport(file){
  let o;try{o=JSON.parse(await file.text())}catch(e){status('Datei konnte nicht gelesen werden');return}
  if(!o||!o.plan||!Array.isArray(o.plan.templates)||typeof o.days!=='object'){status('Das ist keine Trainingsdatei');return}
  if(!await ask('Alle Daten durch den Inhalt der Datei ersetzen?','Ersetzen'))return;
  const old=Object.keys(S.days);S.plan=clone(o.plan);S.days={};
  for(const [k,v] of Object.entries(o.days))if(/^\d{4}-\d\d-\d\d$/.test(k)&&v&&typeof v==='object')S.days[k]={...clone(v),date:k};
  pending.add('plan');Object.keys(S.days).forEach(k=>pending.add('d-'+k));cacheLocal();render();status('Lädt Datei …');
  try{await write('plan',S.plan);pending.delete('plan');
    for(const k of Object.keys(S.days)){await write('d-'+k,S.days[k]);pending.delete('d-'+k)}
    for(const k of old)if(!S.days[k]){const {error}=await sb.from('entries').delete().eq('id','d-'+k);if(error)throw error}
    cacheLocal();status('Datei geladen')}catch(e){cacheLocal();status('Laden unvollständig, neuer Versuch folgt')}
}

/* Einrichtung und Anmeldung */
function cfg(){const c=window.TP_CONFIG||{};if(c.url&&c.key&&/^https:\/\//.test(c.url))return c;try{return JSON.parse(localStorage.getItem('tp-config')||'null')}catch(e){return null}}
function gate(h){document.body.classList.remove('wait');status('');$('#tabs').hidden=true;$('#main').innerHTML=`<div class="dayview"><div class="card" style="margin-top:12px">${h}</div></div>`;const i=$('#main input');i&&i.focus()}
function setupScreen(msg){const c=cfg()||{};gate(`<h1>Einrichtung</h1><p>Trag hier einmal die Daten deines Supabase-Projekts ein. Du findest sie in Supabase unter <b>Project Settings → API Keys</b> und <b>Data API</b>.</p>${msg?`<p class="warnt">${esc(msg)}</p>`:''}
  <form id="cf" class="fl" style="gap:12px"><label class="fl">Projekt-URL<input type="text" id="cu" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://xxxx.supabase.co" value="${esc(c.url||'')}" required></label>
  <label class="fl">Publishable Key (oder anon key)<input type="text" id="ck" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sb_publishable_…" value="${esc(c.key||'')}" required></label>
  <button class="btn pri" type="submit">Speichern</button></form>`)}
function loginScreen(msg,info){gate(`<h1>Anmelden</h1><p>Mit deinem Konto sind deine Daten auf iPhone und iPad gleich.</p>${msg?`<p class="warnt">${esc(msg)}</p>`:''}${info?`<p class="okt">${esc(info)}</p>`:''}
  <form id="lf" class="fl" style="gap:12px"><label class="fl">E-Mail<input type="email" id="le" autocomplete="username" autocapitalize="off" required></label>
  <label class="fl">Passwort<input type="password" id="lp" autocomplete="current-password" minlength="6" required></label>
  <div class="acts"><button class="btn pri" type="submit" data-m="in">Anmelden</button><button class="btn" type="submit" data-m="up">Neues Konto anlegen</button></div>
  <div class="acts"><button class="lnk" type="button" data-act="forgot">Passwort vergessen</button><button class="lnk" type="button" data-act="setup">Verbindung ändern</button></div></form>`)}
function newPwScreen(msg){gate(`<h1>Neues Passwort</h1>${msg?`<p class="warnt">${esc(msg)}</p>`:''}<form id="pf" class="fl" style="gap:12px"><label class="fl">Neues Passwort<input type="password" id="np" autocomplete="new-password" minlength="6" required></label><button class="btn pri" type="submit">Speichern</button></form>`)}
const deErr=e=>{const m=(e&&e.message)||'';if(/Invalid login/i.test(m))return 'E-Mail oder Passwort stimmt nicht.';if(/not confirmed/i.test(m))return 'Bitte bestätige zuerst den Link in deiner E-Mail.';if(/already registered/i.test(m))return 'Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.';if(/Signups not allowed/i.test(m))return 'Neue Konten sind in deinem Supabase-Projekt abgeschaltet.';if(/fetch|network/i.test(m))return 'Keine Verbindung zur Datenbank. Stimmt die Projekt-URL?';return m||'Das hat nicht geklappt.'};
document.addEventListener('submit',async e=>{
  const f=e.target;e.preventDefault();
  if(f.id==='cf'){const url=$('#cu').value.trim().replace(/\/(rest|auth)\/v1\/?$/,'').replace(/\/+$/,''),key=$('#ck').value.trim();if(!/^https:\/\/.+/.test(url)){setupScreen('Die Projekt-URL beginnt mit https://');return}
    try{localStorage.setItem('tp-config',JSON.stringify({url,key}))}catch(x){}location.reload();return}
  if(f.id==='lf'){const mode=(e.submitter&&e.submitter.dataset.m)||'in',email=$('#le').value.trim(),password=$('#lp').value;
    f.querySelectorAll('button').forEach(b=>b.disabled=true);
    const r=mode==='up'?await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}}):await sb.auth.signInWithPassword({email,password});
    if(r.error){loginScreen(deErr(r.error));return}
    if(!r.data.session){loginScreen('','Fast fertig: Wir haben dir eine E-Mail geschickt. Tippe auf den Link darin und melde dich dann hier an.');return}
    boot(r.data.session.user);return}
  if(f.id==='pf'){const {error}=await sb.auth.updateUser({password:$('#np').value});if(error){newPwScreen(deErr(error));return}
    const {data}=await sb.auth.getSession();data.session?boot(data.session.user):loginScreen('','Passwort geändert. Bitte anmelden.')}
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='setup'){setupScreen()}
  if(a==='forgot'){const email=($('#le')||{}).value;if(!email){loginScreen('Trag zuerst deine E-Mail ein.');return}
    const {error}=await sb.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+location.pathname});loginScreen(error?deErr(error):'',error?'':'Wir haben dir einen Link zum Zurücksetzen geschickt.')}
  if(a==='logout'){if(!await ask('Abmelden? Deine Daten bleiben in der Datenbank.','Abmelden'))return;try{localStorage.removeItem(LK());localStorage.removeItem(PK())}catch(x){}await sb.auth.signOut();location.reload()}
});

addEventListener('hashchange',()=>{if(!uid)return;route();S.edit=false;render();scrollTo(0,0)});
let booted=false;
function boot(user){
  if(booted)return;booted=true;uid=user.id;S.email=user.email||'';$('#tabs').hidden=false;
  try{const o=JSON.parse(localStorage.getItem(LK())||'null');if(o){S.plan=o.plan||null;S.days=o.days||{}}pending=new Set(JSON.parse(localStorage.getItem(PK())||'[]'))}catch(e){}
  route();document.body.classList.remove('wait');render();status(navigator.onLine?'Lädt …':'Offline');
  pull().then(flushAll);
  addEventListener('online',()=>{flushAll();pull()});
  addEventListener('offline',()=>status('Offline, wird später gespeichert'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){flushAll();pull()}});
  setInterval(()=>{if(!document.hidden){flushAll();pull()}},60000);
}
(async()=>{
  route();
  const c=cfg();
  if(!window.supabase){gate('<h1>Laden fehlgeschlagen</h1><p>Die Datenbank-Bibliothek fehlt. Bitte Seite neu laden.</p>');return}
  if(!c){setupScreen();return}
  try{sb=supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){setupScreen('Projekt-URL oder Schlüssel stimmen nicht.');return}
  sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY')setTimeout(()=>newPwScreen(),0)});
  let session=null;try{session=(await sb.auth.getSession()).data.session}catch(e){}
  if(location.hash.includes('type=recovery'))return;
  if(session)boot(session.user);else loginScreen();
})();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

}
