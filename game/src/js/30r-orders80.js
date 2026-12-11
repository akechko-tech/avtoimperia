/* ================= 0.80, блок 6 (ТЗ 6.2): ЗАКАЗЫ — НА ВИДУ И В УПРАВЛЕНИИ =================
   Слово автора: «Мне не были прозрачны заказы… хотел бы, чтобы мне предлагали ими управлять».
   Было: «продано 962 тыс., по заказам 877» — одна строка; карточка «Заказы» — свёрнутой в «Моделях», без кнопок.
   Стало: карточка «Заказы» на «Заводе» (сразу под «Делами»): заказчик, модель, сколько, по какой цене, до какого месяца, сколько сдано.
   Кнопки: у нового заказа — «Принять» и «Отказать» (без неустойки); у принятого — «Поднять цену» (один раз: заказчик соглашается
   с вероятностью по репутации и машине), «Вперёд дилеров» (весь остаток — из первых же машин, сверх обычного графика),
   «Отказать» (неустойка — 10 % остатка, репутация −3). Помощник говорит о новом заказе и о том, что кончается и не успевается.
   Не тронуто: заказ и раньше брал машины со склада раньше дилеров — «Вперёд дилеров» теперь сдаёт весь остаток сразу. */
function ordNew80(s,o){return !o.ok80&&mi(s)-(o.start!=null?o.start:mi(s))<=1;}
function ordRisk80(s,o){const md=(s.models||[]).find(m=>m.id===o.md),left=o.due-mi(s);if(!md||left>2||o.left<=0)return false;return o.left>(md.stock||0)+(md.lastMade||0)*Math.max(0,left-1)*0.5;}
function ordWho80(o){return String(o.who||'Заказчик');}
function ordersCard80(s){const L=(s.orders||[]).filter(o=>o.left>0);if(!L.length||s.mode==='racer'||s.plan80)return '';const pl=!!s.plan80;
  return `<section class="card" id="fc-orders80"><div class="row"><span class="label">📜 Заказы</span><span class="small muted">${L.length} · сдано в прошлом месяце ${fmtN((s.last&&(s.last.ordN||0)+(s.last.mordN||0))||0)}</span></div>
    ${L.map((o,i)=>{const md=(s.models||[]).find(m=>m.id===o.md),done=o.n-o.left,nw=ordNew80(s,o),risk=ordRisk80(s,o),k=s.orders.indexOf(o),due=o.due;
      return `<div class="plan-row" style="margin-top:8px"><div class="row"><div><h3>${nw?'<span class="pill warn">новый</span> ':''}${esc(ordWho80(o))}</h3><p class="small muted">«${esc(md?md.name:'?')}» · ${fmtN(o.n)} шт. по ${money(o.price)} · до ${MONTHS[(due%12+12)%12].toLowerCase()} ${1895+Math.floor(due/12)}${o.rush80?' · <b>вперёд дилеров</b>':''}</p></div><span class="num">${fmtN(done)}/${fmtN(o.n)}</span></div>
        <div class="bar" style="margin-top:6px"><i style="width:${done/o.n*100}%;background:var(${risk?'--warn':'--good'})"></i></div>
        ${risk?`<p class="small warn" style="margin-top:4px">Не успевается: осталось ${fmtN(o.left)} шт. за ${Math.max(0,due-mi(s))} мес. Неустойка — 15 % остатка.</p>`:''}
        ${pl?'':`<div class="btns" style="margin-top:6px">${nw?`<button class="btn sm primary" data-act="ord80" data-k="${k}" data-v="ok">Принять</button><button class="btn sm" data-act="ord80" data-k="${k}" data-v="no">Отказать</button>`
          :`${o.ask80?'':`<button class="btn sm" data-act="ord80" data-k="${k}" data-v="up">Поднять цену +8 %</button>`}<button class="btn sm${risk&&!o.rush80?' primary':''}" data-act="ord80" data-k="${k}" data-v="rush">${o.rush80?'✓ Вперёд дилеров':'Вперёд дилеров'}</button><button class="btn sm" data-act="ord80" data-k="${k}" data-v="drop">Отказать · −${money(Math.round(o.left*o.price*0.1))}</button>`}</div>`}</div>`;}).join('')}
    <p class="small muted" style="margin-top:8px">Машины для заказов завод делает сверх плана и отдаёт раньше дилеров. Не успеете к сроку — неустойка и удар по репутации.</p></section>`;}
function ordDo80(s,k,v){const o=(s.orders||[])[k];if(!o)return '';const who=ordWho80(o);
  if(v==='ok'){o.ok80=1;return `Заказ принят: ${who}.`;}
  if(v==='no'){s.orders.splice(k,1);s.rep=clamp(s.rep-1,0,100);return `Вы отказались от заказа: ${who}.`;}
  if(v==='drop'){const f=Math.round(o.left*o.price*0.1);s.cash-=f;s.rep=clamp(s.rep-3,0,100);s.orders.splice(k,1);return `Заказ расторгнут: ${who}. Неустойка ${money(f)}, репутация −3.`;}
  if(v==='rush'){o.rush80=o.rush80?0:1;o.ok80=1;return o.rush80?`«${who}»: весь остаток — из первых машин, вперёд дилеров.`:`«${who}»: сдаём по графику.`;}
  if(v==='up'&&!o.ask80){o.ask80=1;o.ok80=1;const md=(s.models||[]).find(m=>m.id===o.md);let S=1;try{S=md?classScore(md,s):1;}catch(e){errQuiet(e);}const p=clamp(0.3+((s.rep||0)-50)/200+(S-1)*0.5,0.1,0.8);
    if(Math.random()<p){o.price=Math.round(o.price*1.08/10)*10;return `${who} согласился: новая цена ${money(o.price)} за машину.`;}return `${who} цену поднять отказался — заказ остаётся по ${money(o.price)}.`;}
  return '';}
// «Вперёд дилеров»: на месяц хода срок заказа «сжимается» — завод делает и сдаёт весь остаток из первых машин
{const f0=step;step=function(){const s=G,R=[];try{if(s&&!arguments.length)(s.orders||[]).forEach(o=>{if(o.rush80&&o.due-mi(s)>2){R.push([o,o.due]);o.due=mi(s)+2;}});}catch(e){errQuiet(e);}
  try{return f0.apply(this,arguments);}finally{R.forEach(([o,d])=>{o.due=d;});}};}
// помощник
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over&&!s.plan80){(s.orders||[]).forEach((o,k)=>{if(o.left<=0)return;
      if(ordNew80(s,o))T.push({p:58,icon:'📜',text:`Новый заказ: ${ordWho80(o)} — ${fmtN(o.n)} шт. по ${money(o.price)}, срок ${Math.max(0,o.due-mi(s))} мес.`,btn:'К заказу',tab:'plant',run:()=>{tab='plant';return 'fc-orders80';}});
      else if(ordRisk80(s,o)&&!o.rush80)T.push({p:72,icon:'⏳',text:`Заказ не успевается: ${ordWho80(o)} — осталось ${fmtN(o.left)} шт. за ${Math.max(0,o.due-mi(s))} мес.`,btn:'Вперёд дилеров',tab:'plant',run:()=>{o.rush80=1;o.ok80=1;return 'fc-orders80';}});});T.sort((a,b)=>b.p-a.p);}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
// карточка — на «Завод», сразу под «Делами»; в «Моделях» её больше нет
{const f0=vPlant;vPlant=function(){let h=f0.apply(this,arguments);try{const c=ordersCard80(G);if(c){const i=h.indexOf('<section class="card advisor"');if(i>=0){const e=h.indexOf('</section>',i)+10;h=h.slice(0,e)+c+h.slice(e);}else h=c+h;}}catch(e){errQuiet(e);}return h;};}
{const f0=ordersCard;ordersCard=function(s){return '';};}
