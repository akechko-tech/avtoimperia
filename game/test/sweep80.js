// 0.80, раздел 2 и 8.37 (п. 5): обход всех разделов с живыми соперниками.
// На каждом сохранении автора и каждом сценарии: все вкладки (с авиацией — и авиационные), все пункты быстрого перехода,
// «Рынок» для своей страны, «Мира» и каждой страны в выборе. Потом — месяцы хода, и на каждом то же самое.
//   node game/test/sweep80.js                 — все сохранения и сценарии, MONTHS месяцев вперёд (по умолчанию 3)
//   ONLY=ford-1957-06 MONTHS=24 node …        — одно сохранение, два года
//   PACKS=saves|scen                            — только сохранения или только сценарии
// Ошибкой считается и брошенное исключение, и ошибка, проглоченная кодом игры (console.warn с объектом Error).
const path=require('path'),fs=require('fs'),S=require('./saves.js');
const E=process.env,MONTHS=E.MONTHS===undefined?3:+E.MONTHS,ONLY=(E.ONLY||'').split(',').filter(Boolean),SRC=E.PACKS||'';
const packs=[];
if(SRC!=='scen')for(const n of S.list())packs.push({id:n,kind:'сохранение',get:()=>S.read(n)});
if(SRC!=='saves'){const dir=path.join(__dirname,'../../docs/scen');
  if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const id=f.slice(0,-3);
    packs.push({id:'scen-'+id,kind:'сценарий',get:()=>{const w={};new Function('window',fs.readFileSync(path.join(dir,f),'utf8'))(w);return w.SCEN_DATA[id];}});}}
global.__PACKS=packs.filter(p=>!ONLY.length||ONLY.some(o=>p.id.includes(o)));global.__MONTHS=MONTHS;global.__VERB=!!E.VERB;
require('./harness.js')(`{
  BOTS_OFF=false;START1895=false;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const errs=[];let where='';
  const note=(kind,e)=>{const msg=(e&&e.message)||String(e),st=((e&&e.stack)||'').split('\\n').slice(1,5).map(x=>x.trim().replace(/^at /,'').replace(/ \\(eval at .*$/,'')).join(' ← ');
    const key=kind+'|'+msg+'|'+st;let r=errs.find(x=>x.key===key);if(!r){r={key,kind,msg,st,n:0,first:where,packs:new Set()};errs.push(r);}r.n++;r.packs.add(where.split(' ')[0]);};
  const warn0=console.warn;console.warn=function(){for(const a of arguments)if(a instanceof Error){note('проглочено',a);return;}};
  const open=(what,fn)=>{const w0=where;where=w0+' · '+what;try{fn();}catch(e){note('упало',e);}where=w0;};
  function sweep(s){
    const tabs=typeof airOnly==='function'&&airOnly(s)?['plant','models','market','race','log']:['plant','models','market','race','log'];
    const lines=typeof airSwitchOn==='function'&&airSwitchOn(s)?['car','air']:[null];
    for(const L of lines){if(L)uiLine=L;for(const t of tabs)open('вкладка '+t+(L?'/'+L:''),()=>{tab=t;render();});}
    if(lines.length>1)uiLine='car';
    if(s.mode==='racer')return;
    for(const [t,,list] of JUMP60)for(const [k,nm,mk] of list)open('переход «'+nm+'»',()=>{jumpTo(s,t,k,mk);});
    const cs=['world',s.country,...Object.keys(COUNTRIES).filter(c=>c!==s.country)];
    for(const c of cs)open('рынок '+c,()=>{mk9Set(s,c);tab='market';render();});
    mk9Set(s,s.country);
    // подразделы вкладок (30e-sub51.js), если есть
    if(typeof SUBS!=='undefined')for(const t in SUBS)for(const sub of (SUBS[t]||[]))open('подраздел '+t+'/'+(sub.id||sub[0]),()=>{subSet(s,t,sub.id||sub[0]);tab=t;render();});
    for(const m of (s.models||[]))open('карточка модели «'+m.name+'»',()=>{if(typeof modelSheetHTML==='function')modelSheetHTML(m,s);});
    tab='plant';
  }
  function month(s){let g=0;
    while(s.pending&&s.pending.length&&g++<40){const P=s.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>x==='rescueYes'),K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];
      let moved=false;for(const k of C){if(!k)continue;try{resolve(k);}catch(e){note('упало',e);}if(s.pending[0]!==P){moved=true;break;}}
      if(!moved){try{s.pending.shift();}catch(_){}}}
    if(!s.over)step();}
  // ход может не начаться с первого раза: отказ от просроченного предложения сам даёт событие (13-turn.js) — решаем его и идём снова
  function advance(s){const t0=mi(s);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++)month(G);return mi(G)!==t0;}
  let total=0;const rows=[],quiet=[];ERRLOG.mute=1;
  // журнал ошибок самой игры: громкие записи — ошибки обхода; проглоченные — отдельным списком на разбор
  const drain=id=>{for(const r of ERRLOG.list){const key='журнал|'+r.msg+'|'+r.st;let x=errs.find(q=>q.key===key);if(!x){x={key,kind:'журнал игры',msg:r.msg+' — '+r.where,st:r.st,n:0,first:id+' '+(r.d||''),packs:new Set()};errs.push(x);}x.n+=r.n||1;x.packs.add(id);}
    for(const q of ERRLOG.quiet){let x=quiet.find(z=>z.key===q.key);if(!x){x={key:q.key,msg:q.msg,st:q.st,n:0,packs:new Set()};quiet.push(x);}x.n+=q.n;x.packs.add(id);}errClear();};
  for(const P of __PACKS){seed(11);const t0=Date.now();let s=null;where=P.id;const n0=errs.reduce((a,x)=>a+x.n,0);errClear();
    try{G=migrate(P.get());s=G;}catch(e){note('не загрузилось',e);rows.push([P.id,P.kind,'—','не загрузилось']);continue;}
    const d0=s.y+'-'+String(s.m+1).padStart(2,'0');let done=0;
    where=P.id+' '+d0;sweep(s);
    for(let i=0;i<__MONTHS&&!s.over;i++){where=P.id+' '+s.y+'-'+String(s.m+1).padStart(2,'0')+' ход';const w0=where;
      let moved=false;try{moved=advance(s);}catch(e){note('ход упал',e);break;}s=G;if(!moved){if(!s.over)note('ход не идёт',new Error('месяц не сменился за восемь попыток: '+JSON.stringify((s.pending[0]||{}).title||'')));break;}
      where=P.id+' '+s.y+'-'+String(s.m+1).padStart(2,'0');sweep(s);done++;}
    drain(P.id);const n1=errs.reduce((a,x)=>a+x.n,0)-n0;total+=n1;
    rows.push([P.id,P.kind,d0+(s.over?' (окончена)':''),'месяцев '+done+', ошибок '+n1+', '+Math.round((Date.now()-t0)/1000)+' с']);}
  console.warn=warn0;
  for(const r of rows)console.log(r[0].padEnd(24),r[1].padEnd(11),String(r[2]).padEnd(20),r[3]);
  if(errs.length){console.log('\\nОшибки ('+errs.length+' разных, всего '+total+'):');
    errs.sort((a,b)=>b.n-a.n).forEach(r=>console.log('— ['+r.kind+'] '+r.msg+'\\n    '+r.st+'\\n    раз: '+r.n+'; впервые: '+r.first+'; где: '+[...r.packs].join(', ')));}
  if(quiet.length){console.log('\\nПроглоченные ошибки программы ('+quiet.length+' разных) — на разбор:');
    quiet.sort((a,b)=>b.n-a.n).forEach(q=>console.log('· ×'+q.n+' '+q.msg+'\\n    '+q.st+'\\n    где: '+[...q.packs].join(', ')));}
  console.log((errs.length?'ПРОВАЛ':'OK')+': обход '+rows.length+' партий, разных ошибок '+errs.length+', проглоченных на разбор '+quiet.length);
  if(errs.length)process.exitCode=1;
}`);
