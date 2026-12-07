/* ===== 0.61: календарь гонок без толчеи (слово автора 7 декабря 2026: «часто много гонок в один месяц… в апрель—май может
   быть 6–8 гонок — распредели») =====
   В истории сезон и правда сбивался в кучу: в мае 1950 года — Индианаполис, Монако, Сильверстоун, Тарга Флорио и Каррера
   Панамерикана. В игре месяц — один ход, и пять гонок за ход — это пять заявок подряд. Правило: не больше трёх гонок в месяц.
   Лишние переезжают в ближайший месяц, где свободнее (сначала соседний, потом дальше — до четырёх месяцев в тесные сезоны конца двадцатых); «Индианаполис 500», Ле-Ман,
   Монако и Милле Милья остаются на своих местах всегда, дальше — чем длиннее история гонки в игре, тем позже она переезжает.
   У переехавшей гонки в rc.m0 остаётся настоящий месяц: рассказ о ней («Как это было») называет настоящую дату. */
const RACE_MONTH_MAX=3;
function raceSpread(){const keep={indy:9,lemans:9,monaco:8,mille:8},cnt={};RACES.forEach(r=>{cnt[r.id]=(cnt[r.id]||0)+1;});
  const pr=r=>(keep[r.id]||0)*1000+(r.major?100:0)+cnt[r.id];
  const years={};RACES.forEach(r=>{(years[r.y]=years[r.y]||[]).push(r);});
  Object.keys(years).forEach(y=>{const L=years[y],by=m=>L.filter(r=>r.m===m);
    for(let pass=0;pass<4;pass++){let moved=false;
      for(let m=0;m<12;m++){const M=by(m);if(M.length<=RACE_MONTH_MAX)continue;
        M.sort((a,b)=>pr(a)-pr(b));
        for(const r of M){if(by(m).length<=RACE_MONTH_MAX)break;if(keep[r.id])continue;
          const opts=[m-1,m+1,m-2,m+2,m-3,m+3,m-4,m+4].filter(x=>x>=1&&x<=10&&by(x).length<RACE_MONTH_MAX).sort((a,b)=>by(a).length-by(b).length||Math.abs(a-m)-Math.abs(b-m));
          if(!opts.length)continue;if(r.m0===undefined)r.m0=r.m;r.m=opts[0];moved=true;}}
      if(!moved)break;}});
  RACES.sort((a,b)=>a.y-b.y||a.m-b.m);}
raceSpread();
