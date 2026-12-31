/* ================= 0.88: ДОВОДКА СВОЕЙ МАШИНЫ ДО 1927 ГОДА (ТЗ 88.10) =================
   Сама правка — на месте: tune84 в 66a-skills84.js и порядок обёрток carStats в 70d-early87.js. Здесь — то, что вокруг неё.
   1) Частники поля на пути гонщика до 1927 года тоже доводят свои машины: по одной ступени из двух у каждого узла. Без этого полная доводка
      давала игроку до +9 пунктов доли побед в расчёте (замер test/zamer88-tunewin.js). Заводские команды не меняются.
   2) Строка в хронике идущей партии — один раз. */
const PRIV88={e:1,g:1,c:1,k:1,w:1,b:1};
{const f0=raceField;raceField=function(rc,s){const L=f0.apply(this,arguments);try{if(rc&&s&&s.mode==='racer'&&rc.y<ER87_Y1&&Array.isArray(L))L.forEach(e=>{if(e&&e.priv&&!e.you&&e.md&&!e.md.u84&&!isMoto(e.md))e.md=Object.assign({},e.md,{u84:PRIV88});});}catch(e){errQuiet(e);}return L;};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{const X=s&&s.racer,C=X&&X.car;if(C&&s.mode==='racer'&&!X.tune88){X.tune88=1;const u=C.u||{};
  if(C.md&&C.md.er87&&(C.y||s.y)<ER87_Y1&&(u.e||u.g||u.c||u.b)&&Array.isArray(s.log))s.log.push({d:dstr(s),text:'Мастерская: доводка мотора и веса теперь действует в полную силу.',kind:'good'});}}catch(e){errQuiet(e);}return s;};}
