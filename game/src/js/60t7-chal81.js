/* ===== 0.81 · сценарии (81.10): вызовы — кто вызывает, карточка соперника, цифры обеих сторон =====
   Слово автора (партия «Вольво» 1927–1931): «вызывать должны те, кто есть на моих рынках»; «хочу понимать, сколько они сейчас продают
   за тот период, за который будем соревноваться, и сколько продаю я; и немного о том, что это за Tidaholm».
   • Вызов на гонку — только на гонку в своей стране или в стране, где у вас есть дилеры (как приглашения 81.Т19 сессии «трассы»).
     Вызов на продажи и так приходил только от марки вашего рынка и класса (offerSales).
   • Карточка соперника в газете вызова: две строки по истории марки (BIO81, с источником) и что о ней знает игра — страна, с какого
     года на рынке, что выпускает, сколько машин за год.
   • Цифры вызова на продажи: за три месяца в этом классе и на этом рынке — у вас и у соперника; прогноз на срок вызова при том же
     темпе; фора; шанс выиграть — словами и в процентах.
   «×» у вызова в «Делах» — 61z5-tips81.js. */

/* ---------- кто вызывает: гонка — в своей стране или там, где есть дилеры ---------- */
// гонка без страны игры (c: 'intl' — Гран-при Испании, Бельгии и т. п.) — только если вы уже торгуете за границей
function chal81RaceOk(s,rc){if(!rc||!s)return true;const c=rc.c;if(c===s.country)return true;
  try{if(COUNTRIES[c])return dealerCount(s,c)>0;return Object.keys(s.dealers||{}).some(k=>k!==s.country&&COUNTRIES[k]&&dealerCount(s,k)>0);}catch(_){return true;}}
{const f0=offerRace;offerRace=function(s){const o=f0.apply(this,arguments);try{if(o&&o.C&&o.C.rk){const rc=RACES.find(r=>r.key===o.C.rk);if(!chal81RaceOk(s,rc))return null;}}catch(e){errQuiet(e);}return o;};}

/* ---------- учёт продаж по классам за три месяца: у вас и у марок рынка ---------- */
function chal81Track(s){const L=s&&s.last;if(!L||!L.mk)return;const T=s.cs81=s.cs81||{};
  for(const c in L.mk){const mk=L.mk[c];if(!mk||!mk.segs)continue;if(c!==s.country&&!(dealerCount(s,c)>0))continue;
    for(const g in mk.segs){const you=(mk.segs[g]&&mk.segs[g].you)||0,k=c+'|'+g,X=T[k]=T[k]||{you:[],them:{}};X.you.push(you);if(X.you.length>3)X.you.shift();
      ((s.comps&&s.comps[c])||[]).forEach((o,i)=>{const v=(o&&o.lg&&o.lg[g])||0;const A=X.them[i]=X.them[i]||[];A.push(v);if(A.length>3)A.shift();});}}}
{const f0=step;step=function(){const r=f0.apply(this,arguments);try{if(G&&!G.over)chal81Track(G);}catch(e){errQuiet(e);}return r;};}
function chal81Sum(a){return (a||[]).reduce((x,y)=>x+y,0);}
// шанс выиграть пари на продажи: отношение прогнозов с форой → 0…100 %
function chal81Chance(pY,pT,hc){const r=(pY+0.5)/((pT+0.5)*(hc||1));return Math.round(100/(1+Math.pow(1/r,3)));}
function chal81ChanceWord(p){return p>=85?'почти наверняка':p>=60?'хорошие':p>=40?'равные':p>=15?'слабые':'почти нет';}
function chal81SalesNums(s,C){if(!C||C.type!=='sales')return null;const X=(s.cs81||{})[C.c+'|'+C.g];if(!X)return null;
  const n=X.you.length,you3=chal81Sum(X.you),them3=chal81Sum(X.them[C.ci]),mo=Math.max(1,(C.end||mi(s)+3)-mi(s)),pY=Math.round(you3/Math.max(1,n)*mo),pT=Math.round(them3/Math.max(1,n)*mo),p=chal81Chance(pY,pT,C.hc);
  return {n,you3,them3,mo,pY,pT,p};}
function chal81NumsText(s,C){const N=chal81SalesNums(s,C);if(!N)return '';const g=SEG[C.g]?SEG[C.g].name:C.g,where=C.c===s.country?'':' — '+COUNTRIES[C.c].name;
  return `\nЦифры: за ${N.n===1?'прошлый месяц':N.n+' '+plural(N.n,'месяц','месяца','месяцев')} в классе «${g}»${where} у вас продано ${fmtN(N.you3)}, у ${C.mq} — ${fmtN(N.them3)}. За ${N.mo} ${plural(N.mo,'месяц','месяца','месяцев')} вызова при том же темпе: у вас ≈ ${fmtN(N.pY)}, у ${C.mq} ≈ ${fmtN(N.pT)}${C.hc&&C.hc!==1?` (${hcText(C.hc)})`:''}. Шансы выиграть — ${chal81ChanceWord(N.p)} (${N.p} %).`;}

/* ---------- карточка соперника: кто это ---------- */
function bio81(mq){if(!mq||typeof BIO81==='undefined')return null;const n=String(mq);if(BIO81[n])return BIO81[n];
  for(const k in BIO81){const kb=k.replace(/\s*\(.*\)$/,'');if(kb&&(n===kb||n.startsWith(kb+' ')||kb.startsWith(n+' ')))return BIO81[k];}return null;}
function chal81Comp(s,mq){for(const c in COMPS){const i=COMPS[c].findIndex(cp=>cp.n===mq||(s&&compName(cp,s)===mq));if(i>=0)return {c,i,cp:COMPS[c][i]};}return null;}
const MIX81_N={people:'народные',middle:'средние',lux:'люкс',sport:'спортивные',mini:'малолитражки',truck:'грузовики',van:'фургоны',bus:'автобусы',taxi:'такси',moto:'мотоциклы',moside:'мотоциклы с колясками'};
function chal81WhoText(s,mq){const B=bio81(mq),X=chal81Comp(s,mq);const L=[];if(B)L.push(B[0]);
  if(X){const cp=X.cp,mix=Object.keys(cp.mix||{}).sort((a,b)=>(cp.mix[b]||0)-(cp.mix[a]||0)).slice(0,3).map(k=>MIX81_N[k]||(SEG[k]&&SEG[k].name)||k);let v=0;try{v=Math.round(compVol(cp,s));}catch(_){errQuiet(_);}
    L.push(`В игре: ${COUNTRIES[X.c]?COUNTRIES[X.c].name:X.c}, на рынке с ${cp.since} года${mix.length?'; выпускает: '+mix.join(', '):''}${v>0?`; за год — около ${fmtN(v)} ${carsWord(v,false)}`:''}.`);}
  return L.length?`\nКто это: ${L.join(' ')}`:'';}
{const f0=chalNewsText;chalNewsText=function(s,C,who,xs){const T=f0.apply(this,arguments);try{if(T&&T.text){T.text+=chal81NumsText(s,C)+chal81WhoText(s,C.mq);}}catch(e){errQuiet(e);}return T;};}
// источник строки «Кто это» — в «Об игре» не нужен (это текст, не снимок); ссылка — в паспорте соперника по нажатию
function chal81Src(mq){const B=bio81(mq);return B?B[1]:'';}
