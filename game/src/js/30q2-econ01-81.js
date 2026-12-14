/* ===== 0.81 · экономика (аудит ECON-01): ДЕТАЛИ ЗАПАСА — НЕ РАСХОД ПРОДАННЫХ МАШИН =====
   Аудит ChatGPT (7 декабря): «материалы списываются при выпуске, а не при продаже». Так и есть: месяц, когда завод делает машины на
   склад, показывает убыток, хотя деньги ушли в запас, который продастся. Касса от этого не меняется (детали оплачены сразу), поэтому
   расчёт месяца не тронут; в «Финансах» под «Доходами и расходами» — строка: сколько деталей ушло в запас или пришло из запаса и какой
   была бы прибыль по проданным машинам. */
{const f0=step;step=function(){const s=G,S0={};try{if(s&&!arguments.length)(s.models||[]).forEach(m=>{S0[m.id]=m.stock||0;});}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);try{if(s&&G===s&&s.last&&!arguments.length){let d=0;(s.models||[]).forEach(m=>{if(S0[m.id]==null)return;const ds=(m.stock||0)-S0[m.id];if(ds)d+=ds*matCost(m,s);});s.last.stockMat81=Math.round(d);}}catch(e){errQuiet(e);}return r;};}
function stockMatHTML81(s){const L=s&&s.last;if(!L||L.stockMat81==null||Math.abs(L.stockMat81)<1)return '';const d=L.stockMat81,p=(L.profit||0)+d,sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));
  return `<p class="small muted" style="margin-top:6px">${d>0?`Детали на ${money(d)} ушли в запас: машины сделаны, но ещё не проданы`:`Из запаса продано машин с деталями на ${money(-d)}`}. Прибыль по проданным машинам (детали — при продаже): <b>${sg(p)}</b>. Касса от этого не меняется: детали оплачены при выпуске.</p>`;}
{const f0=vFin80;vFin80=function(){const h=f0.apply(this,arguments);try{const x=stockMatHTML81(G);if(x)return h.replace(/(<section class="card" id="fc-finpl80">[\s\S]*?)(<\/section>)/,(m,a,b)=>a+x+b);}catch(e){errQuiet(e);}return h;};}
