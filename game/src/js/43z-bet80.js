/* ================= 0.80, блок 5 (ТЗ 8.25): СОПЕРНИК В ПАРИ — ЕГО НАСТОЯЩАЯ ТЕХНИКА =================
   Было: в споре о скорости машина соперника — всегда лучший автомобиль года (aiCarMd), даже у марки мотороллеров: у Fuji Rabbit
   на снимке автора «≈183 км/ч». В истории Rabbit S-1 1946 года — 135 см³, 2 л.с., около 55 км/ч. Стало: если соперник — марка
   мотороллеров, мопедов или мотоциклов (строка таблицы мотоциклов, автомобилей марка не делает), его техника — эталон его вида
   (мотороллер, мопед, мотоцикл, с коляской) своей страны и года. В мотоциклетном споре о скорости у марки мотороллеров или мопедов —
   тоже её мотороллер или мопед, а не гоночный мотоцикл. Заголовок спора — по месту: «мерный километр» или «мерная миля». */
function motoRowByName80(name){if(!name)return null;for(const c in MCOMPS)for(const cp of MCOMPS[c])if(cp.n===name||(typeof compName==='function'&&cp.fk===name))return {cp,c};return null;}
function carMakerByName80(name){for(const c in COMPS)for(const cp of COMPS[c])if(cp.n===name)return true;return false;}
function rivalKind80(cp){const mx=cp&&cp.mix||{};let k='moto',v=-1;for(const g in mx)if(mx[g]>v&&isMotoSeg(g)){v=mx[g];k=g;}return k;}
function rivalMotoMd80(name,y,onlyLight){const R=motoRowByName80(name);if(!R||carMakerByName80(name))return null;const k=rivalKind80(R.cp);if(onlyLight&&k!=='scooter'&&k!=='moped')return null;
  let d=null;try{d=refWith(R.c,()=>rivalDesign(k,y));}catch(e){errQuiet(e);return null;}return {...d,ai:1,name:name+' ('+SEG[k].name.toLowerCase()+')'};}
{const f0=aiCarMd;aiCarMd=function(y,name){const m=rivalMotoMd80(name,y,false);return m||f0.apply(this,arguments);};}
{const f0=mrecRival;mrecRival=function(y,C){const m=C?rivalMotoMd80(C.mq,y,true):null;return m||f0.apply(this,arguments);};}
function mrecTitle80(v){return /километр/.test(v||'')?'Мерный километр':'Мерная миля';}
