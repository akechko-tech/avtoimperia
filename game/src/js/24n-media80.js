/* ================= 0.80, медиа-сессия: общие кадры фильмов, клипов и кинохроники =================
   Кадры 0.80 — точные файлы Wikimedia Commons (у каждого — описание файла проверено помощником, research/0.80/media/).
   Ключ кадра — 'c80:<имя файла>'; адрес снимка 21-photos.js получает тем же путём, что и PHOTO_FILE (точные фото). */
const MEDIA80_PHOTO={};   // имя файла Commons → имя файла (заполняют 24n2-reels80-data.js, 25r-saga80-heroes.js, 25y2-clip80-data.js)
function media80Key(f){return f?'c80:'+f:null;}
{const t0=allTitles;allTitles=function(){const L=t0.apply(this,arguments);try{Object.keys(MEDIA80_PHOTO).forEach(f=>{const k=media80Key(f);if(!PHOTO_FILE[k])PHOTO_FILE[k]=MEDIA80_PHOTO[f];if(!L.includes(k))L.push(k);});}catch(e){errQuiet(e);}return L;};}
