/* 0.81 · экономика, П-2 8.19/М12 — числовой профиль героя по годам (решение автора 14 декабря: «По периодам»).
   Множители героя (PIONEERS[h].b) действовали всю партию одинаково, хотя в «Пути к успеху» (HERO_PASS80) у сильных и слабых сторон
   есть годы («массовое производство 1913–1927», «люкс и средний класс 1908–1939»). Теперь у каждой черты — свой период:
     · черта ищет строку «Пути» по смыслу: мощности и цеха — строки о массовом выпуске, заводе, конвейере; класс — строки о своём классе;
       КБ, разработка и качество — о конструкции, моторах, технологиях; реклама — о сбыте и марке; капитал и кредит — о деньгах и группе;
       детали — о поставщиках и интеграции; гонки — о гонках и рекордах; сильная черта — в «сильных», слабая — в «слабых»;
     · не нашлась — период героя целиком: от старта до ухода от дел (leaves), а без ухода — без конца;
     · в периоде черта в полной силе, вне его — сходит на 5 % в год, но не ниже половины (до периода — так же: сила копится).
   Профиль преемника (Р7, 44f-succ81.js) действует поверх. Таблица черт и периодов для сверки — research/0.81/econ/prof-periods81.tsv. */
const PROF81_RE={
  plant:/массов|поточн|конвейер|завод|производ|выпуск|сборк|рабоч|интеграц|мощност|цех|масштаб|станк/i,
  people:/народн|дешёв|дешев|малолит|цена|недорог|массов/i, lux:/люкс|роскош|дорог|престиж|представит/i, truck:/грузов|автобус|фургон|тягач|трактор/i,
  sport:/спорт|гонк|скорост/i, middle:/средн/i, mini:/малолит|мини/i,
  race:/гонк|рекорд|спорт|ралли|Гран-при/i, rd:/конструк|мотор|технол|инженер|качеств|КБ|разработ|изобрет|новин|патент|двигател/i,
  ad:/реклам|сбыт|дилер|марк|продаж|имя/i, money:/капитал|деньг|банк|финанс|пайщик|покуп|групп|связ|акци|кредит/i, mat:/детал|поставщ|интеграц|стал|материал/i};
const PROF81_KEY={lineCap:'plant',lineCost:'plant',workerEff:'plant',convEarly:'plant',outsrc:'plant',race:'race',raceRep:'race',drvFee:'race',
  rd:'rd',devTime:'rd',devCost:'rd',quality:'rd',chassisTol:'rd',adEff:'ad',cash:'money',loan:'money',org:'money',deal:'money',matCost:'mat',rep:'ad'};
const PROF81_LOW=new Set(['lineCost','devTime','devCost','matCost','org','deal']);   // у этих меньше — лучше
const PROF81_SKIP=new Set(['convEarly']);   // «технологии завода на год раньше» — флаг, а не величина
function prof81Span(t){const m=String(t||'').match(/(\d{4})(?:\s*[–-]\s*(\d{4})?)?/);if(!m)return null;const a=+m[1],open=/[–-]\s*$/.test(String(t).trim())||/[–-]\s*(\)|$)/.test(String(t));return [a,m[2]?+m[2]:open?9999:a];}
function prof81Life(h){const S=HERO_START[h],H=HERO_PASS80[h],y0=S&&S.y||1895,y1=H&&H.leaves&&+H.leaves[0]>1894?+H.leaves[0]:9999;return [Math.min(y0,y1),y1];}
// период черты героя: [с, по, строка «Пути» или «весь путь героя»]
function prof81Period(h,key,v,sub){const H=HERO_PASS80[h];if(!H)return null;const cat=sub||PROF81_KEY[key];const re=cat&&PROF81_RE[cat];
  const good=sub?v>1:(PROF81_LOW.has(key)?v<1:key==='race'||key==='raceRep'?v>0:v>1);
  const alts=re?re.source.split('|'):[];   // сначала — строка с более точным словом (порядок слов в образце)
  const look=L=>{let best=null,bi=1e9;for(const x of (L||[])){const w=x[0]||'';for(let i=0;i<alts.length&&i<bi;i++)if(new RegExp(alts[i],'i').test(w)){const sp=prof81Span(x[1]);if(sp){best=[sp[0],sp[1],w];bi=i;}break;}}
    if(best&&best[0]===best[1]){const L2=prof81Life(h);best[1]=Math.max(best[1],L2[1]);}   // одна дата — начало черты, а не весь её срок
    return best;};
  let r=re?(good?look(H.str)||look(H.weak):look(H.weak)||look(H.str)):null;if(r)return r;const L=prof81Life(h);return [L[0],L[1],'весь путь героя'];}
const PROF81_C={};
function prof81Table(h){if(PROF81_C[h])return PROF81_C[h];const P=PIONEERS[h],b=P&&P.b,T={};if(!b||!HERO_PASS80[h])return PROF81_C[h]=T;
  for(const k in b){if(k==='seg'){T.seg={};for(const g in b.seg)T.seg[g]=prof81Period(h,'seg',b.seg[g],PROF81_RE[g]?g:'people');}
    else if(!PROF81_SKIP.has(k)&&typeof b[k]==='number'&&PROF81_KEY[k])T[k]=prof81Period(h,k,b[k]);}return PROF81_C[h]=T;}
function prof81K(p,t){if(!p)return 1;const d=t<p[0]?p[0]-t:t>p[1]+1?t-p[1]-1:0;return Math.max(0.5,1-0.05*d);}
let PROF81_PC=null,PROF81_ON=true;   // PROF81_ON=false — черты героя без годов (проверки движка заезда)
{const f0=PB;PB=function(){const b=f0.apply(this,arguments);try{const s=G;if(!PROF81_ON||!s||!b||s.brandRef||!HERO_PASS80[s.pioneer]||s.mode==='racer')return b;const t=yf(s),ck=mi(s);
    if(PROF81_PC&&PROF81_PC.b===b&&PROF81_PC.s===s&&PROF81_PC.t===ck)return PROF81_PC.o;const T=prof81Table(s.pioneer),o={...b};let ch=false;
    for(const k in T){if(k==='seg'){const sg={...(b.seg||{})};for(const g in T.seg){const kk=prof81K(T.seg[g],t);if(kk<1&&sg[g]!=null){sg[g]=1+(sg[g]-1)*kk;ch=true;}}o.seg=sg;continue;}
      const kk=prof81K(T[k],t);if(kk<1&&o[k]!=null){o[k]=(k==='race'||k==='raceRep')?o[k]*kk:1+(o[k]-1)*kk;ch=true;}}
    const r=ch?o:b;PROF81_PC={b,s,t:ck,o:r};return r;}catch(e){errQuiet(e);return b;}};}
// строка для карточки героя: что сейчас в силе, что сходит
function prof81HTML(s){try{if(!s||!HERO_PASS80[s.pioneer])return '';const T=prof81Table(s.pioneer),t=yf(s),L=[];const P=PIONEERS[s.pioneer];
    const nm=(k,g)=>g?({people:'народный класс',middle:'средний класс',lux:'люкс',sport:'спортивные',truck:'грузовики',mini:'малолитражки'}[g]||g):({lineCap:'мощности',lineCost:'цеха',workerEff:'выработка',race:'гонки',raceRep:'слава гонок',drvFee:'пилоты',rd:'КБ',devTime:'сроки разработки',devCost:'цена разработки',quality:'качество',chassisTol:'рамы',adEff:'реклама',cash:'капитал',loan:'кредит',org:'контора',deal:'покупка марок',matCost:'детали',outsrc:'поставщики'}[k]||k);
    const row=(k,p,g)=>{const kk=prof81K(p,t);L.push(`${nm(k,g)} — ${p[2]==='весь путь героя'?'весь путь героя':'«'+p[2]+'»'} (${p[0]}${p[1]>=9999?'–':p[1]!==p[0]?'–'+p[1]:''}): ${kk>=1?'в силе':'сходит, '+Math.round(kk*100)+' %'}`);};
    for(const k in T){if(k==='seg'){for(const g in T.seg)row('seg',T.seg[g],g);}else row(k,T[k]);}
    return L.length?`<p class="small" style="margin-top:4px"><b>Черты героя по годам:</b> ${L.map(esc).join('; ')}. <span class="muted">Вне своего периода черта сходит на 5 % в год, не ниже половины.</span></p>`:'';}catch(e){errQuiet(e);return '';}}
if(typeof heroPassHTML80==='function'){const f0=heroPassHTML80;heroPassHTML80=function(s){let h=f0.apply(this,arguments);try{const x=prof81HTML(s);if(x&&h){const i=h.lastIndexOf('</div>');h=i>=0?h.slice(0,i)+x+h.slice(i):h+x;}}catch(e){errQuiet(e);}return h;};}
