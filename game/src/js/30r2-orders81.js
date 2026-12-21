/* ===== 0.81 · экономика (ТЗ 81.12): ЗАКАЗЫ И ТЕНДЕРЫ =====
   Слово автора («Вольво», 1928–1931): «При выборе цены я не понимаю, какой процент шанса и выиграл я конкурс или нет… Странно, что в
   уже твёрдом заказе можно поднять цену на 8 %… А в списке заказов — очерёдность… Подраздел хочется сворачивать… Я могу не успеть по
   заказу, хотя у завода есть простаивающая мощность».
   1. Тендер: у каждой цены — шанс в процентах и из чего он (машина против соперников, цена против предела, репутация, «свой» завод
      страны); третья цена — «дёшево» (на 20 % ниже предела); итог — заметкой: выиграли или кто выиграл и по какой цене.
   2. Выставка — 18z2-shows81.js (одно число, подписано сразу) и строка-итог над текстом заметки.
   3. Список заказов: без «Поднять цену +8 %» (цена твёрдая); очередь — стрелки ▲▼ (первым сдаётся верхний; помощник ставит первым
      заказ с большей неустойкой); «Вперёд дилеров»; «Поднять цены дилерам на 5 %, чтобы успеть» — с расчётом, сколько машин освободится.
   4. Свободные места — в заказы первыми (11p2-plan81.js, ordAhead81); «не успевается» — только с причиной и числами.
   5. Подраздел «Заказы» сворачивается; в свёрнутой строке — «3 заказа · ближайший срок июнь 1931 · под угрозой 1». */
const TENDER_HOME81=0.1;   // «свой» завод страны — поддержка местного (оценка; в 0.80 у ведомства своей страны поддержки не было)
function tenderP81(s,o,bid){const md=s.models.find(m=>m.id===o.md);if(!md)return {p:0,parts:[]};const S=classScore(md,s),home=!o.abroad81;
  const parts=[['машина против соперников '+Math.round(S*100)+' %',0.8*(S-1)],['цена '+(bid<o.lim?'ниже предела на '+Math.round((1-bid/o.lim)*100)+' %':'по пределу'),2.2*(1-bid/o.lim)],['репутация '+Math.round(s.rep),(s.rep-50)/250]];
  if(home)parts.push(['свой завод страны',TENDER_HOME81]);const p=clamp(0.35+parts.reduce((a,x)=>a+x[1],0),0.05,0.95);return {p,parts};}
{const f0=pushEvent;pushEvent=function(ev){try{const s=G,o=s&&s.tenderNow;if(o&&ev&&ev.kicker==='Деловой заказ'&&Array.isArray(ev.choices)&&!o.p81){o.p81=1;
      if(!o.bids.includes(Math.round(o.lim*0.8/10)*10))o.bids=[Math.round(o.lim*0.8/10)*10,o.bids[0],o.bids[1]];const cost=(()=>{try{return unitCost(s.models.find(m=>m.id===o.md),s);}catch(e){return 0;}})();
      ev.choices=o.bids.map((b,i)=>{const P=tenderP81(s,o,b);return [`${money(b)} — шанс ${Math.round(P.p*100)} %${cost>0?` · с машины ${b>=cost?'+':'−'}${money(Math.abs(Math.round(b-cost)))}`:''}`,'tbid81:'+i];}).concat([['Не участвовать','tskip']]);
      const P=tenderP81(s,o,o.bids[1]);ev.text=String(ev.text||'')+`\nШанс выиграть — из чего он (при цене ${money(o.bids[1])}): основа 35 %${P.parts.map(([l,v])=>`, ${l} ${v>=0?'+':'−'}${Math.round(Math.abs(v)*100)} п.`).join('')}. Итог — заметкой в этом же месяце.`;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// итог тендера: тот же шанс, что на кнопке; проиграли — кто выиграл и по какой цене
tenderResolve=function(s,key){const o=s.tenderNow;s.tenderNow=null;if(!o||key==='tskip'){if(o)addLog(`Вы не стали участвовать в заказе: ${o.who}.`);return;}
  const md=s.models.find(m=>m.id===o.md);if(!md)return;const i=/^tbid81:/.test(key)?+key.split(':')[1]:key==='tbid0'?(o.bids.length>2?1:0):(o.bids.length>2?2:1),bid=o.bids[i]||o.bids[0],P=tenderP81(s,o,bid);
  if(Math.random()<P.p){s.orders.push({id:mi(s)+'-'+o.k,md:md.id,n:o.n,left:o.n,price:bid,due:mi(s)+o.mo,who:o.who,start:mi(s),ok80:1,pen81:0.15});
    pushEvent({kicker:'Итог торгов',own:1,noArt:1,title:`Заказ выигран: ${o.who}`,deck:`${fmtN(o.n)} · «${md.name}» · по ${money(bid)} · всего ${money(o.n*bid)}`,text:`${o.who} выбрал ваше предложение: ${fmtN(o.n)} «${md.name}» по ${money(bid)}, поставка за ${o.mo} мес. Шанс был ${Math.round(P.p*100)} %.`});pendingToasts.push('📜 Заказ ваш: '+o.who);return;}
  const mo=isMoto(md),L=mo?compList(s.country,'moto').filter(cp=>compAlive(cp,s)&&!ownComp(cp,s)).sort((a,b)=>compVol(b,s)-compVol(a,s)):topRivals(s.country,o.k==='taxi'?'people':'truck',s,1),w=L.length?compName(L[0],s):'другой завод',wp=Math.round(bid*(0.9+Math.random()*0.08)/10)*10;
  pushEvent({kicker:'Итог торгов',own:1,noArt:1,sad:1,title:`Заказ ушёл к «${w}»`,deck:`${o.who} · ${fmtN(o.n)} шт. · их цена ${money(wp)} против вашей ${money(bid)}`,text:`${o.who} выбрал предложение «${w}»: ${money(wp)} за машину против ваших ${money(bid)}. Шанс был ${Math.round(P.p*100)} %: дешевле цена или лучше машина — и он выше.`});};
{const r0=resolve;resolve=function(key){if(typeof key==='string'&&/^tbid81:/.test(key)){const s=G;tenderResolve(s,key);s.pending.shift();save();render();return;}return r0.apply(this,arguments);};}
/* ---------- заказы: очередь, без «+8 %», причина, сворачивание ---------- */
function ordWhy81(s,o){const md=(s.models||[]).find(m=>m.id===o.md);if(!md)return '';const B=(s.last&&s.last.bneck)||{},mo=Math.max(1,o.due-mi(s)),need=Math.ceil(o.left/mo),cx=complexity(md)*(isMoto(md)?motoCxK(s):1),
    cap=capEff(s),used=(s.last&&s.last.capUsed)||0,free=Math.max(0,Math.floor((cap-used)/Math.max(0.05,cx)));
  if(B.cap<0.97||free<need)return `не хватает мест: нужно ${fmtN(need)} в месяц, свободно ${fmtN(free)} — добавьте смену или цех`;
  if(B.lab<0.97)return 'не хватает рабочих — наймите людей';if(s.last&&s.last.cashCut)return 'не хватает денег на детали';return '';}
function ordDlrUp81(s,o){const md=(s.models||[]).find(m=>m.id===o.md);if(!md)return {n:0};const fc=md.fc||0;return {n:Math.max(0,Math.round(fc*0.05*1.5)),md};}
ordersCard80=function(s){const L=(s.orders||[]).filter(o=>o.left>0);if(!L.length||s.mode==='racer'||s.plan80)return '';
  const risk=L.filter(o=>ordRisk80(s,o)),near=L.reduce((a,o)=>Math.min(a,o.due),1e9),dd=t=>`${MONTHS[(t%12+12)%12].toLowerCase()} ${1895+Math.floor(t/12)}`;
  const sub=`${L.length} ${plural(L.length,'заказ','заказа','заказов')} · ближайший срок ${dd(near)}${risk.length?` · под угрозой ${risk.length}`:''}`;
  const rows=L.map((o,i)=>{const md=(s.models||[]).find(m=>m.id===o.md),done=o.n-o.left,nw=ordNew80(s,o),rk=ordRisk80(s,o),k=s.orders.indexOf(o),why=rk?ordWhy81(s,o):'',D=ordDlrUp81(s,o),pen=Math.round(o.left*o.price*(o.pen81!=null?o.pen81:0.15));
    return `<div class="plan-row" style="margin-top:8px"><div class="row"><div><h3>${nw?'<span class="pill warn">новый</span> ':''}${i+1}. ${esc(ordWho80(o))}</h3><p class="small muted">«${esc(md?md.name:'?')}» · ${fmtN(o.n)} шт. по ${money(o.price)} · всего ${money(o.n*o.price)} · до ${dd(o.due)}${o.rush80?' · <b>вперёд дилеров</b>':''}${o.firm81?' · твёрдый заказ выставки':''}</p></div><span class="num">${fmtN(done)}/${fmtN(o.n)}</span></div>
      <div class="bar" style="margin-top:6px"><i style="width:${done/o.n*100}%;background:var(${rk?'--warn':'--good'})"></i></div>
      ${rk?`<p class="small warn" style="margin-top:4px">Не успевается: осталось ${fmtN(o.left)} шт. за ${Math.max(0,o.due-mi(s))} мес.${why?` — ${esc(why)}`:''}. Неустойка — ${money(pen)}.</p>`:''}
      <div class="btns" style="margin-top:6px">${nw?`<button class="btn sm primary" data-act="ord80" data-k="${k}" data-v="ok">Принять</button><button class="btn sm" data-act="ord80" data-k="${k}" data-v="no">Отказать</button>`
        :`<button class="btn sm" data-act="ord81" data-k="${k}" data-v="up" ${i===0?'disabled':''} aria-label="Выше в очереди">▲</button><button class="btn sm" data-act="ord81" data-k="${k}" data-v="down" ${i===L.length-1?'disabled':''} aria-label="Ниже в очереди">▼</button><button class="btn sm${rk&&!o.rush80?' primary':''}" data-act="ord80" data-k="${k}" data-v="rush">${o.rush80?'✓ Вперёд дилеров':'Вперёд дилеров'}</button>${D.n>0&&rk?`<button class="btn sm" data-act="ord81" data-k="${k}" data-v="dlr">Цены дилерам +5 % · освободится ≈${fmtN(D.n)} в мес.</button>`:''}<button class="btn sm" data-act="ord80" data-k="${k}" data-v="drop">Отказать · −${money(Math.round(o.left*o.price*0.1))}</button>`}</div></div>`;}).join('');
  const inner=`${rows}<p class="small muted" style="margin-top:8px">Цена в заказе твёрдая. Сдаётся по очереди — первым верхний; свободные места завода идут в заказы первыми, до дилеров. Не успеете к сроку — неустойка и удар по репутации.</p>`;
  return `<section class="card" id="fc-orders80">${typeof fold==='function'?fold('orders81','📜 Заказы',inner,risk.length>0||L.length<=3||L.some(o=>ordNew80(s,o)),sub):`<span class="label">📜 Заказы</span>`+inner}</section>`;};
function ordDo81(s,k,v){const O=s.orders||[],o=O[k];if(!o)return '';const live=O.map((x,i)=>[x,i]).filter(([x])=>x.left>0),pos=live.findIndex(([x])=>x===o);
  if(v==='up'&&pos>0){const j=live[pos-1][1];[O[k],O[j]]=[O[j],O[k]];return `«${ordWho80(o)}» — выше в очереди.`;}
  if(v==='down'&&pos>=0&&pos<live.length-1){const j=live[pos+1][1];[O[k],O[j]]=[O[j],O[k]];return `«${ordWho80(o)}» — ниже в очереди.`;}
  if(v==='dlr'){const D=ordDlrUp81(s,o);if(!D.md)return '';D.md.price=Math.round(D.md.price*1.05/10)*10;return `Цена «${D.md.name}» у дилеров +5 % — ${money(D.md.price)}: освободится около ${fmtN(D.n)} ${word82(D.n,'машин','g')} в месяц для заказа.`;}
  return '';}
// «Поднять цену +8 %» у принятого заказа больше нет
{const f0=ordDo80;ordDo80=function(s,k,v){if(v==='up')return 'Цена в заказе твёрдая.';return f0.apply(this,arguments);};}
// итог выставки — строкой над текстом заметки (81.12 п. 2)
{const f0=pushEvent;pushEvent=function(ev){try{const s=G;if(typeof SHOW81!=='undefined'&&SHOW81&&ev&&ev.kicker==='Выставка'&&typeof ev.text==='string'){if(typeof showFix81==='function')showFix81(s);const O=(s.orders||[]).find(o=>o.id==='show-'+SHOW81.sh.id);
      if(O){const md=s.models.find(m=>m.id===O.md);ev.text=`Заказы: «${md?md.name:''}» · ${fmtN(O.n)} шт. · ${money(O.price)} · всего ${money(O.n*O.price)} · поставка до ${MONTHS[(O.due%12+12)%12].toLowerCase()} ${1895+Math.floor(O.due/12)}.\n`+ev.text;}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
