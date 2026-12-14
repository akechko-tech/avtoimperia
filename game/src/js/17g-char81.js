/* ================= 0.81 · экономика, ТЗ 81.47 п. 3: НЕ ОДНО ЛЕКАЛО — СВОЙ ХАРАКТЕР У ФИРМЫ =================
   Слово автора (14 декабря): «Пусть действуют рационально, не хочу единое лекало».
   Характер марки — по её истории (оценка игры по известным биографиям марок, на проверку автору): склонность к риску (осторожная,
   обычная, рискованная) и ставка (цена, качество и техника, гонки, мода и реклама, вывоз). Что меняет — только ход по правилам игры и только когда игрок давит на марку (пока не давит — марка идёт по истории):
     • рискованная берёт в долг глубже (до 45 % годовой выручки вместо 30 %), отвечает на меньшее давление (от 7 % класса, а не от 10 %)
       и строит модель-ответ на десятую часть быстрее; осторожная — наоборот (долг до 15 %, давление от 13 %, модель на десятую дольше);
     • ставка на цену — цена на 2 % ниже выгодной; на качество — модель-ответ лучше (+0,04 к оценке машины);
       на гонки и на рекламу — кампания сильнее на 15 % и 10 %;
     • с деньгами фирма наступает, в долгах экономит — это уже правило 17c (программы по кассе) и части 2а (облигации, акции).
   Остальные марки — «обычная, без ставки». В карточке марки — строка «Характер». */
const CHAR81=[
  // США
  [/^Ford$/,1,'price'],[/Chevrolet/,0,'style'],[/^Buick/,0,'quality'],[/Cadillac/,-1,'quality'],[/Oldsmobile/,1,'quality'],[/Pontiac/,0,'style'],
  [/Chrysler/,1,'quality'],[/^Dodge/,0,'quality'],[/Plymouth/,0,'price'],[/Packard/,-1,'quality'],[/Studebaker/,0,'price'],[/^Nash|AMC|American Motors/,0,'price'],
  [/Hudson/,1,'race'],[/Willys/,0,'price'],[/Kaiser/,1,'price'],[/Tucker/,1,'quality'],[/Duesenberg/,1,'race'],[/Stutz/,1,'race'],[/Mercer/,1,'race'],[/Pierce/,-1,'quality'],
  // Германия
  [/Benz|Daimler$|Mercedes/,0,'quality'],[/^Opel/,0,'price'],[/Horch/,-1,'quality'],[/Auto Union|DKW/,1,'race'],[/^Volkswagen$/,0,'export'],[/^BMW/,0,'race'],[/Porsche/,1,'race'],
  [/^Adler/,0,'quality'],[/Borgward/,1,'quality'],[/Hanomag/,0,'price'],
  // Франция
  [/Panhard/,-1,'quality'],[/^Peugeot/,-1,'price'],[/^Renault$/,0,'price'],[/Citroën/,1,'quality'],[/De Dion/,1,'race'],[/Bugatti/,1,'race'],[/Delage/,1,'race'],[/^Simca/,0,'price'],[/Talbot/,1,'race'],[/^Mors/,1,'race'],
  // Британия
  [/^Austin/,0,'price'],[/^Morris/,0,'price'],[/Rolls/,-1,'quality'],[/^Rover/,-1,'quality'],[/Jaguar/,1,'race'],[/Aston/,1,'race'],[/Humber/,-1,'quality'],[/^Standard$/,0,'price'],
  [/Triumph/,0,'race'],[/Vauxhall/,0,'style'],[/Sunbeam/,1,'race'],[/Bentley/,1,'race'],[/^MG$/,0,'race'],[/Lotus/,1,'race'],
  // Италия
  [/^FIAT|^Fiat/,0,'export'],[/Lancia/,1,'quality'],[/Alfa Romeo/,1,'race'],[/Ferrari/,1,'race'],[/Maserati/,1,'race'],[/Isotta/,-1,'quality'],[/^Itala/,1,'race'],
  // Япония, Швеция
  [/^Toyota/,-1,'quality'],[/^Nissan/,-1,'export'],[/^Honda/,1,'race'],[/Mazda/,1,'quality'],[/^Mitsubishi/,-1,'price'],[/Subaru/,0,'quality'],[/^Isuzu/,-1,'price'],[/^Suzuki/,0,'price'],[/^Prince/,1,'race'],
  [/^Volvo/,-1,'quality'],[/^Saab/,1,'quality']];
const CHAR81_F={price:'ставка на цену',quality:'ставка на качество и технику',race:'ставка на гонки',style:'ставка на моду и рекламу',export:'ставка на вывоз'};
const CHAR81_C=new Map();
function firmChar81(F){if(!F)return null;const n=F.n||'';if(CHAR81_C.has(n))return CHAR81_C.get(n);let v=null;for(const [re,r,f] of CHAR81)if(re.test(n)){v={r,f};break;}CHAR81_C.set(n,v);return v;}
// характер виден в ходе, когда игрок давит на марку (п. 4 ТЗ: «пока игрок не вмешался, фирма идёт по своей истории»)
function charOn81(s,F,cp){try{return !!(s&&F&&cp&&!F.mo&&!F.kf&&firmChar81(F)&&press81(s,F,cp)>0);}catch(e){errQuiet(e);return false;}}
// рискованная — глубже в долг, осторожная — мельче: порог кассы программы сдвинут на 15 % годовой выручки
{const f0=firmPlan;firmPlan=function(s,r,F,cp){const C=charOn81(s,F,cp)?firmChar81(F):null,x=C&&C.r?0.15*C.r*(F.h12||0):0;let P0=F.prog;
    const sh0=PRESS81.sh;if(C&&C.r){PRESS81.sh=0.1-0.03*C.r;}if(x)F.cash+=x;let r0;
    try{r0=f0.apply(this,arguments);}finally{if(x)F.cash-=x;PRESS81.sh=sh0;}
    try{const P=F.prog;if(C&&P&&P!==P0&&!P.c81){P.c81=1;const t=mi(s);
      if(P.k==='model'){if(C.r&&P.at>t)P.at=t+Math.max(1,Math.round((P.at-t)*(1-0.1*C.r)));if(C.f==='quality'&&P.q!=null)P.q=Math.min(1.2,P.q+0.04);}
      if(P.k==='ad'&&P.u!=null){if(C.f==='race')P.u*=1.15;else if(C.f==='style')P.u*=1.1;}}}catch(e){errQuiet(e);}
    return r0;};firmPlan.orig=f0.orig||f0;}
// давление — тот же порог у отдельных вызовов (ход каждый месяц в 17e)
{const f0=press81;press81=function(s,F){const C=firmChar81(F),sh0=PRESS81.sh;if(C&&C.r)PRESS81.sh=0.1-0.03*C.r;try{return f0.apply(this,arguments);}finally{PRESS81.sh=sh0;}};}
// цена: ставка на цену — на 2 % ниже выгодной
{const f0=firmPriceOpt;firmPriceOpt=function(F){const v=f0.apply(this,arguments);try{const C=typeof G!=='undefined'&&charOn81(G,F,firmCp(F))?firmChar81(F):null;if(C&&C.f==='price')return v*0.98;}catch(e){errQuiet(e);}return v;};}
{const f0=firmCardExtra;firmCardExtra=function(s,F,I,L,mo){f0.apply(this,arguments);try{const C=firmChar81(F);if(C)L.push(`Характер: ${C.r>0?'рискует':C.r<0?'осторожна':'без крайностей'}, ${CHAR81_F[C.f]||'без ставки'} <span class="muted">(по истории марки)</span>`);}catch(e){errQuiet(e);}};}
