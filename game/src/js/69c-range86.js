/* ================= 84.5: БЕНЗИНА ХВАТАЕТ НА ДАЛЬНИЙ ПЕРЕЛЁТ =================
   Слово игрока 28 декабря: «если выбрать путь гонщика и летать на самолётах, там не хватает бензина на длинные перелёты».
   Причина: фирма давала лётчику спортивный аэроплан с баком на два часа (100–590 км), а перелёты — от 300 до 18 000 км.
   Теперь: на перелёт и на дальность — дополнительные баки; над сушей — этапы с дозаправкой (так и летали: Париж — Мадрид, Бендикс, Мельбурн);
   через океан и море — без посадки, на полных баках и экономичном режиме, с запасом 25 % (оценка). Дальность по кругу — как в расчёте полёта: по силе фирмы.
   Гонки над сушей шли по картинке «Атлантика» и «Ла-Манш» с финишем «Ирландия» и «Дувр» — исправлено. */
AIR_EV.forEach(e=>{if(/^kingscup81|^macrob|^schlesinger81/.test(e.key))e.place='england';else if(/^bendix/.test(e.key))e.place='meet';else if(/^challenge81/.test(e.key))e.place='reims';});
const LEG86=/^(channel|med|atlantic|pacific)$/;   // над водой — без посадки
function crossDest86(ev){if(!ev)return null;const k=ev.key;return /^orteig/.test(k)?'Париж':/^macrob/.test(k)?'Мельбурн':/^schlesinger81/.test(k)?'Йоханнесбург':/^bendix/.test(k)?(/— ?Los Angeles$/.test(ev.name)?'Лос-Анджелес':'Кливленд'):null;}
// аэроплан лётчика: на перелёт и дальность — с дополнительными баками (кроме Ла-Манша: там хватает и своих)
{const f0=md85;md85=function(s,ev){const d=f0.apply(this,arguments);if((ev.kind==='cross'||ev.kind==='dist')&&ev.key!=='channel-1909')d.k='k6';return d;};}
{const f0=flMission;flMission=function(cfg){const M=f0.apply(this,arguments),ev=cfg&&cfg.ev;if(!M||!ev||!cfg.pil||cfg.pil.id!=='me85'||(M.kind!=='cross'&&M.kind!=='dist'))return M;
  const R=Math.max(60,(M.st&&M.st.range)||300),i0=M.init;let burn=1;
  if(M.kind==='dist'){const W=(M.F&&M.F[0]&&M.F[0].d)||0,q=G.racer&&G.racer.team?G.racer.team.q:.3;if(W)burn=.6*R/Math.max(60,W*(.66+.46*q));   /* .6 — замер: на кругу мотор работает почти на полном газу */}
  else{const len=ev.len||40,sea=LEG86.test(ev.place);
    if(sea)burn=Math.min(1,R/(len*1.25));
    else{const n=Math.max(1,Math.ceil(len/(R*.6)));if(n>1){M.legs86=n;M.leg86=1;const st0=M.step,g0=M.goal,x0=M.A[0],x1=M.B[0];
      M.step=function(){const a=FL.me;if(!M.over&&a&&!a.crash&&!a.gnd&&M.flew&&M.leg86<n&&a.p[0]>=x0+(x1-x0)*M.leg86/n){M.leg86++;a.fuel=a.fuelMax;a.m=a.mE+a.fuel;FL.t+=40*60/(FL.k||1);if(typeof FLY!=='undefined')FLY.skipFuelHint=0;flToast(`Дозаправка по пути — бак полный. Этап ${M.leg86} из ${n}`,'good');}
        return st0.apply(this,arguments);};
      M.goal=()=>g0().replace(/<\/b><span>/,`</b><span>этап ${M.leg86} из ${n} · `);}}}
  if(burn!==1)M.init=function(){if(i0)i0.apply(this,arguments);if(FL.me)FL.me.burn*=burn;};
  M.burn86=burn;return M;};}
