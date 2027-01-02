/* ===== 0.81 (ТЗ 81.1 и 81.1-У): карточка модели — основной вид, «Компоненты» первым раскрытием, «Деньги» ниже =====
   Слово автора 12 декабря (голосом): «Мне нужно просто видеть основное, как и раньше было: картинка модели, цена, прибыль, продажи.
   Потом при развороте… компоненты, из которых состоит модель… движущейся полосой — зелёный, жёлтый или красный… под каждым узлом,
   на сколько процентов его больше или меньше предпочитают наши покупатели, и цена — больше или меньше, чем у конкурента. И там же
   справа нужна кнопочка „Изменить“… Потом можно и другие финансовые части, но избегая повторений».
   • Основной вид раскрытой карточки — цена с «−/+» и три числа (продажи в месяц, маржа, прибыль модели). Таблицы «В месяц»,
     «Нетто модели» и пояснений в нём нет.
   • «Компоненты» — первая складка: над строками один раз «против <модель соперника>, <год>»; строка на каждый узел — полоса
     (длина — оценка узла покупателем в процентах от лучшего узла, который можно поставить в этом году; цвет — против того же
     узла соперника: зелёный лучше, жёлтый наравне, красный хуже), растёт при раскрытии; под ней «покупатели предпочитают на N %
     больше / меньше, чем у соперника» и «дороже / дешевле соперника на $X»; справа — «Изменить» (лист замены swapSheet83).
     Оценка — тот же счёт покупателя (classCompare), что во всей игре: машина с узлом соперника вместо своего.
   • «Деньги ▸» — вторая складка: таблица трёх цен (priceTri80), «Нетто модели» и «как посчитано» — без изменений по содержанию.
   • Раскрытие запоминается на партию и общее для всех карточек (ключи comp81, money81). Складка «Устройство» в «Подробнее»
     у таких карточек убрана — состав модели только в «Компонентах». */
const COMP81=new Map();let COMP81_T=-1;
function comp81Nm(md,k){const mo=isMoto(md);return mo?{e:'Мотор',g:'Передача',c:'Рама',w:'Шины',k:'Тормоз',b:'Седло'}[k]:{e:'Мотор',g:'Коробка',c:'Рама',w:k==='w'&&bodyTrk(md)?'Гусеницы':'Шины',k:'Тормоза',b:'Кузов'}[k];}
// оценка узла: доля от лучшего узла этого вида, который можно поставить сейчас (1 — лучший), и против узла соперника
function comp81Row(md,s,k,C){const t=mi(s);if(COMP81_T!==t){COMP81.clear();COMP81_T=t;}
  const key=[md.id,k,md[k],md.e,md.g,md.c,md.w,md.k,md.b,(md.eq||[]).join('.'),C.ref&&C.ref.name].join('|');if(COMP81.has(key))return COMP81.get(key);
  const mo=isMoto(md),x=parts(md)[k];let best=1,rv=null;
  try{const L=partsFor(k,s,mo,md).filter(z=>z&&z.id!==md[k]&&!!z.moto===mo&&!(typeof swapWhy==='function'&&swapWhy(s,{...md,status:'dev'},k,z.id,true)));
    for(const z of L.slice(0,60)){const G2=swapGain(s,md,k,z.id);if(G2&&G2.dS>best&&!G2.op)best=G2.dS;}}catch(e){errQuiet(e);}
  try{const rp=C.ref&&C.ref.md?parts(C.ref.md)[k]:null;if(rp&&x){if(rp.id===x.id)rv={p:0,dc:0,same:1,rp};else{const G2=swapGain(s,md,k,rp.id);if(G2)rv={p:1/Math.max(1e-6,G2.dS)-1,dc:partCost(x,s)-partCost(rp,s),rp};}}}catch(e){errQuiet(e);}
  const r={q:1/best,rv};COMP81.set(key,r);return r;}
function compHTML81(md,s){if(!md||(md.status!=='prod'&&md.status!=='sale')||s.mode==='racer')return '';const o=isOpen('comp81',false);let C=null;try{C=classCompare(md,s,s.country);}catch(e){errQuiet(e);return '';}
  const p=parts(md),K=PART_KEYS.filter(k=>p[k]),ref=C.ref||{},rn=ref.name?`${esc(ref.name)}${ref.y?', '+ref.y:''}`:'';
  let rows='',better=0,worse=0;
  if(o){rows=K.map(k=>{const x=p[k],R=comp81Row(md,s,k,C),rv=R.rv,q=Math.max(0.03,Math.min(1,R.q));
      const tone=!rv?'muted':rv.same||Math.abs(rv.p)<0.02?'warn':rv.p>0?'good':'bad';if(tone==='good')better++;if(tone==='bad')worse++;
      const pref=!rv?'<span class="muted">у соперника такого узла нет</span>':rv.same?'тот же узел, что у соперника':Math.abs(rv.p)<0.02?'покупатели ценят наравне с соперником':`покупатели предпочитают на <b class="${tone}">${Math.round(Math.abs(rv.p)*100)||1} %</b> ${rv.p>0?'больше':'меньше'}, чем у соперника`;
      const cost=!rv||rv.same?'':Math.abs(rv.dc)<0.5?'цена та же, что у соперника':`${rv.dc>0?'дороже':'дешевле'} соперника на <b>${money(Math.abs(Math.round(rv.dc)))}</b>`;
      const lock=md.status!=='prod'||k==='b',why=k==='b'&&md.status==='prod'?'кузов — новой моделью':'';
      return `<div class="crow81"><div class="crow81-h"><span><b>${comp81Nm(md,k)}</b> <span class="small muted">${esc(x.name)}${typeof upgL==='function'&&upgL(x.id)?' ★'+upgL(x.id):''}</span></span>${lock?(why?`<span class="small muted">${why}</span>`:''):`<button class="btn sm" data-act="swap83" data-id="${md.id}" data-k="${k}">Изменить</button>`}</div>
        <div class="crow81-b"><div class="cbar81"><i class="${tone}" style="width:${Math.round(q*100)}%"></i></div><span class="num small">${Math.round(q*100)} %</span></div>
        <p class="small">${pref}</p>${cost?`<p class="small muted">${cost}</p>`:''}</div>`;}).join('');}
  const sub=o?`против ${rn||'соперника'}`:`${rn?'против '+rn+' · ':''}узлы, полосы и «Изменить»`;
  const extra=o?`<p class="small muted" style="margin-top:6px">Полоса — оценка узла покупателем класса: 100 % — лучший узел, который можно поставить в ${s.y} году. Цвет — против того же узла соперника: зелёный лучше, жёлтый наравне, красный хуже.${md.status==='prod'?' Шины и тормоза меняют на ходу; мотор, раму и коробку — с остановкой линии.':''}${md.halt>0?' <b>Сейчас идёт переналадка: другие узлы можно добавить в ту же остановку.</b>':''}</p>
    <p class="small muted" style="margin-top:4px">На линии ${isMoto(md)?'мотоцикл':'машина'} занимает ${placesTxt(placesOf(md,s))} ${placesWord(placesOf(md,s))} (простая машина — 1).</p>${md.legend&&LEGEND_BY[md.legend]?`<p class="small good" style="margin-top:4px">★ Легенда марки: ${esc(legendFxText(LEGEND_BY[md.legend]))}</p>`:''}`:'';
  return `<div class="comp81">${fold('comp81','Компоненты',o?`<p class="small" style="margin-top:2px">Против <b>${rn||'соперника'}</b></p>${rows}${extra}`:'',false,sub)}</div>`;}
// «Деньги ▸»: таблица трёх цен, нетто модели и как посчитано — отдельной складкой под «Компонентами»
const PRICE_TRI81=priceTri80;priceTri80=function(){return '';};
const ORIG_PL83=priceLine;/* 83.49: полный текст «как посчитано» */
{const f0=priceLine;priceLine=function(md,s){const h=f0.apply(this,arguments);if(!h)return h;try{const m=/^\s*(<div class="pfc">[\s\S]*?<\/div><\/div>)([\s\S]*)$/.exec(h);if(!m)return h;
    const o=isOpen('money81',false),money_=o?PRICE_TRI81(md,s)+m[2].replace('<details class="how">','<details class="how" open>'):'';
    return m[1]+compHTML81(md,s)+`<div class="money81">${fold('money81','Деньги',money_,false,'в месяц по трём ценам, нетто модели, как посчитано')}</div>`;}catch(e){errQuiet(e);return h;}};}
// «Устройство» в «Подробнее» — только там, где «Компонентов» нет (модель в разработке, завод по плану)
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{if(tab==='models'){document.querySelectorAll('#view .mcard').forEach(c=>{if(!c.querySelector('.comp81'))return;
    c.querySelectorAll('.fold-h[data-act=fold]').forEach(b=>{if(!/^m\d+sp$/.test(b.dataset.k||''))return;const nx=b.nextElementSibling;if(nx&&nx.classList.contains('fold-b'))nx.remove();b.remove();});});}}catch(e){errQuiet(e);}return x;};}
