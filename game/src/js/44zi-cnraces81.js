/* ================= 0.81 · трассы, 81.38: ГОНКИ КИТАЯ И ПИЛОТЫ ГОНКОНГА, МАКАО, КНР =================
   Данные — 02f4-cnraces81-data.js (research/0.81/china-races/, помощник на Sonnet; источники — Википедия «List of Macau Grand Prix
   winners», история на macau.grandprix.gov.mo, ewrc-results, Sohu, Sina; чего нет — not-found.tsv).
   • Гран-при Макао 1954–1999 — трасса Гия (6,1 км; до 1957 года 3,9 мили): спортивные машины 1954–1960, свободная формула
     1961–1973 — сюда может выйти завод КНР со своей машиной; Formula Pacific 1974–1982 и «Формула-3» с 1983 — только одноместные
     машины своей формулы (в игре их нет — запись закрыта с причиной). Победитель каждого года — по источнику.
   • Ралли Гонконг — Пекин (1985, 1986, 1987, 1993–1996) и China Rally 1997–1998 (этап чемпионата Азии; 1999 — этап чемпионата мира,
     он уже в серии 81.Т17). Это региональные гонки (reg81): приходят только при присутствии в Китае (81.Т19) и в общий
     предел календаря 0.80 (12 гонок в год, 3 в месяц) не входят.
   • Пилоты Гонконга, Макао и КНР — на рынке пилотов завода КНР по своим годам: Альберт Пун, Джон Макдональд, Питер Чоу, Чарльз Кван,
     Андре Коуту, Лу Нинцзюнь и др. (настоящие, с чем известен); вместе с заводскими испытателями (43b9-cnpil81.js). */
(function(){const D=typeof CNR81!=='undefined'?CNR81:null;if(!D)return;
  D.mac.forEach(([y,m,d,cls,lap,laps,w,car,ctry,est])=>{const n=laps>0?laps:y>=1983?30:60,km=Math.round(n*lap);
    RACES.push({id:'macau81',key:'macau81-'+y,y,m,c:'intl',host:'cn',t:'circuit',km,name:'Гран-при Макао',macau81:cls,reg81:'cn',win:`${w} (${car})`,
      hist:`Гонка по улицам Макао (португальская колония), трасса Гия — ${String(lap).replace('.',',')} км: подъём к маяку Гия, крутые повороты у Мелко и шпилька Лисбоа. Класс года — ${cls==='Sports car'?'спортивные машины':cls==='Formula Libre'?'свободная формула':cls}${laps?`, ${laps} ${word82(laps,'кругов')}`:', число кругов не найдено'}. Победил ${w} (${car}).`});});
  D.hk.forEach(([y,m,d,km,est,w,car])=>RACES.push({id:'hkbj81',key:'hkbj81-'+y,y,m,c:'intl',host:'cn',t:'rally',km,name:'Ралли Гонконг — Пекин',reg81:'cn',win:`${w} (${car})`,
    hist:`Ралли из Гонконга через семь провинций до площади Тяньаньмэнь, ${fmtN(km)} км${est?' (оценка)':''}. Победил ${w} (${car}).${y===1985?' Впервые на старте — экипажи из КНР: Лу Нинцзюнь и другие.':''}`}));
  D.cr.filter(r=>r[4]!=='WRC').forEach(([y,m,w,car])=>RACES.push({id:'cnrally81',key:'cnrally81-'+y,y,m,c:'intl',host:'cn',t:'rally',km:400,name:'China Rally',reg81:'cn',win:`${w} (${car})`,
    hist:`Этап чемпионата Азии и Океании по ралли в Хуайжоу под Пекином. Победил ${w} (${car}).`}));
  // паспорта новых заездов (блок 7 0.80: у каждого заезда календаря — паспорт)
  const dd=(y,m,d)=>`${y}-${String(m+1).padStart(2,'0')}-${String(d||15).padStart(2,'0')}`;
  D.mac.forEach(([y,m,d,cls,lap,laps,w,car,ctry,est,src])=>{PASS80['macau81-'+y]={d:dd(y,m,d),dq:est?'месяц — оценка':'',km:RACES.find(r=>r.key==='macau81-'+y).km,lap,laps:laps||null,v:'Circuito da Guia',pl:'Macau',f:'circuit',st:'grid',wb:'time',w,car,src};});
  D.hk.forEach(([y,m,d,km,est,w,car,src])=>{PASS80['hkbj81-'+y]={d:dd(y,m,d),km,v:'Hong Kong — Beijing',f:'rally-raid',st:'interval',wb:'time',w,car,src};});
  D.cr.filter(r=>r[4]!=='WRC').forEach(([y,m,w,car,ser,src])=>{PASS80['cnrally81-'+y]={d:dd(y,m,15),dq:'день — оценка',km:400,v:'Huairou (Beijing)',f:'rally',wb:'time',w,car,src};});
  RACES.sort((a,b)=>a.y-b.y||a.m-b.m);
  const NAT={hk:'Гонконг',mo:'Макао',cn:'Китай'};
  D.drv.forEach(([n,zh,fr,y0,y1,sk,note],i)=>{const id='cnp81_'+i;if(DRIVERS.find(d=>d.id===id))return;
    DRIVERS.push({id,n:zh?`${n} (${zh})`:n,nat:NAT[fr]||'Китай',from:9999,y081:y0,to:y1,sk,sk0:sk,mq:[],cn81:1,real81:1,note});});})();
// допуск: Макао с 1974 года — только одноместные машины своей формулы
function macauOpen81(rc,s){if(!(rc&&rc.macau81&&rc.y>=1974)||rc.y===1975)return true;try{return !!(s&&typeof ser81Car==='function'&&ser81Car(s,rc));}catch(e){errQuiet(e);return false;}}   // 1975 — свободная формула (машин 1,6 л не набралось); своя машина формулы — 44zl-macauf81.js
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);try{if(!macauOpen81(rc,s))return [];}catch(e){errQuiet(e);}return L;};}
{const f0=raceStatus;raceStatus=function(rc,s){const S=f0.apply(this,arguments);try{if(!macauOpen81(rc,s)&&S&&!S[2]&&/машины по правилам|Нужны дилеры/.test(S[0]))return [rc.y>=1983?'Нужна машина «Формулы-3»':'Нужна машина Formula Pacific','muted',false];}catch(e){errQuiet(e);}return S;};}
// выращивание по гонкам — только у вымышленных испытателей (у настоящих пилотов мастерство по их результатам)
{const f0=cnPilSync81;cnPilSync81=function(s){f0.apply(this,arguments);try{DRIVERS.forEach(d=>{if(d.real81)d.sk=d.sk0;});}catch(e){errQuiet(e);}};}
