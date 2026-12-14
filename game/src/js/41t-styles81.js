/* ================= 0.81 · трассы, 81.Т12: СТИЛЬ ПИЛОТА-СОПЕРНИКА ПО ИСТОРИИ =================
   Слово автора (12 декабря, видео «Индианаполис 500» 1974): «ИИ-пилоты ведут себя странно. Пусть у них будут разные стили, как в
   истории: кто-то более агрессивный, кто-то лучше в дождь, кто-то любит скоростные трассы и т. д., и ведут себя на трассе соответствующе».
   Было: у соперника одно число — мастерство sk (линия, торможение, ошибки — aiControl, 41-race.js); все ведут себя одинаково.
   Стало: у исторического пилота профиль из шести черт от −2 до +2 (данные — STY81, из research/0.81/styles/styles.tsv, у каждой
   ненулевой черты — источник):
     agg   — агрессия: ближе к пределу и позже тормозит, обгоняет, а не «сидит в хвосте», но чаще ошибается;
     wet   — дождь: в дождь едет лучше (или хуже) своего сухого уровня;
     fast  — скоростные трассы: на быстрой трассе (мало медленных поворотов) лучше, на извилистой — хуже (и наоборот при минусе);
     care  — бережность: шины стираются медленнее, машина ломается реже;
     cons  — стабильность: ошибок меньше (при минусе — больше);
     start — старт: первые секунды гонки ближе к пределу.
   Все числа — оценки игры; сила черты — малая добавка к мастерству (одна ступень ≈ 1–2 % темпа), чтобы стиль был заметен, а
   исторический расклад сил (sk) не ломался. У пилотов без профиля и у машины игрока — всё как было. */
const STY81K={agg:0.008,aggErr:0.0035,wet:0.022,wetErr:0.003,fast:0.012,care:0.06,consErr:0.35,start:0.02,startT:6};
const STY81=typeof STY81_DATA!=='undefined'?STY81_DATA:{};   // id пилота → [agg,wet,fast,care,cons,start]; данные — 02g-styles81-data.js
function sty81(c){if(!c||c.player)return null;if(c.sty81!==undefined)return c.sty81;const v=c.drvId&&STY81[c.drvId];
  c.sty81=v?{agg:v[0]||0,wet:v[1]||0,fast:v[2]||0,care:v[3]||0,cons:v[4]||0,start:v[5]||0}:null;return c.sty81;}
// быстрая трасса: доля круга без медленных поворотов (радиус больше 150 м). +1 — быстрая (Монца, Реймс, овал), −1 — извилистая
function trackFast81(T){if(!T)return 0;if(T._fast81!==undefined)return T._fast81;
  if(!T.real){T._fast81=R&&R.rc&&R.rc.t==='oval'?1:0;return T._fast81;}   // построенный круг — форма условная: черту не считаем (овал — быстрый)
 let f=0;const n=T.n||0;
  for(let i=0;i<n;i++)if(Math.abs(T.K[i]||0)<1/150)f++;const r=n?f/n:0.5;T._fast81=clamp((r-0.8)/0.12,-1,1);return T._fast81;}
function wet81(){return !!(R&&R.wx&&(R.wx.rain||0)>0.2);}
// мастерство с поправкой на стиль, трассу, дождь и старт
{const f0=aiSkill;aiSkill=function(c){const sk=f0.apply(this,arguments);const S=sty81(c);if(!S||!R)return sk;
  let d=STY81K.agg*S.agg+STY81K.fast*S.fast*trackFast81(R.trk);
  if(wet81())d+=STY81K.wet*S.wet;
  if(S.start&&R.t>0&&R.t<STY81K.startT)d+=STY81K.start*S.start;
  return clamp(sk+d,0.35,1.06);};}
// ошибки: агрессивный и «плохой в дождь» ошибаются чаще, стабильный — реже
{const f0=aiControl;aiControl=function(c,trk,dt){const S=sty81(c),e0=c&&c.err>0;if(S&&!c.sty81Done)try{sty81Care(c);}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);
  try{if(S&&!c.player&&dt>0){const was=!e0&&c.err>0;
      if(was&&S.cons>0&&Math.random()<STY81K.consErr*S.cons)c.err=0;                         // стабильный — удержал машину
      else if(!(c.err>0)){const p=(Math.max(0,S.agg)*STY81K.aggErr+Math.max(0,-S.cons)*STY81K.aggErr+(wet81()?Math.max(0,-S.wet)*STY81K.wetErr:0))*dt;
        if(p>0&&Math.random()<p)c.err=1.2;}}}catch(e){errQuiet(e);}
  return r;};}
// обгон: агрессивный не «садится в хвост», а идёт на обгон; осторожный держит дистанцию дольше
{const f0=aiTraffic;aiTraffic=function(T){const r=f0.apply(this,arguments);
  try{(R&&R.cars||[]).forEach(c=>{const S=sty81(c);if(!S||c.dnf||c.fin!==null)return;
    if(c.follow&&S.agg>=1&&c.vx>c.follow.vx+0.5)c.follow=null;
    else if(!c.follow&&S.agg<=-1){let blk=null,best=1e9;R.cars.forEach(o=>{if(o===c||o.dnf)return;const g=o.prog-c.prog;if(g>0&&g<8+c.vx*0.5&&Math.abs(o.lat-c.lat)<2&&g<best){best=g;blk=o;}});
      if(blk&&blk.vx>2&&c.vx>blk.vx)c.follow=blk;}});}catch(e){errQuiet(e);}
  return r;};}
// бережность: шины и машина — один раз на машину, при первом же такте её водителя (raceTick не оборачиваем: v51 читает его текст)
function sty81Care(c){const S=sty81(c);if(!S||c.sty81Done)return;c.sty81Done=1;
  if(S.care){if(c.tyreRate)c.tyreRate*=1-STY81K.care*S.care;if(c.wearK)c.wearK*=1-STY81K.care*S.care;if(c.rel!==undefined)c.rel=clamp(c.rel+0.02*S.care,0.3,0.995);}}
// подпись в табло/карточке пилота: черты словами
function sty81Words(id){const v=STY81[id];if(!v)return '';const W=[['агрессивный','осторожный'],['мастер дождя','в дождь слабее'],['любит скоростные трассы','сильнее на извилистых'],['бережёт машину','ломает машину'],['почти не ошибается','ошибается'],['сильный старт','слабый старт']];
  return v.map((x,i)=>x>0?W[i][0]:x<0?W[i][1]:'').filter(Boolean).join(', ');}
