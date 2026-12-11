/* 0.80: правки старых партий при загрузке.
   • ТЗ 8.48, п. 10: у двух легенд имя было записано уже в кавычках (name:'«Цзефан»'), а шаблоны добавляли свои — на экранах
     стояло ««Цзефан»». В данных кавычек больше нет; в сохранённых партиях снимаем их с имён моделей.
   • ТЗ 8.41, раздел 1, п. 3: герою без своего фильма шли главы «своего героя» 1895 года — их прибавки снимаются. */
function fix80(s){if(!s||!Array.isArray(s.models))return s;
  s.models.forEach(m=>{if(m&&typeof m.name==='string'&&/^«[^«»]+»$/.test(m.name))m.name=m.name.slice(1,-1);});
  // ТЗ 8.41: прибавки за главы чужого фильма снимаются (25z-saga80.js)
  try{if(typeof sagaFix80==='function'){const g0=typeof G!=='undefined'?G:null;try{G=s;sagaFix80(s);}finally{G=g0;}}}catch(e){errQuiet(e);}
  // ТЗ 8.29: мопед — свой класс. Мотоцикл на обычном кузове-«одиночке» с мотором до 50 см³ (Super Cub, моторчик мопеда) — это мопед:
  // иначе его мерили бы по мотоциклу страны (в Индии — по Bullet 350, в Японии — по Benly) и он перестал бы продаваться. Один раз.
  try{if(!s.kinds80){s.kinds80=1;const L=[];s.models.forEach(m=>{if(!m||m.b!=='mb0')return;const e=byId(ENGINES,m.e);if(e&&e.mp&&(m.status==='prod'||m.status==='dev'||m.status==='sale')){m.b='mb7';L.push(m.name);}});
      if(L.length&&Array.isArray(s.log))s.log.push({d:typeof dstr==='function'?dstr(s):'',text:`${L.map(n=>'«'+n+'»').join(', ')}: мотор до 50 см³ — с этой версии это класс «Мопед»: у него свой эталон и, где есть данные, свой рынок.`,kind:''});}}catch(e){errQuiet(e);}
  // ТЗ 8.48, п. 7: «Цзефан» по истории — четырёхтонный кузов, грузовая рама и шины пятидесятых (как у ЗИС-150). Один раз, только у легенды со старым набором.
  try{s.models.forEach(m=>{if(m&&m.legend==='faw_ca10'&&m.b==='b8'&&m.c==='c5'&&m.w==='w8'){m.b='b92';m.c='c15';m.w='w11';}});}catch(e){errQuiet(e);}
  return s;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{fix80(s);}catch(e){errQuiet(e);}return s;};}
