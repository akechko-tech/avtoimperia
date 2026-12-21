/* ================= 0.82, 82.27 п. 4: ПОТОЛКИ УЗЛОВ ГОНОЧНОЙ МАШИНЫ =================
   Где видно (снимок автора, «Ламборгини», январь 1984 года): «КПД коробки 102,5 %», мотор 761 л. с. против 595 у лучших, сцепление 2,82 против 2,02,
   замедление 1,79 против 1,20. Уровни узлов (43n3-rkb80.js) умножали числа без предела: старая машина с 41 уровнем уезжала от любой техники года.
   Теперь доводка упирается в технику года: КПД — не выше 97,5 % (зубчатая передача и подшипники теряют не меньше 2–3 %), мощность, сцепление
   и тормоза — не больше чем на несколько процентов выше лучшей машины года. Узел у потолка не дорабатывается, кнопка говорит почему. */
const CEIL82={eff:0.975,hp:1.06,grip:1.06,brk:1.08};
let CEIL82_RAW=0;const CEIL82_REF={};
function ceilRef82(y){if(CEIL82_REF[y])return CEIL82_REF[y];const w=CEIL82_RAW;CEIL82_RAW=1;try{const r=rkbRef80(y);return CEIL82_REF[y]={hp:r.hp,grip:r.grip,brk:r.brk,eff:r.fx.eff};}finally{CEIL82_RAW=w;}}
// числа машины без доводки узлов — на той же модели-основе
function ceilBase82(md,y){const w=CEIL82_RAW;CEIL82_RAW=2;try{return carBase(md,3,y);}finally{CEIL82_RAW=w;}}
function ceilMax82(y){const r=ceilRef82(y);return {hp:r.hp*CEIL82.hp,grip:r.grip*CEIL82.grip,brk:r.brk*CEIL82.brk,eff:CEIL82.eff};}
{const f0=rkbK80;rkbK80=function(md,y){const o=f0.apply(this,arguments);if(!o||CEIL82_RAW===1)return o;if(CEIL82_RAW===2)return Object.assign({},o,{hp:1,bKg:1,cd:1,gKg:1,eff:1,cKg:1,grip:1,brk:1,hpAbs:0,eKgAbs:0,effAbs:0,gKgAbs:0});
  try{const b=ceilBase82(md,y),M=ceilMax82(y);if(!o.hpAbs&&b.hp>0)o.hp=Math.min(o.hp,M.hp/b.hp);if(b.grip>0)o.grip=Math.min(o.grip,M.grip/b.grip);if(b.brk>0)o.brk=Math.min(o.brk,M.brk/b.brk);
    if(o.effAbs)o.effAbs=Math.min(o.effAbs,M.eff);
    if(!o.effAbs&&b.fx&&b.fx.eff>0)o.eff=Math.min(o.eff,M.eff/b.fx.eff);}catch(e){errQuiet(e);}return o;};}
// узел у потолка: следующий уровень ничего не даст — почему
function ceilWhy82(s,k){const st=rkbStats80(s);if(!st)return '';const M=ceilMax82(s.y),n2=x=>x.toFixed(2).replace('.',','),car=formulaCar(s);
  if((k==='e'||k==='f')&&!rkbBought80(car,'e',s.y)&&st.hp>=M.hp*0.998)return `потолок техники ${s.y} года — ${Math.round(M.hp)} л. с.: у лучших моторов ${Math.round(ceilRef82(s.y).hp)}, больше не снять`;
  if(k==='g'&&!rkbBought80(car,'g',s.y)&&st.fx.eff>=M.eff-0.0005)return `КПД ${n2(M.eff*100).replace(/,?0+$/,'')} % — предел зубчатой передачи: остальное уходит в тепло`;
  if(k==='w'&&st.grip>=M.grip*0.998)return `потолок шин ${s.y} года — сцепление ${n2(M.grip)}: лучшие составы держат ${n2(ceilRef82(s.y).grip)}`;
  if(k==='k'&&st.brk>=M.brk*0.998)return `потолок тормозов ${s.y} года — замедление ${n2(M.brk)}: у лучших машин ${n2(ceilRef82(s.y).brk)}`;return '';}
{const f0=rkbPreview80;rkbPreview80=function(s,k){const P=f0.apply(this,arguments);if(P&&P.lv<P.cap&&!/доработка этого узла/.test(P.why))try{const w=ceilWhy82(s,k);if(w){P.why=w;P.ceil82=1;}}catch(e){errQuiet(e);}return P;};}
