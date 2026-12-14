/* 0.81 (81.45): первый ли это запуск — смотрим до того, как звук и графика (50-audio.js) запишут свои настройки */
var REC81_FIRST=false;try{REC81_FIRST=typeof localStorage!=='undefined'&&localStorage.getItem('avt-audio')===null&&localStorage.getItem('avt-rec81')===null;}catch(e){REC81_FIRST=false;}
