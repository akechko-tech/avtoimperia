/* ================= SEASONS: historical championships, standings, AI results, race outcome ================= */
// Гоночный отдел завода: без него можно выставить только серийную или облегчённую машину
const RDEPT=[
  {name:'Нет гоночного отдела',cost:0,up:0,desc:'Можно выставить серийную или облегчённую машину.'},
  {name:'Гоночная мастерская',cost:2500,up:120,desc:'Свои механики, заводская гоночная подготовка: машине — гоночный кузов, мотоциклу — гоночные бак и руль; мотор форсирован.'},
  {name:'Заводская команда',cost:7000,up:320,rel:1.04,pit:0.85,prep:0.8,desc:'Надёжность +4%, пит-стопы и смена колёс на 15% быстрее, подготовка на 20% дешевле.'},
  {name:'Гоночный отдел',cost:18000,up:750,rel:1.08,pit:0.7,prep:0.65,pw:1.03,desc:'Надёжность +8%, мощность +3%, пит-стопы на 30% быстрее, подготовка на 35% дешевле.'},
  {name:'Спортивный департамент',cost:40000,up:1500,rel:1.1,pit:0.62,prep:0.55,pw:1.05,desc:'Свой испытательный трек: надёжность +10%, мощность +5%, пит-стопы на 38% быстрее, подготовка вдвое дешевле.'},
  {name:'Гоночная фабрика',cost:80000,up:2600,rel:1.12,pit:0.56,prep:0.48,pw:1.07,desc:'Отдельный цех гоночных машин: надёжность +12%, мощность +7%, пит-стопы почти вдвое быстрее.'},
  {name:'Экспериментальный гоночный цех',cost:150000,up:4200,rel:1.14,pit:0.5,prep:0.42,pw:1.1,desc:'Гоночные моторы с наддувом и лучшие механики эпохи: надёжность +14%, мощность +10%, пит-стопы вдвое быстрее.'}];
// 0.51: содержание отдела — не меньше доли оборота по ступени (10-model.js: RDEPT_SHARE)
function rdeptShare(lvl){return RDEPT_SHARE*Math.pow(clamp(lvl/(RDEPT.length-1),0,1),1.5);}
function teamUpkeepAt(s,lvl){if(!lvl||!RDEPT[lvl])return 0;return Math.max(Math.round(RDEPT[lvl].up*cpi(s)),Math.round(bizRev(s)*rdeptShare(lvl)/12));}
function teamUpkeep(s){return teamUpkeepAt(s,s.rdept||0);}
function rdeptCost(s){const n=RDEPT[(s.rdept||0)+1];return n?Math.max(Math.round(n.cost*cpi(s)/50)*50,Math.round(teamUpkeepAt(s,(s.rdept||0)+1)*6/50)*50):0;}
// 0.34: подготовка мотоцикла — около трети цены машинной (приз и слава класса мотоциклов — около трети)
function prepCost(rc,prep,s,md){return Math.round(racePrizeBase(rc)*PREP[prep].cost*(RDEPT[s.rdept||0].prep||1)*kitK(s,'prep')*(md&&isMoto(md)?0.35:1)/10)*10;}

// Чемпионаты эпохи. Официальные — там, где они были в истории; до них очки считает пресса.
const AIACR_RACES={1925:['indy-1925','x80394-1925','gpacf-1925','itgp-1925'],1926:['indy-1926','gpacf-1926','x81442-1926','bgp1926-1926','itgp-1926'],1927:['indy-1927','gpacf-1927','x87929-1927','itgp-1927','x30443-1927']};
const GBC_IDS=['gb1900','gb1903','gb1904','gb1905'];
const CHAMPS={
  gp:{short:'Сезон',off:false,w:0.5,
    name:y=>y<1906?'Сезон великих гонок':'Сезон Гран-при',title:y=>`Марка сезона ${y} по версии прессы`,
    years:y=>y<=1924||(y>=1928&&y<1950),   // 0.80 (8.47): с 1950 года счёт ведёт чемпионат мира «Формулы-1» (43m-races60.js), газетного сезона рядом с ним нет
    has:rc=>rc.host!=='us'&&!['rally','endurance','sprint'].includes(rc.t),
    rules:'Официального чемпионата ещё нет — счёт ведут газеты. За большие гонки 8, 6, 4, 3, 2 и 1 очко, за малые — вдвое меньше. В зачёт идут пять лучших результатов марки.'},
  aiacr:{short:'ЧМ',off:true,w:1,inv:1,best:3,miss:6,hd:'чемпион мира',big:1,
    name:()=>'Чемпионат мира AIACR',title:y=>`Чемпион мира AIACR ${y}`,
    years:y=>y>=1925&&y<=1927,
    has:rc=>(AIACR_RACES[rc.y]||[]).includes(rc.key),
    rules:'Первый чемпионат мира — для заводов, не для гонщиков. Очки наоборот: победа — 1, второе место — 2, третье — 3, финиш — 4, сход — 5, неявка — 6. Меньше — лучше, в зачёт идут три лучших результата. Обязательны старт в Гран-при Италии и не меньше трёх стартов.'},
  aaa:{short:'AAA',off:true,w:0.5,
    hd:'чемпион Америки',name:()=>'Национальный чемпионат AAA',title:y=>`Чемпион AAA ${y}`,
    years:y=>(y>=1909&&y<=1916)||y>=1920,
    has:rc=>rc.host==='us'&&['oval','road','circuit'].includes(rc.t),
    rules:'Американская автомобильная ассоциация начисляет очки по дистанции: победа в 500-мильной гонке — 1000 очков, в 250-мильной — 500. Очки получают первые десять доехавших до финиша. Сезоны до 1916 года историки восстановили задним числом.'}
};
const champKey=(id,y)=>id+'-'+y;
// 0.60, этап 9: зачёт «наоборот» (меньше — лучше) — у чемпионата мира AIACR 1925–1927 годов и у чемпионата Европы 1931–1939 годов
const champInv=id=>!!(CHAMPS[id]&&CHAMPS[id].inv);
function champRaces(id,y){const C=CHAMPS[id];return C.years(y)?RACES.filter(r=>r.y===y&&C.has(r)):[];}
function champsOf(y){return Object.keys(CHAMPS).filter(id=>champRaces(id,y).length>0);}
function raceChamps(rc){if(rc.match)return [];return Object.keys(CHAMPS).filter(id=>CHAMPS[id].years(rc.y)&&CHAMPS[id].has(rc));}
function champValue(id,rc,place,dnf){
  if(id==='aiacr')return dnf?5:place<=3?place:4;
  if(dnf)return 0;
  if(id==='aaa')return place>10?0:Math.round(2*rc.km/1.609*[1,.8,.7,.6,.5,.4,.3,.2,.1,.05][place-1]/10)*10;
  return place>6?0:[8,6,4,3,2,1][place-1]*(rc.major?1:0.5);
}
// order — машины в порядке финиша (сошедшие в конце): {name, dnf}. Марка получает очки за лучшую машину.
function champRecord(s,rc,order){
  raceChamps(rc).forEach(id=>{
    const k=champKey(id,rc.y),ch=s.season[k]=s.season[k]||{id,y:rc.y,rows:{},races:[],done:false};
    if(ch.races.includes(rc.key))return;ch.races.push(rc.key);
    const seen=new Set();let pos=0;
    order.forEach(o=>{pos++;if(!o.name||o.priv||o.name==='Частная машина'||seen.has(o.name))return;seen.add(o.name);
      (ch.rows[o.name]=ch.rows[o.name]||{r:{}}).r[rc.key]=champValue(id,rc,pos,!!o.dnf);});
  });
}
function champTotal(id,ch,row){
  if(champInv(id)){const C=CHAMPS[id],v=ch.races.map(k=>row.r[k]!==undefined?row.r[k]:C.miss).sort((a,b)=>a-b);return (C.best?v.slice(0,C.best):v).reduce((a,b)=>a+b,0);}
  const v=Object.values(row.r);if(id==='gp')v.sort((a,b)=>b-a).splice(5);
  return v.reduce((a,b)=>a+b,0);
}
function champEligible(id,ch,row){if(id!=='aiacr')return true;const it=ch.races.find(k=>k.startsWith('itgp-'));return (!it||row.r[it]!==undefined)&&Object.keys(row.r).length>=Math.min(3,ch.races.length);}
function champTable(s,id,y){
  const ch=s.season[champKey(id,y)];if(!ch)return [];
  const rows=Object.keys(ch.rows).map(n=>{const row=ch.rows[n],v=Object.values(row.r);return {n,pts:champTotal(id,ch,row),el:champEligible(id,ch,row),starts:v.length,wins:ch.races.filter(k=>champInv(id)?row.r[k]===1:(rc=>!!rc&&row.r[k]===champValue(id,rc,1,false))(RACES.find(r=>r.key===k))&&row.r[k]>0).length,you:n===s.company};});
  const inv=champInv(id);
  rows.sort((a,b)=>(b.el-a.el)||(inv?a.pts-b.pts:b.pts-a.pts)||(b.wins-a.wins)||(b.starts-a.starts));
  return rows;
}
function fmtPts(id,v){return champInv(id)?String(v):Number.isInteger(v)?String(v):v.toFixed(1).replace('.',',');}
function champFinish(s,id,y){
  const k=champKey(id,y),ch=s.season[k];if(!ch||ch.done)return;
  if(!champRaces(id,y).every(r=>s.cres[r.key]))return;
  ch.done=true;const C=CHAMPS[id],tb=champTable(s,id,y),win=tb.find(r=>r.el&&(champInv(id)||r.pts>0));
  ch.win=win?win.n:'';const me=tb.findIndex(r=>r.you);
  if(win&&win.you){
    s.titles.push({y,id,name:C.title(y),w:C.w});s.titleBoost=mi(s)+12;(s.drivers||[]).forEach(d=>moodAdd(s,d,8,C.title(y)));s.rep=clamp(s.rep+(C.off?8:5)*bn('raceRep'),0,100);
    const second=tb.find(r=>!r.you&&r.el);
    const cp82=champPaper82(s,id,y);
    pushEvent({own:1,...cp82,kicker:'Спорт',title:`«${s.company}» — ${C.hd||'марка сезона'}!`,
      deck:`${C.name(y)} ${y}: ${fmtPts(id,win.pts)} ${ptsWord82(id,win.pts)}`,
      text:`${C.name(y)} ${y} года завершён, и первое место в зачёте марок принадлежит «${s.company}». ${second?`Ближайший соперник — ${second.n} (${fmtPts(id,second.pts)}).`:''}\n${C.big?`Титул «${C.hd}» — главная награда для автомобильного завода. Покупатели по всему миру знают теперь вашу марку.`:'Газеты называют вашу марку лучшей в сезоне. Покупатели охотнее выбирают машины победителя.'}\nСпрос на все модели компании вырос на год вперёд.`},true);
    addLog(`🏆 ${C.title(y)}!`,'good');pendingToasts.push('🏆 '+C.title(y));
    trophyAdd(s,{kind:'cup',title:C.title(y),sub:`${C.name(y)} · ${fmtPts(id,win.pts)} ${ptsWord82(id,win.pts)}`,story:`${C.name(y)} ${y} года: первое место в зачёте марок.${second?` Ближайший соперник — ${second.n}.`:''}`,key:'champ|'+id+'|'+y,...(cp82.carId!=null?{carId:cp82.carId,prep:cp82.carOpt.prep,num:cp82.carOpt.num}:{}),pt:`«${s.company}» — ${C.hd||'марка сезона'}!`});
  }else if(me>=0)addLog(`${C.name(y)} ${y} завершён. Чемпион — ${ch.win||'не определён'}, «${s.company}» — ${me+1}-е место.`,'hist');
  else if(ch.win)addLog(`${C.name(y)} ${y}: чемпионом стала марка ${ch.win}.`,'hist');
}
// Историческая команда-победитель: если вы не вмешиваетесь, история чаще идёт своим чередом
function histWinnerTeam(rc,teams){if(!rc.win)return null;const w=rc.win.toLowerCase();return teams.find(t=>t.mq.some(m=>w.includes(m.toLowerCase())))||null;}
function simDriver(t,rc,hist){if(hist&&rc.win)return rc.win.split(' (')[0].split(',')[0];const d=teamDrivers(t,rc.y).sort((a,b)=>b.sk-a.sk)[0];return d?d.n:'';}
function simRace(s,rc){
  if(s.cres[rc.key])return;
  if(raceWarBlocked(rc,s)){s.cres[rc.key]={x:1};return;}
  const teams=fieldTeams(rc,s,0),hw=histWinnerTeam(rc,teams),dnf=dnfTarget(rc.y,rc.t)*0.9;
  const rows=teams.map(t=>({name:t.n,t,perf:Math.pow(t.str,1.6)*teamBoost(t,rc)*(t===hw?hwK82(hw):1)*(0.92+Math.random()*0.16),dnf:t!==hw&&Math.random()<dnf*clamp(1.4-0.4*t.str,0.6,1.3)?1:0}));
  // частники: любители на купленных машинах (и на ваших тоже)
  privField(rc,s,new Set()).forEach(e=>rows.push({name:e.name,priv:1,pmy:e.pmy||0,drv:e.drvName,label:e.label,tc:e.tc,prep:e.prep,perf:privPerf(e,rc)*(0.92+Math.random()*0.16),dnf:Math.random()<dnf*1.1?1:0}));
  rows.sort((a,b)=>(a.dnf-b.dnf)||(b.perf-a.perf));
  const w=rows[0];simDrivers(rows,rc,hw);
  s.cres[rc.key]={w:w?w.name:'',d:w?(w.priv?w.drv:(w.dn||simDriver(w.t,rc,w.t===hw))):'',me:0,c:w?(w.priv?w.tc:w.t.c):'',pv:w&&w.priv?1:0};
  champRecord(s,rc,rows);
  dchRecord(s,rc,rows.map(r=>({n:r.priv?r.drv:r.dn,id:r.did,mq:r.priv&&r.pmy?s.company:r.name,dnf:!!r.dnf})));
  chalForfeit(s,rc);drvSkipped(s,rc);
  const mine=rows.findIndex(r=>r.pmy&&!r.dnf);if(mine>=0&&mine<3)privPublicity(s,rc,rows[mine],mine+1,false);
}
// Частник на вашей машине в призах: бесплатная реклама — спрос на модель и немного славы марке
function privPublicity(s,rc,row,pos,live){
  const md=s.models.find(m=>m.id===row.pmy);if(!md)return;
  if(pos<=2)md.raceBoost=Math.max(md.raceBoost||0,mi(s)+(pos===1?(rc.major?4:2):1));
  s.rep=clamp(s.rep+(pos===1?(rc.major?2:1):pos===2?0.5:0.25)*bn('raceRep'),0,100);
  if(pos===1){const P=privPaper(s,rc,row,md,live);if(live)showPaper(P,true);else pushEvent(P,true);return;}
  addLog(`Частник ${row.drv||''} на вашей «${md.name}» — ${pos}-е место в гонке «${rc.name}». Покупатели заметили!`,'good');
  pendingToasts.push(`🏁 Частник на «${md.name}» — ${pos}-е место`);
}
function privPaper(s,rc,row,md,live){
  const drv=row.drv||'Частный владелец';
  return {kicker:'Спорт',own:1,title:`Любитель на «${md.name}» выигрывает ${rc.name}!`,deck:`${drv} купил машину «${s.company}» у дилера — и обогнал заводские команды`,
    text:`Гонку «${rc.name}» (${rc.km.toLocaleString('ru-RU')} км) выиграл не заводской экипаж, а частник: ${drv} на собственной «${md.name}». Завод к этой победе руки не приложил — тем больше о ней говорят: серийная машина «${s.company}» обходит гоночные!\nТакая реклама дороже любой афиши. Спрос на «${md.name}» вырастет на ближайшие месяцы.`,
    carId:md.id,carOpt:{prep:row.prep||0,num:row.num||0,country:s.country,y:rc.y},caption:`«${md.name}» частного владельца — победитель гонки «${rc.name}»`,
    hist:rc.img&&IMG[rc.img]?rc.img:'',histCap:rc.name,act:'paperClose',choices:live?[['К итогам гонки','close']]:undefined};
}
function seasonTick(s){
  if(!s.cres)s.cres={};if(!s.season)s.season={};
  RACES.forEach(rc=>{if((rc.y<s.y||(rc.y===s.y&&rc.m<s.m))&&rc.y>=s.y-1&&!s.cres[rc.key])simRace(s,rc);});
  [s.y-1,s.y].forEach(y=>champsOf(y).forEach(id=>champFinish(s,id,y)));
  if(s.m===0){Object.keys(s.cres).forEach(k=>{if(+k.split('-').pop()<s.y-2)delete s.cres[k];});Object.keys(s.season).forEach(k=>{if(s.season[k].y<s.y-2)delete s.season[k];});}
  drvMonth(s);
}
/* ---------- итоги гонки игрока ---------- */
// Время гонки: «4 ч 07 мин 32 с», «38 мин 05 с», «52,4 с» — часы, минуты и секунды, как в отчётах эпохи
function fmtRaceTime(sec){sec=Math.max(0,sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=Math.floor(sec%60),p=n=>String(n).padStart(2,'0');
  return h?`${h} ч ${p(m)} мин ${p(x)} с`:m?`${m} мин ${p(x)} с`:`${(Math.round(sec*10)/10).toFixed(1).replace('.',',')} с`;}
// Отставание от победителя: «+1 ч 02 мин 10 с», «+3 мин 05 с», «+8,4 с»
function fmtGap(sec){return '+'+fmtRaceTime(sec);}
let lastRace=null;
function raceResults(rc,res,mode,info){
  try{if(typeof formulaTally==='function')formulaTally(G,rc,res);}catch(_){errQuiet(_);}   // 0.61: старты и победы формульной машины
  // 0.33: мотоциклы едут своим зачётом — в автомобильные итоги (очки сезона, пари, гонщики, история) идут только машины
  const mres=res.filter(r=>r.cls==='moto');if(mres.length)res=res.filter(r=>r.cls!=='moto');
  if(G&&G.mode==='racer'){racerResults(rc,res,mode,info);return;}   // 0.28: путь гонщика
  if(rc.match){matchResults(rc,res,mode,info);return;}   // 0.24: матч один на один и спор о скорости — свои итоги (43e-challenges.js)
  const s=G;if(!s)return;info=info||{};
  const k=rc.km*1000/Math.max(1,info.len||rc.km*1000);   // секунды модели → реальное время на полной дистанции
  const team=res.filter(r=>r.you),fin=team.filter(r=>!r.dnf),best=fin.length?Math.min(...fin.map(r=>r.pos)):0,carIn=team.length>0;
  const prize=racePrize(rc);let won=0;
  team.forEach(r=>{if(!r.dnf&&r.pos<=3){r.prize=Math.round(prize*[1,0.5,0.25][r.pos-1]/10)*10;won+=r.prize;}});
  {const sm=carIn&&typeof startMoney80==='function'?startMoney80(s,rc)*team.length:0;if(sm>0){won+=sm;info.start80=sm;}}   // 0.80 (8.7): стартовые от устроителя Гран-при 1934–1969
  s.cash+=won;try{rbudAdd(s,0,won);}catch(_){errQuiet(_);}
  const major=!!rc.major,rk=bn('raceRep');
  if(carIn){if(best===1)s.rep+=(major?9:5)*rk;else if(best&&best<=3)s.rep+=(major?3:1.5)*rk;else if(best)s.rep+=0.5;else s.rep-=major?2:1;}
  s.rep=clamp(s.rep,0,100);
  const bestRow=best?team.find(r=>r.pos===best):team[0],md=bestRow&&bestRow.md&&s.models.find(m=>m.id===bestRow.md.id);
  if(best===1&&md)md.raceBoost=mi(s)+(major?9:6);
  if(carIn){s.raceDone[rc.key]=best||-1;
    s.raceLog.push({y:rc.y,key:rc.key,name:rc.name,model:bestRow?bestRow.label:'',place:best,drv:bestRow?bestRow.drv:'',major,team:team.map(r=>r.dnf?0:r.pos)});}
  // 0.33: зачёт мотоциклов — свои призы (меньше автомобильных), слава среди мотоциклистов и спрос на мотоцикл
  const M=mres.length?motoClassResult(s,rc,mres,prize):null;if(M){won+=M.won;if(!carIn)s.raceDone[rc.key]=M.best||-1;}
  if(s.raceLog.length>600)s.raceLog.shift();/* 0.42: журнал гонок — и память мирового зачёта побед */
  const w=res[0]||mres[0];   // машин в гонке нет (одни мотоциклы) — победитель записи — лучший мотоцикл
  s.cres[rc.key]=w?{w:w.you?s.company:w.name,d:w.drv||'',me:best||(M&&M.best)||-1,c:w.you?s.country:(w.tc||''),pv:w.priv?1:0,mo:res.length?0:1,mw:mres.length?(mres[0].you?s.company:(mres[0].name||'')):''}:{w:'',d:'',me:-1,c:'',pv:0};/* 0.42: mo — одни мотоциклы, mw — победитель зачёта мотоциклов */
  champRecord(s,rc,res.map(r=>({name:r.you?s.company:r.name,dnf:!!r.dnf,priv:r.priv})));
  dchRecord(s,rc,res.map(r=>{const me=r.you&&r.drvId==='me';return {n:me?meName(s):r.drv,id:me?meKey(s):(r.drvId||''),mq:r.you||r.pmy?s.company:r.name,dnf:!!r.dnf,mine:r.you?1:0};}));
  const all=mres.length?res.concat(mres):res;   // гонщики и травмы — и на мотоциклах тоже
  s.raceMi=mi(s);drvAfterRace(s,rc,all);const chal=chalRace(s,rc,res);let inj=[];try{inj=injApply(s,rc,all);}catch(e){console.warn(e);}
  let dev=[];try{dev=raceDevLearn(s,rc,all);}catch(e){console.warn('dev',e);}
  // Кубок Гордона Беннетта: трофей уходит стране победителя
  let cupTitle='';
  if(GBC_IDS.includes(rc.id)){if(best===1){cupTitle=`Кубок Гордона Беннетта ${rc.y}`;s.titles.push({y:rc.y,id:'gbc',name:cupTitle,w:0.5});s.titleBoost=mi(s)+12;s.rep=clamp(s.rep+5*rk,0,100);}
    else addLog(`Кубок Гордона Беннетта ${rc.y} увозит команда страны: ${hostName(s.cres[rc.key].c||'fr')}.`,'hist');}
  raceChamps(rc).forEach(id=>champFinish(s,id,rc.y));
  const dnfN=team.filter(r=>r.dnf).length,cw=won-(M?M.won:0);
  if(carIn)addLog(`«${rc.name}»: ${best?`лучший результат — ${best}-е место (${bestRow.drv||'пилот'}, «${bestRow.label}»)`:'все машины сошли'}${cw?`, призовые ${money(cw)}`:''}${dnfN&&best?`, сходов: ${dnfN}`:''}.`,best===1?'good':best?'':'bad');
  lastRace={rc,res,k,won,best,mode,cup:cupTitle,chal,inj,mres,M,carIn,dev};
  // 0.51: гонки сезона одной кнопкой (info.quiet) — без экрана итогов и церемоний; газета и торжество — только за победу в большой гонке
  const quiet=!!info.quiet,fest=(...a)=>{if(!quiet||(best===1&&major))celebrate(...a);};
  if(quiet){const T=s.tmMsg&&s.tmMsg.m===mi(s)?s.tmMsg:(s.tmMsg={m:mi(s),list:[]});T.list.push(`«${rc.name}» — ${best?best+'-е место':'сход'}${won?', призовые '+money(won):''}`);}
  else{evHold=1;openRaceResult();}
  // 0.41: приз гонки — свой у каждой серии: рисунок, кто вручает, музыка той церемонии (гимн победителю, марш — призёрам)
  let AWD=null;try{AWD=rc.match||rc.dx?null:awardOf(rc,s);}catch(e){console.warn('award',e);}
  // 0.42: зачёт мотоциклов — та же церемония и тот же вручитель (отзыв: «в классе мотоциклов награды опять обычные»)
  const AWM=AWD&&M&&M.best&&M.best<=3?Object.assign({},AWD,{cup:AWD.cup+' — зачёт мотоциклов'}):null;
  if(M&&M.best===1&&best!==1){try{fest('Победа в классе мотоциклов!',`${rc.name} · ${M.row.drv||'гонщик'} · «${M.row.label}»`,'🏍',null,AWM?{award:AWM,place:1}:null);}catch(_){errQuiet(_);}if(!quiet)showPaper(motoRacePaper(rc,mres,M.row,k,AWM),true);}
  else if(M&&M.best&&M.best<=3&&!(best&&best<=3)&&AWM){try{fest(M.best===2?'Второе место среди мотоциклов!':'Третье место среди мотоциклов!',`${rc.name} · ${M.row.drv||'гонщик'} · «${M.row.label}»`,M.best===2?'🥈':'🥉','medal',{award:AWM,place:M.best});}catch(_){errQuiet(_);}}
  if(best===1){try{fest(cupTitle?'Кубок наш!':'Победа!',`${rc.name} · ${wheelSub82(bestRow)} · «${bestRow.label}»`,cupTitle?'🏆':'🏁',null,AWD?{award:AWD,place:1}:null);}catch(_){errQuiet(_);}const P=racePaper(rc,res,bestRow,k,cupTitle,AWD);if(!quiet||major)showPaper(P,true);
    try{trophyAdd(s,{kind:'cup',title:cupTitle||`Победа: ${rc.name}`,sub:`«${bestRow.label}»${bestRow.drv?' · '+wheelSub82(bestRow):''}`,story:`${P.deck}. ${rc.km.toLocaleString('ru-RU')} км, ${RTYPE[rc.t]||''}.${L_hist(rc)}`,key:'race|'+rc.key,
      carId:bestRow.md?bestRow.md.id:null,prep:bestRow.prep||1,num:bestRow.num||0,pt:P.title,rk:rc.key,reel:typeof raceReelId==='function'?raceReelId(rc):''});}catch(e){console.warn('trophy',e);}}
  else if(best&&best<=3){if(AWD)try{fest(best===2?'Второе место!':'Третье место!',`${rc.name} · ${wheelSub82(bestRow)} · «${bestRow.label}»`,best===2?'🥈':'🥉','medal',{award:AWD,place:best});}catch(_){errQuiet(_);}
    try{trophyAdd(s,{kind:'medal',title:`${best}-е место: ${rc.name}`,sub:`«${bestRow.label}»${bestRow.drv?' · '+bestRow.drv:''}`,story:`Подиум в гонке «${rc.name}» (${rc.km.toLocaleString('ru-RU')} км).${AWD?` ${byVerb82(AWD.by,'Награждает','Награждают')} ${AWD.by}.`:''}`,key:'race|'+rc.key,carId:bestRow.md?bestRow.md.id:null,prep:bestRow.prep||1,num:bestRow.num||0,rk:rc.key,reel:typeof raceReelId==='function'?raceReelId(rc):''});}catch(e){errQuiet(e);}}
  else{const pm=res.find(r=>r.pmy&&!r.dnf);if(pm&&pm.pos<=3)privPublicity(s,rc,pm,pm.pos,true);}
  try{rivalNews(s);}catch(e){console.warn('rivalNews',e);}
  checkAch();if(!quiet){save();render();flushToasts();}
}
/* ---------- 0.34: гонка — испытательный стенд ----------
   Отзыв: «новые модели ломче, но участие в гонках должно давать прогресс в доводке и надёжности». Так и было: заводы
   выставляли новинки в гонки, чтобы найти слабые места (Peugeot, Fiat, Mercedes). Гонка — как несколько месяцев доводки
   в серии: отклонения «не по ТЗ» тают быстрее (долгая гонка — сильнее, сломавшаяся деталь — ещё сильнее); поломка в гонке
   показывает КБ слабое место — следующее улучшение этой детали дешевле (как после разбора чужой машины). */
const RACE_FAIL_PART={'мотор':'e','зажигание':'e','карбюратор':'e','радиатор':'e','клапан':'e','подшипник':'e','цепь привода':'g','цепь':'g','рессора':'c','кардан':'g','сцепление':'g','коробка передач':'g','подвеска':'c'};
// «−10% → −9,5%»: после короткой гонки сдвиг меньше процента — с десятыми, чтобы было видно
function dvPair(c){const d=Math.abs(c.a-c.b)*100<1.5?1:0,f=v=>((v-1)*100).toFixed(d).replace('.',',').replace(/^-/,'−');return f(c.b)+'% → '+f(c.a)+'%';}
// 0.36: с гоночной командой (гоночный отдел завода) гонка — ещё и работа КБ: отзыв «участие в гонках должно положительно влиять
// на КБ и помогать дорабатывать модели — участницы гонок, при наличии гоночной команды». Так и было: гоночные отделы Peugeot,
// Mercedes, Fiat, Bentley приносили в КБ данные о моторах, тормозах и шинах, а серийные машины получали усиленные детали.
//  · КБ: 3–6 месяцев после гонки работает быстрее (+4% за уровень гоночного отдела, до +24%); проекты по деталям машины,
//    которая ехала, продвигаются (гонка — испытания этих деталей на пределе) — не чаще раза в два месяца;
//  · модель-участница: надёжнее (поломок меньше, до −20%) и чуть мощнее (до +3%: гоночная доводка мотора) — навсегда.
//  Замер (8 гонок по 400 км за сезон, гоночный отдел 3-го уровня): проекты по деталям этой машины — плюс ≈1,9 месяца работы КБ,
//  остальные — ≈0,5; поломок меньше на ≈14%, мощность +1,8%. Раньше было +10,8 месяца, −26% и +3,6% — гонки заменяли КБ.
const RR_MAX=0.2,RP_MAX=0.03;
function raceTeamLearn(s,rc,all){const lv=s.rdept||0;if(lv<1)return null;const mine=all.filter(r=>r.you&&r.md);if(!mine.length)return null;
  const km=rc.km||100,len=clamp(km/300,0.5,2),out={lv,kb:0,pj:[],md:[]};
  // КБ быстрее несколько месяцев
  const k=Math.min(0.24,0.04*lv),mo=Math.round(clamp(2+len*2,3,6));s.rd.raceK=Math.max(k,(s.rd.raceUntil||0)>mi(s)?s.rd.raceK||0:0);s.rd.raceUntil=Math.max(s.rd.raceUntil||0,mi(s)+mo);out.kb=k;out.mo=mo;
  // проекты по деталям машин, которые ехали: прибавка — как ½–2 месяца работы (длинная гонка — больше; детали той машины — вдвое)
  const used=new Set();mine.forEach(r=>{const md=s.models.find(m=>m.id===r.md.id);if(md)PART_KEYS.forEach(q=>used.add(md[q]));});
  if(mi(s)-(s.rd.racePjT??-99)>=2){s.rd.racePjT=mi(s);rdActive(s).forEach(pj=>{if(pj.kind==='study')return;const P83=partById(pj.id);if(P83&&(mine.every(r=>!!isMoto(r.md)!==!!P83.moto)||P83.y&&P83.y<rc.y-20))return;/* 0.83 (83.46): польза гонки — узлам того же вида техники и нынешнего уровня */const own=used.has(pj.id),add=rdPtsOf(s,pj)*len*(own?0.35:0.1)*(0.6+0.1*lv);if(add<0.05)return;pj.prog=Math.min(pj.need-0.01,(pj.prog||0)+add);out.pj.push({name:pj.name,add,own});});}
  // модели-участницы: доводка по итогам гонки (сошли по поломке — узнали больше)
  const seen=new Set();mine.forEach(r=>{const md=s.models.find(m=>m.id===r.md.id);if(!md||seen.has(md.id))return;seen.add(md.id);
    const fails=(r.stops||[]).length+(r.dnf?1:0),dr=(0.01+0.004*lv)*len*(1+0.5*Math.min(2,fails)),dp=(0.001+0.0005*lv)*len,r0=md.rr||0,p0=md.rp||0;
    md.rr=Math.min(RR_MAX,r0+dr*(1-r0/RR_MAX));md.rp=Math.min(RP_MAX,p0+dp*(1-p0/RP_MAX));out.md.push({md,rr:[r0,md.rr],rp:[p0,md.rp]});});
  const pct2=x=>(Math.round(x*1000)/10).toString().replace('.',',')+'%';
  addLog(`🏁 Гоночная команда после «${rc.name}»: КБ работает на ${Math.round(k*100)}% быстрее ещё ${mo} мес.${out.pj.length?'; продвинулись проекты: '+out.pj.map(p=>'«'+p.name+'»').join(', '):''}; ${out.md.map(o=>`«${o.md.name}» доведена — поломок меньше на ${pct2(o.rr[1])}, мощность +${pct2(o.rp[1])}`).join('; ')}.`,'good');
  return out;}
function raceTeamHTML(T){const pc=x=>(Math.round(x*1000)/10).toString().replace('.',',')+'%';
  return `<div class="label" style="margin-top:14px">Гоночная команда — КБ и доводка</div>
    <p class="small good" style="margin-top:4px">🛠 КБ разбирает данные гонки: работает на ${Math.round(T.kb*100)}% быстрее ещё ${T.mo} мес.${T.pj.length?` Продвинулись: ${T.pj.map(p=>'«'+esc(p.name)+'»'+(p.own?' (детали этой машины)':'')).join(', ')}.`:''}</p>
    ${T.md.map(o=>`<p class="small good" style="margin-top:4px">🔧 <b>«${esc(o.md.name)}»</b> ${pc(o.rr[0])===pc(o.rr[1])&&pc(o.rp[0])===pc(o.rp[1])?`: доводка гонками на пределе — поломок меньше на ${pc(o.rr[1])}, мощность +${pc(o.rp[1])}. Дальше — новые узлы в КБ.`:`доведена гонкой: поломок меньше на ${pc(o.rr[1])}${o.rr[0]>0.0005&&pc(o.rr[0])!==pc(o.rr[1])?` (было ${pc(o.rr[0])})`:''}, мощность +${pc(o.rp[1])} — у всех машин этой модели.`}</p>`).join('')}`;}
function raceDevLearn(s,rc,all){const out=[],byMd={};try{const T=raceTeamLearn(s,rc,all);if(T)out.team=T;}catch(e){console.warn('raceTeam',e);}
  all.filter(r=>r.you&&r.md).forEach(r=>{const md=s.models.find(m=>m.id===r.md.id);if(!md)return;
    const fails=(r.stops||[]).concat(r.dnf&&RACE_FAIL_PART[r.dnf]&&!(r.stops||[]).includes(r.dnf)?[r.dnf]:[]),fk=new Set(fails.map(w=>RACE_FAIL_PART[w]).filter(Boolean));
    const o=byMd[md.id]||(byMd[md.id]={md,ch:{},know:[]});
    // сколько месяцев доводки в серии стоит гонка: 1,5–5 (по длине), сошли рано — меньше; сломавшаяся деталь — ещё 3
    const base=clamp((rc.km||100)/150,1.5,5)*(r.dnf?0.6:1);
    if(md.dv)for(const k in md.dv){const d=md.dv[k],b=dvNow(md,k),add=base+(fk.has(k)?3:0);d.t=(d.t||mi(s))-add;const a=dvNow(md,k);
      if(a>b+0.002){o.ch[k]={b:o.ch[k]?o.ch[k].b:b,a};o.mo=Math.max(o.mo||0,add);}if(a>0.995)delete md.dv[k];}
    if(md.dv&&!Object.keys(md.dv).length)delete md.dv;
    fk.forEach(k=>{const id=md[k];if(!id)return;s.rd.know=s.rd.know||{};if(!s.rd.know[id]&&upgL(id)<rdMaxUpg(s)){s.rd.know[id]=1;o.know.push(k);}});});
  Object.values(byMd).forEach(o=>{const ks=Object.keys(o.ch);if(!ks.length&&!o.know.length)return;out.push(o);const p=parts(o.md);
    const t=ks.map(k=>`${RISK_NAME[k]} ближе к ТЗ: ${dvPair(o.ch[k])}`).concat(o.know.map(k=>`КБ увидело слабое место: ${p[k].name.toLowerCase()} — улучшение дешевле`));
    addLog(`«${o.md.name}» после гонки «${rc.name}»: ${t.join('; ')}.`,'good');});
  return out;}
function L_hist(rc){return rc.win&&!/^Победителей/.test(rc.win)?` В настоящей истории здесь победил ${rc.win}.`:'';}
/* ---------- 0.33: зачёт мотоциклов в совместной гонке ----------
   В больших гонках 1890-х — 1900-х (Париж — Марсель — Париж, Париж — Вена, Париж — Мадрид) и на горных подъёмах трициклы
   и мотоциклы стартовали вместе с автомобилями, но места и призы считали по классам. Приз класса — около трети автомобильного. */
function motoClassResult(s,rc,mres,prize){
  const team=mres.filter(r=>r.you);if(!team.length)return {won:0,best:0,row:null,team};
  const fin=team.filter(r=>!r.dnf),best=fin.length?Math.min(...fin.map(r=>r.pos)):0,mp=prize*0.3,major=!!rc.major,rk=bn('raceRep');let won=0;
  team.forEach(r=>{if(!r.dnf&&r.pos<=3){r.prize=Math.round(mp*[1,0.5,0.25][r.pos-1]/10)*10;won+=r.prize;}});
  s.cash+=won;try{rbudAdd(s,0,won);}catch(_){errQuiet(_);}
  if(best===1)s.rep+=(major?2:1)*rk;else if(best&&best<=3)s.rep+=0.5*rk;
  s.rep=clamp(s.rep,0,100);
  const row=best?team.find(r=>r.pos===best):team[0],md=row&&row.md&&s.models.find(m=>m.id===row.md.id);
  if(md&&best===1)md.raceBoost=Math.max(md.raceBoost||0,mi(s)+(major?6:4));else if(md&&best&&best<=3)md.raceBoost=Math.max(md.raceBoost||0,mi(s)+2);
  s.raceLog.push({y:rc.y,key:rc.key,name:rc.name+' · мотоциклы',model:row?row.label:'',place:best,drv:row?row.drv:'',major:false,team:team.map(r=>r.dnf?0:r.pos),cls:'moto'});
  addLog(`«${rc.name}», класс мотоциклов: ${best?`${best}-е место (${row.drv||'гонщик'}, «${row.label}»)`:'мотоциклы сошли'}${won?`, призовые ${money(won)}`:''}.`,best===1?'good':best?'':'bad');
  const tr={sub:`«${row.label}»${row.drv?' · '+wheelSub82(row):''}`,key:'race|'+rc.key+'|moto',carId:row.md?row.md.id:null,prep:row.prep||1,num:row.num||0,rk:rc.key};
  if(best===1)try{trophyAdd(s,Object.assign({kind:'cup',title:`Класс мотоциклов: ${rc.name}`,story:`Первое место среди мотоциклов в гонке «${rc.name}» (${rc.km.toLocaleString('ru-RU')} км).${L_hist(rc)}`},tr));}catch(e){console.warn('trophy',e);}
  else if(best&&best<=3)try{trophyAdd(s,Object.assign({kind:'medal',title:`${best}-е место среди мотоциклов: ${rc.name}`,story:`Подиум класса мотоциклов в гонке «${rc.name}».`},tr));}catch(e){errQuiet(e);}
  return {won,best,row,team};}
function motoRacePaper(rc,mres,row,k,aw){const s=G,second=mres.find(r=>r.pos===2),gap=second&&second.fin!=null&&row.fin!=null?(second.fin-row.fin)*k:0,drv=wheel82(s,row,'Гонщик компании'),awT=aw?` Лучшему мотоциклу — ${aw.cup.replace(/^(Кубок|Приз|Венок|Золотая|Памятная|Первый|Большой|Национальный)/,m=>m.toLowerCase())}, ${byVerb82(aw.by,'вручает','вручают')} ${aw.by}${aw.music&&aw.music.n?`; оркестр играет ${musAcc82(aw.music.n)}`:''}.`:'';
  return {kicker:'Спорт',own:1,title:`Мотоцикл «${s.company}» — первый в своём классе!`,deck:`${drv} на «${row.label}» — лучший среди мотоциклов в гонке «${rc.name}»${row.fin!=null?` (${fmtRaceTime(row.fin*k)})`:''}`,
    text:`В гонке «${rc.name}» мотоциклы шли вместе с автомобилями, но свой зачёт выиграл мотоцикл «${s.company}». ${second?`Второе место среди мотоциклов — ${second.you?'тоже у '+coName(s,'gen'):second.name}${gap>0?`, отставание ${fmtRaceTime(gap)}${gapNote82(gap,k)}`:''}.`:''}${awT}\nМотоциклисты читают спортивные новости внимательнее всех: спрос на «${row.label}» вырастет на ближайшие месяцы.`,
    carId:row.md?row.md.id:null,carOpt:{prep:row.prep||0,num:row.num||0,country:s.country,y:rc.y},caption:`«${row.label}» компании «${s.company}» — первый среди мотоциклов в гонке «${rc.name}»`,
    hist:rc.img&&IMG[rc.img]?rc.img:'',histCap:rc.name,act:'paperClose',choices:[['К итогам гонки','close']]};}
function racePaper(rc,res,row,k,cup,aw){
  const s=G,second=res.find(r=>r.pos===2),gap=second&&second.fin!=null&&row.fin!=null?(second.fin-row.fin)*k:0,awT=aw?` Победителю — ${aw.cup.replace(/^(Кубок|Приз|Венок|Золотая|Памятная|Первый|Большой|Национальный)/,m=>m.toLowerCase())}, ${byVerb82(aw.by,'вручает','вручают')} ${aw.by}${aw.music&&aw.music.n?`; оркестр играет ${musAcc82(aw.music.n)}`:''}.`:'';
  const drv=wheel82(s,row,'Пилот компании');
  const real=rc.win&&!/^Победителей/.test(rc.win)?rc.win:'',ht=real&&RACE_TEAMS.find(t=>t.from<=rc.y&&t.to>=rc.y&&t.mq.some(m=>real.toLowerCase().includes(m.toLowerCase())));
  const hist=!real?'':ht&&pkIs(ht,s)?`Так было и в настоящей истории: в ${rc.y} году здесь победил ${real}.`:`В настоящей истории эту гонку выиграл ${real}. В этот раз история пошла иначе.`;
  return {kicker:cup?'Кубок Гордона Беннетта':'Спорт',title:cup?`Кубок Гордона Беннетта — у «${s.company}»!`:`«${s.company}» выигрывает ${rc.name}!`,
    deck:`${drv} на «${row.label}» — ${row.km82?`победа в гонке на время: ${row.km82.toLocaleString('ru-RU')} км за ${hoursTxt82(row.hrs82)}`:`первым на финише${row.fin!=null?` за ${fmtRaceTime(row.fin*k)}${row.ss82?' на спецучастках':''}`:''}`}`,
    text:`Гонка «${rc.name}» (${rc.km.toLocaleString('ru-RU')} км) завершилась победой машины «${s.company}». ${second?`Второе место — ${second.you?'тоже у '+coName(s,'gen'):second.name}${second.hrs82?`, отставание ${gapTxt82(second,row,k).replace('−','')}`:gap>0?`, отставание ${fmtRaceTime(gap)}${second.gap82===undefined?gapNote82(gap,k):''}`:''}.`:''}${awT}\n${hist}\nПобеда в гонке — лучшая реклама: покупатели ${rc.major?'по всей стране':'в округе'} только о ней и говорят. Спрос на «${row.label}» вырастет на ближайшие месяцы.`,
    carId:row.md?row.md.id:null,own:1,carOpt:{prep:row.prep||0,num:row.num||0,country:s.country,y:rc.y},caption:`«${row.label}» компании «${s.company}» — победитель гонки «${rc.name}»${row.drv?`, за рулём ${wheelMe82(row)?drv:row.drv}`:''}`,
    hist:rc.img&&IMG[rc.img]?rc.img:'',histCap:real?`В ${rc.y} году в настоящей истории: ${real}`:rc.name,act:'paperClose',choices:[['К итогам гонки','close']]};
}
function openRaceResult(){
  const L=lastRace;if(!L)return;const s=G,{rc,res,k,won}=L,lead=res[0];
  const rowH=(r,lead)=>{const sec=r.fin!=null?r.fin*k:0,avg=r.km82?Math.round(r.km82/r.hrs82):sec>0?Math.round((r.ss82||rc.km)/(sec/3600)):0,/* 0.82 (82.27): гонка на время — километры и круги */t=r.dnf?`<span class="bad">сход${r.dnf&&r.dnf!=='сошёл'?': '+esc(r.dnf):''}</span>`:(r.pos===1||!lead?r.km82?`<b>${r.km82.toLocaleString('ru-RU')} км</b><small>за ${hoursTxt82(r.hrs82)}</small>`:`<b>${fmtRaceTime(sec)}</b>`:gapTxt82(r,lead,k)||fmtGap((r.fin-lead.fin)*k))+(avg?`<small class="muted">${avg} км/ч</small>`:'');
    const car=r.you?r.label:r.pmy?`«${r.label}» · частник на вашей машине`:r.priv?`${r.label} · частник`:r.cls==='moto'?r.label:r.name;
    return `<tr class="${r.you?'you':r.pmy?'mine':''}"><td class="n">${r.dnf?'—':r.pos}</td><td>${d89Row(r)}${esc(r.drv||'—')}<small>${esc(car)}</small></td><td class="n">${t}${r.prize?`<small class="good">${money(r.prize)}</small>`:''}</td></tr>`;};
  const rows=res.filter((r,i)=>i<10||r.you||r.pmy).map(r=>rowH(r,lead)).join('');
  // 0.33: мотоциклы — свой зачёт, своя таблица
  const MR=L.mres||[],ML=L.M,mrows=MR.length?`<div class="label" style="margin-top:14px">🏍 Мотоциклы — свой зачёт</div><table class="pl res" style="margin-top:4px">${MR.map(r=>rowH(r,MR[0])).join('')}</table>
    ${ML&&ML.team.length?`<p class="small" style="margin-top:6px">${ML.best?`Ваш лучший мотоцикл — <b>${ML.best}-е место</b> в классе.`:'Ваши мотоциклы не доехали до финиша.'}${ML.won?` Призовые класса: <b class="good">${money(ML.won)}</b>.`:''}</p>`:''}`:'';
  const nPv=res.filter(r=>r.priv).length,pr=privRule(rc);
  const champs=raceChamps(rc).map(id=>{const tb=champTable(s,id,rc.y),me=tb.findIndex(r=>r.you),C=CHAMPS[id];
    return `<div class="label" style="margin-top:14px">${C.name(rc.y)} ${rc.y}</div><table class="pl" style="margin-top:4px">${tb.slice(0,4).concat(me>=4?[tb[me]]:[]).map(r=>`<tr class="${r.you?'you':''}"><td class="n">${tb.indexOf(r)+1}</td><td>${d89M(s,r.n,rc.y)}${esc(r.n)}</td><td class="n">${r.el?'':'['}${fmtPts(id,r.pts)}${r.el?'':']'}</td></tr>`).join('')}</table>`;}).join('');
  openSheet(`<div class="row"><div><span class="label">${raceWhen80(rc)} · ${hostName(rc.c)}</span><h2 style="margin-top:2px">Итоги: ${esc(rc.name)}</h2></div><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
    <p class="small muted" style="margin-top:4px">${rc.match?esc(MATCH_ST[rc.kind]||'')+' · '+esc(rc.venue):RTYPE[rc.t]} · ${rc.km.toLocaleString('ru-RU')} км · у победителя — ${lead&&lead.ss82?`сумма времени спецучастков (около ${lead.ss82.toLocaleString('ru-RU')} км)`:`время ${rc.kind==='record'?'заезда':'всей гонки'}`}, у остальных — отставание от него; ниже — средняя скорость</p>
    ${L.cup?`<p class="good" style="margin-top:8px"><b>🏆 ${esc(L.cup)}</b></p>`:''}
    ${typeof legRaceHTML82==='function'?legRaceHTML82(L):''}
    ${(()=>{try{if(rc.match||rc.dx)return '';const a=awardOf(rc,s);if(!a)return '';if(L.best&&L.best<=3)return awardCard(a,L.best);const M=L.M;if(M&&M.best&&M.best<=3)return awardCard(Object.assign({},a,{cup:a.cup+' — зачёт мотоциклов'}),M.best);return '';}catch(e){console.warn('award',e);return '';}})()}
    ${MR.length?'<div class="label" style="margin-top:12px">Автомобили</div>':''}<table class="pl res" style="margin-top:${MR.length?4:10}px"><tr><th class="n">#</th><th>Пилот, марка</th><th class="n">Время / отставание</th></tr>${rows}</table>
    ${L.carIn===false?'':`<p style="margin-top:10px">${rc.match?(L.best===1?`<b>${rc.kind==='record'?'Ваше время лучше!':'Вы первым на финише!'}</b>`:L.best?(rc.kind==='record'?'Соперник оказался быстрее.':'Соперник первым на финише.'):'Ваша машина не доехала до финиша.'):L.rx?(L.best?`Ваше место — <b>${L.best}-е</b>.`:'Вы не доехали до финиша.'):L.best?`Лучший результат команды — <b>${L.best}-е место</b>.`:'Ни одна машина команды не добралась до финиша.'}${won-(ML?ML.won:0)?` ${L.rx?'Заработано':'Призовые'}: <b class="good">${money(won-(ML?ML.won:0))}</b>.`:''}</p>`}
    ${mrows}
    ${L.rx&&L.rx.lines.length?`<div class="label" style="margin-top:12px">Для гонщика</div>${L.rx.lines.map(t=>`<p class="small" style="margin-top:4px">${esc(t)}</p>`).join('')}`:''}
    ${nPv&&!rc.match?`<p class="small muted" style="margin-top:6px">Частников на старте: ${nPv}. ${esc(pr.txt)}</p>`:''}
    ${L.chal&&L.chal.res!=='draw'?`<p class="${L.chal.res==='win'?'good':'bad'}" style="margin-top:8px"><b>⚔️ ${L.chal.match?esc(MATCH_ST[L.chal.C.type]||'Пари')+' с '+esc(L.chal.C.mq)+' '+(L.chal.res==='win'?'выиграна':'проиграна'):'Пари с '+esc(L.chal.C.mq)+' '+(L.chal.res==='win'?'выиграно':'проиграно')}: ${L.chal.res==='win'?'+':'−'}${money(L.chal.C.stake)}</b>${!L.chal.match&&L.chal.them<999?` <span class="small muted">(их лучшая машина — ${L.chal.them}-я)</span>`:''}</p>`:''}
    ${L.rc.match&&(L.vMe||L.vTh)?`<p class="small" style="margin-top:4px">${L.rc.kind==='record'?'Скорость на заезде':'Средняя скорость'}: вы — <b>${L.vMe?L.vMe+' км/ч':'—'}</b>, ${esc(L.rc.rv.n)} — <b>${L.vTh?L.vTh+' км/ч':'—'}</b>${L.rc.purse&&L.best===1?` · сбор с трибун ${money(L.rc.purse)}`:''}</p>`:''}${L.lsr?`<p class="good" style="margin-top:6px"><b>📈 Быстрее мирового рекорда: ${L.lsr.v} км/ч</b> <span class="small muted">(рекорд — ${L.lsr.old[1]} км/ч, ${esc(L.lsr.old[2])})</span></p>`:''}
    ${(L.dev||[]).length?`<div class="label" style="margin-top:14px">Гонка — испытание</div>${L.dev.map(o=>{const p=parts(o.md);return `<p class="small good" style="margin-top:4px">🔧 <b>«${esc(o.md.name)}»</b>: ${Object.keys(o.ch).map(k=>`${RISK_NAME[k]} ближе к ТЗ (${dvPair(o.ch[k])})`).concat(o.know.map(k=>`слабое место — ${esc(p[k].name.toLowerCase())}: улучшение в КБ дешевле`)).join('; ')}${o.mo?` — как ${String(Math.round(o.mo*10)/10).replace('.',',')} мес. доводки в серии`:''}.</p>`;}).join('')}`:''}
    ${L.dev&&L.dev.team?raceTeamHTML(L.dev.team):''}
    ${(L.inj||[]).length?`<div class="label" style="margin-top:14px">Травмы</div>${L.inj.map(o=>`<p class="small ${o.mine?'bad':'muted'}" style="margin-top:4px">🏥 <b>${esc(o.nm)}</b> (${esc(o.car)}): ${esc(o.txt)} — ${o.retire?'уходит из гонок':'вернётся '+miDateIn(o.until)}</p>`).join('')}`:''}
    ${champs}${rc.match?'':dchMini(s,rc.y)}
    <button class="btn primary block" style="margin-top:16px" data-act="close">Дальше</button>`);
}
