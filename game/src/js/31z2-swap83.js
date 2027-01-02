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
function swapLoss83(s,md,k){const w=md.status==='prod'?swapWk(md,k):0;if(!w)return {w:0,n:0,m:0};const per=Math.max(0,md.lastMade||md.vol||0),n=Math.round(per*w/4.33);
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
    return `<div class="row small" style="margin-top:6px;gap:8px;align-items:center"><span style="flex:1"><span class="muted">${nm}:</span> ${esc(x.name)}${upgL(x.id)?' ★'+upgL(x.id):''} · ${money(Math.round(partCost(x,s)))}<br>${swapCmp83(md,s,k,x)}</span>${lock?'<span class="muted">только новой моделью</span>':`<button class="btn sm" data-act="swap83" data-id="${md.id}" data-k="${k}">Заменить</button>`}</div>`;}).join('')}
    ${md.status==='prod'?`<p class="small muted" style="margin-top:6px">Шины и тормоза меняют на ходу, с очередной машины. Мотор, раму и коробку — с остановкой линии на недели. Кузов — это новая модель.${md.halt>0?' <b>Сейчас идёт переналадка: другие узлы можно добавить в ту же остановку.</b>':''}</p>`:''}</div>`;}
// лист замены — общий для всех узлов: swapSheet83 в 77e-refit89.js (0.89, 89.8)
