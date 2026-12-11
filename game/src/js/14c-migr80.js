/* 0.80: правки старых партий при загрузке.
   • ТЗ 8.48, п. 10: у двух легенд имя было записано уже в кавычках (name:'«Цзефан»'), а шаблоны добавляли свои — на экранах
     стояло ««Цзефан»». В данных кавычек больше нет; в сохранённых партиях снимаем их с имён моделей. */
function fix80(s){if(!s||!Array.isArray(s.models))return s;
  s.models.forEach(m=>{if(m&&typeof m.name==='string'&&/^«[^«»]+»$/.test(m.name))m.name=m.name.slice(1,-1);});
  return s;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{fix80(s);}catch(e){errQuiet(e);}return s;};}
