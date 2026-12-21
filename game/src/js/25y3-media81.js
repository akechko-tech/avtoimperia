/* ===== 0.81 · медиа (81.24): на старте — один ролик =====
   У героев со своим фильмом (8.41: Тата, Жао Бинь, Ламборгини, Чон) первая глава фильма уже рассказывает старт; клип «Начало партии»
   (8.21) сразу следом повторял ту же историю другими словами — у Первого автозавода два ролика о «Цзефане» подряд (слово автора).
   Теперь у них на старте только глава фильма, а «Начало партии» (с выбором амбиции) — в «Империи» → «Фильм», смотреть когда угодно.
   У прочих героев порядок прежний: первая глава — затем клип. */
const OWNFILM81=['tata','rao','lamborghini','chung'];
function clip81Own(s){return !!(s&&OWNFILM81.includes(s.pioneer)&&!s.leg);}
{const f0=clip80Want;clip80Want=function(s){if(clip81Own(s)&&!(s.clip80&&s.clip80.seen)){s.clip81later=1;return false;}return f0.apply(this,arguments);};}
// «Фильм»: «Начало партии» доступна сразу (а не «откроется после первой главы»)
{const f0=sagaCard;sagaCard=function(s){let h=f0.apply(this,arguments);try{if(s&&s.clip81later&&!(s.clip80&&s.clip80.seen)&&h)
    h=h.replace(/<button class="sg-li "\s*disabled><b>▶ Начало партии<\/b><small>[^<]*<\/small><\/button>/,`<button class="sg-li" data-act="sagaReplay" data-k="${CLIP80_ID}"><b>▶ Начало партии</b><small>ситуация, кто есть кто, вызов, пути и ваша амбиция — смотреть ▸</small></button>`);}catch(e){errQuiet(e);}return h;};}

/* ===== 81.25: портрет Жао Биня =====
   У статьи «Rao Bin» в Википедии главного снимка нет — герой шёл без картинки. Свободный снимок на Викискладе — памятник Жао Биню
   в Цзилиньском университете (File:饒斌塑像.jpg, автор — 子燮, CC BY-SA 4.0, 2023). Своё имя ключа, чтобы телефон, уже спросивший
   «Rao Bin» на этой неделе, спросил снимок заново; портрет, клип и фильм берут его, пока у статьи нет своего. */
PHOTO_FILE['Rao Bin statue']='饒斌塑像.jpg';
{const f0=allTitles;allTitles=function(){const L=f0.apply(this,arguments);if(!L.includes('Rao Bin statue'))L.push('Rao Bin statue');return L;};}
function media81Alias(){try{if(typeof IMG!=='undefined'&&!IMG['Rao Bin']&&IMG['Rao Bin statue'])IMG['Rao Bin']=Object.assign({},IMG['Rao Bin statue'],{cap:'Памятник Жао Биню, Цзилиньский университет'});}catch(e){errQuiet(e);}}
{const f0=portraitHTML;portraitHTML=function(key){if(key==='rao')media81Alias();return f0.apply(this,arguments);};}
{const f0=photoHTML;photoHTML=function(t){if(t==='Rao Bin')media81Alias();return f0.apply(this,arguments);};}

/* ===== 81.17 п. 1, 81.39: глава не раньше своего времени =====
   Главы о деле фирмы приходят по масштабу завода (25x-saga80-when.js): у Первого автозавода с планом от мощности (81.29) глава
   1986 года открылась в июле 1959-го, у «Вольво» глава сентября 1944 года — в 1928-м. Теперь:
   • глава раньше своего года больше чем на пять лет не открывается (0.51: по масштабу — на 4 года раньше с пометкой — остаётся) (обогнали историю — ждёт);
   • глава о войне и мире (годы 1914–1918, 1939–1945 или слова о войне) — не раньше своего года;
   • раньше своего года на 1–5 лет — с первой строкой «В истории это было в N году; у вас — M-й».
   81.39 (глава без кадров — тёмный фон): глава, у которой нет ни одного кадра, получает кадр героя (портрет или снимок марки). */
function media81War(ch){const y=ch&&ch.y;if(!y)return false;const txt=(ch.t||'')+' '+((ch.sc||[])[0]||{}).say;
  return (y>=1914&&y<=1918)||(y>=1939&&y<=1945)||/войн|фронт|мир[ау]? |перемири|оккупац|бомб/i.test(txt);}
{const f0=sagaReady;sagaReady=function(s,ch){const r=f0.apply(this,arguments);try{if(r&&s&&ch&&ch.y&&ch.when!=='start'){const d=ch.y-s.y;
    if(d>5)return false;if(d>0&&media81War(ch))return false;
    if(d>=1){const S=s.saga=s.saga||{seen:[],pick:{}};S.pace=S.pace||{};if(!S.pace[ch.id])S.pace[ch.id]={d:Math.max(2,d),hy:ch.y,y:s.y,m81:1};}}}catch(e){errQuiet(e);}return r;};}
{const f0=sagaPaceText;sagaPaceText=function(s,ch){const P=((s.saga||{}).pace||{})[ch.id];if(P&&P.m81)return `В истории это было в ${P.hy} году; у вас — ${P.y}-й.`;return f0.apply(this,arguments);};}
{const f0=sagaChapter;sagaChapter=function(s,ch,fix){const o=f0.apply(this,arguments);try{if(o&&o.sc&&o.sc.length&&!o.sc.some(x=>x.img)){const P=PIONEERS[s.pioneer];
    const im=(P&&P.wiki)||'';if(im)return {...o,sc:[{...o.sc[0],img:im}].concat(o.sc.slice(1))};}}catch(e){errQuiet(e);}return o;};}

/* ===== 81.37: выполнение плана — газетная полоса и музыка эпохи =====
   Слово автора: «Покажите мне красивую коммунистическую статью в китайской газете про выполнение плана, с китайской музыкой».
   План года выполнен — не обычная заметка, а полоса заводской газеты: у Первого автозавода — «Цичэ гунжэнь бао» (汽车工人报,
   «Газета автомобильных рабочих»: о «Хунци» в 1958 году писала она — Гуанмин, 2021), в СССР — «Правда»; красный заголовок, лозунг
   года по источнику (КНР 1958 — «Догнать и перегнать Англию»; СССР 1957–1960 — «Догнать и перегнать Америку» по мясу, молоку и маслу,
   Хрущёв, 22 мая 1957 года), цифры плана, лучшие цеха — без выдуманных имён настоящих людей. Музыка — китайская запись из свободных
   (m80_cn_lianhuan, «Ляньхуань коу», гаоху, CC BY-SA 4.0 — паспорт блока 11), у других плановых стран — их запись эпохи из фонотеки. */
const PLAN81_MAST={cn:['Цичэ гунжэнь бао','汽车工人报 · газета автомобильных рабочих'],ru:['Правда','Орган ЦК КПСС']};
const PLAN81_SLOGAN={cn:{1958:'Догнать и перегнать Англию!',1959:'Догнать и перегнать Англию!'},ru:{1957:'Догнать и перегнать Америку!',1958:'Догнать и перегнать Америку!',1959:'Догнать и перегнать Америку!',1960:'Догнать и перегнать Америку!'}};
const PLAN81_MUS={cn:'m80_cn_lianhuan'};
{const f0=planJudge80;planJudge80=function(s,y){const n0=(s.pending||[]).length;const r=f0.apply(this,arguments);try{
    const P=(s.pending||[]).slice(n0).find(p=>p.title===`План ${y} года выполнен`);if(P){const R=(s.plan80.res||{})[y]||{};P.paper=true;P.plan81={y,n:R.n,done:R.done,c:s.country};
      const sl=(PLAN81_SLOGAN[s.country]||{})[y];P.kicker=sl||'Трудовая победа';
      P.text+=`\nЛучшие цеха года — сборочный и кузнечный: план они закрыли раньше срока. Рабочие завода «${s.company}» берут новое обязательство на ${y+1} год.`;}}catch(e){errQuiet(e);}return r;};}
{const f0=paperHTML;paperHTML=function(o,s){let h=f0.apply(this,arguments);try{if(o&&o.plan81){const M=PLAN81_MAST[o.plan81.c]||[MAST[s.country][0],''];
    h=h.replace(/<h1 class="p-mast[^"]*">[^<]*<\/h1>/,`<h1 class="p-mast" style="color:#b3141c">${esc(M[0])}</h1>${M[1]?`<div class="small" style="text-align:center;color:#b3141c;letter-spacing:.04em">${esc(M[1])}</div>`:''}`)
     .replace('<h2 class="p-head">',`<h2 class="p-head" style="color:#b3141c">`)
     .replace('<div class="p-cols">',`<div style="margin:6px 0;padding:6px 8px;border:2px solid #b3141c;text-align:center"><b style="color:#b3141c;font-size:20px">${fmtN(o.plan81.done||0)}</b> ${word82(o.plan81.done||0,'машин')} сдано · план — ${fmtN(o.plan81.n||0)} · <b style="color:#b3141c">${o.plan81.n?Math.round((o.plan81.done||0)/o.plan81.n*100):100} %</b></div><div class="p-cols">`);
    if(!o.played81){o.played81=1;plan81Music(o.plan81.c);}}}catch(e){errQuiet(e);}return h;};}
function plan81Music(c){try{if(typeof auCueSrc!=='function'||!AU||!AU.on||!AU.on.music)return;let id=PLAN81_MUS[c];const L=typeof musAll==='function'?musAll():[];
    let t=id?L.find(x=>x.id===id):null;if(!t)t=L.find(x=>x.c===c&&x.kind==='rec'&&!(typeof mus80Held==='function'&&mus80Held(x.id)));if(t&&t.src)auCueSrc('plan81',t.src,0.6,null,75,2);}catch(e){errQuiet(e);}}
