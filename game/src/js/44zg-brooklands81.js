/* ================= 0.81 · трассы, «Бруклендс» (1.3.1-Б, задание автора 12 декабря) =================
   Было: каждый июнь 1907–1914 и 1920–1929 годов — выдуманная гонка «Бруклендс» на 450 км; паспорта пусты.
   Стало (данные — 02f2-brooklands81-data.js из research/0.81/brooklands/, помощник на Sonnet, источники на каждую строку):
   • у каждого из 18 сезонов — главный митинг BARC (Brooklands Automobile Racing Club) года с настоящей датой: первый митинг
     6 июля 1907 года, Троицкий, Пасхальный, Августовский (банковский выходной), Сентябрьский;
   • заезд игрока — главный заезд дня (First Montagu Cup 1907 — 30 миль, Lightning Long Handicap — 8,5 мили, 100 mph Short —
     5,75 мили, «Evening News» 100 миль 1926 года…) по внешнему овалу; остальные заезды дня — строкой в описании;
   • гандикап: старт не общий — гандикапёр BARC (А. В. Эбблуайт) даёт фору по прежним замерам на треке: слабые уходят первыми,
     сильные — последними, к финишу все вместе (время с общего старта). Где главный заезд — заезд «с места» по классам (1907, 1910,
     1912) или матч (1908 — Наццаро против Ньютона), старт общий;
   • победитель главного заезда и его машина — в паспорте и в описании.
   Чего не нашлось (дистанция 1914 и 1927 года, точные даты 1908, 1924) — research/0.81/brooklands/not-found.tsv и README.md. */
const BK81_BY={};BK81.forEach(b=>{BK81_BY[b[0]]=b;});
function bkHcp81(b){return !!b&&(/Handicap/i.test(b[4])||/\d+m\d+s/.test(String(b[9]||'')))&&!/^(none|match)/i.test(String(b[9]||''));}
RACES.filter(r=>r.id==='brooklands').forEach(rc=>{const b=BK81_BY[rc.y];if(!b)return;
  const [y,mo,d,meet,ev,km,w,car,mph,,est]=b,laps=Math.max(1,Math.round(km/4.453));
  rc.km=km;rc.name=`Бруклендс: ${meet} BARC`;rc.hcp81=bkHcp81(b)?1:0;rc.bk81=1;
  rc.hist=`Главный заезд дня — «${ev}», ${String(km).replace('.',',')} км (${laps} ${plural(laps,'круг','круга','кругов')} внешнего овала)${est?' — дистанция по классу заезда, точная не найдена':''}. `+
    (rc.hcp81?'Гандикап: гандикапёр BARC даёт каждой машине фору по прежним замерам на треке — слабые уходят первыми, быстрые — последними, чтобы к финишу сойтись вплотную. ':'Старт общий. ')+
    `По истории победил ${w} (${car}${mph?`, ${Math.round(mph*1.609)} км/ч`:''}). Гонщики — в шёлковых куртках цветов своих конюшен, как жокеи.`;
  try{const P=PASS80[rc.key]=PASS80[rc.key]||{};P.d=`${y}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;P.km=km;P.laps=laps;P.lap=4.453;P.w=w;P.car=car;
    P.f='oval';P.st=rc.hcp81?'handicap':'grid';P.wb=rc.hcp81?'handicap':'time';P.src=b[11]||P.src;}catch(e){errQuiet(e);}});
// живой заезд: фора — машины уходят по одной, медленные первыми (время — с общего старта)
{const f0=scnSetup;scnSetup=function(){f0.apply(this,arguments);try{const rc=R&&R.rc;if(!rc||!rc.hcp81)return;const T=R.trk,cars=R.cars,L=T.raceLen;
    cars.forEach(c=>{c.tExp81=L/Math.max(5,(c.vtop||20)*0.93);});const slow=Math.max(...cars.map(c=>c.tExp81)),rr=mulberry32(hashStr('hcp|'+rc.key));
    cars.forEach(c=>{c.relT81=Math.max(0,(slow-c.tExp81)*(0.95+rr()*0.08));c.wait=c.relT81>0.3;});
    cars.slice().sort((a,b)=>a.relT81-b.relT81).forEach((c,i)=>{const row=Math.floor(i/2),col=i%2?1:-1;scnPlace(c,4+row*9,col*T.W*0.22);});
    const me=R.me;if(me&&R.mode!=='sim')rMsg(me.wait?`ГАНДИКАП: ВАШ СТАРТ ЧЕРЕЗ ${Math.round(me.relT81)} С`:'ГАНДИКАП: ВЫ УХОДИТЕ ПЕРВЫМ',3);}catch(e){errQuiet(e);}};}
{const f0=scnWaitControl;scnWaitControl=function(c,dt){if(c&&c.relT81!=null&&R&&R.rc&&R.rc.hcp81){if(R.time>=c.relT81){c.wait=false;if(c.player&&R.mode!=='sim')rMsg('ПОШЁЛ!',1.4);return;}c.thr=0;c.brk=1;return;}
  return f0.apply(this,arguments);};}
/* Решение автора 14.12 («Все заезды дня»): на митинге BARC было 6–10 заездов за день — гандикапы по классам скорости (75, 90, 100 миль/ч,
   «Молния»), заезды частных владельцев, лёгких машин, кубки; одна машина могла ехать несколько заездов в день. Теперь каждый заезд
   главного митинга — отдельная гонка того же дня в календаре (BK81_EV из events.tsv, 87 заездов 14 сезонов; источник — на каждом):
   свой победитель по истории, своя дистанция, гандикап — где он был; игрок выбирает, в каких ехать. Мотоциклетные заезды и рекордные
   попытки не включены. */
(function(){if(typeof BK81_EV==='undefined')return;const add=[];
  RACES.filter(r=>r.id==='brooklands'&&r.bk81&&!r.heat81).forEach(rc=>{const L=BK81_EV[rc.y]||[];const b=BK81_BY[rc.y];
    L.forEach(([ev,km,w,car,hc,est,src],i)=>{const key=`bkh81_${i+1}-${rc.y}`;if(RACES.some(r=>r.key===key))return;const laps=Math.max(1,Math.round(km/4.453));
      const h=Object.assign({},rc,{key,km,name:`Бруклендс: ${ev}`,heat81:i+1,hcp81:hc?1:0,major:false,
        hist:`Заезд ${b?b[3].toLowerCase().replace(/^./,c=>c):'митинга'} BARC — «${ev}», ${String(km).replace('.',',')} км (${laps} ${plural(laps,'круг','круга','кругов')} внешнего овала)${est?' — дистанция по классу заезда, точная не найдена':''}. `+
          (hc?'Гандикап: фора по прежним замерам на треке — слабые уходят первыми. ':'Старт общий. ')+`По истории победил ${w||'—'}${car?` (${car})`:''}. В тот же день — главный заезд «${b?b[4]:''}» и другие заезды митинга.`});
      delete h.win;add.push(h);
      try{const P0=PASS80[rc.key]||{},P=PASS80[key]=Object.assign({},P0,{km,laps,w,car,st:hc?'handicap':'grid',wb:hc?'handicap':'time',src:src||P0.src});}catch(e){errQuiet(e);}});});
  add.forEach(h=>RACES.push(h));RACES.sort((a,b)=>a.y-b.y||a.m-b.m);})();
