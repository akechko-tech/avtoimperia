/* ================= 0.82 · календарь и серии, 82.19 п. 1: СКОЛЬКО СЕРИЙ ВЕДЁТ ФИРМА =================
   Решение автора 17 декабря: «1 строго, 2 максимум 4–5» — пределы строго, превышения за деньги нет.
   • Число серий — по ступени гоночного отдела (SERCAP82): без отдела — ни одной, «Гоночная мастерская» — 1, «Заводская команда» — 2, «Гоночный
     отдел» — 3, «Спортивный департамент» — 4, «Гоночная фабрика» — 4, «Экспериментальный цех» — 5. Промежуточные ступени — на проверку автору.
   • С 1950 года этап серии, на которую отдел не записан, — только у себя в стране (разовый старт); этап серии с записью (NASCAR, IMSA…) — только
     записанной марке. Без отдела с 1920 года — гонки своей страны (раньше заводы возили машины сами, гоночных отделов не было).
   • Бригада серии и убывающая слава — 44zn-crew82.js (сессия «экономика»).
   • Старая партия, где записано больше предела: игрок выбирает, что оставить (карточка «Серии сезона»), на следующем ходу лишние снимаются;
     по умолчанию остаются серии рынков, где фирма продаёт. */
const SERCAP82=[0,1,2,3,4,4,5];
function serCap82(s){return SERCAP82[clamp(s&&s.rdept||0,0,SERCAP82.length-1)];}
function serIs82(id){return !!id&&id!=='gp'&&id!=='gpx';}   // «Сезон Гран-при» — счёт газет, а не серия
function serNm82(id,y){return CHAMPS[id]?CHAMPS[id].name(y):SER81_DEF[id]?ser81Name(id,y):id;}
function serQ82(id,y){const n=serNm82(id,y);return n.includes('«')?n:`«${n}»`;}
// серии, где фирма уже едет: два этапа за границей в этом или прошлом году. В сценарии о Ле-Мане по умолчанию — только чемпионат марок, но сезон «Формулы-1»,
// начатый в прошлой версии игры (два Гран-при в мае и июне), в августе не обрывается
function serRan82(s,y){const n={};(s.raceLog||[]).forEach(x=>{if(!x||x.y!==y&&x.y!==y-1||x.cls==='moto'||!(x.place>0))return;const rc=RACES.find(r=>r.key===x.key);if(!rc||rc.match||SOLO82.has(rc.id)||hostOf82(rc)===s.country)return;const id=serOf80(rc);if(id&&serIs82(id))n[id]=(n[id]||0)+1;});return Object.keys(n).filter(k=>n[k]>1);}
const SER82_C=new Map();
function serSig82(s,y){const mn=serMain82(s);let k=mn+(mn?(s.raceLog||[]).length:'')+y+'|'+(s.rdept||0)+'|'+s.country+'|'+RACES.length+'|';try{k+=JSON.stringify(s.reg81&&s.reg81[y]||0).length+JSON.stringify(Object.keys(s.reg81&&s.reg81[y]||{}))+JSON.stringify(s.ser80||0)+(seasonReg80(s,y)?1:0)+Object.keys(s.dealers||{}).length;}catch(e){errQuiet(e);}return k;}
// все серии, на которые фирма хочет ехать, по порядку: запись, решение игрока, по умолчанию
let SER82_IN=0;
// сценарий о Ле-Мане («Форд против Феррари», обе стороны; 82.34 п. 2): команда — в чемпионате мира спортивных машин; остальные серии — решение игрока, сами не включаются
function serMain82(s){const L=s&&s.leg&&!s.leg.done&&typeof legById==='function'?legById(s.leg.id):null;return L&&(L.id==='fer64'||L.race&&L.race.k&&Object.keys(L.race.k).some(k=>/^lemans-/.test(k)))?'wsc':'';}
const joined82=(s,y,id)=>SERJ82.f(s,y,id),SERJ82={f:null};
function serWant82(s,y){const L=[];const put=id=>{if(serIs82(id)&&!L.includes(id))L.push(id);};const R=s.reg81&&s.reg81[y]||{};Object.keys(R).filter(k=>R[k]).sort((a,b)=>(R[a].t||0)-(R[b].t||0)).forEach(put);if(seasonReg80(s,y))put('wc');
  const ids=[...new Set(RACES.filter(r=>r.y===y&&!r.match).map(serOf80).filter(Boolean))].filter(id=>serIs82(id)&&!ser81Need(id,y)),E=s.ser80&&s.ser80[y]||{};
  ids.filter(id=>E[id]===true).forEach(put);const nx=L.length;SER82_IN++;try{const mn=serMain82(s),rn=mn?serRan82(s,y):[];ids.filter(id=>E[id]===undefined&&(mn?id===mn||rn.includes(id):joined82(s,y,id))).forEach(put);}finally{SER82_IN--;}L.nx=nx;/* записано и выбрано игроком; остальное — по умолчанию, место уступает */return L;}
function serOn82(s,y){const k=serSig82(s,y);let L=SER82_C.get(k);if(!L){L=serWant82(s,y).slice(0,serCap82(s));if(SER82_C.size>200)SER82_C.clear();SER82_C.set(k,L);}return L;}
{const f0=serJoined80;SERJ82.f=f0;serJoined80=function(s,y,id){if(SER82_IN||!s||s.mode==='racer'||!serIs82(id)||!ser81Need(id,y)&&!RACES.some(r=>r.y===y&&!r.match&&serOf80(r)===id))return f0.apply(this,arguments);return serOn82(s,y).includes(id);};}
function serFull82(s,y){const n=serWant82(s,y).nx,c=serCap82(s);return n>=c?(c?`Отдел ведёт ${Math.min(n,c)} ${plural(Math.min(n,c),'серию','серии','серий')} из ${c}; больше — после расширения отдела`:'Серии ведёт гоночный отдел — откройте «Гоночную мастерскую»'):'';}
// запись в серию: место в отделе; «Формула-1» с 1981 года — одна запись вместо двух (заявка на сезон и запись в чемпионат)
{const f0=ser81Do;ser81Do=function(s,id,y){if(s&&s.mode!=='racer'&&!ser81Reg(s,id,y)&&ser81Open(s,id,y)&&!(id==='wc'&&seasonReg80(s,y))){const w=serFull82(s,y);if(w)return w;}
    if(id==='wc'&&y>=SEASON_F1Y80&&!seasonReg80(s,y)&&ser81Open(s,id,y)&&!ser81Reg(s,id,y)){if(!(s.rdept>=1&&typeof formulaCar==='function'&&formulaCar(s,y)))return 'Нужен гоночный отдел и своя формульная машина';
      const bond=seasonBond80(s,y);if(bond+ser81Fee(s,id,y).fee>s.cash)return 'Не хватает денег на взнос и залог новичка';const m=f0.apply(this,arguments);if(!m){s.cash-=bond;s.season80=s.season80||{};s.season80[y]={f1:1,bond,back:0,miss:0};if(bond)addLog(`Залог новичка «Формулы-1» — ${money(bond)}: вернут по ${money(4e6)} в месяц.`,'');}return m;}
    return f0.apply(this,arguments);};}
{const f0=seasonJoin80;seasonJoin80=function(s,y){if(s&&!seasonReg80(s,y)&&seasonOpen80(s,y)&&!ser81Reg(s,'wc',y)){const w=serFull82(s,y);if(w){toast(w);return false;}}
    const r=f0.apply(this,arguments);if(r&&!ser81Reg(s,'wc',y)){const F=ser81Fee(s,'wc',y);if(F.fee<=s.cash){s.cash-=F.fee;try{rbudAdd(s,F.fee,0);}catch(e){errQuiet(e);}}s.reg81=s.reg81||{};s.reg81[y]=s.reg81[y]||{};s.reg81[y].wc={fee:F.fee,t:s.y*12+s.m};}return r;};}

/* ---------- куда пускают по составу серий ---------- */
function serWhy82(rc,s){if(!rc||!s||s.mode==='racer'||rc.match||rc.dx||rc.rec)return '';const h=hostOf82(rc),own=h===s.country;
  if(rc.ser81)return serJoined80(s,rc.y,rc.ser81)?'':`Серия ${serQ82(rc.ser81,rc.y)} — только записанным маркам`;
  if(rc.y>=1920&&!(s.rdept>0)&&!own&&COUNTRIES[h])return 'Без гоночного отдела — только гонки своей страны: откройте «Гоночную мастерскую»';
  if(rc.y>=1950&&!own&&!SOLO82.has(rc.id)){const id=serOf80(rc);if(serIs82(id)&&!serJoined80(s,rc.y,id))return `Этап серии ${serQ82(id,rc.y)} — отдел на неё не записан`;}return '';}
// гонки, куда и в истории приезжали разово: «Инди», Ле-Ман, Дейтона, Себринг, «Милле Милья», «Тарга», Монте-Карло, «Дакар», «Сафари»
const SOLO82=new Set(['indy','lemans','daytona24','sebring','mille','targa','mcrally','dakar','safari','nurb1000']);
function serBlock82(rc,s){try{return !!serWhy82(rc,s);}catch(e){errQuiet(e);return false;}}
{const f0=raceEligible;raceEligible=function(r,s){return f0.apply(this,arguments)&&!(serBlock82(r,s)&&!(s.chal&&s.chal.acc&&s.chal.rk===r.key));};}
{const f0=raceStatus;raceStatus=function(rc,s){const S=f0.apply(this,arguments);try{if(S&&S[2]===false&&s&&!(s.raceDone&&s.raceDone[rc.key]!==undefined)&&!(s.cres&&s.cres[rc.key])&&/^(Нужны дилеры|Нет присутствия|Нет машины|Скоро)/.test(S[0])&&racePresent81(rc,s)&&!(s.chal&&s.chal.acc&&s.chal.rk===rc.key)){const w=serWhy82(rc,s);if(w)return [w,'muted',false];}}catch(e){errQuiet(e);}return S;};}

/* Расход бригады в месяц и убывающая слава (82.19, раздел 1, п. 2 и 5) — сессия «экономика»: 44zn-crew82.js (serCrew82, fameK82). */
function serBrig82(s,id,y){return typeof serCrew82==='function'?serCrew82(s,id,y):0;}

/* ---------- старая партия: записано больше предела ---------- */
function serOver82(s,y){if(!s||s.mode==='racer')return null;const L=serWant82(s,y),W=L.slice(0,L.nx),c=serCap82(s);return W.length>c?{y,W,c}:null;}
// по умолчанию — серии рынков, где фирма продаёт: сначала своя страна, потом страны присутствия, потом мировые
// есть ли у фирмы машина хоть на один этап серии (правила серии — serCarWhy82): место в отделе без машины — пустое
function serHasCar82(s,id,y){try{return RACES.filter(r=>r.y===y&&!r.match&&serOf80(r)===id&&!r.noplay82).some(r=>raceCarsFor(s,r).length>0);}catch(e){errQuiet(e);return true;}}
function serKeepDef82(s,O){const w=id=>{const D=SER81_DEF[id],r=D?D.reg:'world';const here=D?ser81Here(s,id,O.y):true;return (r===s.country?4:r==='world'||r==='eu'?3:here?2:0)+(CHAMPS[id]&&CHAMPS[id].big?1:0)-(serHasCar82(s,id,O.y)?0:6);};
  return O.W.map((id,i)=>[id,w(id)-i*.01]).sort((a,b)=>b[1]-a[1]).slice(0,O.c).map(x=>x[0]);}
function serKeep82(s,O){const P=s.serPick82;const L=P&&P.y===O.y?P.keep.filter(id=>O.W.includes(id)):serKeepDef82(s,O);return L.slice(0,O.c);}
function serTrim82(s,y){const O=serOver82(s,y);if(!O)return [];const K=serKeep82(s,O),out=O.W.filter(id=>!K.includes(id));
  s.ser80=s.ser80||{};s.ser80[y]=s.ser80[y]||{};out.forEach(id=>{if(s.reg81&&s.reg81[y])delete s.reg81[y][id];if(id==='wc'&&s.season80&&s.season80[y])delete s.season80[y];else if(!ser81Need(id,y))s.ser80[y][id]=false;});
  K.forEach(id=>{if(!ser81Need(id,y))s.ser80[y][id]=true;});s.serPick82=null;SER82_C.clear();
  addLog(`Гоночный отдел «${RDEPT[s.rdept||0].name}» ведёт не больше ${O.c} ${plural(O.c,'серии','серий','серий')}. Сняты с сезона ${y}: ${out.map(id=>serNm82(id,y)).join(', ')||'—'}.${K.length?` Остались: ${K.map(id=>serNm82(id,y)).join(', ')}.`:''}`,'');return out;}
{const f0=raceAutoMonth;raceAutoMonth=function(s){try{if(s&&s.mode!=='racer'){serTrim82(s,s.y);if(s.m>=8)serTrim82(s,s.y+1);}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=step;step=function(){const s=G,a=arguments.length;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!a)rhSer82(s);}catch(e){errQuiet(e);}return r;};}
// помощник: осенью выбирает серии на следующий год — в пределах ступени и бюджета (рынки, где продаём)
function rhSer82(s){if(!s||s.mode==='racer'||!(s.rdept>=1)||typeof rhOn80!=='function'||!rhOn80(s,'car')||s.m<9)return;const y=s.y+1,cap=(s.tm&&s.tm.cap)||raceAutoCapDef(s);let left=serCap82(s)-serWant82(s,y).nx;if(left<=0)return;if(serMain82(s))return;
  const L=ser81Avail(s,y).filter(id=>!ser81Reg(s,id,y)&&ser81Open(s,id,y)&&serHasCar82(s,id,s.y)).map(id=>{const D=SER81_DEF[id],r=D?D.reg:'world',F=ser81Fee(s,id,y);return {id,F,w:(r===s.country?3:r==='world'?(id==='wc'?2:1.5):1)};}).filter(x=>x.F.fee<=cap*.15&&s.cash>x.F.fee*5).sort((a,b)=>b.w-a.w);
  const got=[];for(const x of L){if(left<=0||got.length)break;if(!ser81Do(s,x.id,y)){got.push(serNm82(x.id,y));left--;}}if(got.length)addLog(`Помощник гоночного отдела: на ${y} год — ${got.join(', ')} (серий у отдела — ${serWant82(s,y).length} из ${serCap82(s)}).`,'');}

/* ---------- карточка ---------- */
function serHead82(s,y){const c=serCap82(s),L=serOn82(s,y),O=serOver82(s,y),K=O?serKeep82(s,O):[],b=L.reduce((a,id)=>a+serBrig82(s,id,y),0);
  if(O)return `<p class="small warn" style="margin-top:6px"><b>Отдел «${esc(RDEPT[s.rdept||0].name)}» ведёт не больше ${c} ${plural(c,'серии','серий','серий')}, записано — ${O.W.length}.</b> Оставьте ${c}; остальные снимутся на следующем ходу.</p><div class="chips" style="margin-top:4px">${O.W.map(id=>`<button class="chip ${K.includes(id)?'on':''}" data-act="serKeep82" data-k="${esc(id)}" data-y="${y}">${esc(serNm82(id,y))}</button>`).join('')}</div>`;
  return `<p class="small" style="margin-top:6px"><b>${c?`Серий у отдела — ${L.length} из ${c}`:'Без гоночного отдела серий нет — только гонки своей страны'}</b>${L.length?`: ${esc(L.map(id=>serNm82(id,y)).join(', '))}`:''}${b?` · бригады серий ≈ ${money(b)} в месяц`:''}.${c&&c<5?' Больше — после расширения отдела.':''}</p>`;}
{const f0=serCard80;serCard80=function(s){let h=f0.apply(this,arguments);if(!s||s.mode==='racer')return h;try{const y=s.m>=10?s.y+1:s.y;if(!h&&!(s.rdept>0)&&!Object.keys(s.reg81&&s.reg81[y]||{}).length)return h;
      // серии с записью и взносом — в карточке «Запись в серии» ниже: здесь их «Едем» ничего не записывал
      let nd=0;h=h.replace(/<div class="row" style="margin-top:6px"><div><b>(?:(?!<div class="row")[\s\S])*?data-act="ser80" data-k="([^"]+)"(?:(?!<div class="row")[\s\S])*?<\/button><\/div><\/div>/g,(t,k)=>{if(k==='gpx'||!ser81Need(k,y))return t;nd++;return '';}).replace(/<div class="chips">(?=<button class="chip[^>]*data-act="ser80")/g,'<div class="chips" style="flex-wrap:nowrap;flex:none">');
      if(nd)h=h.replace(/<\/section>$/,'<p class="small muted" style="margin-top:6px">Серии с записью и взносом (NASCAR, ралли, туринг…) — в карточке «Запись в чемпионаты» ниже.</p></section>');
      const x=serHead82(s,y)+(y!==s.y&&serOver82(s,s.y)?serHead82(s,s.y):'');if(!h)h=`<section class="card" id="sec-ser80"><h2>Серии сезона ${y}</h2></section>`;return h.replace('</h2>','</h2>'+x);}catch(e){errQuiet(e);return h;}};}
{const f0=ser81Card;ser81Card=function(s){let h=f0.apply(this,arguments);if(!h)return h;try{[s.y,s.y+1].forEach(y=>{const w=serFull82(s,y);if(w)h=h.replace(new RegExp(`(<button class="chip" data-act="ser81" data-k="[^"]*" data-y="${y}")>Записаться`,'g'),`$1 disabled title="${esc(w)}">${serCap82(s)?'Мест нет':'Нужен отдел'}`);});}catch(e){errQuiet(e);}return h;};}
// мест для пилотов по контракту: три, и ещё по два на каждую серию сверх первой (не больше двенадцати)
seatMax82=function(s){if(!s||s.mode==='racer')return 3;let n=0;try{n=Math.min(serCap82(s),serWant82(s,s.y).nx||0);}catch(e){errQuiet(e);}return clamp(3+2*Math.max(0,n-1),3,12);};
