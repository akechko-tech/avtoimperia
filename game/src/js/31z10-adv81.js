/* ===== 0.81 · экономика (ТЗ 81.9; вместе с П-2 8.19/М12): ПРЕИМУЩЕСТВА ГЕРОЯ — ВИДНЫ, С ЧИСЛАМИ И МЕСТОМ, ГДЕ ДЕЙСТВУЮТ =====
   Слово автора («Вольво», 1927): «Не улавливаю, в чём уникальные преимущества у меня на старте… нигде не написано, что это что-то от
   „Вольво“… как это влияет на мою экономику и характеристики». Преимущества героев в игре есть (PIONEERS[…].b: quality, matCost,
   outsrc и др. — множители), но видны только значками «Качество +8 %» в карточке героя. Теперь:
     · «Ваши преимущества» — заметка в первый месяц партии и блок в карточке героя: три-четыре строки «что · сколько · где действует»;
     · у героев с исторической причиной — её имя (у «Вольво» — шведская сталь и подшипники SKF, приёмка узлов поставщиков; источники —
       research/0.81/econ/facts-volvo-china.tsv: SKF дала имя, капитал и гарантии под первую тысячу машин; «высококачественная
       шведская сталь» — только словами, чисел нет — поэтому +8 % качества — прежняя оценка игры, подписано);
     · в «Как посчитано» → «Итог против соперника» строка «Конструктор-основатель» называется по герою («Шведская сталь и SKF —
       свойство „Вольво“»).
   Гарантии первых машин «Вольво» 1927–1930 по источникам не найдено — механики гарантии нет (81.9 п. 3: «не найдено — не вводить»). */
const HERO_ADV81={volvo:{quality:'Шведская сталь и подшипники SKF',matCost:'Поставки через SKF',outsrc:'Узлы от поставщиков под строгой приёмкой (мотор — Pentaverken)'}};
function pct81(x){return (x>=0?'+':'−')+Math.round(Math.abs(x)*100)+' %';}
function heroAdv81(s){const pk=s&&s.pioneer,P=pk&&PIONEERS[pk];if(!P||pk==='custom'||!P.b)return [];const b=P.b,N=HERO_ADV81[pk]||{},L=[],add=(k,t,v,w)=>L.push({k,t:N[k]||t,v,w});
  if(b.quality)add('quality','Качество машин',pct81(b.quality-1),'оценка машин против соперников — множитель итога («Как посчитано» → «Итог против соперника»), отсюда спрос и цена «как у соперников»');
  if(b.matCost)add('matCost','Детали дешевле',pct81(b.matCost-1),'себестоимость каждой машины («Как посчитано» → «Себестоимость»)');
  if(b.outsrc){const o=b.outsrc;add('outsrc','Узлы от поставщиков',`надёжность ×${String(o.rel||1).replace('.',',')}, разработка ${pct81((o.dev||1)-1)}`,`до ${fmtN(o.vol||0)} ${word82(o.vol||0,'машин','g')} в месяц — без надбавки малой серии; «Надёжность» — строка «Приёмка узлов поставщиков»; новая модель дешевле и быстрее`);}
  if(b.workerEff)add('workerEff','Выработка рабочих',pct81(b.workerEff-1),'часов на машину меньше — меньше рабочих и зарплаты');
  if(b.lineCost)add('lineCost','Цеха дешевле',pct81(b.lineCost-1),'цена расширения завода');
  if(b.lineCap)add('lineCap','Поток',pct81(b.lineCap-1),'мест на линии');
  if(b.devCost)add('devCost','Разработка дешевле',pct81(b.devCost-1),'цена новой модели');
  if(b.devTime)add('devTime','Разработка быстрее',pct81(b.devTime-1),'месяцев до выпуска новой модели');
  if(b.rd)add('rd','Бюро',pct81(b.rd-1),'очков развития в месяц');
  if(b.adEff)add('adEff','Реклама',pct81(b.adEff-1),'отдача рекламы');
  if(b.race)add('race','Гонки',pct81(b.race),'скорость машин в гонках');
  if(b.cash)add('cash','Касса на старте',pct81(b.cash-1),'деньги в первый месяц');
  if(b.loan)add('loan','Кредит',pct81(b.loan-1),'лимит банка');
  if(b.rep)add('rep','Имя',typeof b.rep==='number'?'+'+b.rep:'есть','репутация на старте');
  return L;}
function heroAdvHTML81(s,n){const L=heroAdv81(s).slice(0,n||8);if(!L.length)return '';const P=PIONEERS[s.pioneer];
  return `<div class="small" style="margin-top:10px"><b>Ваши преимущества — где действуют</b><ul style="margin:4px 0 0 16px">${L.map(x=>`<li><b>${esc(x.t)}: ${esc(x.v)}</b> — ${esc(x.w)}.</li>`).join('')}</ul>${s.pioneer==='volvo'?'<p class="tiny muted" style="margin-top:4px">«Вольво»: SKF дала имя (её марка 1915 года), капитал и гарантии под первую тысячу машин; «высококачественную шведскую сталь» источники называют словами, без чисел — +8 % качества — оценка игры. Гарантии на первые машины 1927–1930 годов в источниках нет.</p>':''}</div>`;}
{const f0=openFounder;openFounder=function(){const r=f0.apply(this,arguments);try{const el=document.querySelector('#sheet .bon')||null;if(el&&el.insertAdjacentHTML)el.insertAdjacentHTML('afterend',heroAdvHTML81(G));}catch(e){errQuiet(e);}return r;};}
// заметка в первый месяц партии
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(s&&G===s&&!s.over&&!s.adv81&&s.pioneer&&s.pioneer!=='custom'&&!arguments.length){s.adv81=1;const st=s.startMi80!=null?s.startMi80:null;
      if(st==null||mi(s)-st<=2){const L=heroAdv81(s).slice(0,4);if(L.length)pushEvent({kicker:'Ваши преимущества',own:1,noArt:1,title:`Чем силён «${PIONEERS[s.pioneer].co}»`,deck:L.map(x=>`${x.t}: ${x.v}`).join(' · '),
        text:L.map(x=>`• ${x.t}: ${x.v} — ${x.w}.`).join('\n')+'\nСводка — в карточке героя (портрет на «Заводе»).'});}}}catch(e){errQuiet(e);}return r;};}
// «Конструктор-основатель» в окне итога — по герою
{const f0=xScoreData;xScoreData=function(md,s){const D=f0.apply(this,arguments);try{const N=HERO_ADV81[s&&s.pioneer];if(N&&N.quality&&D&&D.X)D.X.forEach(r=>{if(r.l==='Конструктор-основатель')r.l=`${N.quality} — свойство «${PIONEERS[s.pioneer].co}»`;});}catch(e){errQuiet(e);}return D;};}
/* ---------- помощник: цена ниже деталей — поднять (найдено прогоном v70, 14.12) ----------
   Своя марка 1973 года с помощником: в 1974–1975 годах себестоимость выросла (детали $3 269 при цене $3 280, во всех странах — убыток с
   машины), автоплан «не делает в убыток» и остановил выпуск, а помощник цену не трогал — продажи упали до нуля. Повторяется и на
   wip-0.80 (тот же сценарий, зерно 11). Теперь помощник поднимает цену модели, у которой дома каждая машина в убыток по деталям,
   до себестоимости с наценкой 15 % — и пишет об этом. */
{const f0=helperMonth;helperMonth=function(s){const r=f0.apply(this,arguments);try{if(helperOn(s)&&!s.over&&!s.plan80){const home=s.country;(s.models||[]).forEach(m=>{if(m.status!=='prod'||m.plan!=='auto')return;
      let mat=0,uc=0;try{mat=matCost(m,s);uc=unitCost(m,s);}catch(e){return;}if(!(uc>0))return;const lossHome=m.lossIn&&m.lossIn[home]>0;if(!(lossHome||m.price<mat))return;
      const np=Math.round(uc*1.15/10)*10;if(np>m.price){const p0=m.price;m.price=np;addLog(`Помощник: «${m.name}» дешевле своих деталей — цена ${money(p0)} → ${money(np)} (себестоимость ${money(Math.round(uc))}).`,'');}});}}catch(e){errQuiet(e);}return r;};}
