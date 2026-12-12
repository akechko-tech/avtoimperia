/* 0.80, блок 7 (ТЗ 1.3.1): паспорт гонки на карточке заявки; старт и час заезда — по паспорту этого года.
   Движок знает старты grid / interval / pairs / rolling / lemans / solo: сбор из нескольких городов на игровом участке —
   по одному с интервалом, общий старт толпой — как с решётки. */
const PASS_ST_ENG80={grid:'grid',interval:'interval',rolling:'rolling',lemans:'lemans',multi:'interval',mass:'grid'};
Object.assign(SCN_ST_NAME,{multi:PASS_ST80.multi,mass:PASS_ST80.mass});
{const f0=scnFor;scnFor=function(rc){const o=f0.apply(this,arguments);try{const P=pass80(rc);if(P&&o){if(P.st&&PASS_ST_ENG80[P.st]){o.st=PASS_ST_ENG80[P.st];o.st80=P.st;}
      if(P.t0){const t=P.t0.split(':').map(Number);if(t[0]>=0&&t[0]<24)o.h0=t[0]+(t[1]||0)/60;}}}catch(e){errQuiet(e);}return o;};}
{const f0=scnSetupHTML;scnSetupHTML=function(rc){let h=f0.apply(this,arguments);try{const S=scnFor(rc);if(S&&S.st80&&S.st80!==S.st)h=h.replace(SCN_ST_NAME[S.st],SCN_ST_NAME[S.st80]);
      return passHTML80(rc)+h;}catch(e){errQuiet(e);return h;}};}
// 1.3.2 (часть): у кольца без настоящей карты круг — длины этого года по паспорту (до 15 км — целиком), а не «сколько влезет в заезд»
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const P=pass80(rc);if(c&&P&&P.lap&&c.closed&&!c.real&&!c.realLap&&!rc.recLen&&!rc.laps&&P.lap<=15&&P.lap>=0.8)c.realLap=Math.round(P.lap*1000);}catch(e){errQuiet(e);}return c;};}
/* 8.12: переезд — только где он мог быть: на дорогах дорожных гонок, марафонов и ралли, и не в каждой гонке. На кольцах, овалах,
   автодромах и в гонках на выносливость — никогда (и у настоящих карт: рельсы на них — с сегодняшних улиц). Паспорта поля «переезд»
   пока не знают — у дорожной гонки он бывает примерно в каждой третьей (оценка; на проверку автору). Дуэль с экспрессом — как была. */
function railOk80(rc,cfg,real){if(!rc)return true;if(rc.dx==='train')return true;const P=pass80(rc),f=P&&P.f;
  if((cfg&&(cfg.closed||cfg.oval))||['circuit','oval','endurance','hill','sprint'].includes(rc.t)||['circuit','endurance','oval','hillclimb','sprint','record'].includes(f))return false;
  if(real)return true;return (hashStr('rail80|'+rc.key)%3)===0;}
// 4.21: вручитель приза — из паспорта гонки, где он известен (у гонок без своей записи в AWARDS раньше вручал клуб страны)
{const f0=awardOf;awardOf=function(rc,s){const a=f0.apply(this,arguments);try{const P=a&&pass80(rc);const z=P&&P.pz&&P.pz.find(x=>x[3]);if(z&&!(typeof AWARDS!=='undefined'&&AWARDS[a.id])){a.by=z[3];delete a.byWiki;a.prize80=z[0];}}catch(e){errQuiet(e);}return a;};}
// 1.3.2: настоящая карта кольца — одна на все годы; где её круг расходится с кругом года по паспорту больше чем на 10 %
// (Монца с овалом 1922–1933 — 10 км против 5,75; Монлери 12,5 км против 2,5 овала), заезд идёт по кругу года нужной длины
// на местности страны, пока задание «Рельеф» не построит схему этого варианта (список — game/test/out/lap80.tsv)
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{if(D&&D.closed&&rc&&!rc.match){const P=pass80(rc);if(P&&P.lap>0){const L=D.pts.length*D.step/1000;if(Math.abs(L-P.lap)/P.lap>0.1){/* 0.81 · трассы, развилка 2 (решение автора 12.12): схемы года пока нет — настоящая карта с пометкой «вариант другого года» */const k='_oy81|'+P.lap;D._oy81=D._oy81||{};return D._oy81[k]||(D._oy81[k]=Object.assign({},D,{otherYear81:{lapMap:+L.toFixed(3),lapYear:P.lap,y:rc.y}}));}}}}catch(e){errQuiet(e);}return D;};}
