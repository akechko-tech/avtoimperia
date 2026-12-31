/* ================= 0.80, блок 6 (ТЗ 8.16, 8.17 — фотографии, 8.45, М9): СЛУЖЕБНОЕ — ТОЛЬКО В ПРОБЕ; АВТОРЫ — В «ОБ ИГРЕ» =================
   • isTrial() — одно правило на всё служебное: «Что сейчас звучит» со списком и «Скопировать» — только в пробной сборке
     (номер версии со словом «проба»). Журнал ошибок и тестовые сценарии остаются в любой сборке — так решил автор (решение 49, раздел 7);
   • «Фотографии» уходят из «Звука и графики»: авторы и лицензии всех снимков — в «Об игре» → «Авторы и лицензии», свёрнутым
     списком с поиском; ссылка — на страницу файла (автор и лицензия там);
   • в «Об игре» — «© 2026 Алексей Кечко» (М9).
   Музыка в «Звуке и графике» (фонотека, 8.17) — блок 11, параллельная сессия: здесь не трогается. */
function isTrial(){try{return /проба/.test(GAME_VER);}catch(e){return false;}}
{const f0=auNowHTML;if(typeof f0==='function')auNowHTML=function(){return isTrial()?f0.apply(this,arguments):'';};}
function photoList80(){try{return Object.entries(IMG).filter((e,i,a)=>a.findIndex(x=>x[1].file===e[1].file)===i);}catch(e){errQuiet(e);return [];}}
{const f0=openSettings;openSettings=function(){const os=openSheet;openSheet=function(h){try{if(typeof h==='string')h=h.replace(/<div class="hr"><\/div><h3>Фотографии<\/h3>[\s\S]*?<\/details>/,'');}catch(e){errQuiet(e);}return os.call(this,h);};
  try{return f0.apply(this,arguments);}finally{openSheet=os;}};}
function creditsHTML80(){const L=photoList80();
  return `<details id="abCred80" style="margin-top:10px"><summary class="small" style="cursor:pointer;color:var(--brass)">Авторы и лицензии — ${L.length} ${plural(L.length,'снимок','снимка','снимков')} ▾</summary>
    <input type="search" id="credQ80" placeholder="Поиск: марка, гонщик, место" style="margin-top:6px;width:100%"><div class="small" id="credL80" style="margin-top:6px;columns:2;column-gap:12px">${L.map(([t,im])=>`<a class="credit" style="padding:2px 0;display:block" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(im.file)}" target="_blank" rel="noopener">${esc(t.startsWith('x:')?String(im.file).replace(/_/g,' ').replace(/\.[a-z0-9]+$/i,''):t)}</a>`).join('')||'<span class="muted">пока не загружены</span>'}</div>
    <p class="small muted" style="margin-top:6px">Снимки — Wikimedia Commons: общественное достояние и свободные лицензии CC BY и CC BY-SA. Автор и лицензия каждого — на странице файла.${typeof LIC81_PHOTOS!=='undefined'?' Фото гонщиков на лицензиях — из подборок автора игры; права — у их владельцев.':''}</p></details>`;}
{const f0=openAbout;openAbout=function(){const os=openSheet;openSheet=function(h){try{if(typeof h==='string'){h=h.replace('(авторы — в настройках, раздел «Фотографии»)','(авторы — ниже, «Авторы и лицензии»)');
        h=h.replace(/(<div class="stack small" style="margin-top:10px">)<p>[^<]*<\/p>\s*<p>[^<]*<\/p>/,`$1<p><b>«Век моторов»</b> · автор — Алексей Кечко · © 2026. Все права защищены.</p><p>Экономическая стратегия об автомобилях, мотоциклах и авиации: ${Object.keys(COUNTRIES).length} ${word82(Object.keys(COUNTRIES).length,'стран')}, 1895–${END_Y} годы, настоящие марки с их выпуском, гонки, выставки и рекорды своего времени. Продолжение классических стратегий в духе Motor City / Oldtimer (1994); название, графика и код — оригинальные. Рынки опираются на статистику выпуска и продаж стран; где чисел нет — оценки игры.</p>`);
        h=h.replace(/(<p class="muted">Версия [^<]*<\/p>)/,`${creditsHTML80()}$1`);}}catch(e){errQuiet(e);}return os.call(this,h);};
  try{f0.apply(this,arguments);}finally{openSheet=os;}
  try{const q=document.getElementById('credQ80');if(q)q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();document.querySelectorAll('#credL80 a').forEach(a=>{a.style.display=!v||a.textContent.toLowerCase().includes(v)?'block':'none';});});}catch(e){errQuiet(e);}};}
