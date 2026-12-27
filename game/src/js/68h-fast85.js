/* ================= 0.85 · ВКЛАДКИ ОТКРЫВАЮТСЯ СРАЗУ (83.13: «Гонки» у «Форда» 1957 года — 2,7 с) =================
   Замер на сохранении ford-1957-06: из 4,9 с открытия «Гонок» 4,6 с — совет помощника о рекламе: одиннадцать прогнозов месяца по всем странам
   (adEff80). Совет о вкладке «Рынок», а ждали его на любой вкладке. Теперь на экране прогноз считается по одному бюджету между кадрами, вкладка
   уже открыта; готово — совет и карточка рекламы дописываются сами. Ход месяца считает как раньше — сразу и целиком.
   Потребная длина полосы (rwNeed80, 0,33 с) запоминается на месяц и состав авиацеха. */
let ADLAZY85=0,ADJOB85=null;
function adKey85(s){return mi(s)+'|'+(s.models||[]).map(m=>m.id+':'+m.price+':'+m.status).join(',');}
function adJob85(s){const key=adKey85(s);if(ADJOB85&&ADJOB85.key===key&&ADJOB85.s===s)return;const J=ADJOB85={key,s,i:0,o:[]};const T=()=>{if(ADJOB85!==J)return;if(G!==s||adKey85(s)!==key||s.over){ADJOB85=null;return;}if(typeof R!=='undefined'&&R){setTimeout(T,1500);return;}
    const act=s.models.filter(m=>m.status==='prod');if(!act.length){ADJOB85=null;return;}const ref=adRef(s),a0=s.ad||0,a=J.i<AD80_K.length?Math.round(ref*AD80_K[J.i]/10)*10:a0;
    try{s.ad=a;const f=brandFc(act[0],s,act[0].price);J.o.push({a,v:(f.brand||0)-a,cars:f.cars||0});}catch(e){errQuiet(e);s.ad=a0;ADJOB85=null;return;}finally{s.ad=a0;}
    if(++J.i<=AD80_K.length){setTimeout(T,60);return;}ADJOB85=null;
    // выбор — как в adEff80: лучший бюджет, затем нынешний
    let best=null;for(const o of J.o.slice(0,-1))if(!best||o.v>best.v+1)best=o;const cur=J.o[J.o.length-1];if(best&&cur.v>best.v+1)best=Object.assign({},cur);const rev=(s.last&&s.last.rev)||0,mx=Math.min(ref*3,Math.max(best.a*2,rev*.06));
    adEff80.k=key;adEff80.v={eff:best.a,effV:best.v,effCars:best.cars,max:Math.round(mx/10)*10,cur};
    try{if(sheet.hidden&&!(typeof R!=='undefined'&&R)&&!(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))){const y=window.scrollY;render();window.scrollTo(0,y);}}catch(e){errQuiet(e);}};setTimeout(T,250);}
{const f0=adEff80;const g=function(s){if(!ADLAZY85||!s||!s.models)return f0.apply(this,arguments);if(adEff80.k===adKey85(s))return adEff80.v;adJob85(s);return null;};
 // кэш лежит на самой функции (adEff80.k, adEff80.v) — тот же объект
 g.k=f0.k;g.v=f0.v;adEff80=g;}
const LAZY85=typeof document!=='undefined'&&typeof window!=='undefined'&&!!document.getElementById&&typeof setTimeout==='function'&&!globalThis.NOLAZY85&&typeof navigator!=='undefined'&&/Mozilla|Android/i.test(navigator.userAgent||'');
for(const n of ['adviceList','adCardHTML80']){const f0=n==='adviceList'?adviceList:adCardHTML80,w=function(s){if(!LAZY85)return f0.apply(this,arguments);const p=ADLAZY85;ADLAZY85=1;try{return f0.apply(this,arguments);}finally{ADLAZY85=p;}};w.orig=f0.orig||f0;if(n==='adviceList')adviceList=w;else adCardHTML80=w;}
{const f0=rwNeed80,M={k:'',v:null};rwNeed80=function(s){let k='';try{const A=s.air||{};k=mi(s)+'|'+s.y+'|'+(A.models||[]).map(m=>m.id+':'+(m.status||'')+':'+(m.rev||0)+':'+(m.e||'')).join(',')+'|'+(A.fleet?JSON.stringify(A.fleet).length:0);}catch(e){return f0.apply(this,arguments);}if(M.k===k&&M.s===s)return M.v;const v=f0.apply(this,arguments);M.k=k;M.v=v;M.s=s;return v;};}
