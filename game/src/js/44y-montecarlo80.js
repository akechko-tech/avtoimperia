/* ===== 0.80, блок 7 (ТЗ 1.3.3, решение автора 8 декабря «Да, так подходит»): ралли со сбором — город старта выбирает игрок =====
   Ралли Монте-Карло лет сбора (формат rally-concentration в паспорте, по 1996 год; в зачёт сбор шёл по 1965 год): каждый экипаж сам
   выбирал город старта из списка года. Путь до Монако — расчётом: чем дальше и чем севернее зимой, тем выше риск опоздать на контроль
   (штраф — места в итоге), до 1960 года дальний старт давал бонус очков (коэффициент трудности). Одно испытание года игрок едет сам
   (заезд игры). Расстояния — по прямой ×1,3 (оценка); города по эпохам — по отчётам (Глазго, Осло, Стокгольм, Лиссабон, Афины,
   Мюнхен, Париж, Варшава, Монте-Карло; до войны — Таллин, Умео, Бухарест, Палермо, Джон-о'Гротс — сверить по годам).
   Все призы года — из паспорта гонки (Кубок дам, конкурс комфорта, командный…) — строкой в итогах. */
const MC_CITY80=[['Монте-Карло',0,0,1924,1999],['Париж',950,0.1,1911,1999],['Лиссабон',1700,0.1,1930,1999],['Мюнхен',800,0.4,1950,1999],['Франкфурт',950,0.4,1950,1999],
  ['Глазго',1900,0.5,1926,1999],['Варшава',1900,0.7,1958,1972],['Афины',2300,0.3,1930,1999],['Осло',2400,0.8,1930,1999],['Стокгольм',2500,0.8,1930,1999],
  ['Таллин',2600,0.9,1930,1938],['Умео',3000,1,1930,1938],['Бухарест',2100,0.6,1930,1939],['Палермо',1300,0.1,1930,1939],["Джон-о'Гротс",2300,0.6,1926,1939]];
function mcConc80(rc){const P=pass80(rc);return !!(rc&&rc.id==='mcrally'&&P&&(P.f==='rally-concentration'||P.st==='multi'));}
function mcCities80(rc){return MC_CITY80.filter(c=>rc.y>=c[3]&&rc.y<=c[4]);}
function mcPick80(s,rc){const k=s.mc80&&s.mc80[rc.key];const L=mcCities80(rc);return L.find(c=>c[0]===k)||L.find(c=>c[0]==='Париж')||L[0];}
function mcSetHTML80(s,rc){if(!mcConc80(rc))return '';const C=mcPick80(s,rc);
  return `<div class="label" style="margin-top:10px">Город старта (сбор в Монако)</div><div class="chips">${mcCities80(rc).map(c=>`<button class="chip ${c[0]===C[0]?'on':''}" data-act="mc80" data-k="${esc(rc.key)}" data-v="${esc(c[0])}">${esc(c[0])}<small>${c[1]?fmtN(c[1])+' км':'на месте'}${c[2]>=0.7?' · снег':''}</small></button>`).join('')}</div>
    <p class="small muted" style="margin-top:4px">Дальше и севернее — выше риск опоздать на контроль${rc.y<1960?', но дальний старт даёт бонус очков':''}${rc.y>1965?'; с 1966 года сбор в зачёт не идёт — только переезд':''}.</p>`;}
{const f0=scnSetupHTML;scnSetupHTML=function(rc){const h=f0.apply(this,arguments);try{return h+mcSetHTML80(G,rc);}catch(e){errQuiet(e);return h;}};}
// итог: путь до Монако меняет места экипажей игрока; призы года — строкой
{const f0=raceResults;raceResults=function(rc,res,mode,info){try{const s=G;if(s&&mcConc80(rc)&&rc.y<=1965&&!rc.match&&!(typeof mcPts81==='function'&&mcPts81(rc))){   // 0.81: 1924–1965 — зачёт по очкам года (44zh-mcrally81.js)
      const C=mcPick80(s,rc),km=C[1],snow=C[2]*(rc.m<=1?1:0.4);
      // 0.81 (81.19 п. 1): штраф и бонус пути — во времени зачёта, а не сдвигом места: иначе строка «+0,0 с» вставала ниже победителя.
      // Место — строго по итоговому времени (r.fin), одно число и для места, и для строки отставания.
      const k=rc.km*1000/Math.max(1,(info&&info.len)||rc.km*1000),L0=res.filter(r=>!r.dnf&&r.cls!=='moto'),lead=Math.min(...L0.map(r=>r.fin||0));
      res.forEach(r=>{if(!r.you||r.dnf||r.cls==='moto'||r.fin==null)return;
        if(Math.random()<km/1000*0.06*(1+snow*1.5)){const min=5+Math.floor(Math.random()*40);r.fin+=min*60/k;r.mcPen=min;}
        if(rc.y<1960&&km>=2000&&Math.random()<0.5){const b=lead*0.01*(km/1000);r.fin=Math.max(0,r.fin-b);r.mcBon=Math.round(b*k/60);}});
      const L=L0.slice().sort((a,b)=>(a.fin||0)-(b.fin||0));L.forEach((r,i)=>r.pos=i+1);
      res.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||(a.cls==='moto')-(b.cls==='moto')||(a.pos-b.pos));
      const me=res.filter(r=>r.you);if(me.length)addLog(`Сбор в Монако из города ${C[0]} (${fmtN(km)} км): ${me.some(r=>r.mcPen)?`опоздание на контроль — штраф ${Math.max(...me.map(r=>r.mcPen||0))} мин`:'контроли пройдены в срок'}${me.some(r=>r.mcBon)?`, бонус за дальний старт −${Math.max(...me.map(r=>r.mcBon||0))} мин`:''}.`,me.some(r=>r.mcPen)?'bad':'');}}catch(e){errQuiet(e);}
  const out=f0.apply(this,arguments);
  try{const P=pass80(rc);if(P&&P.pz&&P.pz.length&&G&&res.some(r=>r.you))addLog(`«${rc.name}» ${rc.y}: призы года по истории — ${P.pz.slice(0,5).map(z=>`${z[0]}${z[1]?' — '+z[1]:''}`).join('; ')}.`,'hist');}catch(e){errQuiet(e);}
  return out;};}
