/* ================= 0.88: «ШИНЫ И МАШИНА» — РАСХОД РЕЗИНЫ ЗА ГОНКУ, ТЕМП И ЧИСЛО КОЛЁС (ТЗ 88.3) =================
   Слово автора: «Нужно учитывать … не состояние последнего комплекта, а суммарный износ шин на трассе, их тип и скорость. Бывает, что я смог
   проехать всю трассу на одном комплекте, пусть и убил его, а другие на двух, но мне ставят худшую оценку».
   Было (69d-grade86.js): счёт по самому стёртому колесу против «путь × стойкость шин» — без темпа и без числа смен.
   Теперь один учёт для игрока и каждого соперника (acc88):
     sum  — сумма приростов износа по каждому из четырёх колёс, в процентах колеса; смена колеса счёт не обнуляет; 400 = один комплект;
     norm — «положенное» для чистой езды той же формулой, что износ (41-race.js, twWear): путь × стойкость × покрытие × поправка скорости ×
            загрузка шины в повороте до предела — без пробуксовки, юза, перегруза (use > 0,95), приказа «атаковать» и почерка пилота;
     fit  — сколько колёс поставлено за гонку, stops — сколько остановок ради колёс.
   Оценка: прежняя формула на отношении sum/norm против медианы соперников; сбережённый комплект — надбавка; удары — не больше −15. */
const TW_BASE88=.92;   // среднее по четырём колёсам в twWear при чистой езде: перед 0,8, зад 1,04; наружное и внутреннее в сумме дают единицу
const TW_CAL88=1;   // отношение sum/norm у автопилота (медиана по полю в замере test/zamer88-tyres.js) — опора, когда соперников меньше трёх
function acc88(c){return c.a88||(c.a88={p:c.tw?c.tw.slice():[0,0,0,0],sum:0,norm:0,fit:0,stops:0,t:0});}
function accFlush88(c){const a=acc88(c),w=c.tw;for(let i=0;i<4;i++){const d=w[i]-a.p[i];if(d>0)a.sum+=d;a.p[i]=w[i];}return a;}
{const f0=twWear;twWear=function(c,inc,use){const r=f0.apply(this,arguments);if(inc>0){const a=accFlush88(c),u=Math.min(use||0,.95);a.norm+=4*(c.wInc88>0?c.wInc88:inc)*(.6+u*u)*TW_BASE88;}return r;};}
{const f0=twFix;twFix=function(c,L){const a=accFlush88(c);const r=f0.apply(this,arguments);if(L&&L.length){a.fit+=L.length;a.stops++;}a.p=c.tw.slice();return r;};}
{const f0=twInit;twInit=function(c){const r=f0.apply(this,arguments);c.a88=null;return r;};}
const med88=A=>{const B=A.filter(Number.isFinite).sort((a,b)=>a-b),n=B.length;return n?(n%2?B[(n-1)/2]:(B[n/2-1]+B[n/2])/2):NaN;};
// итог учёта для строки и оценки: свои числа и медиана соперников, которые едут или финишировали (не сошли, прошли не меньше пятой части гонки и половины пути игрока)
function tyreSum88(c){const T=R.trk,a=accFlush88(c),Q=R.cars.filter(o=>o!==c&&!o.dnf&&!o.wait&&o.a88&&o.a88.norm>40&&o.prog>Math.max(T.raceLen*.2,c.prog*.5)).map(o=>({a:accFlush88(o),o}));
  const v=(o,x)=>o.prog/Math.max(1,x.t);
  return {r:a.norm>40?a.sum/a.norm:NaN,sets:a.sum/400,fit:a.fit,stops:a.stops,rim:twRimN(c),n:Q.length,ra:med88(Q.map(q=>q.a.sum/q.a.norm)),setsA:med88(Q.map(q=>q.a.sum/400*Math.max(1,c.prog)/Math.max(1,q.o.prog))),fitA:med88(Q.map(q=>q.a.fit)),stopsA:med88(Q.map(q=>q.a.stops)),
    vK:a.t>20&&Q.length?v(c,a)/med88(Q.map(q=>v(q.o,q.a))):NaN,fin:c.fin!==null&&!c.dnf};}
{const f0=tel84;tel84=function(c,dt){f0.apply(this,arguments);const L=R&&R.tl84;if(!L||R.t<=0||!c||!c.player)return;for(const o of R.cars)if(!o.dnf&&!o.wait&&o.fin===null&&o.prog>0)acc88(o).t+=dt;
  if((L.x8=(L.x8||0)+dt)>1||c.fin!==null){L.x8=0;if(c.prog>R.trk.raceLen*.2)L.w88=tyreSum88(c);}};}
// оценка: отношение к медиане соперников (их меньше трёх — к калибровке автопилота); сбережённые колёса; удары — не больше −15
function tyrGrade88(L){const W=L.w88;if(!W||!(W.r>0))return NaN;const ref=W.n>=3&&W.ra>0?W.ra:TW_CAL88;let g=72+clamp(1-W.r/ref,-.6,.5)*70;
  if(W.fin&&!W.rim&&W.n>=3&&W.fitA>W.fit)g+=Math.min(20,(W.fitA-W.fit)/4*10);return g-Math.min(15,(L.hit||0)*5);}
{const f0=grade84;grade84=function(L){const M=f0.apply(this,arguments);if(L&&L.w88&&L.t>25){const g=tyrGrade88(L);if(Number.isFinite(g))M.tyr=g;}return M;};}
// строка «Как вы ехали» — числами; прежнюю фразу про «шины стёрты сильнее» заменяет
const n88=(x,d)=>x.toFixed(d).replace('.',',');
function tyreLines88(L){const W=L&&L.w88,T=[];if(!W||!(W.r>0))return T;let t=`Шины: вы — ${n88(W.sets,1)} комплекта, остановок ради колёс — ${W.stops}.`;
  if(W.n>=3){t+=` Соперники — в среднем ${n88(W.setsA,1)} комплекта, остановок — ${n88(W.stopsA,W.stopsA%1?1:0)}.`;if(Number.isFinite(W.vK)&&Math.abs(W.vK-1)>=.03)t+=W.vK>1?` Ваш темп выше на ${Math.round((W.vK-1)*100)} %.`:` Ваш темп ниже на ${Math.round((1-W.vK)*100)} %.`;}
  T.push(t);if(W.rim)T.push('Вы доехали на ободе — надбавки за сбережённые колёса нет.');if(L.hit)T.push(`Удары — ${L.hit}: −${Math.min(15,L.hit*5)} к оценке «Шины и машина».`);return T;}
{const f0=atLines84;atLines84=function(L,D){const T=f0.apply(this,arguments);if(!L||!L.w88)return T;const i=T.findIndex(t=>/^Как вы ехали: /.test(t));
  if(i>=0){T[i]=T[i].replace(/, шины стёрты (?:сильнее|меньше), чем у соперников, на \d+%/,'').replace(/^Как вы ехали: шины стёрты[^,.]*[,.]\s*/,'Как вы ехали: ');if(/^Как вы ехали:\s*\.?$/.test(T[i]))T.splice(i,1);}
  return T.concat(tyreLines88(L));};}
