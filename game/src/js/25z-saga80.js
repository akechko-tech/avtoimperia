/* ================= 0.80, блок 4 (ТЗ 8.41, раздел 1, п. 2 и 3): ФИЛЬМ О ГЕРОЕ — ТОЛЬКО СВОЙ И ТОЛЬКО С ЕГО СТАРТА =================
   Слово автора (сценарий «Тата», 1954): «Повторяются все клипы от сотворения мира».
   Было: героям без своего фильма — Тата (1954), Жао Бинь (1956), Ламборгини (1963), Чон Чжу Ён (1968) и гонщикам-основателям —
   подставлялся фильм «своего героя», написанный для мастерской 1895 года. Его главы привязаны к 1911, 1914, 1920, 1929, 1931
   и 1948 годам: при старте в 1954 году все они уже «наступили» и шли подряд, по одной в два месяца, — про велосипедного мастера
   в сарае и лошадей на обочине. Выборы в них давали настоящие прибавки: у автора — разработка быстрее на 38 % до 1965 года.
   Теперь:
     • историческому герою фильм «своего героя» не подставляется никогда: нет своего фильма — фильма нет (свои фильмы четырёх
       героев — с их сценариями, блок 9);
     • у «своего героя», который начинает позже 1895 года, глав с годом раньше его старта нет;
     • прибавки, уже полученные в сохранении за чужие главы, при загрузке снимаются — с одной строкой в журнале. Деньги и
       репутация тех глав остаются: их из партии не вычесть. */
const SAGA_GENERIC=['custom','moto','air'];
function sagaStartY(s){return s&&s.y0!=null?s.y0:1895;}
// год, к которому привязана глава общего фильма (0 — глава о деле: первая машина, первая гонка)
function sagaWhenY(ch,s){if(!ch)return 0;if(ch.y>0)return ch.y;const w=ch.when||'';if(w==='war')return s&&s.country==='us'?1917:1914;if(w==='crisis')return 1920;if(w==='finale')return 1929;
  const m=/^(?:y|t):([\d.]+)$/.exec(w);return m?+m[1]:0;}
function sagaHist(s){const P=s&&PIONEERS[s.pioneer];return !!P&&s.pioneer!=='custom'&&s.pioneer!=='r_custom';}
{const f0=sagaList;sagaList=function(s){if(!s)return [];if(sagaHist(s))return SAGA[s.pioneer]||[];
    const L=f0.apply(this,arguments),y0=sagaStartY(s);if(y0<1896)return L;return L.filter(ch=>{const y=sagaWhenY(ch,s);return !(y>0&&y<Math.floor(y0));});};}
// сохранения 0.77: снять прибавки чужих глав
function sagaFix80(s){const S=s&&s.saga;if(!S||S.fix80||!(S.seen||[]).length)return false;const ok=new Set(sagaList(s).map(c=>c.id));
  const alien=S.seen.filter(id=>!ok.has(id)&&SAGA_GENERIC.some(g=>id.indexOf(g)===0));if(!alien.length){return false;}S.fix80=1;
  const own=S.seen.filter(id=>ok.has(id)).length,had=Object.keys(s.sagaB||{}).length+Object.keys(s.sagaSeg||{}).length;
  if(!own){s.sagaB={};s.sagaSeg={};}                                   // своих глав не было — все прибавки пришли из чужого фильма
  S.alien=alien;S.seen=S.seen.filter(id=>ok.has(id));if(S.pick)alien.forEach(id=>{delete S.pick[id];});
  try{addLog(`Фильм: ${alien.length} ${plural(alien.length,'глава','главы','глав')} шли не про вас — они написаны для мастерской 1895 года. ${!own&&had?'Прибавки за выборы в них сняты.':'Главы убраны.'}`,'hist');}catch(e){errQuiet(e);}return true;}
// карточка «Фильм о вас» без глав не показывается
{const c0=sagaCard;sagaCard=function(s){try{if(!sagaList(s).length)return '';}catch(e){errQuiet(e);}return c0.apply(this,arguments);};}
