/* ================= MAIN MENU ================= */
const GAME_VER='0.88';
const MS=document.getElementById('menuScreen');
function showMainMenu(){
  stopAuto&&stopAuto();closeSheet();closePaper();document.querySelector('.wrap').hidden=true;document.querySelector('.bar-nav').hidden=true;
  const cont=slotInfo('auto'),old=hasOldSave()&&!cont;
  MS.innerHTML=`<div class="menu-in">
    <div class="menu-titlebox"><img class="menu-logo88" src="${LOGO88}" alt="" width="132" height="138"><div class="menu-kick"><span class="en88">Motor Century · </span>1895 — 2000</div><h1 class="menu-title">${GAME_NAME88}</h1><p class="menu-sub">заводы, гонки и небо · сто лет скорости</p><p class="menu-author" style="font-size:11px;opacity:.7;margin-top:4px">© 2026 Алексей Кечко</p></div>
    <div class="menu-gap"><div class="menu-leader" aria-hidden="true"><i></i><b>8</b></div></div>
    <p class="menu-cap" id="menuCap"></p>
    <div class="stack menu-btns">
      ${cont?`<button class="btn primary block" data-act="continue"><b>Продолжить</b><small>${esc(cont.company)} · ${MONTHS[cont.m]} ${cont.y}${cont.over?' · итоги':''}</small></button>`:''}
      <button class="btn ${cont?'':'primary'} block" data-act="newgame">Новая игра</button>
      <button class="btn block" data-act="legOpen">Легендарные сценарии</button>
      <div class="menu-sec"><button class="btn block" data-act="loadOpen">Загрузить</button>
      ${cont?'<button class="btn block" data-act="slotCode" data-k="auto">Код последней партии</button>':''}
      <button class="btn block" data-act="scenOpen">Готовые партии</button>
      <button class="btn block" data-act="fame">Зал славы</button>
      <button class="btn block" data-act="settings">Звук и графика</button>
      <button class="btn block" data-act="about">Об игре</button></div></div>
    ${old?'<p class="small muted" style="margin-top:12px;text-align:center">Сохранение версии 0.7 не подходит к новой экономике — начните новую партию.</p>':''}
    <p class="small muted menu-foot">Версия ${GAME_VER} · вдохновлено Motor City / Oldtimer (1994). Музыка, звуки и фото — Wikimedia Commons.</p></div>`;
  MS.hidden=false;
  // 0.26: если за меню пойдёт живая 3D-гонка — сразу тёмный «кинозал» с заголовком, а гонка проявляется из темноты, когда готова.
  // 0.61 (слово автора 5 декабря: «убери старую заставку вовсе»): рисунка с дорогой и тополями больше нет — без гонки меню стоит
  // на тёмном фоне с заголовком; пробная сборка одной строкой говорит, почему гонка не идёт (demoNote).
  const live=demoWanted();MS.classList.remove('ready');MS.classList.toggle('live',live);
  if(!live)try{demoNote();}catch(_){errQuiet(_);}
  if(live){const cap=document.getElementById('menuCap');if(cap)cap.innerHTML='<span class="menu-load">заводим моторы…</span>';try{demoLeader();}catch(_){errQuiet(_);}}
  // живая гонка за меню — чуть позже, чтобы меню появилось сразу
  setTimeout(()=>{if(!MS.hidden&&!R)demoStart();},350);
}
function hideMainMenu(){demoStop();MS.hidden=true;MS.innerHTML='';MS.classList.remove('live','ready');document.querySelector('.wrap').hidden=false;document.querySelector('.bar-nav').hidden=false;}
function openAbout(){openSheet(`<div class="row"><h2>Об игре</h2><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
  <div class="stack small" style="margin-top:10px"><p>«Век моторов» — современная версия классических экономических стратегий об автомобильной индустрии начала XX века в духе Motor City / Oldtimer (1994). Название, графика и код — оригинальные.</p>
  <p>Рынки опираются на реальную статистику выпуска машин в США, Франции, Великобритании, Германии и Италии 1895–1929 годов; конкуренты — реальные марки с их объёмами выпуска. Ранние европейские годы и деление по классам — оценки для игры.</p>
  <p>Гонки, пилоты, машины, изобретения — по истории автоспорта и техники. Фотографии — Wikimedia Commons: общественное достояние и свободные лицензии CC BY и CC BY-SA (авторы — в настройках, раздел «Фотографии»).</p>
  <p>Фото-текстуры гоночных трасс, неба и листвы — Poly Haven (CC0).</p>
  <p id="abReal">Трассы «Париж — Мадрид», «Тарга Флорио», Гран-при АКФ 1906 года, Кубок Гордона Беннетта в Ирландии и Индианаполис построены по настоящей местности, отмотанной к году гонки: рельеф — Copernicus DEM GLO-30 (© DLR e.V. 2010–2014 и © Airbus Defence and Space GmbH 2014–2018, предоставлено по программе Copernicus Европейским союзом и ЕКА); дороги, реки, леса, города и железные дороги — © участники OpenStreetMap (лицензия ODbL, openstreetmap.org/copyright); цвет земли — Sentinel-2 cloudless 2016 by EOX IT Services GmbH (CC BY 4.0; содержит изменённые данные Copernicus Sentinel 2016).</p>
  <p id="abMus">Оркестр — Wikimedia Commons: ${aboutMusCredits()}. Голос диктора — нейросеть Silero.</p>
  <p id="abSfx">Звуки мира — Wikimedia Commons: ${aboutSfxCredits()}.</p>
  <p id="abFace">Лица ${Object.keys(typeof FACES!=='undefined'?FACES:{}).length} гонщиков на трассе — по их историческим снимкам с Wikimedia Commons: ${aboutFaceCredits()}.</p><p class="muted">Версия ${GAME_VER}</p></div>
  <div class="btns" style="margin-top:10px"><button class="btn ghost" data-act="errlog">Журнал ошибок${ERRLOG.list.length?' · '+ERRLOG.list.length:''}</button></div>`);
  // указатели музыки и звуков грузятся с сайта — когда придут, дописываем авторов
  try{Promise.all([typeof orchLoad==='function'?orchLoad():null,typeof ambIndex==='function'?ambIndex():null]).then(()=>{
    const a=document.getElementById('abMus'),b=document.getElementById('abSfx');
    if(a)a.textContent=`Оркестр — Wikimedia Commons: ${aboutMusCredits()}. Голос диктора — нейросеть Silero.`;
    if(b)b.textContent=`Звуки мира — Wikimedia Commons: ${aboutSfxCredits()}.`;}).catch(()=>{});}catch(_){errQuiet(_);}}
// авторы записей со свободной лицензией (CC BY, CC BY-SA): автор — лицензии
function aboutByLic(I){const M=new Map();Object.values(I||{}).forEach(x=>{if(!/CC BY/i.test(x.lic||''))return;const a=x.by||'Wikimedia Commons';if(!M.has(a))M.set(a,new Set());M.get(a).add(x.lic);});
  return [...M].map(([a,L])=>`${a} (${[...L].join(', ')})`).join(', ');}
function aboutMusCredits(){const I=(typeof ORCH!=='undefined'&&ORCH.idx)||window.MUSIC_INDEX||null,L=aboutByLic(I);
  return 'записи военных оркестров США (общественное достояние), Musopen (CC0), пластинки и валики 1893–1925 годов (общественное достояние, звук отреставрирован)'+(L?'; '+L:'; музыка в духе немого кино — Kevin MacLeod (incompetech.com), CC BY 3.0/4.0');}
function aboutFaceCredits(){const C=typeof FACE_CREDITS!=='undefined'?FACE_CREDITS:{},L=aboutByLic(C),pd=Object.values(C).filter(x=>!/CC BY/i.test(x.lic||'')).length;
  return `${pd} — общественное достояние${L?'; '+L:''}`;}
function aboutSfxCredits(){const I=(typeof AMB!=='undefined'&&AMB.idx)||window.SFX_INDEX||null,L=aboutByLic(I);
  return L?L+'; остальные — общественное достояние и CC0':'толпа, птицы, колокола, паровоз, дождь — записи в общественном достоянии и со свободными лицензиями (авторы указаны на страницах записей)';}
