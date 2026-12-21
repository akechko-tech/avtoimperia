/* ================= 0.82 · календарь и серии, 82.33 п. 5: ЧЕМПИОНАТ МИРА СПОРТИВНЫХ МАШИН — ВСЕ ЭТАПЫ ГОДА =================
   Газета вышла в мае 1966 года: «„Форд Мотор“ — чемпион мира среди марок», 30 очков: в игре у чемпионата было три этапа (Дайтона, «Тарга», Ле-Ман), и
   они прошли раньше срока (82.1). По истории в 1966 году этапов семь: Дайтона, Себринг, Монца, «Тарга», Спа, Нюрбургринг, Ле-Ман.
   • Этапы 1953–1992 — WSC82_R (02j3-wsc82-data.js, 319 этапов). Те, что в игре уже есть гонками календаря (Ле-Ман, Себринг, «Тарга»…), не дублируются.
   • Остальные приходят в календарь фирмы с гоночным отделом (или решившей ехать в серию) — на этот и следующий год; ехать можно там, где есть настоящая карта
     и дистанция, прочие идут по истории — но в зачёт идут все. Чемпион — после последнего этапа.
   • Запись не нужна: заявки принимали устроители каждой гонки; место серии в гоночном отделе (82.19) — нужно. */
{const O=WSC_OLD82,h0=O.has;CHAMPS.wsc=Object.assign({},O,{has:rc=>rc.ser81==='wsc'||!rc.ser81&&h0(rc),
  rules:O.rules.replace('Этапы — гонки календаря, у которых в паспорте года стоит этот чемпионат.','Этапы — по источникам (Википедия, racingsportscars.com); те, для которых нет карты трассы, идут по истории, но в зачёт входят.')});}
{const f0=ser81Need;ser81Need=function(id){return id==='wsc'?false:f0.apply(this,arguments);};}
{const v0=champValue;champValue=function(id,rc,place,dnf){if(id==='wsc')return dnf?0:wsc80Pts(rc)[place-1]||0;return v0.apply(this,arguments);};}
{const f0=ser81Avail;ser81Avail=function(){return f0.apply(this,arguments).filter(id=>id!=='wsc');};}   // решение «Едем / Нет» — в «Сериях сезона»
{const f0=ser81Play;ser81Play=function(r,i){return f0.apply(this,arguments);};}
// этап уже есть гонкой игры (тот же год, дата ±2 дня)
function wscDup82(r){const t=dayNum82(r[1],r[2]+1,r[3]);return RACES.some(x=>{if(x.y!==r[1]||x.ser81||x.match)return false;const P=pass80(x);if(!P||!P.d)return false;const a=P.d.split('-').map(Number),b=P.d2?P.d2.split('-').map(Number):a;const A=dayNum82(a[0],a[1],a[2]),B=dayNum82(b[0],b[1],b[2]);
    return t>=A-2&&t<=B+2&&(wsc80Is(x)||(x.host||x.c)===r[7]&&['endurance','road'].includes(x.t));});}
const WSCIN82=new Set();
function wscInject82(s){if(!s||s.mode==='racer'||s.y<1952||s.y>1992)return 0;let n=0;[s.y,s.y+1].forEach(y=>{if(y<1953||y>1992||!(s.rdept>0||s.ser80&&s.ser80[y]&&s.ser80[y].wsc))return;if(WSCIN82.has(y)&&RACES.some(r=>r.ser81==='wsc'&&r.y===y))return;WSCIN82.add(y);
    const have=new Set(RACES.map(r=>r.key));(SER81_BY['wsc|'+y]||[]).forEach(i=>{const r=SER81_R[i],k=ser81Key(r,i);if(have.has(k)||wscDup82(r))return;const rc=ser81Race(r,i);rc.name=r[4];rc.t='endurance';rc.wsc82=1;if(!rc.km)rc.km=1000;if(!ser81Map(r,i))rc.noplay82=1;
      const H=r[17]||0;rc.h82=H;rc.hist=`Чемпионат мира спортивных машин ${y} года${r[5]?' — '+r[5]:''}. ${r[10]?`В истории победили ${r[10].split(' / ').map(nmRu82).join(' и ')} на ${r[11]}.`:''}`;RACES.push(rc);n++;
      try{if(!PASS80[k])PASS80[k]={d:`${y}-${String(r[2]+1).padStart(2,'0')}-${String(r[3]).padStart(2,'0')}`,km:rc.km,v:r[5]||r[4],pl:r[6]||'',f:'endurance',w:r[10]||'',car:r[11]||'',laps:r[13]||undefined,lap:r[14]||undefined,ch:'чемпионат мира спортивных машин',src:SER81_DEF.wsc.src};}catch(e){errQuiet(e);}});});
  if(n)RACES.sort((a,b)=>a.y-b.y||a.m-b.m);return n;}
function nmRu82(n){const d=byName82(n);return d?d.n:n;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{wscInject82(s);}catch(e){errQuiet(e);}return s;};}
{const f0=raceAutoMonth;raceAutoMonth=function(s){try{wscInject82(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// без карты — ехать нельзя, итог — по истории
{const f0=raceEligible;raceEligible=function(r,s){return !r.noplay82&&f0.apply(this,arguments);};}
{const f0=raceStatus;raceStatus=function(rc,s){const S=f0.apply(this,arguments);if(rc.noplay82&&S&&S[1]!=='good'&&!(s.cres&&s.cres[rc.key]))return ['Без карты трассы — идёт по истории','muted',false];return S;};}
