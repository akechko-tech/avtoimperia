/* ===== 0.81 · трассы (П-2: 4.17, 8.24): живая мотогонка — «Еду сам» =====
   В 0.80 мотогонка (44t-moto80.js) считалась только расчётом в месяц после гонки: заявка → место по силе мотоцикла и мастерству
   гонщика. В ведомости 0.80 («не сделано»): «живая мотогонка в 3D — нет».
   Стало: в месяц гонки у заявленной мотогонки — кнопка «Еду сам». Заезд в 3D: ваш заявленный мотоцикл против мотоциклов класса
   этого года — победитель года по истории (имя и марка из паспорта гонки), призёры и марки, которые гонялись в этом классе в тот год.
   Сила мотоциклов соперников — по классу: мотор, близкий к гоночному мотору класса года (удельная мощность — как в 44t-moto80.js).
   Место — из заезда, а не из расчёта; призовые, очки чемпионата мира, кубок и протокол — как в 0.80 (mrRun80). Не поехали — как раньше,
   расчёт. Трасса: остров Мэн — карта Турист Трофи; автодромы с настоящей картой (Монца, Спа, Нюрбургринг, Монлери, автодромы 81.Т6) — их
   карта; остальные — построенная трасса места, как у гонок без карты. Длина заезда — дистанция класса по паспорту (круги × круг). */
const MR81_N=12;   // решение автора 14.12: до 12 соперников в заезде
const MR81_OLD=[[/Snaefell|Mountain Course|St John|Clypse/i,'iom'],[/Monza/i,'monza'],[/N[üu]rburgring/i,'nurb'],[/Montlh/i,'montlhery'],[/Brooklands/i,'brooklands'],[/^Spa/i,'spa']];
function mr81Map(r){const v=r.v||'';try{if(typeof REAL_PLACE81!=='undefined'){const P=REAL_PLACE81.find(x=>x.re.test(v)&&r.y>=x.y0&&r.y<=x.y1);if(P)return P.id;}}catch(e){errQuiet(e);}
  const o=MR81_OLD.find(x=>x[0].test(v));return o?o[1]:null;}
function mr81C(c){c=c==='gb'?'uk':c;return COUNTRIES[c]?c:null;}
function mr81Q(s,r){const E=s.mr80&&s.mr80[r.k];return E&&r.cl.find(x=>x[0]===E.cls)||null;}
function mr81Bike(s,r){const E=s.mr80&&s.mr80[r.k];return E?s.models.find(m=>m.id===E.md&&isMoto(m))||null:null;}
function mr81Km(r,q){const k=q&&(q[3]||(q[2]&&r.lap?q[2]*r.lap:0));return Math.round(clamp(k||r.lap*3||60,10,500));}
function mr81Can(s,r){const E=s&&r&&s.mr80&&s.mr80[r.k];return !!(E&&!E.done&&!E.live81&&mrT80(r)===mi(s)&&mr81Bike(s,r)&&!(typeof R!=='undefined'&&R));}
function mr81Rc(s,r){const q=mr81Q(s,r),c=mr81C(r.c)||s.country,map=mr81Map(r),km=mr81Km(r,q);
  return {id:'mr81',kind:'mr81',key:'mr81-'+r.k,mr81k:r.k,cls81:q?q[0]:'',y:r.y,m:r.m,c,host:c,t:map==='iom'||r.lap>=12?'road':'circuit',km,purse:0,
    name:`${r.n} · класс ${q?(q[1]||q[0]+' см³'):''}`,venue:r.v||'',where:hostName(c),map81:map,
    hist:q&&q[4]?`В истории в этом классе выиграл ${q[4]}${q[5]?` (${q[5]})`:''}.`:'',lapKm81:r.lap||0};}
// мотоцикл соперника по классу: мотор ближе всего к гоночному мотору класса этого года
function mr81AiBike(y,cc){const ref=(cc>0&&cc<600?cc:600)/1000*specHp80(y,true),E=ENGINES.filter(x=>x.moto&&x.y<=y);if(!E.length)return aiMotoMd(y);
  const eng=E.filter(x=>x.hp<=ref*1.15).sort((a,b)=>b.hp-a.hp)[0]||E.sort((a,b)=>a.hp-b.hp)[0],C=CHASSIS.filter(x=>x.moto&&x.y<=y);
  const c=C.filter(x=>x.max>=eng.hp).sort((a,b)=>a.kg-b.kg)[0]||C[C.length-1],base=aiMotoMd(y);return {...base,e:eng.id,c:c?c.id:base.c};}
function mr81Field(rc,s){const r=mrByKey80(rc.mr81k);if(!r)return [];const q=r.cl.find(x=>x[0]===rc.cls81)||r.cl[0],cc=clsCc80(q[0]),md=mr81AiBike(r.y,cc);
  const AM=AMATEUR[rc.host]||AMATEUR.fr,L=[];if(q[5])L.push({b:q[5],d:q[4]||''});[q[6],q[7]].forEach(b=>{if(b)L.push({b,d:''});});
  mrField80(r,q).forEach(b=>{if(L.length<MR81_N&&!L.some(x=>x.b===b))L.push({b,d:''});});
  // решение автора 14.12: до 12 соперников — добираем марками этого класса соседних лет (±2 года), как они гонялись в те годы
  [1,-1,2,-2].forEach(dy=>{MRACES80.forEach(x=>{if(x.y!==r.y+dy)return;(x.cl||[]).forEach(c=>{if(mrCc80(c[0])!==mrCc80(q[0]))return;[c[5],c[6],c[7]].forEach(b=>{if(b&&L.length<MR81_N&&!L.some(o=>o.b===b))L.push({b,d:''});});});});});
  const cols=['#7a1f1a','#1f2b3a','#2b3a24','#3a2a1c','#4a3a10','#333','#5a1f4a','#1f4a4a','#6b4a1f','#2a2a5a','#4a4a4a','#1f3a1f'];
  return L.slice(0,MR81_N).map((o,i)=>{const nm=String(o.b).replace(/\s+\d+\s*cc$/i,'');return {you:false,spec:1,cls:'moto',name:nm,label:nm+' · мотоцикл',
    drvName:o.d||AM[0]+' '+AM[1+((i*3+r.y)%(AM.length-1))],drvId:null,sk:i===0?0.86:0.72+0.04*((i+r.y)%3),md:{...md,name:nm,paint:cols[i]},prep:2,tyre:'soft',gear:0,
    color:cols[i%cols.length],pw:DIF().race,relK:1,tc:rc.host};});}
{const f0=raceByKey;raceByKey=function(key){const r=f0.apply(this,arguments);if(r)return r;try{const s=typeof G!=='undefined'&&G;if(s&&s.mr81rc&&s.mr81rc.key===key)return s.mr81rc;}catch(_){errQuiet(_);}return null;};}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){if(rc&&rc.kind==='mr81'){const r=mrByKey80(rc.mr81k),md=r&&mr81Bike(s,r);return md?[md]:[];}return f0.apply(this,arguments);};}
{const f0=raceField;raceField=function(rc,s){if(rc&&rc.kind==='mr81')return mr81Field(rc,s);return f0.apply(this,arguments);};}
{const f0=raceRule;raceRule=function(rc){if(rc&&rc.kind==='mr81')return {cars:0,motos:1,txt:'Мотогонка: ваш заявленный мотоцикл в своём классе.'};return f0.apply(this,arguments);};}
{const f0=realIdOf;realIdOf=function(rc){if(rc&&rc.kind==='mr81')return rc.map81||null;return f0.apply(this,arguments);};}
// итог заезда → место в мотогонке; дальше — как у расчёта 0.80 (призовые, очки, кубок, протокол)
let MR81_FORCE=null;
{const f0=mrResult80;mrResult80=function(){if(MR81_FORCE)return MR81_FORCE;return f0.apply(this,arguments);};}
function mr81Results(rc,res,mode,info){const s=G;if(!s)return;const r=mrByKey80(rc.mr81k),E=r&&s.mr80&&s.mr80[r.k];info=info||{};
  const me=res.find(x=>x.you),fin=res.filter(x=>!x.dnf&&x.fin!=null).sort((a,b)=>a.fin-b.fin),pos=me&&!me.dnf?fin.indexOf(me)+1:0;
  if(E&&!E.done){E.live81={pos,of:res.length};MR81_FORCE=pos?{pos}:{pos:0,dnf:1};try{mrRun80(s,r);}catch(e){console.warn(e);}finally{MR81_FORCE=null;}}
  const k=rc.km*1000/Math.max(1,info.len||rc.km*1000);
  lastRace={rc,res,k,won:0,best:pos,mode,cup:'',chal:null,inj:[]};delete s.mr81rc;
  evHold=1;try{openRaceResult();}catch(e){console.warn(e);}save();render();flushToasts();}
{const f0=raceResults;raceResults=function(rc,res,mode,info){if(rc&&rc.kind==='mr81'){mr81Results(rc,res,mode,info);return;}return f0.apply(this,arguments);};}
// кнопка в календаре мотогонок
RACE_ACT.mr81Go=(d)=>{const s=G,r=mrByKey80(d&&d.k||'');if(!mr81Can(s,r)){toast('Заезд уже прошёл или мотоцикл не заявлен');return;}
  s.mr81rc=mr81Rc(s,r);try{openRaceSetup(s.mr81rc.key);}catch(e){console.warn(e);toast('Мотогонка не открылась');}};
{const f0=motoRaceCard80;motoRaceCard80=function(s){let h=f0.apply(this,arguments);if(!h||!s||!s.mr80)return h;try{
    mrYear80(s.y).forEach(r=>{const E=s.mr80[r.k];if(!E)return;const md=mr81Bike(s,r);
      const add=E.live81?`<p class="small muted">Ехали сами: ${E.live81.pos?E.live81.pos+'-е место из '+E.live81.of:'сход'} в живом заезде.</p>`:mr81Can(s,r)?`<button class="btn sm primary" style="margin-top:6px" data-act="mr81Go" data-k="${esc(r.k)}">🏍 Еду сам: «${esc(md?md.name:'')}» · ${fmtN(mr81Km(r,mr81Q(s,r)))} км</button><p class="small muted">Или не ехать — место посчитает расчёт, как раньше.</p>`:'';
      if(!add)return;const tag=`<h3 style="margin-top:2px">${esc(r.n)}</h3>`,i=h.indexOf(tag,h.indexOf(esc(mrDay80(r))));if(i<0)return;const j=h.indexOf('</div>',i);if(j<0)return;h=h.slice(0,j)+add+h.slice(j);});}catch(e){errQuiet(e);}return h;};}
