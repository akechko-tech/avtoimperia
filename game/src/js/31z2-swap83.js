/* ================= 0.80, блок 6 (ТЗ 8.3): «ЗАМЕНИТЬ» В СТРОКЕ УЗЛА =================
   Слово автора: «Модель-то хорошая, но двигатель или шины хотелось бы заменить. И из-за этого создавать новую модель неправильно».
   Как было в истории: мелкие узлы (шины, тормоза) меняли на ходу, с очередного номера шасси, конвейер не вставал; мотор, коробку и
   раму — при смене модельного года, завод стоял недели; кузов (штампы) держали годами, и смена кузова — по сути новая модель
   (Форд: «Модель T» → «Модель A», 1927, заводы стояли около полугода).
   Сделано: в карточке модели, в «Устройстве», — строка на каждый узел с кнопкой «Заменить». Лист замены показывает все узлы этого
   вида, которые можно поставить сейчас: как оценит покупатель, себестоимость, цена переналадки, простой и потеря выпуска (машин и
   денег). Шины и тормоза — без простоя; мотор и рама — 4 недели, коробка — 2 (правила и цена — 16c2-swap80.js, ТЗ 8.27).
   Кузов у модели в выпуске не меняется — только новой моделью (в КБ — свободно). */
{const w0=swapWhy;swapWhy=function(s,md,k,id,free){if(md&&md.status==='prod'&&k==='b'&&md.b!==id)return 'кузов у модели в выпуске не меняют — это новая модель';return w0.apply(this,arguments);};}
function swapLoss83(s,md,k){const w=md.status==='prod'?swapWeeks(k):0;if(!w)return {w:0,n:0,m:0};const per=Math.max(0,md.lastMade||md.vol||0),n=Math.round(per*w/4.33);
  let u=0;try{u=Math.max(0,(md.price||0)-unitCost(md,s));}catch(e){errQuiet(e);}return {w,n,m:Math.round(n*u)};}
function swapList83(s,md,k){const mo=isMoto(md);let L=[];try{L=partsFor(k,s,mo,md).filter(x=>x&&x.id!==md[k]&&!!x.moto===mo&&!swapWhy(s,md,k,x.id,true));}catch(e){errQuiet(e);return [];}
  return L.map(x=>({x,G:swapGain(s,md,k,x.id),c:md.status==='prod'?swapCost(s,md,k,x.id):0})).filter(o=>o.G).sort((a,b)=>b.G.dS-a.G.dS||a.G.dC-b.G.dC);}
function swapCmp83(md,s,k,x){try{const C=classCompare(md,s,s.country),rp=C.ref&&C.ref.md?parts(C.ref.md)[k]:null;if(!rp)return '';const F=(typeof FN80_F!=='undefined'&&FN80_F[k])||[],m=F[0];
    let q=0;if(m&&x[m[0]]!=null&&rp[m[0]]){q=(x[m[0]]-rp[m[0]])/Math.abs(rp[m[0]])*m[2];}else if(x.q!=null&&rp.q){q=(x.q-rp.q)/rp.q;}
    const c0=partCost(rp,s),c1=partCost(x,s),dc=c0>0?(c1-c0)/c0:0;
    return `<span class="small ${q>0.03?'good':q<-0.03?'bad':'muted'}" style="white-space:nowrap">${Math.abs(q)<=0.03?'как у соперника':q>0?'лучше':'хуже'}</span> · <span class="small muted" style="white-space:nowrap">${Math.abs(dc)<0.03?'цена та же':dc>0?'дороже на '+Math.round(dc*100)+' %':'дешевле на '+Math.round(-dc*100)+' %'}</span>`;}catch(e){errQuiet(e);return '';}}
function swapRowsHTML83(md,s){if(!md||(md.status!=='prod'&&md.status!=='dev')||s.mode==='racer')return '';const p=parts(md),mo=isMoto(md);
  return `<div class="swap83" style="margin-top:8px">${PART_KEYS.map(k=>{const x=p[k];if(!x)return '';const nm=mo?{e:'Мотор',g:'Передача',c:'Рама',w:'Шины',k:'Тормоз',b:'Седло'}[k]:{e:'Мотор',g:'Коробка',c:'Рама',w:k==='w'&&bodyTrk(md)?'Гусеницы':'Шины',k:'Тормоза',b:'Кузов'}[k];
    const lock=md.status==='prod'&&k==='b';
    return `<div class="row small" style="margin-top:6px;gap:8px;align-items:center"><span style="flex:1"><span class="muted">${nm}:</span> ${esc(x.name)}${upgL(x.id)?' ★'+upgL(x.id):''} · ${money(Math.round(partCost(x,s)))}<br>${swapCmp83(md,s,k,x)}</span>${lock?'<span class="muted">только новой моделью</span>':`<button class="btn sm" data-act="swap83" data-id="${md.id}" data-k="${k}"${md.halt>0?' disabled':''}>Заменить</button>`}</div>`;}).join('')}
    ${md.status==='prod'?`<p class="small muted" style="margin-top:6px">Шины и тормоза меняют на ходу, с очередной машины. Мотор, раму и коробку — с остановкой линии на недели. Кузов — это новая модель.${md.halt>0?' <b>Сейчас идёт переналадка.</b>':''}</p>`:''}</div>`;}
function swapSheet83(s,md,k){const mo=isMoto(md),cur=parts(md)[k],L=swapList83(s,md,k),Ls=swapLoss83(s,md,k),wd=swapWord(k,mo);
  const pc=G2=>{const p=(G2.dS-1)*100;return Math.abs(p)<0.05?'<span class="muted">как сейчас</span>':`<b class="${p>0?'good':'bad'}">${p>0?'+':'−'}${Math.abs(p).toFixed(1).replace('.',',')} %</b>`;};
  const dc=G2=>Math.abs(G2.dC)<0.5?'та же':`${G2.dC>0?'+':'−'}${money(Math.abs(Math.round(G2.dC)))}`;
  const head=md.status==='prod'?(Ls.w?`Переналадка: выпуск встанет на <b>${Ls.w} ${plural(Ls.w,'неделю','недели','недель')}</b> — это около <b>${fmtD(Ls.n)}</b> ${mo?plural(Ls.n,'мотоцикла','мотоциклов','мотоциклов'):plural(Ls.n,'машины','машин','машин')}${Ls.m>0?` и ${money(Ls.m)} прибыли`:''}. Машины на складе остаются с прежним узлом.`:'Меняется на ходу, с очередной машины: выпуск не встаёт. Платите только за оснастку.'):'Модель ещё в КБ — узел меняется без денег и простоя.';
  openSheet(`<div class="row"><h2>${capF(wd)}: замена</h2><button class="btn sm" data-act="close">✕</button></div>
    <p class="small" style="margin-top:6px">«${esc(md.name)}» — сейчас ${esc(cur?cur.name.replace(/\.$/,''):'—')}. ${head}</p>
    ${L.length?`<div style="margin-top:10px">${L.slice(0,10).map(o=>`<div class="card" style="margin-top:6px;padding:8px 10px"><div class="row"><b>${esc(o.x.name)}${upgL(o.x.id)?' ★'+upgL(o.x.id):''}${o.x.own?' 🧪':''}</b><span class="small" style="white-space:nowrap">${pc(o.G)}</span></div>
      <p class="small muted" style="margin-top:2px">оценка покупателя ${pc(o.G)} · себестоимость ${dc(o.G)}${o.G.op?' · <span class="bad">рама этот мотор не держит</span>':''}</p>
      <button class="btn sm${o.G.dS>1.005?' primary':''}" style="margin-top:6px" data-act="swap83do" data-id="${md.id}" data-k="${k}" data-x="${o.x.id}" ${md.status==='prod'&&noPay(s,o.c)?'disabled':''} ${md.status==='prod'?crAttr(s,o.c):''}>Поставить${o.c?` · ${money(o.c)}`:''}${Ls.w?`, ${Ls.w} нед. простоя`:''}</button></div>`).join('')}</div>`
      :`<p class="small muted" style="margin-top:10px">Другого узла этого вида, который подойдёт «${esc(md.name)}», сейчас нет. Новый — разработкой в КБ («Свой узел для этой модели»).</p>`}`);}
