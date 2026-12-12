/* 0.81 · трассы (ТЗ 0.81, раздел «Трассы»): правки настоящих карт по сверке с автором.
   REAL_CUT81 — настоящий маршрут года короче данных карты: точки после поворота гонки срезаются (с мостами, сёлами, приметами).
   LM_FROM81 — примета, которой в год гонки ещё не было: с какого года показывать (по Wikidata-номеру приметы), с источником. */
const REAL_CUT81={
  // 81.Т3: гонка Chicago Times-Herald 28.11.1895 — в Эванстоне по Шеридан-роуд, Мейн, Форест, Дэвис и на юг по Чикаго-авеню
  // (Evanston Public Library, epl.org/?p=4742); севернее Дэвис-стрит (≈42,0465° с. ш.) гонка не шла — данные же тянутся к маяку Гросс-Пойнт
  evanston:{lat1:42.0466,why:'поворот гонки 1895 года — Дэвис-стрит (Evanston Public Library)'}};
const LM_FROM81={
  // 81.Т3: церковь св. Николая в Эванстоне — нынешнее здание строилось в 1904–1906 годах (Catholic New World, 2001; приход St. John XXIII);
  // первая церковь прихода (1887) сгорела 3 февраля 1898 года, где она стояла — не найдено
  Q60029833:{y:1906,why:'нынешнее здание 1904–1906'},
  // развилка 4 (решение автора 12.12): годы постройки примет — research/0.81/lm/years.tsv, только надёжные (источник в строке)
  Q35173657:{y:1954,why:'синагога Emanuel Congregation, Чикаго — нынешнее здание 1954'},
  Q55725965:{y:1914,why:'лютеранская церковь Bethany, Чикаго — нынешняя церковь 1914 (часовня 1908)'},
  Q24455020:{y:1910,why:'церковь Богоматери Звезды морей, Рамси — нынешнее здание 1909–1910 (часовня 1893)'},
  Q95488401:{y:1965,why:'Brighton National Spiritualist Church — здание 1964–1965'},
  Q105082742:{y:1958,why:'церковь Вознесения, Брайтон (Вестдин) — 1958'}};
function realCut81(D,rc){if(!D)return D;const C=REAL_CUT81[D.id],y=rc&&rc.y||0;
  const lmGone=(D.lm||[]).some(m=>m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y);if(!C&&!lmGone)return D;
  const key='_c81|'+y+'|'+(C?1:0)+'|'+(lmGone?1:0);D._c81=D._c81||{};if(D._c81[key])return D._c81[key];
  const E=Object.assign({},D);let n=D.pts.length;
  if(C&&!D.closed&&C.lat1){const k=D.ll0;for(let i=0;i<D.pts.length;i++){if(k[0]+D.pts[i][1]/10/110540>C.lat1){n=i;break;}}}
  const gone=new Set((D.lm||[]).filter(m=>m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y).map(m=>m.n));
  if(n<D.pts.length){E.pts=D.pts.slice(0,n);
    E.seg=(D.seg||[]).filter(s=>s[1]<n).map(s=>{const t=s.slice();t[2]=Math.min(t[2],n-1);return t;});
    E.bridges=(D.bridges||[]).filter(b=>b.i<n&&(b.i1==null||b.i1<n));E.rails=(D.rails||[]).filter(r=>r.i<n);
    E.coast=(D.coast||[]).filter(c=>c.i0<n).map(c=>Object.assign({},c,{i1:Math.min(c.i1,n-1)}));
    if(D.map&&D.map.route){const k=D.ll0,lat=C.lat1;E.map=Object.assign({},D.map,{route:D.map.route.filter(p=>p[0]<=lat)});}}
  E.notes=(D.notes||[]).filter(q=>q.i<n&&!gone.has(q.n));E.lm=(D.lm||[]).filter(m=>!(m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y)&&(m.i==null||m.i<n));
  E.cut81={n,of:D.pts.length,why:C&&C.why||''};return D._c81[key]=E;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{return realCut81(D,rc);}catch(e){errQuiet(e);return D;}};}
// развилка 2 (решение автора 12.12): схема года ещё не построена — на схеме и в подписи прямо сказано, что карта другого года
{const f0=smapSVG;smapSVG=function(T,rc){const o=f0.apply(this,arguments);try{const O=T&&T.real&&T.real.d&&T.real.d.otherYear81;
  if(o&&O)o.html=o.html.replace('· трасса по настоящей карте',`· трасса по настоящей карте <b style="color:#ffb14a">другого года</b>: круг карты ${String(O.lapMap).replace('.',',')} км, в ${O.y} году — ${String(O.lapYear).replace('.',',')} км; схема ${O.y} года строится`);}catch(e){errQuiet(e);}return o;};}
/* 81.Т4: карта места не годится для гонки, которая в этот год шла в другом месте (по полю «трасса» паспорта года).
   Найдено сверкой «карта × место из паспорта»: Гран-при Италии 1980 — Имола, а не Монца; дощатые гонки на карте Аматола и Беверли-Хиллз —
   Алтуна, Фресно, Калвер-Сити, Шарлотт, Рокингем; Кубок Вандербильта 1911 — Саванна; Гран-при Рима 1928–1929 — Тре-Фонтане, а карта — Париоли;
   Турист Трофи 1905–1907 — Хайлендс, а карта — Горная трасса; Южная петля Нюрбургринга 1928–1929; «Тарга» 1927 — Сен-Бриё.
   Такой заезд идёт без чужой карты (круг года на местности), пока не построена схема своего места. */
const REAL_VENUE81={amatol:{ok:/Amatol|Atlantic City/i},beverly:{ok:/Beverly|Los Angeles Motor Speedway/i},monza:{no:/Dino Ferrari|Imola/i},
  jericho:{no:/Savannah/i},targa:{no:/Saint-Brieuc/i},roma:{ok:/Parioli/i},iom:{no:/Highroads|Highlands/i},nurb:{no:/S[üu]dschleife/i}};
function realVenueOk81(id,rc){const V=REAL_VENUE81[id];if(!V||!rc)return true;const P=pass80(rc);const v=P&&P.v||'';if(!v)return true;return V.ok?V.ok.test(v):!V.no.test(v);}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{if(D&&!realVenueOk81(D.id,rc))return null;}catch(e){errQuiet(e);}return D;};}
/* Развилки 2–3 (решение автора 12.12: «строить схему года»; схемы одобрены автором 12.12 — «1 да, 2 да»): карта года вместо карты места.
   Схемы строит задание «Рельеф» в ветке media (tools/media/terrain_races.json, id m81_*), в игру — docs/terrain/m81_*.js. */
const REAL_YEAR81=[
  /* 81.Т7: старая карта «monaco» — 2,5 км, не круг Монако вовсе; до схем 1929–1972 и 1973–1985 — нынешний круг с пометкой «карта другого года» */
  {map:'monaco',y0:1929,y1:1985,id:'m81_monaco_86y29',other:1,why:'Монако 1929–1985: нынешний круг (3,30 км) вместо ошибочной карты 2,5 км; до 1973 года не было участка у бассейна, до 1986 — другая шикана у порта; местность отмотана к 1929 году (временно, до проверки схем по периодам)'},
  {map:'monaco',y0:1986,y1:1999,id:'m81_monaco_1986',why:'Монако 1986–1999: круг по ломаной OpenStreetMap, 3,32 км (паспорт 3,328–3,367)'},
  {map:'monza',y0:1980,y1:1980,venue:/Dino Ferrari|Imola/i,id:'m81_imola_1980',why:'Гран-при Италии 1980 — Имола, 4,9 км, без шикан Тамбурелло и Вильнёв'},
  {map:'gueux',y0:1953,y1:1953,id:'m81_gueux_1953',why:'Реймс 1953: объезд Гё, связка к шпильке Мюизон, 8,33 км (паспорт 8,347)'},
  {map:'gueux',y0:1954,y1:1972,id:'m81_gueux_1954',why:'Реймс 1954–1972: 8,28 км (паспорт 8,302)'}];
function realYear81(id,rc){if(!id||!rc)return null;const P=pass80(rc),v=P&&P.v||'';
  const R=REAL_YEAR81.find(r=>r.map===id&&rc.y>=r.y0&&rc.y<=r.y1&&(!r.venue||r.venue.test(v)));return R||null;}
{const f0=realIdOf;realIdOf=function(rc){const id=f0.apply(this,arguments);try{const R=realYear81(id,rc);if(R)return R.id;}catch(e){errQuiet(e);}return id;};}
/* Вопрос автора 12.12: «зачем придумываешь круги, а не берёшь реальную трассу». Места, у которых не было карты: настоящий автодром
   по гоночной дороге или ломаной OpenStreetMap (задание «Рельеф», места m81c_*; одобрено автором 12.12 — «зелёные и жёлтые»).
   Место — по полю «трасса» паспорта года и годам; нынешний круг, если в год гонки он был другим, игра помечает «картой другого года». */
const REAL_PLACE81=[
  {re:/Spa-Francorchamps/i,y0:1983,y1:1999,id:'m81c_spa'},{re:/Suzuka/i,y0:1987,y1:1999,id:'m81c_suzuka'},
  {re:/Watkins Glen/i,y0:1961,y1:1974,id:'m81c_watkins'},{re:/Jacarepagu/i,y0:1978,y1:1986,id:'m81c_jacarepagua'},
  {re:/Paul Ricard/i,y0:1971,y1:1990,id:'m81c_ricard'},{re:/Dijon/i,y0:1974,y1:1984,id:'m81c_dijon'},{re:/Zolder/i,y0:1973,y1:1984,id:'m81c_zolder'},
  {re:/Magny-Cours|Circuit de Nevers/i,y0:1991,y1:1999,id:'m81c_magny'},{re:/Hockenheim/i,y0:1970,y1:1999,id:'m81c_hockenheim'},
  {re:/Silverstone/i,y0:1948,y1:1999,id:'m81c_silverstone',other:[1948,1948]},{re:/Interlagos/i,y0:1973,y1:1980,id:'m81c_interlagos'},
  {re:/^N[üu]rburgring$/i,y0:1984,y1:1985,id:'m81c_nurb',lapMax:6},{re:/Sebring/i,y0:1952,y1:1960,id:'m81c_sebring'},
  {re:/Charade/i,y0:1965,y1:1972,id:'m81c_charade'},{re:/Donington/i,y0:1938,y1:1938,id:'m81c_donington'}];
function realPlace81(rc){if(!rc)return null;const P=pass80(rc),v=P&&P.v||'';if(!v)return null;
  return REAL_PLACE81.find(r=>r.re.test(v)&&rc.y>=r.y0&&rc.y<=r.y1&&(!r.lapMax||!P.lap||P.lap<r.lapMax))||null;}
{const f0=realIdOf;realIdOf=function(rc){const id=f0.apply(this,arguments);try{const R=realPlace81(rc);if(R)return R.id;}catch(e){errQuiet(e);}return id;};}
/* Круг другого года при близкой длине: нынешний круг автодрома, а в год гонки форма была другой, хотя длина расходится меньше 10 %
   (Сильверстоун 1948 — аэродромный круг 5,9 км). Пометка «карта другого года» — как у карт, далёких по длине (развилка 2). */
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{const RY=D&&!D.otherYear81&&REAL_YEAR81.find(r=>r.other&&r.id===D.id&&rc.y>=r.y0&&rc.y<=r.y1);
  const R=RY?{other:[RY.y0,RY.y1]}:D&&!D.otherYear81&&realPlace81(rc);
  if(R&&R.other&&rc.y>=R.other[0]&&rc.y<=R.other[1]){const P=pass80(rc),L=D.pts.length*D.step/1000,k='_ox81|'+rc.y;D._oy81=D._oy81||{};
    return D._oy81[k]||(D._oy81[k]=Object.assign({},D,{otherYear81:{lapMap:+L.toFixed(3),lapYear:P&&P.lap||0,y:rc.y,shape:1}}));}}catch(e){errQuiet(e);}return D;};}
/* Сузука — восьмёрка: дорога проходит сама над собой по мосту. Починка кругов (40d-realfix.js) ставит близкие проходы на одну высоту
   и сровняла бы мост — для таких трасс не чинить (v51: починка трогает только свои шесть трасс). */
const REAL_NOFIX81={m81c_suzuka:'восьмёрка: проход над собой по мосту'};
{const f0=realFix;realFix=function(D){return D&&REAL_NOFIX81[D.id]?D:f0.apply(this,arguments);};}
/* 81.Т8: описание гонки — по месту года, а не по коду гонки. Гран-при Бельгии 1974 года шёл в Нивеле, а в карточке было
   «Спа-Франкоршам в лесах Арденн»; так же Золдер, Эйнтри 1962, Брэндс-Хэтч («Сильверстоун»), Хоккенхайм («Северная петля»), Имола 1980 («Монца»). */
const VENUE_HIST81=[
  {re:/Nivelles/i,h:'Нивель-Болер под Брюсселем: ровный автодром 1971 года, без перепадов Арденн; Гран-при здесь шёл всего дважды.'},
  {re:/Zolder/i,h:'Золдер в Лимбурге: тесный автодром среди сосен — шиканы и короткие прямые.'},
  {re:/Aintree/i,h:'Эйнтри под Ливерпулем: круг вокруг ипподрома, где бежит Гранд Нэшнл.'},
  {re:/Brands Hatch/i,h:'Брэндс-Хэтч в Кенте: перепады высот, спуск Пэддок-Хилл и шпилька Друидс.'},
  {re:/Hockenheim/i,h:'Хоккенхайм: длинные прямые через лес и «стадион» у трибун.'},
  {re:/Dino Ferrari|Imola/i,h:'Имола, автодром Дино Феррари: единственный раз Гран-при Италии шёл не в Монце.'}];
function venueHist81(rc){const P=typeof pass80==='function'?pass80(rc):null,v=P&&P.v||'';if(!v)return null;
  const R=VENUE_HIST81.find(r=>r.re.test(v));return R&&!R.re.test(rc.hist||'')?R.h:null;}
try{(typeof RACES!=='undefined'?RACES:[]).forEach(rc=>{const h=venueHist81(rc);if(h)rc.hist=h;});}catch(e){errQuiet(e);}
