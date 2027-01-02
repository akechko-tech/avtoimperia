/* ================= 0.80, проба №2 — решение автора 12 декабря (развилка 8): завод купленной марки =================
   Было (8.44, п. 2): местными в стране шли машины в пределах «места купленного завода × нынешняя отдача места» — отдача ваших
   цехов (техника, вторая смена). У «Тоёды» с Willys-Overland: карточка сделки — «заводы +1 219 машин в месяц», а на деле ~8 тыс.
   в месяц, вшестеро больше и даром.
   Стало: купленный завод работает так, как работал у прежнего хозяина, — столько, сколько сказано в карточке сделки (его места,
   не выше вашей отдачи, если она меньше). До вашей отдачи его поднимает модернизация: за деньги и за два года (MOD_M80 месяцев),
   по ровной доле каждый месяц. Цена — 60 % цены новых мест под ту же прибавку выпуска (оценка: оснастка и техника без зданий).
   Помощник и советы предлагают модернизацию, когда завода в стране не хватает. Старые сохранения: модернизации нет. */
const MOD_M80=24,MOD_K80=0.6;
function acqK80(s){let k=1;try{k=capEff(s)/Math.max(1,s.cap);}catch(e){errQuiet(e);}return Math.max(0,k);}
function acqModLv80(s,h){if(!h||!(h.modT80>=0))return 0;return clamp((mi(s)-h.modT80)/MOD_M80,0,1);}
// выпуск купленного завода в месяц: места × (min(1, отдача) + модернизация × остаток до вашей отдачи)
function acqOut80(s,h){const k=acqK80(s),b=Math.min(1,k);return (h.capAdd||0)*(b+acqModLv80(s,h)*Math.max(0,k-b));}
function acqModCost80(s,h){const k=acqK80(s);if(!(k>1))return 0;const extra=(h.capAdd||0)*(k-1);return Math.round(MOD_K80*extra/k*capUnitCost(s)/1000)*1000;}
function acqModCan80(s,h){return h&&h.mode==='int'&&h.c!==s.country/* 0.89: дома её места и так работают с вашей отдачей — платить не за что */&&h.capAdd>0&&!(h.modT80>=0)&&acqK80(s)>1.05;}
intQuota80=function(s,c){let q=0;for(const h of acqIn(s,c)){if(!(h.capAdd>0))return Infinity;q+=acqOut80(s,h);}return q;};
function acqMod80(s,key){const h=(s.hold||[]).find(x=>maKey(x.c,x.i)===key);if(!acqModCan80(s,h))return false;const c=acqModCost80(s,h);if(!payOk(s,c))return false;
  s.cash-=c;h.modT80=mi(s);s.plantVal=(s.plantVal||0)+c*0.5;
  addLog(`🏭 Модернизация завода «${h.nm||h.n}» (${COUNTRIES[h.c].name}): ${money(c)}, два года — к ${1895+Math.floor((mi(s)+MOD_M80)/12)} году он выйдет на отдачу ваших цехов: ${fmtN(Math.round(acqOut80(s,{...h,modT80:mi(s)-MOD_M80})))} ${word82(Math.round(acqOut80(s,{...h,modT80:mi(s)-MOD_M80})),'машин')} в месяц вместо ${fmtN(Math.round(acqOut80(s,{...h,modT80:undefined})))}.`,'good');
  return true;}
function payOk(s,c){if(typeof canPay==='function')return canPay(s,c);return s.cash>=c;}
// строка в «Ваших компаниях»: сколько даёт завод и кнопка модернизации
{const f0=holdingsHTML;holdingsHTML=function(s){let h0=f0.apply(this,arguments);try{(s.hold||[]).forEach(h=>{if(h.mode!=='int'||!(h.capAdd>0))return;const nm=h.nm||h.n;
      const was=`заводы +${fmtN(h.capAdd)} ${word82(h.capAdd,'машин')} в месяц`;if(h0.indexOf(was)<0)return;/* 0.89: та же мера, что в листе сделки, — сколько машин в месяц прибавилось вашему заводу; за границей ещё и сколько из них идёт без пошлины */const add=Math.round((h.capAdd||0)*acqK80(s));if(h.c===s.country){h0=h0.replace(was,`завод +${fmtN(add)} ${word82(add,'машин')} в месяц`);return;}const out=Math.round(acqOut80(s,h)),lv=acqModLv80(s,h),k=h.k;
      let t=`завод +${fmtN(add)} ${word82(add,'машин')} в месяц${impLv(s,h.c)<4?`, без пошлины в стране — до ${fmtN(out)}`:''}`;if(h.modT80>=0&&lv<1)t+=` (модернизация: ${Math.round(lv*100)} %)`;
      h0=h0.replace(was,t);
      if(acqModCan80(s,h)){const c=acqModCost80(s,h),full=Math.round(acqOut80(s,{...h,modT80:mi(s)-MOD_M80})),key=maKey(h.c,h.i),tag=`<b>${esc(nm)}</b> <span class="pill good">под вашим брендом</span>`;
        const i=h0.indexOf(tag);if(i>=0){const j=h0.indexOf('</div></div>',i);if(j>0)h0=h0.slice(0,j)+`<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="acqMod80" data-k="${key}" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Модернизировать завод · ${money(c)} · 2 года → ${fmtN(full)} в месяц</button></div>`+h0.slice(j);}}});}catch(e){errQuiet(e);}return h0;};}
