/* ================= 0.88 · 88.5: ЦЕНА МОДЕЛИ — ПРЯМО В КРАТКОЙ КАРТОЧКЕ =================
   Слово автора (31 декабря): «Хочу иметь возможность сразу поменять цену в первом экране моделей».
   «−» и «+» — шаг 5 % (ACT.price); нажатие на само число — точный ввод с прогнозом спроса, маржи и прибыли.
   Строка стоит в шапке карточки вне кнопки сворачивания (63u-mcard83.js, mcard83). При плановой экономике строки нет: цену назначает государство. */
function priceHint88(md,s){const E=eqPrice(md,s);return E?`как у соперников ≈ ${money(Math.round(E.P/10)*10)}`:`типичная ≈ ${money(refPrice(md,s))}`;}
function priceRow88(md,s){return `<div class="pr88"><span>Цена${s?`<small>${priceHint88(md,s)}</small>`:''}</span><span class="st88"><button data-act="price" data-id="${md.id}" data-d="-1" aria-label="Снизить цену">−</button><button class="v88" data-act="price88" data-id="${md.id}" aria-label="Ввести цену">${money(md.price)}</button><button data-act="price" data-id="${md.id}" data-d="1" aria-label="Поднять цену">+</button></span></div>`;}
// прогноз на месяц при цене p: спрос, маржа с машины, прибыль модели — те же числа, что в карточке
function priceFc88(md,s,p){const f=priceFc(md,s,p),N=md.status==='prod'?modelNet(md,s,f):null;return {want:f.want!=null?f.want:f.d,d:f.d,m:f.m,net:N?N.net:null};}
function priceFcHTML88(md,s,p){const lo=priceFloor(md,s);if(!(p>0))return '<p class="small muted">Введите цену в долларах.</p>';
  if(p<lo)return `<p class="small warn">Ниже ${money(lo)} — уже раздача машин. Это половина себестоимости, дешевле продавать нельзя.</p>`;
  const F=priceFc88(md,s,p),O=priceFc88(md,s,md.price),mn=v=>(v<0?'−':'')+money(Math.abs(Math.round(v))),row=(a,x,y,f,c)=>`<tr><td>${a}</td><td class="n muted">${f(y)}</td><td class="n ${c||''}">${f(x)}</td></tr>`;
  return `<table class="pl"><tr><th>В месяц · прогноз</th><th class="n">сейчас</th><th class="n">станет</th></tr>${row('Спрос',F.want,O.want,fmtD)}${row('Маржа с машины',F.m,O.m,mn,F.m<0?'bad':'good')}${F.net!=null?row('Прибыль модели',F.net,O.net,mn,F.net<0?'bad':'good'):''}</table>`;}
function priceSheet88(md){const s=G;openSheet(`<div class="row"><h2>Цена «${esc(md.name)}»</h2>${X}</div>
    <label class="label" for="pr88in" style="display:block;margin-top:12px">Новая цена, $</label>
    <input type="text" inputmode="numeric" pattern="[0-9 ]*" id="pr88in" maxlength="11" value="${Math.round(md.price)}" autocomplete="off" style="margin-top:6px;font-size:20px">
    <p class="small muted" style="margin-top:6px">${priceHint88(md,s)}</p><div id="pr88fc" style="margin-top:10px">${priceFcHTML88(md,s,Math.round(md.price))}</div>
    <button class="btn primary block" style="margin-top:14px" data-act="price88ok" data-id="${md.id}">Поставить цену</button>`);
  const i=document.getElementById('pr88in');if(!i)return;let t=0;i.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{const b=document.getElementById('pr88fc');if(b&&G===s)b.innerHTML=priceFcHTML88(md,s,priceIn88());},180);});try{i.focus();i.select();}catch(e){errQuiet(e);}}
function priceIn88(){const i=document.getElementById('pr88in');return i?+String(i.value).replace(/\D/g,''):0;}
Object.assign(ACT,{price88:d=>{const md=G&&G.models.find(m=>m.id===+d.id);if(!md)return;if(typeof planOn==='function'&&planOn(G)){toast('Цену назначает государство — вместе с планом года');return;}priceSheet88(md);},
  price88ok:d=>{const s=G,md=s&&s.models.find(m=>m.id===+d.id),p=priceIn88();if(!md)return;const lo=priceFloor(md,s);if(!(p>0)){toast('Введите цену');return;}if(p<lo){toast(`Ниже ${money(lo)} продавать нельзя: это половина себестоимости`);return;}
    if(md.pPrevM!==mi(s)){md.pPrev=md.price;md.pPrevM=mi(s);}md.price=Math.min(p,Math.max(1e4,Math.round(refPrice(md,s)*50)));closeSheet();save();rerender();}});
