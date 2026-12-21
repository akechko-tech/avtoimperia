/* ===== 0.80, блок 7 (ТЗ 8.7, «Регламент: в каждой серии — своя машина»): допуск машин =====
   Три вида допуска (решение автора 8 декабря):
   1. формула — гоночная машина КБ под правила года (Гран-при по FORMULAS, 43n-formula61.js — как было с 0.74);
   2. серийная машина с омологацией — ралли с 1954 года: годится только модель, которой выпущено не меньше нужного числа;
   3. спортивный прототип и гонки без регламента — любая модель с подготовкой, как раньше.
   Числа омологации — по Приложению J FIA (по памяти, сверить годы и числа; на проверку автору):
     1954–1965 — 100 машин (класс GT, серийные туринги); 1966–1975 — группа 4, 500; 1976–1981 — группа 4, 400;
     1982–1986 — группа B, 200; 1987–1990 — группа A, 5 000; 1991–1999 — группа A, 2 500.
   Формулы Гран-при до 1934 года (1906 — не тяжелее 1 000 кг; 1907 — расход; 1914 — 4,5 л; 1921 — 3 л; 1922 — 2 л; 1926 — 1,5 л;
   1928–1933 — правила почти каждый год) — строкой допуска на карточке; объёма мотора каталог не знает, поэтому заявку они не закрывают. */
const HOMOL80=[[1954,100,'омологация GT и серийных машин'],[1966,500,'группа 4'],[1976,400,'группа 4'],[1982,200,'группа B'],[1987,5000,'группа A'],[1991,2500,'группа A']];
const GPF_OLD80=[[1906,'машина не тяжелее 1 000 кг'],[1907,'расход не больше 30 л на 100 км'],[1908,'вес не меньше 1 100 кг, ограничение диаметра цилиндров'],[1912,'формула свободная'],
  [1913,'вес 800–1 100 кг, расход не больше 20 л на 100 км'],[1914,'мотор до 4,5 л, вес до 1 100 кг'],[1921,'мотор до 3 л, вес не меньше 800 кг'],[1922,'мотор до 2 л, вес не меньше 650 кг'],
  [1926,'мотор до 1,5 л, вес не меньше 600 кг'],[1928,'вес 550–750 кг'],[1931,'формула либре: машина любая, гонка не короче 10 часов'],[1932,'формула либре']];
function homolNeed80(rc){if(!rc||rc.match||rc.dx||rc.y<HOMOL80[0][0])return null;const P=pass80(rc),f=P&&P.f;
  const rally=rc.t==='rally'||f==='rally-stages'||f==='rally-concentration';if(!rally||f==='rally-raid')return null;
  let h=null;HOMOL80.forEach(x=>{if(rc.y>=x[0])h=x;});return h?{n:h[1],grp:h[2]}:null;}
function homolOk80(md,rc){const H=homolNeed80(rc);if(!H||isMoto(md))return true;return (md.made||0)>=H.n;}
// гоночные машины заявки: с омологацией в ралли — только модели, которых выпущено достаточно
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);try{if(homolNeed80(rc))return L.filter(m=>homolOk80(m,rc));}catch(e){errQuiet(e);}return L;};}
function gpOldRule80(rc){if(!rc||rc.y>=1934||!(typeof GP_IDS!=='undefined'&&GP_IDS.includes(rc.id)))return '';let t='';GPF_OLD80.forEach(x=>{if(rc.y>=x[0])t=x[1];});return t;}
// строка допуска на карточке гонки: что нужно и есть ли это у вас
function admitHTML80(s,rc){try{if(!s||!rc||rc.match||rc.dx||s.mode==='racer')return '';const H=homolNeed80(rc);
    if(typeof formulaRace==='function'&&formulaRace(rc)){const F=formulaAt(rc.y),car=formulaCar(s,rc.y);
      return `<p class="small ${car?'good':'warn'}" style="margin-top:6px">${car?`✓ допуск: ваша ${esc(formulaName(s,F))} — по формуле ${esc(F.d||'')}`:`Допуск — только формульная машина (${esc(F.d||'')}): проект КБ «Гонки» → «Формульная машина»`}</p>`;}
    if(H){const L=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&raceKindOk(m)),best=L.slice().sort((a,b)=>(b.made||0)-(a.made||0))[0],ok=L.filter(m=>homolOk80(m,rc));
      return `<p class="small ${ok.length?'good':'warn'}" style="margin-top:6px">${ok.length?`✓ допуск (${esc(H.grp)}, от ${fmtN(H.n)} ${word82(H.n,'машин','g')}): ${ok.slice(0,3).map(m=>'«'+esc(m.name)+'»').join(', ')}`:`Нужна омологация (${esc(H.grp)}): выпущено ${fmtN(best?best.made||0:0)} из ${fmtN(H.n)}${best?` у «${esc(best.name)}»`:''} — серийных машин не хватает`}</p>`;}
    const g=gpOldRule80(rc);if(g)return `<p class="small muted" style="margin-top:6px">Формула Гран-при ${rc.y} года: ${esc(g)}.</p>`;
    return '';}catch(e){errQuiet(e);return '';}}
{const f0=scnSetupHTML;scnSetupHTML=function(rc){const h=f0.apply(this,arguments);try{return admitHTML80(G,rc)+h;}catch(e){errQuiet(e);return h;}};}
// помощник заранее: до омологации не хватает N машин (ралли в ближайшие полгода)
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over&&s.mode!=='racer'&&!s.plan80&&(s.rdept||0)>=1){const now=mi(s);
      const rc=RACES.find(r=>{const t=(r.y-1895)*12+r.m;return t>now&&t<=now+6&&homolNeed80(r);});
      if(rc){const H=homolNeed80(rc),L=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&raceKindOk(m));if(L.length&&!L.some(m=>homolOk80(m,rc))){const b=L.sort((a,b)=>(b.made||0)-(a.made||0))[0];
          T.push({p:26,icon:'🏁',text:`«${rc.name}» (${raceDay80(rc)}): допуск — омологация, ${H.grp}, от ${fmtN(H.n)} ${word82(H.n,'машин','g')}. У «${b.name}» выпущено ${fmtN(b.made||0)} — не хватает ${fmtN(H.n-(b.made||0))}.`,btn:null,run:null,tab:'race'});T.sort((a,b)=>b.p-a.p);}}}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
