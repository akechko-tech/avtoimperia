/* ===== 0.80, блок 8 (ТЗ 8.14, Р3, М4): выставки по паспортам года, цена стенда по истории, авиасалоны =====
   • Паспорт выставки года (18y-shows80-data.js, tools/gen_shows80.py; помощники по Википедии и Parallel Search): даты, зал, устроитель,
     посетители и участники, премьеры года, факты года, снимок своего года с автором и лицензией, источник. Выставок, которых в истории
     не было, в календаре нет; месяц — по дате паспорта.
   • Заметка в газете — по паспорту: зал и даты, факты года, премьеры («Peugeot показывает Bébé»), посетители. Где фактов нет — прежний текст.
   • Цена стенда — по истории (решение: аренда места по залу и году плюс стенд и доставка): крупная фирма снимает больше места, но не
     в 60 раз дороже за то же — множитель размера фирмы ограничен тремя (оценка; настоящих цен стендов до 2000 года нет — пачка 6).
   • М4: заказы выставки — не больше половины выпуска модели за пять месяцев поставки.
   • Авиасалоны — своё направление: Парижский (с 1908/1909 года), «Олимпия» 1909–1914, Фарнборо (с 1948), ILA, МАКС и другие — 105 по
     паспортам; в «Гонки» → «Авиа» (и у авиафирмы) — календарь года, стенд и показ в воздухе: слава аэропланов и интерес заказчиков. */
const SHOW_OFF80=new Set();
(function shows80Apply(){if(typeof SHOWP80==='undefined')return;
  for(let i=SHOWS.length-1;i>=0;i--){const sh=SHOWS[i],P=SHOWP80[sh.id];if(P&&P.h0===0){SHOW_OFF80.add(sh.id);SHOWS.splice(i,1);continue;}
    if(!P)continue;sh.p80=1;if(P.d){const mo=+P.d.slice(5,7)-1;if(mo>=0&&mo<12&&mo!==sh.m){sh.m0=sh.m;sh.m=mo;}}if(P.img)sh.img80=P.img;}
  SHOWS.sort((a,b)=>a.y-b.y||a.m-b.m);})();
function showP80(sh){return sh&&typeof SHOWP80!=='undefined'?SHOWP80[sh.id]||null:null;}
function showWhen80(sh){const P=showP80(sh);if(!P||!P.d)return `${MONTHS[sh.m]} ${sh.y}`;const a=P.d.split('-').map(Number),b=P.d2?P.d2.split('-').map(Number):null;
  return b&&b[1]!==a[1]?`${a[2]} ${MON_G80[a[1]-1]} — ${b[2]} ${MON_G80[b[1]-1]} ${a[0]} года`:b?`${a[2]}–${b[2]} ${MON_G80[a[1]-1]} ${a[0]} года`:`${a[2]} ${MON_G80[a[1]-1]} ${a[0]} года`;}
// заметка года: факты и премьеры из паспорта
function showNote80(sh){const P=showP80(sh);if(!P)return '';const L=[];
  if(P.f&&P.f.length)L.push(P.f.slice(0,2).join(' '));
  const deb=(P.deb||[]).filter(x=>x[0]&&!(x[0]===x[1]&&(P.deb||[]).some(y=>y!==x&&y[1]===x[1])));if(deb.length)L.push(`${deb.some(x=>x[2])?'Премьеры года':'На стендах'}: ${deb.slice(0,4).map(x=>x[1]&&x[0].indexOf(x[1])<0?`${x[1]} ${x[0]}`:x[0]).join(', ')}.`);
  if(P.vis)L.push(`Посетителей — ${fmtN(P.vis)}${P.exh?`, участников — ${fmtN(P.exh)}`:''}.`);else if(P.exh)L.push(`Участников — ${fmtN(P.exh)}.`);
  return L.join(' ');}
{const f0=showFacts;showFacts=function(sh,s){const n=showNote80(sh);if(n)return n;return f0.apply(this,arguments);};}
// цена стенда: крупная фирма — больше места, но множитель размера не больше трёх
{const f0=standCost;standCost=function(sh,s,tier){const c=f0.apply(this,arguments);try{const k=coScale(s);if(k>3)return Math.round(c/k*3/50)*50;}catch(e){errQuiet(e);}return c;};}
// карточка выставки в «Рынке»: дата и зал по паспорту, снимок своего года
function showPass80HTML(sh){const P=showP80(sh);if(!P)return '';
  return `<div class="pass80" style="margin-top:6px"><p class="small"><b>${esc(showWhen80(sh))}</b>${P.v?` · ${esc(P.v)}`:''}${P.city?`, ${esc(P.city)}`:''}${P.org?` · устроитель — ${esc(P.org)}`:''}</p>${showNote80(sh)?`<p class="small" style="margin-top:4px">${esc(showNote80(sh))}</p>`:''}${P.img?`<p class="tiny muted" style="margin-top:4px">Снимок года: ${esc(P.img.w||P.img.f)}${P.img.a?` · ${esc(P.img.a)}`:''}${P.img.l?` · ${esc(P.img.l)}`:''}</p>`:''}${P.src?`<p class="tiny muted">Источник: ${esc(P.src.replace(/^https?:\/\//,'').split('/')[0])}</p>`:''}</div>`;}
// М4: заказы выставки — не больше половины выпуска модели за пять месяцев поставки
{const f0=showRun;showRun=function(s,sh,e){const n0=(s.orders||[]).length;const r=f0.apply(this,arguments);try{const O=(s.orders||[]).find(o=>o.id==='show-'+sh.id);if(O){const md=s.models.find(m=>m.id===O.md);
      const cap=Math.max(2,Math.round(((md&&(md.vol||md.fc))||4)*0.5*5));if(O.n>cap){const cut=O.n-cap;O.n=cap;O.left=Math.max(0,O.left-cut);if(e&&e.res)e.res.orders=cap;}}}catch(err){errQuiet(err);}return r;};}
// ярмарки и выставки Индии, Кореи, Китая, Швеции, Чехословакии, России, Японии (8.41: «индийские ярмарки» и др.) — в общий календарь выставок
(function nat80(){if(typeof NATSHOWS80==='undefined')return;const C={in:'in',cn:'cn',cz:'cz',ru:'ru',jp:'jp',se:'se',kr:'kr'};
  NATSHOWS80.forEach(r=>{const c=C[r.c];if(!c||!r.y||r.y>=END_Y)return;if(!SHOW_HOST[r.hk])SHOW_HOST[r.hk]={c,name:r.hn,w:0.8};const id=r.hk+'-'+r.y+'-'+r.m;if(SHOWS.some(x=>x.id===id))return;
    SHOWS.push({id,h:r.hk,y:r.y,m:r.m,venue:[r.v,r.city].filter(Boolean).join(', ')||r.hn,facts:(r.f||[])[0]||'',nat80:1});SHOWP80[id]=r;});
  SHOWS.sort((a,b)=>a.y-b.y||a.m-b.m);})();

// партия кончается в декабре 1999 года: выставок 2000 года в календаре нет
for(let i=SHOWS.length-1;i>=0;i--)if(SHOWS[i].y>=END_Y)SHOWS.splice(i,1);
