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
  /* 81.Т7, решение автора 14.12 («Ставить все 11»): схемы по периодам — Монако ×4, Монца ×6, Монлери (Fable, «Рельеф» media 41ea53c); прежняя
     временная карта m81_monaco_86y29 (круг 1986 года на местности 1929-го) больше не нужна */
  {map:'monaco',y0:1929,y1:1954,id:'m81_monaco_1929',why:'Монако 1929–1954: круг 3,18 км — через Сент-Девот, Казино, шпильку вокзала, тоннель, Табак и Газометр'},
  {map:'monaco',y0:1955,y1:1972,id:'m81_monaco_1955',why:'Монако 1955–1972: круг 3,145 км — новая набережная у порта'},
  {map:'monaco',y0:1973,y1:1975,id:'m81_monaco_1973',why:'Монако 1973–1975: круг 3,278 км — участок у бассейна, новая шикана у порта'},
  {map:'monaco',y0:1976,y1:1985,id:'m81_monaco_1976',why:'Монако 1976–1985: круг 3,312 км — шиканы у Сент-Девот и Ноузи'},
  /* Монца до 1961 года: круг по длине паспорта года (дорога и овал 10 км, овал 4,5 км, «Флорио», короткий круг 1934 года, круг 1948–1954 годов) */
  {map:'monza',y0:1922,y1:1933,lap:[9.5,10.5],id:'m81_monza_1922',why:'Монца 1922–1933: дорога и старый овал, 10 км'},
  {map:'monza',y0:1922,y1:1933,lap:[4.3,4.7],id:'m81_monza_oval22',why:'Монца: скоростное кольцо (старый овал), 4,5 км'},
  {map:'monza',y0:1934,y1:1934,lap:[4.2,4.5],id:'m81_monza_1934',why:'Монца 1934: короткий круг с шиканами, 4,33 км'},
  {map:'monza',y0:1935,y1:1939,lap:[6.7,7.2],id:'m81_monza_florio',why:'Монца 1935–1938: круг «Флорио», 6,95–6,99 км'},
  {map:'monza',y0:1948,y1:1954,lap:[6.1,6.5],id:'m81_monza_1948',why:'Монца 1948–1954: круг 6,3 км'},
  {map:'monza',y0:1955,y1:1961,lap:[9.5,10.5],id:'m81_monza_1955',why:'Монца 1955–1961: дорога и новый овал с виражами, 10 км'},
  {map:'montlhery',y0:1925,y1:1937,lap:[12,13],id:'m81_montlhery_1925',why:'Монлери 1925–1937: дорожное кольцо 12,5 км (кольцо-автодром и дороги к Сен-Эвтропу)'},
  /* решение автора 14.12 («Все три»): Ле-Ман замкнутым кругом Сарты по дорогам OSM — с боксами, линией финиша у пит-лейна */
  {map:'sarthe',y0:1932,y1:1971,id:'m81c_sarthe32',why:'Ле-Ман 1932–1971: круг Сарты через Мезон-Бланш, 13,47 км (паспорт 13,461–13,492)'},
  {map:'sarthe',y0:1972,y1:1989,id:'m81c_sarthe72',why:'Ле-Ман 1972–1989: круг Сарты с виражами Порше, прямая Юнодьер без шикан, 13,55 км (паспорт 13,528–13,640)'},
  {map:'sarthe',y0:1990,y1:1999,id:'m81c_sarthe90',why:'Ле-Ман 1990–1999: две шиканы на прямой Юнодьер, 13,61 км (паспорт 13,600–13,605)'},
  {map:'monaco',y0:1986,y1:1999,id:'m81_monaco_1986',why:'Монако 1986–1999: круг по ломаной OpenStreetMap, 3,32 км (паспорт 3,328–3,367)'},
  {map:'monza',y0:1980,y1:1980,venue:/Dino Ferrari|Imola/i,id:'m81_imola_1980',why:'Гран-при Италии 1980 — Имола, 4,9 км, без шикан Тамбурелло и Вильнёв'},
  {map:'gueux',y0:1953,y1:1953,id:'m81_gueux_1953',why:'Реймс 1953: объезд Гё, связка к шпильке Мюизон, 8,33 км (паспорт 8,347)'},
  {map:'gueux',y0:1954,y1:1972,id:'m81_gueux_1954',why:'Реймс 1954–1972: 8,28 км (паспорт 8,302)'}];
function realYear81(id,rc){if(!id||!rc)return null;const P=pass80(rc),v=P&&P.v||'';
  const L=P&&P.lap||0;const R=REAL_YEAR81.find(r=>r.map===id&&rc.y>=r.y0&&rc.y<=r.y1&&(!r.venue||r.venue.test(v))&&(!r.lap||(L>=r.lap[0]&&L<=r.lap[1])));return R||null;}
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
  {re:/Charade/i,y0:1965,y1:1972,id:'m81c_charade'},{re:/Donington/i,y0:1938,y1:1938,id:'m81c_donington'},
  /* Слово автора 14.12 («Мне нужны реальные исторические трассы»): листы «ochered 1b», «ochered 2/3 dorozhnye», «Ischeznuvshie trassy» — в игру.
     Автодромы — по гоночной дороге OSM; дорожные кольца — по дорогам OSM и схемам Commons (Fable 12.12); исчезнувшие — по схемам и остаткам дорог.
     Где круг года отличался формой при близкой длине — пометка «карта другого года» (other). */
  {re:/Brands Hatch/i,y0:1960,y1:1999,id:'m81c_brands',other:[1960,1999]},{re:/Daytona International/i,y0:1960,y1:1999,id:'m81c_daytona',other:[1960,1984]},
  {re:/Fuji/i,y0:1966,y1:1999,id:'m81c_fuji'},
  // Гран-при Макао: круг Гии 1958–1999 (6,138 км против 6,120) по улицам OSM — Fable 15.12; в 1954–1957 круг был 6,276 км (что срезали к 1958 году, источники расходятся) — та же карта с пометкой
  {re:/Guia/i,y0:1954,y1:1999,id:'m81r_macau_guia',other:[1954,1957]},{re:/Ciudad de Buenos Aires|Autódromo Municipal|Autodromo Municipal/i,y0:1956,y1:1999,id:'m81c_baires',other:[1956,1999]},
  {re:/Masaryk/i,y0:1930,y1:1937,id:'m81r_brno30'},{re:/Masaryk/i,y0:1949,y1:1949,id:'m81r_brno49'},
  {re:/Rouen/i,y0:1952,y1:1956,id:'m81r_rouen52'},{re:/Rouen/i,y0:1957,y1:1972,id:'m81r_rouen57'},
  // Турист Трофи (о. Мэн): Highroads Course 1905 и Short Highroads 1906–1907 — по дорогам OSM в порядке дорог из Википедии («Рельеф» media, 15.12)
  {re:/^Highroads/i,y0:1904,y1:1905,id:'m81r_highroads05'},{re:/Short.{0,3} Highlands|Short Highroads/i,y0:1906,y1:1907,id:'m81r_highroads06'},
  // Кубок Вандербильта и American Grand Prize 1911 (Саванна): круг по карте 1911 года (vanderbiltcupraces.com), дороги OSM — 26,6 км против 27,52 по паспорту
  {re:/Savannah-Effingham/i,y0:1911,y1:1911,id:'m81r_savannah11'},
  // Гран-при Бельгии 1946, Буа-де-ла-Камбр: круг по улицам из Historicar № 48 (Roosevelt, Brésil, Sapinière, Flore, Cérès) — 3,64 км против 3,7 по паспорту
  {re:/Bois de la Cambre/i,y0:1946,y1:1946,id:'m81r_cambre46'},
  // Coupe Florio 1927 (Сен-Бриё): по карте-открытке Toneline 1927 года и 8W — Rue Paul Bert, Гуэдик, Rue de Paris, старая RN12 через Лангё, Rue du Chemin Noé, Круа-Жиба, Трегё — 13,6 км против 13,406
  {re:/^Saint-Brieuc$/i,y0:1927,y1:1927,id:'m81r_florio27'},
  // Гран-при Рима 1928–1929, Tre Fontane: Via Ostiense — Via delle Tre Fontane — Via Laurentina — Via di Acqua Acetosa Ostiense — Via di Decima (хроника 1928 года, GdeCarli) — 13,2 км против 13,05
  {re:/Tre Fontane/i,y0:1928,y1:1929,id:'m81r_trefontane28'},
  // 0.81 · трассы, схемы автора (16.12): Валентино 1948 по схеме gdecarli 1947–48 (4,76 км против 4,801); Скарпнек 1949 — аэродромный круг «А» 1,7 км
  {re:/Parco del Valentino/i,y0:1948,y1:1948,id:'m81r_valentino48'},{re:/Skarpn/i,y0:1949,y1:1949,id:'m81r_skarpnack49'},
  // Лион-Парийи 1947: обе проезжие части бульвара Бонневе, шпильки у Вениссьё и Брона (7,16 против 7,29); Меллаха 1933–1940 по спутниковой схеме (13,14)
  {re:/Parilly/i,y0:1947,y1:1947,id:'m81r_lyon47'},{re:/Mellaha/i,y0:1933,y1:1940,id:'m81r_mellaha'},
  // Фаворита: 1937 — треугольник Diana–Ercole (5,26), 1938–1940 — со шпилькой на юге по схеме Motor Sport (5,76 против 5,72)
  {re:/Favorita/i,y0:1937,y1:1937,id:'m81r_favorita37',loop:1},{re:/Favorita/i,y0:1938,y1:1940,id:'m81r_favorita38',loop:1},
  // Южная петля Нюрбургринга (Eifelrennen 1928–1929, Гран-при Германии 1960 — 7,7 км): K72 — Мюлленбах — старое полотно (6,9 км)
  {re:/S[üu]dschleife/i,y0:1928,y1:1929,id:'m81r_sudschleife'},{re:/N[üu]rburgring/i,y0:1960,y1:1960,lapMax:10,id:'m81r_sudschleife'},
  // Тамагава 1936–1938: овал 1,2 км на кавасакском берегу; Рэмен 1931–1936: 46 км по дорогам вокруг озёр (ледовый кусок — береговой дорогой)
  {re:/Tamagawa/i,y0:1936,y1:1938,id:'m81r_tamagawa'},{re:/R[äa]men/i,y0:1931,y1:1936,id:'m81r_ramen',loop:1},
  // Деревянные овалы 1¼ и 1 миля: место по координатам площадок (Charlotte — Wikipedia, остальные — mrlocalhistory.org), форма — типовой овал
  {re:/Altoona Speedway/i,y0:1923,y1:1931,id:'m81r_altoona'},{re:/Rockingham Park/i,y0:1925,y1:1928,id:'m81r_rockingham'},
  {re:/Culver City Speedway/i,y0:1924,y1:1927,id:'m81r_culver'},{re:/Charlotte Speedway/i,y0:1924,y1:1927,id:'m81r_charlotte'},
  {re:/Fresno Speedway/i,y0:1920,y1:1927,id:'m81r_fresno'},
  // Гальвес, круг № 2 1953–1955 (racingcircuits.info): по нынешним дорожкам — 3,38 км против 3,912, связка Mixtos — Cajón перестроена — «карта другого года»
  {re:/17 de Octubre/i,y0:1953,y1:1955,id:'m81r_galvez2',other:[1953,1955]},
  // Circuito di Brescia 1907 (Coppa Florio, Coppa della Velocità) по карте Bonhams: Брешиа — Лонато — Кастильоне — Монтикьяри — Кастенедоло, 65 км против 60
  {re:/^Brescia$|Circuito di Brescia/i,y0:1907,y1:1907,id:'m81r_brescia07'},
  {re:/^Pau$/i,y0:1930,y1:1930,id:'m81r_pau30'},{re:/Vram/i,y0:1933,y1:1933,id:'m81r_vram33'},{re:/Råbelöv|Rabelov/i,y0:1955,y1:1961,id:'m81r_rabelov'},
  {re:/Bremgarten/i,y0:1934,y1:1954,id:'m81r_bremgarten'},{re:/Boavista/i,y0:1958,y1:1960,id:'m81r_boavista'},{re:/Ain-Diab/i,y0:1958,y1:1958,id:'m81r_aindiab'},
  {re:/Fiera Campionaria/i,y0:1947,y1:1947,id:'m81r_fiera47',other:[1947,1947]},{re:/Livorno|Montenero/i,y0:1937,y1:1937,id:'m81r_livorno37'},
  {re:/Monsanto/i,y0:1959,y1:1959,id:'m81r_monsanto'},{re:/Pedralbes/i,y0:1951,y1:1954,id:'m81r_pedralbes'},
  {re:/Nivelles/i,y0:1972,y1:1981,id:'m81v_nivelles'},{re:/Riverside/i,y0:1960,y1:1988,id:'m81v_riverside',other:[1969,1988]},
  {re:/Aintree/i,y0:1955,y1:1964,id:'m81v_aintree'},{re:/Bugatti Circuit/i,y0:1967,y1:1999,id:'m81v_bugatti'},
  {re:/Zandvoort/i,y0:1948,y1:1971,id:'m81v_zandvoort'}];   // Зандворт 1948–1971: 4,16 км (паспорт 4,193), ломаная Fable по схемам Commons, пересборка «Рельефа» 99ab27b
function realPlace81(rc){if(!rc)return null;const P=pass80(rc),v=P&&P.v||'';if(!v)return null;
  return REAL_PLACE81.find(r=>r.re.test(v)&&rc.y>=r.y0&&rc.y<=r.y1&&(!r.lapMax||!P.lap||P.lap<r.lapMax)&&(!r.lapMin||P.lap>=r.lapMin))||null;}
{const f0=realIdOf;realIdOf=function(rc){const id=f0.apply(this,arguments);try{const R=realPlace81(rc);if(R)return R.id;}catch(e){errQuiet(e);}return id;};}
/* Круг другого года при близкой длине: нынешний круг автодрома, а в год гонки форма была другой, хотя длина расходится меньше 10 %
   (Сильверстоун 1948 — аэродромный круг 5,9 км). Пометка «карта другого года» — как у карт, далёких по длине (развилка 2). */
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{const RY=D&&!D.otherYear81&&REAL_YEAR81.find(r=>r.other&&r.id===D.id&&rc.y>=r.y0&&rc.y<=r.y1);
  const R=RY?{other:[RY.y0,RY.y1]}:D&&!D.otherYear81&&realPlace81(rc);
  if(R&&R.other&&rc.y>=R.other[0]&&rc.y<=R.other[1]){const P=pass80(rc),L=D.pts.length*D.step/1000,k='_ox81|'+rc.y;D._oy81=D._oy81||{};
    return D._oy81[k]||(D._oy81[k]=Object.assign({},D,{otherYear81:{lapMap:+L.toFixed(3),lapYear:P&&P.lap||0,y:rc.y,shape:1}}));}}catch(e){errQuiet(e);}return D;};}
/* Сузука — восьмёрка: дорога проходит сама над собой по мосту. Починка кругов (40d-realfix.js) ставит близкие проходы на одну высоту
   и сровняла бы мост — для таких трасс не чинить (v51: починка трогает только свои шесть трасс). */
const REAL_NOFIX81={m81r_favorita38:'шпилька на юге: туда и обратно по одной аллее Viale Diana, полосы в 14 м — высоты и так общие',m81c_suzuka:'восьмёрка: проход над собой по мосту',m81s_suzuka:'восьмёрка: проход над собой по мосту (карта трасс серий)',m81_monza_1955:'дорога и овал: дорожная часть проходит под виражом овала'};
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
