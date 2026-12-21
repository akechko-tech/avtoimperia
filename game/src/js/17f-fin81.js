/* ================= 0.81 · экономика, ТЗ 81.47 (часть 2а): ДЕНЬГИ СОПЕРНИКОВ — ПО ТЕМ ЖЕ ПРАВИЛАМ, ЧТО У ИГРОКА =================
   Слово автора (14 декабря): «Пусть им будут доступны все возможности, что и мне, как в „Цивилизации“ (кредит, облигации, акции, партнёры)».
   Было (17c-firms.js): фирма копит половину прибыли; минус в кассе — долг без процентов; денег на программу нет — программа не начинается.
   Теперь, с 1908 года (с массового рынка, как часть 1):
     • долг банку — под процент эпохи (LOAN_RATE + 1 п.: фирма — не лучший заёмщик, чем игрок с обычной репутацией), каждый месяц;
     • облигации — после двух прибыльных лет подряд (правило игрока, 81.14): 15 % годовой выручки на 10 лет, купон — 0,85 ставки банка;
       долг облигациями — не больше 40 % годовой выручки; новый выпуск — не чаще раза в 5 лет;
     • акции — после трёх прибыльных лет подряд (правило NYSE, 81.14): 12 % годовой выручки, не чаще раза в 10 лет; платить не нужно,
       доля прибыли акционерам уже уходит из кассы («половина прибыли — хозяевам и в налоги»);
     • деньги ищет фирма, которой они нужны: прибыльная, с пустой кассой (меньше десятой части выручки), и при этом на неё давит игрок
       или её продажи ниже обычных — ей нужна программа (модель, поток, реклама), а не запас;
     • плановая экономика — без облигаций и акций (СССР до 1991 года, КНР: облигации с 1984, акции с 1991 — как у игрока, 81.23).
   Видно игроку: строка в журнале соперников и газете («Ford выпускает облигации на $40 млн»), в карточке марки — долг, облигации, акции. */
const FFIN81={y0:1908,bond:0.15,bondMax:0.4,bondGap:60,bondYrs:10,share:0.12,shareGap:120,lack:0.1};
function ffRate81(s){return clamp(tabAt(LOAN_RATE,yf(s))+0.01,0.03,0.2);}
function ffMarket81(c,y,k){if(c==='ru')return y>=1992;if(c==='cn')return k==='bond'?y>=1984:y>=1991;return true;}
function ffBondDebt81(F){return (F.bd81||[]).reduce((a,b)=>a+b.amt,0);}
function ffMonth81(s,r){const t=mi(s),y=yf(s);if(y<FFIN81.y0||!s.firms)return;const rate=ffRate81(s);
  for(const k in s.firms){const F=s.firms[k];if(!F||F.st==='dead'||!(F.h12>0))continue;
    // прибыльные годы подряд — в январе
    if(s.m===0&&F.py81t!==t){F.py81t=t;F.py81=F.p12>0?(F.py81||0)+1:0;}
    // проценты банку и купоны
    let pay=0;if(F.cash<0&&!isWar(s.y,s.m,F.c))pay+=-F.cash*rate/12;   // в войну долги стоят (мораторий)
    if(F.bd81&&F.bd81.length){for(const b of F.bd81)pay+=b.amt*b.r/12;const due=F.bd81.filter(b=>b.until<=t);for(const b of due)F.cash-=b.amt;F.bd81=F.bd81.filter(b=>b.until>t);}
    if(pay>0){F.cash-=pay;F.int81=pay;}else F.int81=0;
    // где взять деньги на программу
    if(F.st!=='ok'||F.mo||F.kf||F.prog||!(F.p12>0)||t-(F.fin81t??-999)<12)continue;   // ищет деньги не чаще раза в год
    const R=F.h12;if(!(F.cash<FFIN81.lack*R))continue;
    if(isWar(s.y,s.m,F.c))continue;
    let need=false;try{const cp=firmCp(F);need=(cp&&typeof press81==='function'&&press81(s,F,cp)>0)||(F.ld!=null&&F.ld<0.9);}catch(e){errQuiet(e);}
    if(!need)continue;
    const N=firmName(s,F);
    if((F.py81||0)>=3&&t-(F.sh81t??-999)>=FFIN81.shareGap&&ffMarket81(F.c,y,'share')){const amt=Math.round(R*FFIN81.share);F.cash+=amt;F.sh81t=t;F.fin81t=t;F.eq81=(F.eq81||0)+amt;
      firmNote(s,r,F,{w:2,k:'fin81',t:`${N} выпускает акции на ${money(amt)}`,txt:`${N} продаёт акции на бирже — ${money(amt)} на новые программы: третий прибыльный год подряд, а касса пуста.`});continue;}
    if((F.py81||0)>=2&&t-(F.bd81t??-999)>=FFIN81.bondGap&&ffMarket81(F.c,y,'bond')){const room=FFIN81.bondMax*R-ffBondDebt81(F),amt=Math.round(Math.min(room,R*FFIN81.bond));if(!(amt>0.02*R))continue;
      const br=Math.round(rate*0.85*1000)/1000;(F.bd81=F.bd81||[]).push({amt,r:br,t,until:t+FFIN81.bondYrs*12});F.bd81t=t;F.fin81t=t;F.cash+=amt;
      firmNote(s,r,F,{w:2,k:'fin81',t:`${N} выпускает облигации на ${money(amt)}`,txt:`${N} заняла ${money(amt)} облигациями на 10 лет под ${pct(br,1)} годовых — деньги на ответ соперникам.`});}}}
{const f0=firmsMonth;firmsMonth=function(s,r){const r0=f0.apply(this,arguments);try{if(firmsOn(s))ffMonth81(s,r);}catch(e){errQuiet(e);}return r0;};}
if(typeof RIV_ICON!=='undefined')RIV_ICON.fin81='🏦';
// карточка марки: долг, облигации, акции
{const f0=firmCardExtra;firmCardExtra=function(s,F,I,L,mo){f0.apply(this,arguments);try{const P=[],bd=ffBondDebt81(F);
    if(F.cash<0&&F.int81>0)P.push(`проценты банку — ${money(Math.round(F.int81))} в месяц`);
    if(bd>0)P.push(`облигации — ${money(bd)}`);if(F.eq81>0)P.push(`выпустила акций на ${money(F.eq81)}`);
    if(P.length)L.push(`Финансы: ${P.join(' · ')}`);}catch(e){errQuiet(e);}};}
