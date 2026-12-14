/* 0.81 · экономика, П-2 Р7 — свой профиль преемника героя.
   В 0.80 (44b-heropack80.js, heroLeave80) при уходе основателя профиль марки оставался прежним. Теперь черты делятся на два рода:
     · личные — то, что держалось на самом основателе: КБ (rd), сроки и цена разработки, качество, реклама, гонки, рамы «на глаз»
       (rd, devTime, devCost, quality, adEff, race, raceRep, drvFee, chassisTol), — за пять лет после ухода сходят к обычным
       (у сына, брата или внука — за десять: школа семьи держится дольше);
     · фирмы — завод, цеха, поставщики, капитал, кредит, классы, контора (lineCap, lineCost, workerEff, matCost, cash, loan, seg, org,
       deal, convEarly, outsrc), — остаются: их построили, они не уходят с человеком.
   И своё у преемника — по его роли в паспорте (HERO_PASS80.succ, четвёртое поле): инженер или конструктор — КБ +8 %; финансист,
   банкир — кредит +10 % и контора −5 %; сбыт, маркетинг, продажи — реклама +10 %; управленец, президент, председатель — контора −5 %.
   Размер своего — оценка игры (строка «На проверку автору»). */
const SUCC81_PERS=['rd','devTime','devCost','quality','adEff','race','raceRep','drvFee','chassisTol'];
const SUCC81_ROLE=[[/инженер|конструктор|техни/i,{rd:1.08},'КБ +8 %'],[/финанс|банк|казнач/i,{loan:1.1,org:0.95},'кредит +10 %, контора −5 %'],
  [/сбыт|маркет|продаж|реклам/i,{adEff:1.1},'реклама +10 %'],[/управл|президент|председател|директор|глава/i,{org:0.95},'контора −5 %']];
const SUCC81_ADD={race:1,raceRep:0};   // race — прибавка (0,08 = +8 %), остальное — множители
function succ81Of(s){return s&&s.succ80&&s.succ80.y?s.succ80:null;}
function succ81Fam(S){return /сын|брат|внук|дочь|зять|племянник|сестр|жена|вдова|семь/i.test((S.role||'')+' '+(S.name||''));}
// доля личных черт основателя, что ещё держится: 1 в год ухода → 0 через 5 лет (у семьи — через 10)
function succ81Keep(s){const S=succ81Of(s);if(!S)return 1;const T=succ81Fam(S)?10:5;return clamp(1-((s.y+(s.m||0)/12)-S.y)/T,0,1);}
function succ81Role(S){const L=[];if(!S)return L;for(const r of SUCC81_ROLE)if(r[0].test(S.role||''))L.push(r);return L.slice(0,2);}
let SUCC81_C=null;   // профиль меняется раз в месяц — кэш на месяц (bn зовут тысячи раз за ход)
{const f0=PB;PB=function(){const b=f0.apply(this,arguments);try{const s=G,S=succ81Of(s);if(!S||!b)return b;const ck=b;if(SUCC81_C&&SUCC81_C.b===ck&&SUCC81_C.s===s&&SUCC81_C.t===mi(s)&&SUCC81_C.S===S)return SUCC81_C.o;const k=succ81Keep(s),o={...b};
    for(const key of SUCC81_PERS){if(o[key]==null)continue;o[key]=SUCC81_ADD[key]?o[key]*k:1+(o[key]-1)*k;}
    for(const r of succ81Role(S))for(const key in r[1])o[key]=(o[key]==null?1:o[key])*r[1][key];
    SUCC81_C={b:ck,s,t:mi(s),S,o};return o;}catch(e){errQuiet(e);return b;}};}
// строка в карточке «Путь героя»: что ушло с основателем, что осталось, что принёс преемник
function succ81HTML(s){const S=succ81Of(s);if(!S)return '';const P=PIONEERS[s.pioneer]||{},b=P.b||{},k=succ81Keep(s);
  const pers=SUCC81_PERS.filter(x=>b[x]!=null&&b[x]!==(SUCC81_ADD[x]?0:1)),firm=Object.keys(b).filter(x=>!SUCC81_PERS.includes(x));
  const R=succ81Role(S).map(r=>r[2]);
  return `<p class="small" style="margin-top:4px">Профиль после смены: ${pers.length?`личные черты основателя (${pers.length}) держатся на ${Math.round(k*100)} %${k>0?` и сойдут к ${S.y+(succ81Fam(S)?10:5)} году`:' — уже сошли'}`:'личных черт у основателя не было'}; `+
    `${firm.length?'завод, цеха, капитал и классы марки остаются':'черт фирмы нет'}${R.length?`; своё у преемника — ${R.join('; ')}`:''}. <span class="muted">(оценка)</span></p>`;}
if(typeof heroLeave80==='function'){const f0=heroLeave80;heroLeave80=function(s){const had=!!(s&&s.succ80);const r=f0.apply(this,arguments);try{if(!had&&s&&s.succ80){const R=succ81Role(s.succ80).map(x=>x[2]);
  addLog(`👤 Профиль марки: личные черты основателя за ${succ81Fam(s.succ80)?'десять':'пять'} лет сойдут к обычным; завод, цеха и классы остаются${R.length?'; у преемника — '+R.join('; '):''}.`,'hist');}}catch(e){errQuiet(e);}return r;};}
if(typeof heroPassHTML80==='function'){const f0=heroPassHTML80;heroPassHTML80=function(s){let h=f0.apply(this,arguments);try{const x=succ81HTML(s);if(x&&h){const i=h.lastIndexOf('</div>');h=i>=0?h.slice(0,i)+x+h.slice(i):h+x;}}catch(e){errQuiet(e);}return h;};}
