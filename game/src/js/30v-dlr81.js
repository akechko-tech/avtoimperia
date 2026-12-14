/* ===== 0.81 (ТЗ 81.43, п. 2–4 — основная сессия; п. 1, мера дилеров в деньгах, — сессия «0.81 · экономика»): дилеры за границей =====
   Слово автора 13 декабря («Ламборгини», май 1965, США): «Не понимаю, почему я не могу добавить себе дилеров».
   • Когда кнопок «+N дилеров» нет, потому что новых не держат продажи (правило 5.5), — строка на этом месте: сколько вы продаёте
     в стране и при каких продажах подпишет договор следующий дилер. Порог считается тем же правилом, что решает в игре
     (dealerSign), — подбором продаж, поэтому строка останется верной и после меры «в деньгах» (81.43 п. 1, сессия экономики).
   • Подсказка охвата («Для всей страны нужно ~6 633 дилеров») противоречила правилу — теперь она говорит, сколько дилеров страна
     держит при нынешних продажах.
   • «Салоны дилеров +25 %» — подписано: больше машин на салон, а не больше салонов. */
function dlrFedNow81(s,c){return typeof dlrFed80==='function'?dlrFed80(s,c):Math.max((s.dsl&&s.dsl[c])||0,(s.dsm&&s.dsm[c])||0);}
// при каких продажах в месяц правило игры подпишет ещё одного дилера (подбором: правило может быть в штуках или в деньгах)
function dlrNextFed81(s,c){const d=dealerCount(s,c),k='dn81|'+mi(s)+'|'+c+'|'+d+'|'+(s.models||[]).map(m=>m.status[0]+m.price).join(',');if(dlrNextFed81.k===k)return dlrNextFed81.v;
  const sl=s.dsl=s.dsl||{},sm=s.dsm=s.dsm||{},a=sl[c],b=sm[c];let v=null;
  try{const at=f=>{sl[c]=f;sm[c]=f;return dealerSign(s,c);};if(at(1e7)>d){let lo=0,hi=1e7;for(let i=0;i<60&&hi-lo>0.05;i++){const mid=(lo+hi)/2;if(at(mid)>d)hi=mid;else lo=mid;}v=hi;}}
  catch(e){errQuiet(e);}finally{if(a===undefined)delete sl[c];else sl[c]=a;if(b===undefined)delete sm[c];else sm[c]=b;}
  dlrNextFed81.k=k;dlrNextFed81.v=v;return v;}
const lc81=t=>t?t.charAt(0).toLowerCase()+t.slice(1):t;
// 0.81: с сессией экономики (81.43 п. 1, мера «в деньгах») строку причины считает её dlrRoomWhy81 — она знает правило; своя — запасная
function dlrNoRoom81(s,c){try{if(typeof dlrRoomWhy81==='function'){const t=dlrRoomWhy81(s,c);if(t)return `<p class="small warn dlr81" style="margin-top:6px">${esc(t)}</p>`;}}catch(e){errQuiet(e);}const d=dealerCount(s,c);if(c===s.country||!d||dealerRoom(s,c)>=1||dealerMax(s,c)<=d)return '';if(typeof dlrAbroadOn80==='function'&&!dlrAbroadOn80(s,c))return '';
  const fed=dlrFedNow81(s,c),nx=dlrNextFed81(s,c),live=typeof dealerLive==='function'?dealerLive(s):0,nm=COUNTRIES[c].name,w=waresW(s);
  const per=nx?nx/(d+1):0;
  return `<p class="small warn dlr81" style="margin-top:6px">Новых дилеров нет: ${lc81(inC(c))} вы продаёте ${fmtD(fed)} ${plural(Math.round(fed),'машину','машины','машин')} в месяц${nx?`; ${d+1}-й подпишет договор, когда продажи превысят ${fmtD(nx)} в месяц${live?` (по ${fmtD(per)} на дилера — вдвое против ${fmtD(live)}, на которые он живёт)`:''}`:''}. Поднять продажи: реклама, гонка ${lc81(inC(c))}, цена, модель для этого рынка. Своё отделение само дилеров не добавит: правило то же.</p>`;}
{const f0=reachHTML;reachHTML=function(s,c){let h='';try{h=dlrNoRoom81(s,c);}catch(e){errQuiet(e);}
  try{const I=reachInfo(s,c);if(I.r>=0.3||!I.d)return h;const keep=typeof dealerKeep80==='function'?dealerKeep80(s,c):I.d;
    return h+`<p class="small warn" style="margin-top:4px">${inC(c)} ваши ${waresW(s)} видят ${Math.max(1,Math.round(I.r*100))}% покупателей. При нынешних продажах страна держит около ${fmtN(keep)} ${plural(keep,'дилера','дилеров','дилеров')} (у вас ${fmtN(I.d)}): охват растёт вместе с продажами, а не наймом.${s.dpol==='low'?' При скидке дилерам 12% дилеры уходят к конкурентам — охват падает.':''}</p>`;}catch(e){errQuiet(e);return h||f0.apply(this,arguments);}};}
// «Салоны дилеров +25 %» — что это делает
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{if(tab==='market')document.querySelectorAll('#view button[data-act=dealerGrow]').forEach(b=>{if(b.dataset.g81)return;b.dataset.g81='1';b.insertAdjacentHTML('beforeend','<small class="cr80-in">больше машин на каждый салон, а не больше салонов</small>');b.style.whiteSpace='normal';});}catch(e){errQuiet(e);}return x;};}
