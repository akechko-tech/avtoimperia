/* ================= BOOT ================= */
CT_LAZY=true;   // приёмка 30.11: сравнение классов помощником — по кнопке, а не при отрисовке (17-advisor.js)
if(window.IMG_MANIFEST){Object.assign(IMG,window.IMG_MANIFEST);fixPhotos();}   // 0.37: чего нет в сборке — спросим у Википедии (loadImages)
// 0.25: фото для кинохроники (ключи «x:…») — вшиты рядом с игрой
if(window.IMG_EXTRA)Object.assign(IMG,window.IMG_EXTRA);
if(window.MUSIC_MANIFEST){AU.tracks=window.MUSIC_MANIFEST;}
loadImages();
// 0.36: фото-материалы для 3D начинают грузиться сразу при запуске — живая заставка и первая гонка появляются быстрее
try{texPrefetch();}catch(_){errQuiet(_);}
try{slotsInit();}catch(_){errQuiet(_);}   // 0.39: слоты 1–12 из IndexedDB — в память (список и загрузка работают сразу)
if(!(typeof sess82Boot==='function'&&sess82Boot()))showMainMenu();   // 0.82 (82.39): оборванная партия открывается на том же месте, а не с меню

// 0.88: дошли до конца — игра запустилась, надпись «Загрузка игры…» больше не нужна (body.html)
try{window.GAME_OK88=1;const b=document.getElementById('boot88');if(b&&b.remove)b.remove();}catch(_){errQuiet(_);}
