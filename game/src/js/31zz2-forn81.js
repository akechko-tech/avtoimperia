/* ===== 0.81 (ТЗ 81.15; П-2 6.7): узлы соперников в конструкторе — с цифрами, под выбранным узлом =====
   Слово автора 13 декабря: «При создании новой модели видны узлы других патентообладателей, но я не понимаю их характеристик.
   Что значит „легче“? Насколько легче, чем это лучше, что это даст моей модели? В таком виде я не могу принять решение».
   Строка чужого узла в конструкторе — те же цифры, что у своих узлов (FN80_F: мощность, вес, расход, КПД, сцепление…), и разница
   к выбранному узлу: «−6 кг (−16 %) · цена +$4»; ниже — что это даст проекту: оценка покупателя, скорость, себестоимость (тот же
   счёт classCompare и carStats, что во всей игре). Кнопки — с ценой, сроком патента и риском копии (суд — 80 % проигрыш, отчисления
   вдвое — 16f-forn80.js). Полная карточка чужого узла (6.7) — в «Моделях» → «Патенты»: из конструктора её не открываем, чтобы не терять проект. */
function fn81Val(v){return typeof v==='number'?(Math.abs(v)<10?String(Math.round(v*100)/100).replace('.',','):fmtN(Math.round(v))):'—';}
function fn81Diff(n,x,k,s){const F=FN80_F[k]||[];const L=F.map(([p,lab,dir])=>{const a=n.x[p],o=x?x[p]:null;if(a==null)return '';if(o==null||!o)return `${lab} ${fn81Val(a)}`;
    const d=a-o,r=d/Math.abs(o);if(Math.abs(r)<0.005)return `${lab} ≈`;const good=r*dir>0;
    return `<span class="${good?'good':'bad'}">${lab} ${d>0?'+':'−'}${fn81Val(Math.abs(d))} (${d>0?'+':'−'}${Math.round(Math.abs(r)*100)} %)</span>`;}).filter(Boolean);
  try{if(x){const dc=partCost(n.x,s)-partCost(x,s);L.push(Math.abs(dc)<0.5?'цена та же':`цена ${dc>0?'+':'−'}${money(Math.abs(Math.round(dc)))}`);}}catch(e){errQuiet(e);}
  return L.join(' · ');}
// что даст проекту: оценка покупателя, скорость, себестоимость — проект из конструктора с этим узлом вместо выбранного
function fn81Gain(s,n){if(typeof draft==='undefined'||!draft||!draft.e)return '';const id='__fn81',arr=OWN_CAT[n.k].arr(),x={...n.x,id};let out='';
  try{OWN_MAP[id]=x;OWN_ARR[id]=arr;const md={...draft,eq:(typeof eqOf==='function'?eqOf(draft):draft.eq)||[],price:draft.price||0,status:'dev'};
    const G2=swapGain(s,md,n.k,id);if(!G2)return '';let dv=0;try{dv=(carStats({...md,[n.k]:id},0,s.y).vmax-carStats(md,0,s.y).vmax)*3.6;}catch(e){errQuiet(e);}
    const p=(G2.dS-1)*100;out=`проекту: оценка покупателя ${Math.abs(p)<0.05?'та же':`<b class="${p>0?'good':'bad'}">${p>0?'+':'−'}${Math.abs(p).toFixed(1).replace('.',',')} %</b>`}${Math.abs(dv)>=0.5?` · скорость ${dv>0?'+':'−'}${Math.round(Math.abs(dv))} км/ч`:''} · себестоимость ${Math.abs(G2.dC)<0.5?'та же':(G2.dC>0?'+':'−')+money(Math.abs(Math.round(G2.dC)))}${G2.op?' · <span class="bad">рама этот мотор не держит</span>':''}`;}
  catch(e){errQuiet(e);}finally{delete OWN_MAP[id];delete OWN_ARR[id];}return out;}
{const f0=patDesignHTML;patDesignHTML=function(s,x,k){let h=f0.apply(this,arguments);if(!OWN_CAT[k]||k==='b')return h;
  try{const P=patInit(s),t=mi(s),yEnd=u=>1895+Math.floor(u/12);const L=(P.fn||[]).filter(n=>n.k===k&&t<n.until&&!patNodeMine(s,n)).slice(-3);
    if(!L.length)return h;h=h.replace(/<div style="margin:6px 10px 0"><span class="label">Узлы соперников<\/span>[\s\S]*<\/div>\s*$/,'');
    const lf=patLicFee(s),cp=ownPatCost(s)*2;
    const rows=L.map(n=>{const roy=Math.round((n.x.c||0)*cpi(s)*PAT_ROY/(1+PAT_ROY));return `<div class="fn81"><div class="small"><b>${esc(n.x.name)}</b> <span class="muted">· ${n.share?'фирма делится':'фирма не делится'} · патент до ${yEnd(n.until)}</span></div>
      <p class="small" style="margin-top:2px">против «${esc(x?x.name:'—')}»: ${fn81Diff(n,x,k,s)}</p><p class="small" style="margin-top:2px">${fn81Gain(s,n)}</p>
      <div class="btns" style="margin-top:4px">${n.share?`<button class="btn sm" data-act="patD" data-v="lic" data-k="${n.id}" ${noPay(s,lf)?'disabled':''} title="Разово ${money(lf)}; отчисления около ${money(roy)} с машины — в цене узла">Лицензия · ${money(lf)}<small class="cr80-in">отчисления ≈ ${money(roy)} с машины</small></button>`:''}<button class="btn sm" data-act="patD" data-v="copy" data-k="${n.id}" ${noPay(s,cp)?'disabled':''}>Скопировать · ${money(cp)}<small class="cr80-in">риск суда: в 80 % — отчисления вдвое</small></button></div></div>`;}).join('');
    h+=`<div class="fn81s" style="margin:6px 10px 0"><span class="label">Узлы соперников · цифры против выбранного</span>${rows}</div>`;}catch(e){errQuiet(e);}return h;};}
