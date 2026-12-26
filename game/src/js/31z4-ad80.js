/* ================= 0.80, блок 6 (ТЗ 8.6): РЕКЛАМА — ТРИ ПОЛОЖЕНИЯ =================
   Слово автора: «Она запрятана глубоко внизу… флажок: максимальная реклама или наиболее эффективная, и автоматически меняются
   расходы… я про неё забываю… помощник должен напоминать, если трачу слишком много или слишком мало».
   Сделано:
     • переключатель «Максимальная» · «Эффективная» · «Своя сумма» (s.adPol80; у старых партий — «Своя сумма», как было);
       в первых двух сумма пересчитывается каждый месяц и растёт с фирмой;
       «Эффективная» — бюджет, при котором прибыль марки до конторы минус реклама наибольшая (тот же прогноз месяца, что у цены);
       «Максимальная» — до насыщения: дальше реклама почти ничего не добавляет (95 % возможной отдачи, 3 мерки рекламы страны),
       но не больше 6 % выручки (General Motors в 1960 году — около 0,5 %: $66 млн при $12,7 млрд) и не меньше двух «эффективных»;
     • карточка рекламы — наверху «Рынка» (сразу под ценой страны) и в «Весь мир»;
     • помощник: «Дела» на «Рынке» — если своя сумма меньше половины эффективной или больше её вдвое, с кнопкой «Эффективная». */
const AD80_K=[0,0.15,0.3,0.5,0.75,1,1.5,2,3,4];
function adPol80(s){return (s&&s.adPol80)||'own';}
function adEff80(s){if(!s||!s.models)return null;const key=mi(s)+'|'+(s.models||[]).map(m=>m.id+':'+m.price+':'+m.status).join(',');if(adEff80.k===key)return adEff80.v;
  const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return null;const R=adRef(s),a0=s.ad||0;let best=null,cur=null;
  try{for(const k of AD80_K){const a=Math.round(R*k/10)*10;s.ad=a;const f=brandFc(act[0],s,act[0].price),v=(f.brand||0)-a;const o={a,v,cars:f.cars||0};if(!best||v>best.v+1)best=o;}
    s.ad=a0;const f=brandFc(act[0],s,act[0].price);cur={a:a0,v:(f.brand||0)-a0,cars:f.cars||0};if(best&&cur.v>best.v+1)best={...cur};/* 0.83: нынешний бюджет — тоже вариант */}
  catch(e){errQuiet(e);}finally{s.ad=a0;}
  const rev=(s.last&&s.last.rev)||0,mx=Math.min(R*3,Math.max((best?best.a:0)*2,rev*0.06));/* «максимальная» — до насыщения, но не больше 6 % выручки (крупные марки тратили 1–3 %) и не меньше двух эффективных */
  const v=best?{eff:best.a,effV:best.v,effCars:best.cars,max:Math.round(mx/10)*10,cur}:null;adEff80.k=key;adEff80.v=v;return v;}
function adTarget80(s){const p=adPol80(s);if(p==='own')return null;const E=adEff80(s);if(!E)return null;return p==='max'?E.max:E.eff;}
function adTick80(s){const t=adTarget80(s);if(t!=null)s.ad=t;}
// 0.82: перебор бюджетов — треть хода поздней партии; раз в три месяца и при новой или снятой модели, а между ними бюджет растёт с мерой рекламы страны
function adStep82(s){const p=adPol80(s);if(p==='own')return;const n=p+'|'+(s.models||[]).filter(m=>m.status==='prod').map(m=>m.id).join(','),T=s.adT82,R=adRef(s);
  if(T&&T.n===n&&mi(s)-T.t<3&&mi(s)>=T.t&&T.r>0){s.ad=Math.round(T.a*R/T.r/10)*10;return;}adTick80(s);s.adT82={n,t:mi(s),r:R,a:s.ad||0};}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.mode!=='racer')adStep82(s);}catch(e){errQuiet(e);}return r;};}
function adCardHTML80(s){if(!s||s.mode==='racer'||s.plan80)return '';const p=adPol80(s),E=adEff80(s),R=adRef(s),sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));
  if(DIF().simple&&helperOn(s))return '';
  const chip=(k,lab,sub)=>`<button class="chip ${p===k?'on':''}" data-act="adPol80" data-v="${k}">${lab}<small>${sub}</small></button>`;
  const line=E?`<p class="small" style="margin-top:6px">Сейчас ${money(s.ad||0)} в месяц${E.cur?` — продажи ≈ ${fmtD(E.cur.cars)}`:''}. Эффективная — <b>${money(E.eff)}</b>${E.cur&&Math.abs(E.eff-(s.ad||0))>R*0.05?` (прибыль марки ${sg(E.effV-E.cur.v)} в месяц к нынешней)`:''}; максимальная — ${money(E.max)}.</p>`:'';
  return `<section class="card" id="fc-adc80"><div class="row"><span class="label">📰 Реклама</span><b class="num" id="adVal">${money(s.ad||0)}</b></div>
    <div class="chips sm" style="margin-top:6px">${chip('max','Максимальная','до насыщения, ≤ 6 % выручки')}${chip('eff','Эффективная','сколько окупается')}${chip('own','Своя сумма','вручную')}</div>
    ${p==='own'?`<input type="range" id="ad" min="0" max="${Math.round(R*4/10)*10}" step="${Math.max(10,Math.round(R/50/10)*10)}" value="${s.ad||0}" aria-label="Бюджет рекламы в месяц" style="margin-top:8px">`:`<p class="small muted" style="margin-top:6px">Сумма пересчитывается каждый месяц и растёт вместе с фирмой.</p>`}
    ${line}<p class="small muted">За границей реклама работает на треть (через импортёра — слабее). Отдача падает после ${money(R*2)} в месяц.</p></section>`;}
// старая карточка в «Рынке» — заменяется новой и поднимается наверх
{const f0=vMarket;vMarket=function(){let h=f0.apply(this,arguments);try{const s=G;h=h.replace(/<section[^>]*id="fc-adc"[\s\S]*?<\/section>/,'');const c=adCardHTML80(s);
    if(c){const j=h.indexOf('id="fc-cprice80"');if(j>=0){const e=h.indexOf('</section>',j)+10;h=h.slice(0,e)+c+h.slice(e);}else{const w=h.indexOf('id="sec-mkw80"');if(w>=0){const e=h.indexOf('</section>',w)+10;h=h.slice(0,e)+c+h.slice(e);}else h=c+h;}}}catch(e){errQuiet(e);}return h;};}
MK9.map['fc-adc80']=1;MK9.net['fc-adc80']='h';
// помощник: перекос рекламы
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over&&s.mode!=='racer'&&adPol80(s)==='own'&&!(DIF().simple&&helperOn(s))){const E=adEff80(s);
      if(E&&E.eff>0){const a=s.ad||0,R=adRef(s),gain=E.effV-(E.cur?E.cur.v:0);
        if(gain>Math.max(50*cpi(s),Math.abs(E.effV)*0.01)&&(a<E.eff*0.5||a>E.eff*2)){T.push({p:a<E.eff*0.5?38:34,icon:'📰',text:a<E.eff*0.5?`Реклама мала: ${money(a)} в месяц, окупается около ${money(E.eff)} — прибыль марки ${'+'+money(Math.round(gain))} в месяц.`:`На рекламу уходит много: ${money(a)} в месяц, окупается около ${money(E.eff)} — экономия ${money(Math.round(gain))} в месяц.`,btn:'Эффективная',tab:'market',run:()=>{s.adPol80='eff';adTick80(s);return 'fc-adc80';}});const i0=T.findIndex(x=>x.icon==='📰'&&/почти не работает/.test(x.text||''));if(i0>=0)T.splice(i0,1);T.sort((x,y)=>y.p-x.p);}
        /* 0.80 (8.44): продажи упёрлись в потолки (модель, чужая марка) — реклама почти ничего не добавляет: прежний совет «Реклама почти не работает» с кнопкой на большую сумму не показываем */
        else if(!(gain>Math.max(50*cpi(s),Math.abs(E.effV)*0.01))){const i0=T.findIndex(x=>x.icon==='📰'&&/почти не работает/.test(x.text||''));if(i0>=0)T.splice(i0,1);}}}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
