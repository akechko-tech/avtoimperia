/* ================= 0.80, блок 6 (ТЗ 8.45): ПЕРВАЯ ПАРТИЯ С НАСТАВНИКОМ, ПЕРВОЕ ЗНАКОМСТВО, «КАК ИГРАТЬ» — СПРАВОЧНИК =================
   Предложение сына автора: «Папа, впиши своё имя в игру, чтобы не украли. И добавь туториал».
   • Новая игра: «С наставником» (при первой партии отмечено). 11 шагов за первые месяцы: подсвечена одна кнопка или карточка,
     рядом — пояснение в одну-две строки; где нужно действие («Откройте «Модели»», «Следующий месяц») — наставник ждёт его.
     Шаг можно пропустить, обучение — прервать; пройденное — в настройках телефона (avt-tut80), а не в сохранении. Включить заново —
     в «Как играть».
   • Первое знакомство: мотоциклы, авиация, армейские заказы, патенты, вложения — одна короткая карточка, когда часть открывается (avt-intro80).
   • «Как играть»: разделы «гармошкой», поиск, у раздела — кнопка «Показать в игре». */
const TUT80=[
  {sel:'#cash',t:'Касса — ваши деньги. Наверху «Завода» — что сделать сейчас; ниже — цех: сколько машин в месяц он может сделать.',tab:'plant'},
  {sel:'.tab[data-t=models]',t:'Откройте «Модели».',wait:()=>tab==='models'},
  {sel:'#view article.mcard',t:'Карточка модели: цена, спрос, выпуск и прибыль. Нажмите на название — ниже разбор: из чего машина и как её видят покупатели.',tab:'models'},
  {sel:'#sec-priceq',t:'Цены всех моделей — двумя кнопками. Выпуск по плану «авто»: столько, сколько покупают. Деньги за машины приходят через месяц-два — не выпускайте больше, чем потянет касса.',tab:'models'},
  {sel:'.tab[data-t=market]',t:'Откройте «Рынок».',wait:()=>tab==='market'},
  {sel:'#fc-netq,#fc-netall',t:'Дилеры продают ваши машины. «Оптимальная сеть» нанимает столько, сколько окупается.',tab:'market'},
  {sel:'#nextBtn',t:'Нажмите «Следующий месяц»: газета, продажи, прибыль.',wait:s=>mi(s)>(TUTS80().m0||0)},
  {sel:'.tab[data-t=fin]',t:'В «Финансах» — касса за год, кредит и его предел. Если долг уйдёт ниже предела — банкротство.',wait:()=>tab==='fin'},
  {sel:'.tab[data-t=models]',t:'КБ — в «Моделях», кнопка «КБ»: первый проект двигает машину вперёд соперников.'},
  {sel:'.tab[data-t=race]',t:'Гонки и выставки — по желанию: победы и медали поднимают репутацию и продажи.'},
  {sel:'[data-act=helperToggle],.card.advisor',t:'Помощник может вести рутину: цены, дилеров, цех, склад. О больших тратах он спрашивает.',tab:'plant'}];
function TUTS80(){try{return JSON.parse(localStorage.getItem('avt-tut80')||'{}');}catch(e){return {};}}
function tutSet80(o){try{localStorage.setItem('avt-tut80',JSON.stringify(o));}catch(e){errQuiet(e);}}
function tutOn80(){const o=TUTS80();return !!o.on&&o.i<TUT80.length;}
function tutStart80(){tutSet80({on:1,i:0,m0:G?mi(G):0});}
function tutStop80(done){const o=TUTS80();o.on=0;if(done)o.done=1;tutSet80(o);tutApply80();}
function tutNext80(){const o=TUTS80();o.i=(o.i||0)+1;o.m0=G?mi(G):0;if(o.i>=TUT80.length){o.on=0;o.done=1;}tutSet80(o);tutApply80();}
function tutApply80(){if(typeof document==='undefined')return;document.querySelectorAll('.tut80-hl').forEach(e=>e.classList.remove('tut80-hl'));let box=document.getElementById('tut80');
  if(!G||G.mode==='racer'||!tutOn80()){if(box&&box.remove)box.remove();return;}const o=TUTS80(),S=TUT80[o.i];if(S.wait&&S.wait(G)){tutNext80();return;}
  if(S.tab&&tab!==S.tab&&!S.wait){/* шаг на другой вкладке: подсветим кнопку вкладки */document.querySelectorAll('.tab[data-t='+S.tab+']').forEach(e=>e.classList.add('tut80-hl'));}
  else{const e=document.querySelector(S.sel);if(e)e.classList.add('tut80-hl');}
  if(!box){box=document.createElement('div');box.id='tut80';box.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:8;max-width:540px;margin:0 auto;background:var(--panel);border:2px solid var(--brass);border-radius:12px;padding:10px 12px;box-shadow:0 6px 24px #0008';document.body.appendChild(box);}
  box.innerHTML=`<div class="row small"><b>🎓 Наставник · ${o.i+1} из ${TUT80.length}</b><button class="linkbtn small" data-act="tut80" data-v="stop">Прервать</button></div><p class="small" style="margin-top:4px">${esc(S.t)}</p><div class="btns" style="margin-top:6px">${S.wait?'':`<button class="btn sm primary" data-act="tut80" data-v="next">${o.i===TUT80.length-1?'Готово':'Дальше'}</button>`}<button class="btn sm" data-act="tut80" data-v="skip">Пропустить шаг</button></div>`;}
if(typeof document!=='undefined'){try{const st=document.createElement('style');st.textContent='.tut80-hl{outline:3px solid var(--brass)!important;outline-offset:3px;border-radius:8px;animation:tut80p 1.2s ease-in-out infinite}@keyframes tut80p{50%{outline-color:transparent}}';document.head.appendChild(st);}catch(e){errQuiet(e);}}
{const r0=render;render=function(){const r=r0.apply(this,arguments);try{tutApply80();introCheck80(G);}catch(e){errQuiet(e);}return r;};}
// ---------- первое знакомство ----------
const INTRO80={moto:['🏍','Мотоциклы','Мотоцикл занимает на линии в 7–10 раз меньше места, чем машина, и продаётся через тех же дилеров. Классы — мотоцикл, мотороллер, мопед.',s=>s.models.some(m=>isMoto(m))],
  air:['✈','Авиация','Аэропланы строятся в своём ангаре: конструктор, облёт, серия. Покупают армия, почта и частники; есть авиасостязания и рекорды.',s=>typeof airOn==='function'&&airOn(s)],
  mil:['🎖','Армейские заказы','В войну и перед ней армия заказывает машины: заказ выполняется раньше дилеров, сорвёте срок — неустойка.',s=>(s.orders||[]).some(o=>/арм|воен|Army|War/i.test(String(o.who)))||!!s.military],
  pat:['📜','Патенты','Свой узел раньше истории можно запатентовать: соперники платят за лицензию или ждут, пока срок не кончится.',s=>!!(s.patents&&Object.keys(s.patents).length)||(s.custom||[]).length>0],
  inv:['📈','Вложения','Свободные деньги можно вложить: облигации, акции, свои поставщики. Всё это — во вкладке «Финансы».',s=>s.cash>50000*cpi(s)]};
function introCheck80(s){if(!s||s.mode==='racer'||s.over||(s.pending&&s.pending.length))return;if(!s.introBase80){s.introBase80={};for(const k in INTRO80){try{if(INTRO80[k][3](s))s.introBase80[k]=1;}catch(e){errQuiet(e);}}return;}let seen={};try{seen=JSON.parse(localStorage.getItem('avt-intro80')||'{}');}catch(e){errQuiet(e);}
  for(const k in INTRO80){if(seen[k]||s.introBase80[k])continue;let ok=false;try{ok=INTRO80[k][3](s);}catch(e){errQuiet(e);}if(!ok)continue;seen[k]=1;try{localStorage.setItem('avt-intro80',JSON.stringify(seen));}catch(e){errQuiet(e);}
    const I=INTRO80[k];try{pushEvent({own:1,noArt:1,loud:1,kicker:'Первое знакомство',title:`${I[0]} ${I[1]}`,text:I[2]});}catch(e){errQuiet(e);}return;}}
// ---------- «Как играть»: гармошка, поиск, «Показать в игре» ----------
const HELP_GO80=[[/Модел|КБ|Бюро/,'models',''],[/Рын|Покупат|Дилер|Сеть/,'market',''],[/Конкурент/,'market','fc-comps'],[/Деньг|Кредит|Финанс|Банк|Вложен/,'fin',''],[/Завод|Цех|Рабоч|Склад/,'plant','fc-cap'],[/Гонк|Пилот|Рекорд/,'race',''],[/Выставк/,'market','fc-shows'],[/Реклам/,'market','fc-adc80'],[/Наслед|Импер|Господ|Цель/,'log',''],[/Патент/,'models','fc-pat'],[/Авиа|Аэроплан|Небо/,'models','sec-airm']];
{const f0=openHelp;openHelp=function(){const os=openSheet;openSheet=function(h){try{if(typeof h==='string'){h=h.replace(/<p><b>([^<]{2,40}?)\.?<\/b>\s*([\s\S]*?)<\/p>/g,(m,ti,rest)=>{const g=HELP_GO80.find(x=>x[0].test(ti));
          return `<details class="help80" style="border-bottom:1px solid var(--line);padding:6px 0"><summary style="cursor:pointer"><b>${ti}</b></summary><p style="margin-top:4px">${rest}</p>${g?`<button class="btn sm" style="margin-top:4px" data-act="helpGo80" data-t="${g[1]}" data-sec="${g[2]}">Показать в игре</button>`:''}</details>`;});
        h=h.replace(/(<div class="stack small" style="margin-top:12px">)/,`<input type="search" id="helpQ80" placeholder="Поиск по справке" style="margin-top:8px;width:100%"><div class="btns" style="margin-top:6px"><button class="btn sm" data-act="tut80" data-v="start">🎓 Пройти обучение заново</button></div>$1`);}}catch(e){errQuiet(e);}return os.call(this,h);};
  try{f0.apply(this,arguments);}finally{openSheet=os;}
  try{const q=document.getElementById('helpQ80');if(q)q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();document.querySelectorAll('details.help80').forEach(d=>{const ok=!v||d.textContent.toLowerCase().includes(v);d.style.display=ok?'':'none';if(v&&ok)d.open=true;});});}catch(e){errQuiet(e);}};}
// ---------- новая игра: «С наставником» ----------
function tutAskHTML80(){const o=TUTS80();return `<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="tut80on" ${o.done?'':'checked'}> 🎓 С наставником — первые месяцы по шагам</label>`;}
