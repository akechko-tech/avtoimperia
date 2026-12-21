/* ================= 0.80, блок 6 (ТЗ 6.7): ЧУЖОЙ УЗЕЛ — КАРТОЧКА ДЛЯ РЕШЕНИЯ =================
   Слово автора: «Важно видеть характеристики… Сейчас просто сообщение: только денежный вопрос, год, какое-то описание».
   Карточка узла соперника — в газете (строками), в «Патентах» (кнопка «Карточка»):
     • числа против вашего лучшего узла того же типа — с плюсами и минусами;
     • что это даст вашим моделям: оценка покупателей и себестоимость, по каждой модели с узлом этого типа;
     • патент — до какого года и в какой стране; срок — по закону страны (6.6);
     • условия: разовая плата, отчисления с машины (в цене узла) и сколько в год при вашем выпуске;
     • риск копии без спроса — что грозит по суду (80 % — проигрыш: отчисления вдвое);
     • название — по сути узла: «Мотор: мощнее — Citroën, 1953», а не «Мотор Citroën 1953». */
const fnY80=u=>1895+Math.floor(u/12);
const FN80_F={e:[['hp','л. с.',1],['rel','надёжность',1],['fuel','расход',-1],['kg','кг',-1]],g:[['eff','КПД',1],['ease','лёгкость',1]],c:[['max','держит л. с.',1],['ride','мягкость',1],['kg','кг',-1]],
  w:[['grip','сцепление',1],['life','ресурс',1]],k:[['brk','сила',1],['ease','лёгкость педали',1]]};
{const f0=patNodeNew;patNodeNew=function(s,F,rnd){const N=f0.apply(this,arguments);try{if(N&&N.x){const T=typeof patTerm80==='function'?patTerm80(N.c,yf(s)):15;N.until=N.t+T*12;N.term80=T;
      N.x.name=`${OWN_CAT[N.k].n}: ${N.what} — ${N.firm}, ${s.y}`;}}catch(e){errQuiet(e);}return N;};}
function fnBest80(s,k){try{const L=partsFor(k,s,false,{});return L.filter(x=>!x.moto).sort((a,b)=>(b.q||0)-(a.q||0)||(b.y||0)-(a.y||0))[0]||null;}catch(e){errQuiet(e);return null;}}
function fnGain80(s,N){const id='__fn80',arr=OWN_CAT[N.k].arr(),x={...N.x,id};const out=[];try{OWN_MAP[id]=x;OWN_ARR[id]=arr;
    (s.models||[]).filter(m=>m.status==='prod'&&!isMoto(m)).slice(0,6).forEach(m=>{const G2=swapGain(s,m,N.k,id);if(G2)out.push({m,G:G2});});}catch(e){errQuiet(e);}finally{delete OWN_MAP[id];delete OWN_ARR[id];}return out;}
function fnCardHTML80(s,N){const k=N.k,x=N.x,b=fnBest80(s,k),F=FN80_F[k]||[],f=v=>typeof v==='number'?(Math.abs(v)<10?String(Math.round(v*100)/100).replace('.',','):fmtN(Math.round(v))):'—';
  const rows=F.map(([p,lab,dir])=>{const a=x[p],o=b?b[p]:null;if(a==null)return '';const d=o!=null&&o!==0?(a-o)/Math.abs(o)*dir:0;
    return `<tr><td>${esc(lab)}</td><td class="n">${f(a)}</td><td class="n muted">${b?f(o):'—'}</td><td class="n ${d>0.005?'good':d<-0.005?'bad':'muted'}">${Math.abs(d)<0.005?'≈':(d>0?'+':'−')+Math.round(Math.abs(d)*100)+' %'}</td></tr>`;}).join('');
  const G=fnGain80(s,N),vol=G.reduce((a,o)=>a+(o.m.lastMade||o.m.vol||0),0),roy=Math.round((x.c||0)*cpi(s)*PAT_ROY/(1+PAT_ROY)),yr=Math.round(roy*vol*12);
  const gl=G.map(o=>{const p=(o.G.dS-1)*100;return `<li>«${esc(o.m.name)}»: покупатель ${Math.abs(p)<0.05?'разницы не увидит':(p>0?'+':'−')+Math.abs(p).toFixed(1).replace('.',',')+' %'}, себестоимость ${Math.abs(o.G.dC)<0.5?'та же':(o.G.dC>0?'+':'−')+money(Math.abs(Math.round(o.G.dC)))}</li>`;}).join('');
  return `<p class="small muted">${esc(OWN_CAT[k].n)} · патент ${esc(N.firm)} (${COUNTRIES[N.c]?COUNTRIES[N.c].name:N.c}) до ${fnY80(N.until)} года${N.term80?` (${N.term80} ${word82(N.term80,'лет')} по закону страны)`:''}</p>
    <table class="pl" style="margin-top:6px"><tr><th></th><th class="n">этот</th><th class="n">ваш лучший</th><th class="n">разница</th></tr>${rows}</table>${b?`<p class="small muted">Ваш лучший — «${esc(b.name)}».</p>`:''}
    ${gl?`<div class="label" style="margin-top:8px">Что даст вашим моделям</div><ul class="small" style="margin:4px 0 0 16px">${gl}</ul>`:''}
    <div class="label" style="margin-top:8px">Условия</div><p class="small">${N.share?`Лицензия: разово ${money(patLicFee(s))}; отчисления — около ${money(roy)} с машины (в цене узла)${vol>0?`, при вашем выпуске ≈ ${money(yr)} в год`:''}.`:'Фирма лицензию не продаёт.'} Копия без спроса — ${money(ownPatCost(s)*2)}; по суду в 80 % случаев — отчисления вдвое и судебные; патент могут признать недействительным.</p>`;}
function fnSheet80(s,id){const N=(patInit(s).fn||[]).find(n=>n.id===id);if(!N)return;openSheet(`<div class="row"><h2>${esc(N.x.name)}</h2><button class="btn sm" data-act="close">✕</button></div>${fnCardHTML80(s,N)}
    <div class="btns" style="margin-top:10px">${N.share&&!patNodeMine(s,N)?`<button class="btn sm primary" data-act="fnTake80" data-id="${N.id}" data-v="lic">Купить лицензию · ${money(patLicFee(s))}</button>`:''}${!patNodeMine(s,N)?`<button class="btn sm" data-act="fnTake80" data-id="${N.id}" data-v="copy">Скопировать · ${money(ownPatCost(s)*2)}</button>`:''}</div>`);}
function fnText80(s,N){try{const x=N.x,b=fnBest80(s,N.k),F=FN80_F[N.k]||[];const d=F.map(([p,lab,dir])=>{if(x[p]==null||!b||!b[p])return '';const r=(x[p]-b[p])/Math.abs(b[p])*dir;return Math.abs(r)<0.005?'':`${lab} ${r>0?'+':'−'}${Math.round(Math.abs(r)*100)} %`;}).filter(Boolean).join(', ');
  const G=fnGain80(s,N).map(o=>`«${o.m.name}» ${((o.G.dS-1)*100>=0?'+':'−')+Math.abs((o.G.dS-1)*100).toFixed(1).replace('.',',')} %`).join(', ');
  return `\nПротив вашего лучшего узла${b?` («${b.name}»)`:''}: ${d||'почти то же'}.${G?` Вашим моделям: ${G}.`:''} Патент — до ${fnY80(N.until)} года (${COUNTRIES[N.c]?COUNTRIES[N.c].name:N.c}). Карточка — в «Патентах».`;}catch(e){errQuiet(e);return '';}}
// газета о новом узле соперника — с числами
{const f0=pushEvent;pushEvent=function(ev,paper){try{if(ev&&ev.kicker==='Соперники · своя разработка'&&typeof G!=='undefined'&&G){const P=G.pat,N=P&&P.fn&&P.fn[P.fn.length-1];if(N&&String(ev.title).includes(N.firm)){ev.title=N.x.name;const add=fnText80(G,N);if(add&&typeof ev.text==='string')ev.text=ev.text.replace(/взяла на него патент на \d+ лет/,`взяла на него патент на ${N.term80||PAT_Y} лет`)+add;}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// «Патенты»: у каждого чужого узла — «Карточка»
{const f0=patCardHTML;patCardHTML=function(s){let h=f0.apply(this,arguments);try{const L=((patInit(s).fn)||[]).filter(n=>mi(s)<n.until).slice(-6).reverse();if(L.length&&/<\/section>\s*$/.test(h))
      h=h.replace(/<\/section>\s*$/,`<div class="label" style="margin-top:10px">Чужие узлы — карточки</div>${L.map(n=>`<div class="row small" style="margin-top:4px;gap:6px"><span style="flex:1">${esc(n.x.name)}</span><button class="btn sm" data-act="fnCard80" data-id="${n.id}">Карточка</button></div>`).join('')}</section>`);}catch(e){errQuiet(e);}return h;};}
