/* ===== 0.83 (ТЗ 83.11): РАЗДЕЛ — НЕ ДЛИННЕЕ ТРЁХ ЭКРАНОВ =====
   Проверка в браузере: «Модели», «Гонки» и «Империя» открывались длиной 9–20 экранов телефона — раскрыто было всё сразу.
   Теперь раскрыто то, где есть дело в этом месяце; остальное — строка с итогом. Раскрытое игроком запоминается (G.ui.f, как и раньше).
   1. Умолчания подразделов — fold83Def: длинные справочные карточки свёрнуты; карточка с ждущим ответом раскрывается сама.
   2. Под свёрнутым заголовком — строка с итогом (sum83).
   3. «Гонки года»: три ближайшие гонки, на которые есть машина; остальное — «Весь календарь». Модели: пять карточек, остальное — «Ещё N моделей».
   4. Ссылка из совета или меню раскрывает то, куда ведёт (subGo, subReveal). */
try{delete SUB_OPEN.trophy;Object.assign(FOLD60,{legend:1,trophy:1});}catch(e){errQuiet(e);}
// свёрнуты сразу; значение 1 — всегда, 'ask' — пока в карточке нет вопроса (главной кнопки, которую можно нажать)
const F83_SHUT={models:{'sec-air81-kb':1,'sec-air81-test':1,'sec-air81-base':1,'sec-air81-rw':1,'sec-air81-al':1},
  race:{'sec-rh80':1,'sec-rivdrv80':1,'sec-ser80':1,'sec-ser81':1,'sec-formula':1,'sec-season80':'ask','sec-spon80':'ask','sec-rdeal80':'ask','sec-airsh80':'ask'},
  log:{'sec-board':1,'fc-ach80':1,'sec-titles':1,'sec-trophies':1,'sec-saga':1,'showpol':1}};
function f83Ask(sec){return !!(sec&&sec.querySelector&&sec.querySelector('.btn.primary:not([disabled])'));}
function fold83Def(k,sec,where){const T=F83_SHUT[where];if(!T||!sec)return true;const v=T[sec.id];
  if(where==='log'){if(sec.id==='sec-dom')return !(G&&G.dom);if(!sec.id&&!sec.classList.contains('advisor'))return false;}   // победа уже есть — строка; черты главы — строка
  if(where==='race'&&!sec.id&&sec.closest&&sec.closest('#sec-sky80'))return !/^(мировые рекорды|лётчики)/i.test((sec.textContent||'').trim());
  return v===undefined?true:v==='ask'?f83Ask(sec):false;}
// ---------- строка с итогом под свёрнутым заголовком ----------
const F83_SUM={
  'sec-dom':s=>s.dom?`победа ${s.dom.y?s.dom.y+' года':'одержана'} — партия продолжается`:'',
  'sec-trophies':()=>'кубки и медали по годам и по видам',
  'fc-ach80':(s,sec)=>{if(typeof wBy89==='function'){const f=s.mode==='racer'?0:wBy89(s,'firm').all,m=wBy89(s,'me').all;return [f?`побед фирмы — ${fmtN(f)}`:'',m?`за рулём — ${fmtN(m)}`:''].filter(Boolean).join(', ')||'побед пока нет';}const b=[...sec.querySelectorAll('b')].map(x=>x.textContent.trim()).filter(x=>x.length>3);return b.length?'последние: '+b.slice(0,2).join(', '):'';},
  'sec-titles':()=>'кто впереди в этом году: гонки, техника, выпуск',
  'sec-board':(s,sec)=>{const n=sec.querySelectorAll('.btn:not([disabled])').length;return n?'есть предложения: пари и цели года':'пари с соперниками и цели года';},
  'sec-rivdrv80':(s,sec)=>{const n=sec.querySelectorAll('h3').length;return n?`${n} ${plural(n,'пилот','пилота','пилотов')} — перекупить или позвать на гонку`:'';},
  'sec-rdeal80':()=>'предложений сейчас нет',
  'sec-spon80':(s,sec)=>{const b=sec.querySelector('p b');return b?b.textContent:'сейчас нет';}};
// текст карточки со словами врозь: соседние блоки в textContent склеиваются
function txt83(e){const o=[];const w=n=>{if(n.nodeType===3)o.push(n.nodeValue);else if(n.nodeType===1&&!/^(BUTTON|SVG|STYLE|SELECT)$/i.test(n.tagName)){n.childNodes.forEach(w);if(!/^(B|I|EM|SPAN|SMALL|A)$/.test(n.tagName))o.push(' · ');}};w(e);
  return o.join('').replace(/\s+/g,' ').replace(/([.:;!?])\s*·/g,'$1').replace(/(\s*·\s*)+/g,' · ').replace(/^[\s·]+|[\s·]+$/g,'');}
function sum83(s,sec,h){let t='';const f=F83_SUM[sec.id];if(f)try{t=f(s,sec)||'';}catch(e){errQuiet(e);}
  if(!t)for(const c of sec.children){if(c===h||c.classList.contains('sum83'))continue;const p=c.matches('p,.small')?c:c.querySelector('p,.small');const x=txt83(p||c);if(x.length>5){t=x;break;}}
  if(t.length>92){t=t.slice(0,90);t=t.slice(0,Math.max(50,t.lastIndexOf(' ')))+'…';}
  return t;}
function sums83(root){root.querySelectorAll('.f81.folded').forEach(sec=>{try{if(sec.querySelector(':scope > .sum83'))return;const h=sec.querySelector(':scope > .f81-h');if(!h)return;const t=sum83(G,sec,h);
  if(t)h.insertAdjacentHTML('afterend',`<p class="small muted card-sum sum83">${esc(t)}</p>`);}catch(e){errQuiet(e);}});}
// ---------- длинные списки: первые — на виду, остальные — за кнопкой ----------
function rest83(box,L,keep,key,title,sub){const K=new Set(keep),R=L.filter(x=>!K.has(x));if(R.length<2)return 0;const o=isOpen(key,false);
  const d=document.createElement('div');d.className='rest83';d.dataset.k=key;d.innerHTML=fold(key,title(R.length),'',false,sub?sub(R):'').replace(/<div class="fold-b"><\/div>$/,'');
  const b=document.createElement('div');b.className='rest83-b';b.hidden=!o;d.appendChild(b);L[L.length-1].insertAdjacentElement('afterend',d);R.forEach(x=>b.appendChild(x));return R.length;}
function cal83(s,root){const c=root.querySelector('#fc-rcal');if(!c||c.classList.contains('folded'))return;const L=[...c.querySelectorAll('.race-item[id^="rc-"]')];if(L.length<=4)return;
  const now=mi(s),I=L.map(el=>{const rc=raceByKey(el.id.slice(3));if(!rc)return {el,q:9};const t=(rc.y-1895)*12+rc.m,done=(s.raceDone&&s.raceDone[rc.key])||t<now;let op=false,car=false;try{op=!!raceStatus(rc,s)[2];car=!done&&raceCarsFor(s,rc).length>0;}catch(e){errQuiet(e);}
    return {el,q:done?8:op&&car?0:car?1:op?2:3,t};});
  const K=I.slice().sort((a,b)=>a.q-b.q||(a.t||0)-(b.t||0)).slice(0,3).filter(x=>x.q<8).map(x=>x.el);if(!K.length)K.push(L[0]);
  L[0].parentElement.prepend(...L.filter(x=>K.includes(x)));const L2=[...c.querySelectorAll('.race-item[id^="rc-"]')];
  rest83(c,L2,K,'rcal83',n=>`Весь календарь ${s.y} года`,R=>`ещё ${R.length} ${plural(R.length,'гонка','гонки','гонок')}`);}
function moto83(s,root){const c=root.querySelector('#sec-moto80');if(!c)return;const L=[...c.children].filter(x=>x.classList.contains('race-item'));if(L.length>4)rest83(c,L,L.slice(0,3),'mcal83',n=>'Другие ближайшие гонки',R=>`ещё ${R.length}`);}
// команда: на виду трое — сначала те, кто недоволен
function team83(s,root){const c=root.querySelector('#sec-team');if(!c||c.classList.contains('folded'))return;const L=[...c.children].filter(x=>x.classList.contains('race-item')&&x.querySelector('[data-act=fire]'));if(L.length<=4)return;
  const m=L.map(el=>{const id=el.querySelector('[data-act=fire]').dataset.k;let v=50;try{v=moodOf(s,id).v;}catch(e){errQuiet(e);}return {el,v};}),K=m.filter(x=>x.v<35).sort((a,b)=>a.v-b.v).concat(m.filter(x=>x.v>=35)).slice(0,3).map(x=>x.el);
  rest83(c,L,K,'trest83',n=>`Ещё ${n} ${plural(n,'пилот','пилота','пилотов')}`,R=>R.map(el=>(el.querySelector('h3')||{}).textContent||'').filter(Boolean).join(', '));}
// «Где вы сейчас»: откуда числа — за строкой «подробнее»
function dom83(root){const c=root.querySelector('#sec-dom');if(!c||c.querySelector('.dom83'))return;const P=[...c.children].filter(x=>x.tagName==='P'&&/^(Инновации — откуда|Репутация \d+ — из чего)/.test((x.textContent||'').trim()));if(!P.length)return;
  const d=document.createElement('details');d.className='more81 dom83';d.innerHTML='<summary class="small muted">откуда числа ▸</summary>';P[0].before(d);P.forEach(p=>{const u=p.nextElementSibling;d.appendChild(p);if(u&&u.tagName==='UL')d.appendChild(u);});}
function models83(s,root){const L=[...root.querySelectorAll('#view > article.mcard83, .mcard83')].filter(x=>x.parentElement===root&&!x.hidden);
  if(L.length>6){const V=L.map(el=>{const id=+String(el.id).replace('mdc',''),m=s.models.find(x=>x.id===id);let v=0;if(m)v=m.status==='dev'?1e15:(m.lastSold||0)*(m.price||0);return {el,v,m,open:!el.classList.contains('folded')};});
    const K=V.slice().sort((a,b)=>(b.open-a.open)||b.v-a.v).slice(0,Math.max(5,V.filter(x=>x.open).length)).map(x=>x.el),bad=V.filter(x=>!K.includes(x.el)&&x.m&&x.m.status==='prod'&&!(x.m.lastSold>0)).length;
    rest83(root,L,K,'mrest83',n=>`Ещё ${n} ${plural(n,'модель','модели','моделей')}`,()=>'на виду — самые доходные и новые'+(bad?` · не продаются: ${bad}`:''));}
  const A=[...root.querySelectorAll('section.mcard[id^="fc-am"]')].filter(x=>x.parentElement===root&&!x.hidden);
  if(A.length>7)rest83(root,A,A.filter(x=>!x.classList.contains('folded')).concat(A.filter(x=>x.classList.contains('folded'))).slice(0,6),'amrest83',n=>`Ещё ${n} ${plural(n,'аэроплан','аэроплана','аэропланов')}`,null);}
function fold83All(s){const v=document.getElementById('view');if(!v||!s||s.mode==='racer'||typeof v.querySelectorAll!=='function')return;
  sums83(v);if(tab==='race'){cal83(s,v);moto83(s,v);team83(s,v);}else if(tab==='log')dom83(v);else if(tab==='models')models83(s,v);}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{fold83All(G);}catch(e){errQuiet(e);}return x;};}
// раскрыть всё, внутри чего лежит карточка: ссылка не должна вести в свёрнутую строку
function open83(el){let q=el,n=0;try{while(q&&q.id!=='view'){if(q.classList){if(q.classList.contains('rest83-b')&&q.hidden){const k=q.parentElement.dataset.k;setOpen(k,true);q.hidden=false;const i=q.parentElement.querySelector('.fold-h i');if(i)i.textContent='▴';n++;}
    if(q.classList.contains('f81')&&q.classList.contains('folded')){const h=q.querySelector(':scope > .f81-h');if(h){fold81Set(h.dataset.k,true);n++;}}}q=q.parentElement;}}catch(e){errQuiet(e);}return n;}
{const f0=subGo;subGo=function(id){const e=f0.apply(this,arguments);if(e)open83(e);return e;};}
{const f0=jumpTo;jumpTo=function(s,t,k){const r=f0.apply(this,arguments);try{const e=document.getElementById('fc-'+k)||document.getElementById('sec-'+k)||document.getElementById(k);if(e&&open83(e)&&e.scrollIntoView)e.scrollIntoView({block:'start'});}catch(x){errQuiet(x);}return r;};}
