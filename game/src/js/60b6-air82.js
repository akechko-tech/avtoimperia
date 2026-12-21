/* ================= 0.82 · авиация: МОТОР ПО МАШИНЕ (попутно к 82.20: «653 км/ч у спортивного 1980 года») =================
   «Ламборгини 1» 1980 года — спортивный на 1,4 т с вертолётным турбовальным T700 (1 690 л. с.): отсюда 653 км/ч и подъём на 1 000 м за полминуты.
   Его поставил сам конструктор: когда мотор эталона снят с выпуска, «мотор по умолчанию» был просто самый новый — в 1980-м вертолётный T700
   на лёгкий самолёт, в 1990-м Rotax 912 в 80 л. с. на четырёхмоторный бомбардировщик. Теперь:
     • замена — того же устройства и близкой мощности (от 0,8 до 2 — самый новый, иначе ближайший по мощности);
     • турбовальный мотор ставится только на вертолёт (в самолёте — турбовинтовой). Построенные машины остаются как есть. */
function airEngFit82(d,e){const F=byId(AIR_FRAME,d.f);if(!F||!e)return true;if(typeof aeKind81==='function'&&aeKind81(e)==='ts'&&!F.heli)return false;return !!F.jet===!!e.jet;}
function airEngPick82(s,d,ref){const L=airCatList(s,'e').filter(z=>!z.race&&airEngFit82(d,z)&&!z.own);if(!L.length)return null;const q=e=>Math.abs(Math.log2(e.hp/Math.max(1,ref.hp))),N=L.filter(e=>e.hp>=ref.hp*0.8&&e.hp<=ref.hp*2.1);
  return N.length?N.reduce((a,b)=>(b.y||0)>=(a.y||0)?b:a):L.reduce((a,b)=>q(b)<q(a)?b:a);}
{const f0=airDefaultDesign;airDefaultDesign=function(s,role){const d=f0.apply(this,arguments);try{const ref=byId(AIR_ENG,airRefMd(role,tNow(s)).e),cur=byId(AIR_ENG,d.e);
  if(ref&&cur&&cur!==ref){const e=airEngPick82(s,d,ref);if(e)d.e=e.id;}}catch(e){errQuiet(e);}return d;};}
{const f0=airCatAllowed;airCatAllowed=function(cat,x,d,s){if(cat==='e'&&d&&x.id!==d.e&&typeof aeKind81==='function'&&aeKind81(x)==='ts'){const F=byId(AIR_FRAME,d.f);if(F&&!F.heli)return false;}return f0.apply(this,arguments);};}
{const f0=airDesignErr;airDesignErr=function(s,d){const E=f0.apply(this,arguments);const F=byId(AIR_FRAME,d.f),e=byId(AIR_ENG,d.e);if(F&&e&&!F.heli&&typeof aeKind81==='function'&&aeKind81(e)==='ts')E.push('турбовальный мотор — вертолётный: самолёту с винтом нужен поршневой или турбовинтовой');return E;};}
