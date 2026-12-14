/* ================= 0.81 · трассы, 81.Т10: ДОПУСК НА «ИНДИ», ДОЩАТЫЕ ТРЕКИ, JCC 200 МИЛЬ И ТАМАГАВУ — ПО ПРАВИЛАМ ГОДА =================
   Слово автора (12 декабря, видео «Индианаполис 500» 1974): «Почему серийная машина едет вместе с формулой? Болиды должны быть
   реалистичными». Решение автора: «Так, как было на самом деле, с учётом правил года».
   Было: допуск «только формульная машина» (0.74) — лишь на Гран-при (GP_IDS); на «Инди» и других гонках одноместных машин выходила
   любая модель с заводской подготовкой, своя закрытая — в своём кузове (0.51), рядом с открытыми гоночными соперников.
   Стало: у этих гонок правила по годам (research/0.81/rules/rules.jsonl — помощник на Sonnet, у каждой строки источник):
     prod    — серийная машина могла выйти и выходила: «Инди» 1911–1912 (лимит 600 куб. дюймов, «Лозье» 1911 года — почти серийный),
               «Инди» 1930–1937 («джанк-формула»: 366 куб. дюймов без наддува, два места, механик), JCC 200 миль 1921–1926 (до 1,5 л,
               чуть доведённые серийные лёгкие машины), Тамагава 1936–1938 (серийные машины в гоночной доводке рядом с Bugatti);
     racer   — только гоночная машина (заводская гоночная подготовка, открытый кузов; своя закрытая модель — нет): «Инди» 1913–1929,
               дощатые треки AAA 1915–1931, JCC 200 миль 1927–1928;
     formula — только одноместная машина своей формулы: «Инди» с 1938 года. Своей формулы «Инди» в игре пока нет: допускается
               формульная машина Гран-при, если её формула подходит под правила «Инди» этого года (1938–1956: 4,5 л без наддува или
               3 л с наддувом — формулы Гран-при 1938, 1947, 1954; 1957–1968: 4,2 л / 2,8 л с наддувом — 1954, 1961, 1966;
               1969–1996: 2,65 л с турбонаддувом — 1983 (1,5 л турбо); 1997–1999: 4 л серийного блока — ни одна).
               Нет подходящей — заявки нет, с объяснением; своя машина «Инди» (проект КБ) — следующий шаг.
   Объём мотора в игре не считается — лимит объёма в окнах prod не проверяется (оговорка). */
const SER81={
  indy:[{y0:1911,y1:1912,k:'prod',d:'AAA: до 600 куб. дюймов (9,8 л); серийные машины выходили'},
        {y0:1913,y1:1929,k:'racer',d:'AAA: гоночные машины (450 → 300 → 183 → 122 → 91,5 куб. дюйма)'},
        {y0:1930,y1:1937,k:'prod',d:'AAA, «джанк-формула»: до 366 куб. дюймов (6 л) без наддува, два места, механик — серийные моторы и машины поощрялись'},
        {y0:1938,y1:1956,k:'formula',gp:['f38','f47','f54'],d:'AAA: 4,5 л без наддува или 3 л с наддувом'},
        {y0:1957,y1:1968,k:'formula',gp:['f54','f61','f66'],d:'USAC: 4,2 л без наддува или 2,8 л с наддувом; «сток-блок» — мотор в гоночном шасси'},
        {y0:1969,y1:1996,k:'formula',gp:['f83'],d:'USAC: 2,65 л с турбонаддувом или «сток-блок» в гоночном шасси'},
        {y0:1997,y1:1999,k:'formula',gp:[],d:'IRL: 4 л без наддува, мотор на серийном блоке, шасси Dallara или G-Force'}],
  board0:[{y0:1915,y1:1931,k:'racer',d:'AAA, национальный чемпионат: гоночные машины по правилам «Инди» своего года'}],
  board1:[{y0:1915,y1:1931,k:'racer',d:'AAA, национальный чемпионат: гоночные машины по правилам «Инди» своего года'}],
  jcc200:[{y0:1921,y1:1926,k:'prod',d:'JCC: до 1,5 л (классы 1100 и 1500 см³, с 1924 года — 750); доведённые серийные лёгкие машины'},{y0:1927,y1:1928,k:'racer',d:'JCC: до 1,5 л — на деле только гоночные машины (Bugatti, Delage)'}],
  x59677:[{y0:1921,y1:1926,k:'prod',d:'JCC: до 1,5 л — доведённые серийные лёгкие машины'}],
  tamagawa:[{y0:1936,y1:1938,k:'prod',d:'классы по кубкам: серийные машины в гоночной доводке рядом с гоночными Bugatti и заводскими «Ота» и «Датсун»'}]};
function ser81(rc){if(!rc||rc.match||rc.dx)return null;const L=SER81[rc.id];return L?L.find(p=>rc.y>=p.y0&&rc.y<=p.y1)||null:null;}
function ser81RuleName(rc){return rc.id==='indy'?'«Инди»':rc.id==='tamagawa'?'Тамагава':/^jcc|x59677/.test(rc.id)?'JCC 200 миль':'чемпионат AAA';}
function ser81Closed(md){try{const p=parts(md);return !!(p.b&&p.b.closed);}catch(e){return false;}}
// формульная машина Гран-при, которая подходит под правила серии этого года
function ser81Car(s,rc){const P=ser81(rc);if(!P||P.k!=='formula'||!s)return null;const F=formulaAt(rc.y),c=formulaCar(s,rc.y);return F&&c&&(P.gp||[]).includes(F.id)&&(s.rdept||0)>=1?c:null;}
{const f0=formulaMust;formulaMust=function(rc,md){const P=ser81(rc);if(P&&P.k==='formula'&&md&&!isMoto(md))return true;return f0.apply(this,arguments);};}
{const f0=formulaOk;formulaOk=function(s,rc,md){const P=ser81(rc);if(P&&P.k==='formula')return !!(ser81Car(s,rc)&&md&&!isMoto(md)&&!isTruck(md));return f0.apply(this,arguments);};}
{const f0=formulaNeed;formulaNeed=function(s,rc){const P=ser81(rc);if(P&&P.k==='formula')return !!(s&&!ser81Car(s,rc));return f0.apply(this,arguments);};}
{const f0=formulaNeedTxt;formulaNeedTxt=function(s,rc){const P=ser81(rc);if(P&&P.k==='formula'){const F=formulaAt(rc.y);
    return `${rc.name} ${rc.y} года — только гоночные одноместные машины по правилам ${ser81RuleName(rc)}: ${P.d}. ${P.gp&&P.gp.length?`Подходит формульная машина Гран-при по формуле ${P.gp.map(id=>(FORMULAS.find(f=>f.id===id)||{}).n||id).join(', ')}${F&&!P.gp.includes(F.id)?` — нынешняя формула (${F.n}) не подходит`:''}.`:'Формульные машины Гран-при под эти правила не подходят.'}`;}
  return f0.apply(this,arguments);};}
// подготовка: «гоночная» эпоха — только заводская гоночная подготовка открытой машины
{const f0=prepAllowed;prepAllowed=function(p,s,rc,md){const P=ser81(rc);if(P&&P.k==='racer'&&md&&!isMoto(md))return p===2&&!ser81Closed(md)&&(s.rdept||0)>=1&&!isTruck(md);return f0.apply(this,arguments);};}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);try{const P=ser81(rc);if(P&&P.k==='racer'&&s&&s.mode!=='racer')return (s.rdept||0)>=1?L.filter(m=>isMoto(m)||(!ser81Closed(m)&&!isTruck(m))):L.filter(m=>isMoto(m));}catch(e){errQuiet(e);}return L;};}
// строка допуска на карточке гонки
{const f0=admitHTML80;admitHTML80=function(s,rc){const P=ser81(rc);if(!P||!s||s.mode==='racer')return f0.apply(this,arguments);
  try{if(P.k==='prod')return `<p class="small good" style="margin-top:6px">Правила ${esc(ser81RuleName(rc))} ${rc.y} года: ${esc(P.d)}.</p>`;
    if(P.k==='racer'){const ok=(s.rdept||0)>=1&&s.models.some(m=>m.status==='prod'&&!isMoto(m)&&!isTruck(m)&&!ser81Closed(m));
      return `<p class="small ${ok?'good':'warn'}" style="margin-top:6px">${ok?'✓ ':''}Правила ${esc(ser81RuleName(rc))} ${rc.y} года: ${esc(P.d)} — только гоночная подготовка открытой машины${ok?'':' (нужен гоночный отдел и открытая модель)'}.</p>`;}
    const c=ser81Car(s,rc),F=formulaAt(rc.y);
    return `<p class="small ${c?'good':'warn'}" style="margin-top:6px">${c?`✓ допуск: ваша ${esc(formulaName(s,F))} — по правилам ${esc(ser81RuleName(rc))}: ${esc(P.d)}`:esc(formulaNeedTxt(s,rc))}</p>`;}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
/* 81.Т13: поле «Индианаполис 500» — настоящие пилоты своего года, а не звёзды «Формулы-1». Было: пилоты брались по марке
   команды (McLaren, Penske, Eagle) из общего списка — в 1974 году на «Инди» ехали Лауда, Фиттипальди, Масс. Стало: пилоты
   соперников — первые 15 на финише этого года (INDY81_DATA, Википедия), сильнейшей команде — победитель года и т. д.; мастерство —
   по месту на финише; если пилот есть в общем списке (Фойт, Ансер, Мирс…) — его профиль и стиль (81.Т12). */
const INDY81=typeof INDY81_DATA!=='undefined'?INDY81_DATA:{};
function indy81Drv(nameRu){return DRIVERS.find(d=>d.n===nameRu)||null;}
{const f0=raceField;raceField=function(rc,s,nTeam,taken){const out=f0.apply(this,arguments);
  try{const L=rc&&rc.id==='indy'&&INDY81[String(rc.y)];if(!L||!L.length)return out;
    const used=new Set([...(s&&s.drivers||[]),...(taken||[])].map(id=>{const d=DRIVERS.find(x=>x.id===id);return d?d.n:id;}));
    const pool=L.filter(r=>!used.has(r[0]));const E=out.filter(e=>!e.you&&!(e.md&&isMoto(e.md))).sort((a,b)=>(b.pw||0)-(a.pw||0));
    E.forEach((e,i)=>{const r=pool[i];if(!r)return;const d=indy81Drv(r[0]);e.drvName=r[0];e.drvId=d?d.id:null;e.sk=d?d.sk:clamp(0.93-0.012*i,0.72,0.95);e.indyCar81=r[2];});}
  catch(e){errQuiet(e);}return out;};}
