/* ================= 0.81 · экономика, ТЗ 81.47 (часть 1): СОПЕРНИКИ ОТВЕЧАЮТ НА ДАВЛЕНИЕ ДАВЛЕНИЕМ =================
   Слово автора (14 декабря): «Пусть конкуренты отвечают более оперативно и агрессивно… пусть стараются!»; «компьютерные игроки слабо
   отвечают на усилия игрока: не пытаются активнее развивать технологии, выходить на новые рынки. Пусть будут более активные, чем
   в истории, и отвечают на давление давлением, но в рамках правил игры, а не искусственных ограничений и лимитов».
   Было (17b-bots.js, 17c-firms.js): фирма отвечала, только потеряв долю против своей истории (и ходила раз в квартал, с жребием);
   модель-ответ — через 14–22 месяца; живая марка — не больше трёх первенств за партию, одно первенство в мире раз в два года,
   новые страны — не больше трёх сразу и раз в три года на страну. Теперь:
     • давление игрока — его доля в классах фирмы на её рынке (от 10 % или больше доли самой фирмы) — повод отвечать сразу,
       даже если по истории продажи фирмы целы; фирма под давлением ходит каждый месяц, а не раз в квартал по жребию;
     • ответ быстрее: модель-ответ у фирмы с деньгами (касса не меньше пятой части годовой выручки) — за 6–12 месяцев
       (модернизация готовой машины), у прочих — на треть быстрее прежнего; поток — на треть быстрее;
     • живые марки: лаборатория пробует опередить историю каждый месяц (а не раз в год), предел «три первенства» снят — держит
       только своя касса и годовой промежуток у самой марки; новые страны — без предела «три сразу», раз в год на страну, и первым —
       домашний рынок игрока, если игрок продаёт у неё дома (ответный удар), иначе — самый большой рынок; всё — за свои деньги
       по прежним ценам входа (импортёр, отделение, сборка, завод).
   Мера — замер ботом (журнал сессии): ответов соперников и доля игрока против 0.80. */
const PRESS81={sh:0.1,acc:0.6,fastCash:0.2};
// свои ходы — со своим потоком случайных чисел (от даты и имени): мир, где игрок не давит, не сдвигается от лишних бросков
function rnd81(key,fn){const R0=Math.random;let k=0;Math.random=()=>maRnd(key+'|'+(k++));try{return fn();}finally{Math.random=R0;}}

// давление игрока на фирму: наибольшая доля игрока в классах фирмы на её рынке (и во сколько раз она больше доли самой фирмы)
const P81C=new WeakMap();   // давление считается раз в месяц на фирму и порог (его зовут цена, план, кредит, КБ)
function press81(s,F,cp){try{if(yf(s)<NEST_Y0)return 0;const t81=mi(s),c81=P81C.get(F);if(c81&&c81.t===t81&&c81.sh===PRESS81.sh&&c81.L===s.last)return c81.v;const v81=press81raw(s,F,cp);P81C.set(F,{t:t81,sh:PRESS81.sh,L:s.last,v:v81});return v81;}catch(e){errQuiet(e);return 0;}}
function press81raw(s,F,cp){try{/* до массового рынка — как в 17b: великие марки живут по истории */const mk=s.last&&s.last.mk&&s.last.mk[F.c],SG=mk&&mk.segs;if(!SG)return 0;let p=0;
    for(const g of firmSegsF(F,cp)){const z=SG[g];if(!z||!(z.size>0))continue;const you=(z.you||0)/z.size,own=(F.sh&&F.sh[g])||0;if(you>=0.04&&you>=0.5*own&&(you>=PRESS81.sh||you>=own))p=Math.max(p,you);}/* давит на эту фирму: игрок в классе — не меньше половины её самой */return p;}catch(e){errQuiet(e);return 0;}}
// ответ быстрее: новая программа фирмы (модель, поток, реклама) — на срок под её деньги
function press81Speed(F,t){const P=F.prog;if(!P||P.s81||!(P.at>t))return;P.s81=1;const rich=(F.cash||0)>=PRESS81.fastCash*(F.r12||F.h12||0),left=P.at-t;
  if(P.k==='model')P.at=t+(rich?Math.max(6,Math.min(12,Math.round(left*0.5))):Math.max(8,Math.round(left*0.67)));
  else if(P.k==='line')P.at=t+Math.max(9,Math.round(left*0.67));
  else if(P.k==='ad')P.at=t+Math.max(1,Math.round(left*0.67));}
{const f0=firmPlan;firmPlan=function(s,r,F,cp,i,SG,bot){let p=0;try{if(!F.mo&&!F.kf){p=press81(s,F,cp);if(p>0){F.turn=1;F.gr=Math.max(F.gr||0,Math.min(0.3,p));}}}catch(e){errQuiet(e);}
  const had=F.prog,r0=f0.apply(this,arguments);try{if(p>0&&F.prog&&F.prog!==had)press81Speed(F,mi(s));}catch(e){errQuiet(e);}return r0;};firmPlan.orig=f0.orig||f0;}
// фирма под давлением ходит каждый месяц: после обычного хода фирм — ещё ход тех, на кого давит игрок
{const f0=firmsMonth;firmsMonth=function(s,r){const r0=f0.apply(this,arguments);try{if(!firmsOn(s)||!s.firms)return r0;const t=mi(s),y=yf(s);
    for(const k in s.firms){if(/^[mk]:/.test(k))continue;const F=s.firms[k];if(!F||F.st!=='ok'||F.prog||F.mo||F.kf)continue;if(F.p81t===t)continue;const cp=firmCp(F);if(!cp||cp.imp||pkIs(cp,s))continue;
      if(y>=1939&&isWar(s.y,s.m,F.c))continue;if(!(F.h12>=FD_CAR.min*cpi(s))||y-(cp.since||1895)<3)continue;const p=press81(s,F,cp);if(!(p>0))continue;
      const mk=r.mk&&r.mk[F.c],SG=mk&&mk.segs;if(!SG)continue;const bot=!!(s.bots&&s.bots[coKey(cp.n)]&&!s.bots[coKey(cp.n)].dead&&s.bots[coKey(cp.n)].c===F.c);F.p81t=t;rnd81('fp81|'+k+'|'+t,()=>firmPlan(s,r,F,cp,F.i,SG,bot));}}catch(e){errQuiet(e);}return r0;};}
// живые марки: лаборатория — каждый месяц, без предела «три первенства»; промежуток — год у самой марки
{const f0=botFirst;botFirst=function(s,B,y){if(y<NEST_Y0)return f0.apply(this,arguments);   /* до массового рынка — прежние правила */const n0=B.firsts||0,g0=s.botFirstY;B.firsts=0;s.botFirstY=B.bf81||-99;let r=null;
  try{r=y-(B.bf81||-99)>=1?f0.apply(this,arguments):null;}finally{B.firsts=n0+(r?1:0);s.botFirstY=r?y:g0;if(r)B.bf81=y;}return r;};}
// новые страны: без предела «три сразу», раз в год на страну; первым — домашний рынок игрока, если игрок продаёт у марки дома
function botExp81(s,B,y){if(!B||B.dead||B.gone)return null;const cp=(COMPS[B.c]||[]).find(x=>x.n===B.n);if(!cp||!compAlive(cp,s))return null;B.xpY=B.xpY||{};B.pres=B.pres||{};
  if(y<NEST_Y0||y-(B.xp81y||-99)<1)return null;   // сверх своего обычного хода — с массового рынка (1908) и не чаще раза в год
  const mk=c=>(s.mkY&&s.mkY[c])||0,hit=s.country!==B.c&&dealerCount(s,B.c)>0;
  const cs=Object.keys(COUNTRIES).filter(c=>c!==B.c&&botPres(s,B,c)<4&&y-(B.xpY[c]||0)>=1&&!isWar(s.y,s.m,c)&&!(typeof warCut==='function'&&warCut(s,c))).sort((a,b)=>(hit&&b===s.country)-(hit&&a===s.country)||mk(b)-mk(a));
  const c=cs[0];if(!c)return null;const lv=(B.pres[c]||0)+1,cost=botCost(B,BOT_XP_COST[lv],BOT_XP_FLOOR[lv]*cpi(s));if(!(B.cash>=cost*1.5))return null;   // идёт, только если после входа касса не пуста
  B.cash-=cost;B.pres[c]=lv;B.xpY[c]=y;B.xp81y=y;const ret=hit&&c===s.country;
  return {w:lv>=3||ret?3:2,t:`${B.n} ${lv===4?'строит завод':lv===3?'открывает сборку':lv===2?'открывает отделение':'нашла импортёра'} ${BOT_IN[c]||'за границей'}`,
    txt:`${B.n} ${lv===1?'договорилась с импортёром':lv===2?'открыла своё отделение':lv===3?'начала сборку машин из комплектов':'строит собственный завод'} ${BOT_IN[c]||'за границей'} за ${money(cost)}${ret?` — ответ на ваши продажи ${BOT_IN[B.c]||'у неё дома'}: теперь она пришла на ваш рынок`:': марка идёт на рынки активнее, чем в истории'}.`};}
{const f0=botsMonth;botsMonth=function(s,r){const r0=f0.apply(this,arguments);try{if(!botsOn(s)||!s.bots)return r0;const y=yf(s);
    Object.values(s.bots).forEach((B,bi)=>{if(B.gone||B.dead)return;let o=null;try{o=botExp81(s,B,y);}catch(e){errQuiet(e);}
      if(!o&&y>=NEST_Y0&&s.m!==(bi*5+2)%12)try{o=rnd81('bf81|'+B.n+'|'+mi(s),()=>botFirst(s,B,y));}catch(e){errQuiet(e);}   // в свой месяц botFirst уже звали — второй раз не зовём
      if(o){botLog(B,s,o.t);try{const cp=(COMPS[B.c]||[]).find(x=>x.n===B.n),i=(COMPS[B.c]||[]).indexOf(cp),F=s.firms&&s.firms[B.c+':'+i];if(F)firmNote(s,r,F,{w:o.w||2,k:'bot81',t:o.t,txt:o.txt});else (r.riv=r.riv||[]).push({n:B.n,bn:B.n,c:B.c,i,t:o.t,txt:o.txt,w:o.w||2,k:'bot81'});}catch(e){errQuiet(e);}}});}catch(e){errQuiet(e);}return r0;};}
