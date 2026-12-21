/* ================= 0.82 (82.12): РЫНОК КЛАССА — НЕ БОЛЬШЕ, ЧЕМ ЕСТЬ ПОКУПАТЕЛЕЙ =================
   Сохранение автора («Ламборгини», апрель 1980 года): мотоцикл Lava 1 — 190–260 тыс. в месяц, треть выручки фирмы; в Японии — 212 тыс. в месяц, когда вся
   страна покупала 29 тыс. мотоциклов и 166 тыс. мопедов. Потолки 0.80 (модель — не больше 40 % рынка страны, 105s-cost80.js) мотоциклов не касались, а удачная
   машина создаёт новых покупателей без меры. Теперь с 1950 года (полностью к 1962-му; старая партия — за два года):
   1. КЛАСС: продажи класса с вашими машинами растут против истории всё труднее и упираются в предел: легковые — в полтора раза, мотоциклы — в 1,4 раза и ещё
      четверть покупателей других двухколёсных. Молодые рынки (Индия, Китай, Корея, СССР, Чехословакия) — втрое: там мало продавали, а не мало хотели.
      Срезается поровну у вас и у соперников: доли — по машине и цене, как и были.
   2. МОДЕЛЬ МОТОЦИКЛА — не больше 40 % двухколёсных страны, как у легковых (Honda Super Cub в Японии начала 1960-х — около трети; оценка). */
const CLS82={y0:1950,y1:1962,free:1.15,car:1.5,moto:1.4,spill:.25,late:3,model:.4};
const CLS82_LATE=new Set(['in','cn','kr','ru','cz']);
function cls82F(s){const t=yf(s);return t<=CLS82.y0?0:clamp((t-CLS82.y0)/(CLS82.y1-CLS82.y0),0,1)*(typeof ageIn82==='function'?ageIn82(s):1);}
function cls82Soft(T,H,C){const L=H*CLS82.free;return T<=L||C<=L?T:L+(C-L)*(1-Math.exp(-(T-L)/(C-L)));}
{const f0=mkCountry;mkCountry=function(c,s,models,ov,kap){const R=f0.apply(this,arguments);try{
  if(kap||!R||!R.by||!models||!models.length||models.some(m=>m.probe)||!s)return R;const f=cls82F(s);if(!(f>0))return R;
  const se=SEASON[s.m]/12,H={};let H2=0;MOTOSEG.forEach(g=>{H[g]=segAnnual(c,g,s)*se;H2+=H[g];});
  const seg={};models.forEach(m=>{if(!(R.by[m.id]>0)||isTruck(m))return;const g=isMoto(m)?segOf(m):segIn80(m,c,s);(seg[g]=seg[g]||[]).push(m);});
  for(const g in seg){const z=R.segs[g];if(!z||!(z.you>0))continue;const mo=isMotoSeg(g),h=mo?H[g]:segAnnual(c,g,s)*se;if(!(h>0))continue;
    // модель мотоцикла
    if(mo&&H2>0)for(const m of seg[g]){const cap=CLS82.model*H2*(CLS82_LATE.has(c)?1.5:1),v=R.by[m.id];if(v>cap){const x=(v-cap)*f;R.by[m.id]=v-x;z.you-=x;(R.capped80=R.capped80||{})[m.id]=x;}}
    const lk=CLS82_LATE.has(c)?CLS82.late:1,C=mo?h*CLS82.moto*lk+CLS82.spill*(H2-h):h*CLS82.car*lk,T=z.inc+z.you,T2=cls82Soft(T,h,C);if(!(T2<T))continue;
    const k=1-(1-T2/T)*f,cut=z.you*(1-k);seg[g].forEach(m=>{R.by[m.id]*=k;});R.buyers-=T*(1-k);z.you*=k;z.inc*=k;z.size=z.inc+z.you;(R.full82=R.full82||{})[g]={k,cut,h};}
  if(STEP82){const F=s.full82=s.full82||{};if(R.full82||F[c]){const o={};for(const g in R.full82||{})o[g]=[Math.round(R.full82[g].k*100)/100,Math.round(R.full82[g].h)];if(Object.keys(o).length)F[c]=o;else delete F[c];}}
  }catch(e){errQuiet(e);}return R;};}
/* ---------- детали: не дешевле, чем у машины своего класса ----------
   Замер (подбор помощника, большая серия): детали вместе с работой — 51–55 % цены класса в 1931 и 1950 годах, 35–41 % в 1965-м, 37–47 % в 1980-м, а у автора в
   1980 году — 38–43 %, у мотоцикла — 24 %: узлы 1940–1950-х годов в каталоге дешевеют вместе с опытом и серией, а цена класса растёт. У настоящих заводов
   было наоборот: ремни и зоны смятия (США, 1967–1968), чистый выхлоп (1968–1981), шум и гарантия — всё это шло в каждую машину, и старая модель их тоже
   получала. Теперь ниже доли цены класса своей страны детали дешевеют всё труднее (литейка, поставщики, опыт и серия помогают, но втрое слабее); входит с 1961 по 1971 год. Доли — оценка: у заводов США и Европы 1970–1980-х годов
   покупные узлы и материалы — 50–60 % выручки, а выручка — это цена без скидки дилера. Разбор — строка «Нормы и покупные узлы» в «Как посчитано». */
const COST82={y0:1961,y1:1971,p:.35,k:{mini:.48,people:.48,middle:.48,suv:.48,suvp:.48,mvn:.48,mvnp:.48,lux:.45,suvl:.45,mvnl:.45,sport:.43,moto:.42,moside:.42,scooter:.42,moped:.42}};
// ниже порога — степень: вдвое дешевле порога остаётся лишь на пятую часть
function softLo82(v,lo,p){return v<lo&&v>0?lo*Math.pow(v/lo,p):v;}
{const f0=matCost;matCost=function(md,s){const v=f0.apply(this,arguments);try{if(!md||md.ai||md.ref||md.probe||isTruck(md))return v;s=s||G;const t=yf(s);if(t<=COST82.y0)return v;const g=segOf(md),k=COST82.k[g];if(!k)return v;
  const lo=softLo82(v,k*prefP(g,s.country,s)*payK(md),COST82.p);if(!(lo>v))return v;return v+(lo-v)*clamp((t-COST82.y0)/(COST82.y1-COST82.y0),0,1)*(typeof ageIn82==='function'?ageIn82(s):1);}catch(e){errQuiet(e);return v;}};}
/* ---------- игроку: рынок класса полон ---------- */
let STEP82=0;
{const f0=step;step=function(){STEP82++;try{return f0.apply(this,arguments);}finally{STEP82--;}};}
function fullLine82(md,s){try{if(!s||!s.full82||!md||md.status!=='prod'||isTruck(md))return '';const L=[];for(const c in s.full82){const g=isMoto(md)?segOf(md):segIn80(md,c,s),x=s.full82[c][g];if(x&&x[0]<.97&&((md.demBy&&md.demBy[c])||0)>0)L.push([c,x]);}
  if(!L.length)return '';L.sort((a,b)=>(b[1][1]||0)-(a[1][1]||0));return `<p class="small muted">Рынок класса полон: ${L.slice(0,3).map(([c,x],k)=>`${esc(COUNTRIES[c].name)} (${k?'':'обычно '}${fmtN(x[1])} в месяц)`).join(', ')}${L.length>3?` и ещё ${L.length-3} ${plural(L.length-3,'страна','страны','стран')}`:''}. Желающих сверх этого всё меньше: расти — в других странах и классах.</p>`;}catch(e){errQuiet(e);return '';}}
/* ---------- выгодная цена спортивной: оба класса ----------
   «Суперкар» — спортивная дороже двух цен своего класса. Расчёт выгодной цены мерил все цены классом нынешней: стоило ценам вырасти (1974–1975), и модель за
   $13 700 оказывалась «слишком дорогой спортивной» — помощник ронял её до $6 950, вместо того чтобы поднять на тысячу и остаться среди суперкаров. Замер бота
   «Ламборгини» — так фирма и разорялась. Теперь считаются обе стороны границы. */
{const f0=bestPriceFor;bestPriceFor=function(md,s){const r=f0.apply(this,arguments);try{if(!md||md.t!=='t3'||yf(s)<1950||!(md.price>0)||isMoto(md)||isTruck(md)||!(md.id>0))return r;
  const T=EXO_MIN81*prefP('sport',s.country,s),exo=md.price>=T,P0=md.price,up=x=>Math.ceil(x*1.01/10)*10,alt=exo?Math.floor(Math.min(T*.98,prefP('sport',s.country,s)*1.15)/10)*10:up(T);let r2=null;
  const M0=MEMO82.on&&MEMO82.m instanceof Map?MEMO82.m:null;   // другой класс — своя память подбора (62z-memo82.js)
  try{if(M0)MEMO82.m=new Map();md.price=alt;md._exo81=null;r2=f0.call(this,md,s);}finally{if(M0)MEMO82.m=M0;md.price=P0;md._exo81=null;}
  // цена, которая перешла границу, посчитана не своим классом — ставим на границу
  const fix=(x,e)=>e?Math.max(x,up(T)):Math.min(x,Math.floor(T*.98/10)*10);let a={...r,price:fix(r.price,exo)};if(!r2||!isFinite(r2.v))return a.price===r.price?r:a;
  if(r2.v>r.v+Math.max(1,Math.abs(r.v)*.05))return {price:fix(r2.price,!exo),gain:Math.min(9,(r.gain||0)+(r2.v-r.v)/Math.max(Math.abs(r.v),1)),v:r2.v};
  return a.price===r.price?r:a;}catch(e){errQuiet(e);return r;}};}
