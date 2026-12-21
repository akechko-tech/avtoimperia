/* ================= 0.82 · календарь и серии: КАЛЕНДАРЬ ГОНОК БЕЗ ЧУЖИХ СЕРИЙ, ЯРЛЫКИ И НАЗВАНИЯ =================
   Партия автора, апрель 1980 года: после снятия серий сверх предела в «Гонках» оставалось 117 карточек, больше половины — «Нет записи» (BTCC, DRM, IMSA…),
   ярлыки серий — «Чемпионат», «Немецкий», «Марки», а японские трассы — иероглифами. Теперь этапы серий, на которые фирма не записана, — одной строкой под
   календарём; пройденные вами остаются. */
const SERSH82={n_btcc:'BTCC',n_bric:'Ралли Британии',n_frst:'Франция, туринг',n_frpr:'Франция, прототипы',n_drm:'DRM',n_dtm:'DTM',n_itst:'Италия, туринг',n_su_f:'СССР, формулы',n_su_s:'СССР, стандартные',n_cs_h:'ЧССР, в гору',
  n_se:'Швеция',n_es:'Испания',n_be:'Бельгия',n_nl:'Нидерланды',n_jp_f2:'Япония, Ф-2',n_jp_f3k:'Япония, Ф-3000',n_jp_fn:'Формула Ниппон',n_jtc:'JTC',n_atcc:'ATCC',n_ar_tc:'Турисмо Карретера',n_br_sc:'Сток-кар Бразилии',
  n_za_f:'ЮАР, формулы',n_za_tc:'ЮАР, туринг',n_kr:'Корея',n_cn:'Китай',etrc:'Грузовики, Европа',wsc:'Чемпионат марок',irl:'IRL'};
for(const id in SERSH82)if(CHAMPS[id])CHAMPS[id].short=SERSH82[id];
const CJK82=[['スポーツランドSUGO','Суго'],['富士スピードウェイ (Fuji)','Фудзи'],['富士スピードウェイ','Фудзи'],['富士 (Fuji)','Фудзи'],['鈴鹿サーキット (Suzuka)','Сузука'],['鈴鹿サーキット (東コース)','Сузука, восточное кольцо'],['鈴鹿サーキット','Сузука'],['鈴鹿 (Suzuka)','Сузука'],
  ['西日本サーキット (Nishinihon/Mine)','Ниси-Нихон (Минэ)'],['西日本 (Nishinihon/Mine)','Ниси-Нихон (Минэ)'],['西日本サーキット','Ниси-Нихон (Минэ)'],['MINEサーキット','Минэ'],['筑波サーキット','Цукуба'],['西仙台ハイランド','Ниси-Сэндай Хайленд'],['仙台ハイランドレースウェイ','Сэндай Хайленд'],['仙台ハイランド','Сэндай Хайленд'],
  ['オートポリス','Автополис'],['TIサーキット英田','Аида'],['十勝インターナショナルスピードウェイ','Токати'],['大分阿蘇レーシングパーク','Оита-Асо'],['ツインリンクもてぎ (西コース)','Мотеги, западное кольцо'],['ツインリンクもてぎ','Мотеги']];
function cjk82(t){t=String(t||'');if(!/[\u3040-\u9fff]/.test(t))return t;CJK82.forEach(([a,b])=>{t=t.split(a).join(b);});return t;}
{const f0=ser81Race0;ser81Race0=function(){const rc=f0.apply(this,arguments);if(rc){rc.name=cjk82(rc.name);rc.hist=cjk82(rc.hist);}return rc;};}
// этап чужой серии: не записаны и сами не ехали
function serOff82(rc,s){if(!rc||!rc.ser81||!s||s.mode==='racer'||rc.match||rc.dx||s.chal&&s.chal.rk===rc.key)return false;return !serJoined80(s,rc.y,rc.ser81)&&!(s.raceLog||[]).some(r=>r.key===rc.key);}
{const f0=raceShown80;raceShown80=function(rc,s){try{if(serOff82(rc,s))return false;}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=vRace;vRace=function(){let h=f0.apply(this,arguments);try{const s=G,N={};if(!s||s.mode==='racer')return h;RACES.forEach(r=>{if(r.y===s.y&&serOff82(r,s))N[r.ser81]=(N[r.ser81]||0)+1;});const L=Object.keys(N);if(!L.length)return h;
    const t=`<p class="small muted" style="margin-top:6px">Не показаны этапы серий, на которые отдел не записан: ${esc(L.map(id=>`${CHAMPS[id]?CHAMPS[id].short:id} — ${N[id]}`).join(', '))}. Записаться — «Серии сезона» и «Запись в чемпионаты» ниже.</p>`;
    return h.replace('<details class="how"><summary>Как устроена запись</summary>',t+'<details class="how"><summary>Как устроена запись</summary>');}catch(e){errQuiet(e);return h;}};}

/* ---------- месяц гонки — по дате из паспорта (82.1): у 60 гонок игры месяц в таблице расходился с датой (Гран-при Великобритании 1950 года — 13 мая, а стояло в апреле),
   и гонка, дни которой заняты в мае, шла в апреле. «Дакар» 1979, 1989–1992, 1994, 1996 и 1999 годов стартовал в последние дни декабря предыдущего года и заканчивался
   в середине января: стоял в декабре своего года — на год позже; теперь — в январе своего года, дни (26 декабря — 14 января) — на карточке. */
function monthFix82(){let n=0;RACES.forEach(r=>{if(!r||r.match||r.ser81)return;const P=PASS80[r.key];if(!P||!P.d)return;const a=String(P.d).split('-').map(Number);if(!(a[1]>0))return;let m=-1;if(a[0]===r.y)m=a[1]-1;else if(a[0]===r.y-1&&a[1]===12)m=0;if(m>=0&&m!==r.m){r.m=m;n++;}});
  if(n)RACES.sort((a,b)=>a.y-b.y||a.m-b.m);return n;}
const MFIX82=monthFix82();
/* ---------- грузовик — не донор и не участник: на Гран-при США 1962 года Первому автозаводу предлагали «Цзефан» ---------- */
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);if(!rc||!s||rc.y<1920||rc.match||rc.dx||rc.cls81==='truck'||rc.id==='dakar'||rc.kind||!L.length)return L;try{return L.filter(m=>isMoto(m)||!isTruck(m));}catch(e){errQuiet(e);return L;}};}
