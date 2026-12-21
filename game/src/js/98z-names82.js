/* 0.82 (82.17 п. 10): последним — имена пилотов из протоколов по-русски. Все списки (протоколы, рейтинг, слияние дублей) собраны выше
   по латинским именам, поэтому замена — здесь, перед запуском; латинское имя остаётся в карточке-лицензии (LIC81_LAT). */
{const lat=x=>/[A-Za-z]{2}/.test(x||'')&&!/[а-яё]/i.test(x||'');
  // не люди: названия машин и фирм, «никто не доехал» — из разбора протоколов; из найма и состава соперников убраны (ид остаётся — для старых партий)
  const junk=/^(Sturges Electro|Stanley Motor|Kein Teilnehmer|Monte Carlo|Humber |Panhard |Simca |Healey |Hillman |Republic of|Nakajima Planning|Stellar International)/;
  DRIVERS.forEach(d=>{if(junk.test(d.n)){d.from=9999;d.to=0;d.sk=0;d.mq=[];d.junk82=1;}});
  DRIVERS.forEach(d=>{if(!lat(d.n)&&!/\([A-Z][a-z]+ [A-Z]/.test(d.n))return;const r=ruName82(d.n);if(!r||r===d.n)return;if(typeof LIC81_LAT!=='undefined'&&!LIC81_LAT[d.id])LIC81_LAT[d.id]=d.n.replace(/^[^(]+\(([A-Z][a-z]+ [A-Z][a-zé]+)\)$/,'$1');d.lat82=d.n;d.n=r;});
  RACES.forEach(r=>{if(lat(String(r.win||'').split(' (')[0]))r.win=ruCrewRaw82(r.win);});
  if(typeof PASS80!=='undefined')for(const k in PASS80){const p=PASS80[k];(p.pz||[]).forEach(z=>{if(z[1])z[1]=ruCrewRaw82(z[1]);});}
  if(typeof SER81_R!=='undefined')SER81_R.forEach(r=>{if(r[10])r[10]=ruCrewRaw82(r[10]);});
  if(typeof HERO_PASS80!=='undefined')for(const h in HERO_PASS80)(HERO_PASS80[h].succ||[]).forEach(x=>{if(lat(x[0]))x[0]=ruHead82(x[0]);});}
