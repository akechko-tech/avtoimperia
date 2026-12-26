/* ===== 0.81 · экономика, 81.48 (решения автора 14 декабря): ТРИ ПОДКЛАССА «ВНЕДОРОЖНИКА» И РЫНОК ДОРОГИХ СПОРТИВНЫХ МАШИН =====
   1. «Внедорожник» — три подкласса, как у легковых: народный (Нива, Suzuki Samurai и Jimny, Wrangler, RAV4), средний (Cherokee, Explorer,
      Pajero, Discovery) и роскошный (Range Rover, Mercedes G, Land Cruiser, Navigator, Escalade). Подкласс — по отделке на кузове
      вездехода: «Базовая» — народный, «Люкс» — роскошный, остальное — средний. Цена подкласса (research/0.81/econ/suv-tiers81.tsv):
      народный — около 0,6–0,9 средней новой машины, средний — 0,8–1,5, роскошный — от 2 (Range Rover 1994–1998 — 2,8–3,0): в игре —
      0,7, 1,15 и 2,6 цены «Среднего». Доли подклассов в классе: США 1975–1985 — около 30 / 69 / 1, 1990–1995 — 10 / 88 / 2, 1996–2000 —
      10 / 86 / 4 (Ward's, Automotive News; 1975–1985 — оценка); Британия 1989 — 45 / 33 / 22, 1995 — 30 / 58 / 12 (Toyota GB; доли —
      оценка по ценовым полосам); прочие страны — 30 / 55 / 15 (оценка).
   2. Дорогие спортивные машины (Ferrari, Lamborghini, Aston Martin, Maserati, Porsche, Jaguar E-Type, Mercedes SL) — свой рынок «Суперкар».
      Было: машина в 3–5 раз дороже цены спортивного класса (Lamborghini 350 GT в 1964 году — $13 900 при классе $4 060) судилась по цене
      класса Mustang и почти не продавалась. Теперь спортивная модель дороже двух цен класса — в «Суперкаре»: свой объём рынка по выпуску
      марок (research/0.81/econ/sport-prod81.tsv: около 12 тыс. машин в год во второй половине 1950-х, 25 тыс. в 1960-х, 30 тыс. в 1970-х,
      43 тыс. в 1980-х, 50 тыс. в 1990-х), по странам — США около 40 % (Ferrari — 40 % в 1960-х, 25–31 % в 1980-х; E-Type — 68 %),
      ФРГ, Британия, Италия, Франция, Япония (с 1980-х); цена класса — 3,5–4,5 цены спортивного (оценка по ценам Ferrari и Lamborghini). */
/* 83.34: в 1960-х роскошных — сотни машин в год (Jeep Super Wagoneer — около 1 485 штук за 1966–1969 годы; Curbside Classic) */
const SUVT81={us:{1946:[.55,.45,0],1963:[.5,.498,.002],1966:[.45,.545,.005],1970:[.4,.594,.006],1975:[.3,.69,.01],1985:[.25,.74,.01],1990:[.1,.88,.02],1996:[.1,.86,.04],2000:[.1,.86,.04]},uk:{1989:[.45,.33,.22],1995:[.3,.58,.12]},def:{1970:[.3,.55,.15]}};
const SUVT81_YS={},SUVT81_C={};
function suvTier81(c,t){const C=SUVT81_C[c];if(C&&C.t===t)return C.v;const T=SUVT81[c]||SUVT81.def,ys=SUVT81_YS[c]||(SUVT81_YS[c]=Object.keys(T).map(Number).sort((a,b)=>a-b));let a=ys[0],b=ys[ys.length-1];for(const y of ys){if(y<=t)a=y;if(y>=t){b=y;break;}}
  const f=b>a?(t-a)/(b-a):0,v=T[a].map((x,i)=>x+(T[b][i]-x)*f);SUVT81_C[c]={t,v};return v;}
const SUVT81_P={suvp:0.7,suv:1.15,suvl:2.6},SUVT81_I={suvp:0,suv:1,suvl:2},SUVT81_OUT={suvp:'people',suv:'middle',suvl:'lux'};
segSuv81=function(md){if(!(md&&!md.probe&&suvBody81(md.b)))return null;return md.t==='t0'?'suvp':md.t==='t2'?'suvl':'suv';};
const EXO_W81={1945:0,1947:1500,1950:5000,1955:12000,1960:18000,1965:25000,1970:28000,1975:30000,1980:37000,1985:43000,1990:50000,1995:50000,2000:52000};
const EXO_D81={us:{1945:.45,1980:.4,2000:.38},de:{1945:.12,1980:.15},uk:{1945:.14,1980:.12},it:{1945:.1,1980:.08},fr:{1945:.07,1980:.06},jp:{1945:0,1970:.02,1985:.08,1995:.1}};
const EXO_MIN81=2;   // спортивная модель дороже двух цен класса — в «Суперкаре»
function exoK81(t){return 3.5+Math.max(0,Math.min(1,(t-1950)/50));}   // цена класса «Суперкар» к цене спортивного: 3,5 (1950) → 4,5 (2000)
function segExo81(md){try{if(!md||md.probe||md.t!=='t3'||!(md.price>0)||typeof G==='undefined'||!G||!G.y)return null;const t=mi(G);if(md._exo81&&md._exo81.t===t&&md._exo81.p===md.price)return md._exo81.v;
    const v=EXO_W81&&tabAt(EXO_W81,yf(G))>0&&md.price>=EXO_MIN81*prefP('sport',G.country,G)?'exo':null;md._exo81={t,p:md.price,v};return v;}catch(e){return null;}}
SEGK.push('suvp','suvl','exo');CARSEG.push('suvp','suvl','exo');for(const g of ['suvp','suvl','exo'])if(!ALLSEG.includes(g))ALLSEG.push(g);
Object.assign(KIND_NAME,{suvp:'Внедорожник народный',suvl:'Внедорожник роскошный',exo:'Суперкар'});KIND_NAME.suv='Внедорожник';
SEG.suvp={name:'Внедорожник народный'};SEG.suvl={name:'Внедорожник роскошный'};SEG.exo={name:'Суперкар'};Object.assign(KIND_TRIM,{suvp:'t0',suvl:'t2',exo:'t3'});
CHAR_W.suvp={...CHAR_W.suv,econ:0.16,comf:0.16};CHAR_W.suvl={...CHAR_W.suv,comf:0.3,econ:0.04,perf:0.14,cap:0.14};CHAR_W.exo={...CHAR_W.sport};
for(const T of [QG,ALPHA_P,typeof TASTE_US!=='undefined'?TASTE_US:null])if(T){if(T.suv!==undefined){if(T.suvp===undefined)T.suvp=T.suv;if(T.suvl===undefined)T.suvl=T.suv;}if(T.sport!==undefined&&T.exo===undefined)T.exo=T.sport;}
for(const c in PREF_C){const P=PREF_C[c];if(P.suvp===undefined)P.suvp=P.suv;if(P.suvl===undefined)P.suvl=P.suv;if(P.exo===undefined)P.exo=P.sport;}
if(typeof EXT_ADJ!=='undefined'){EXT_ADJ.suvp=EXT_ADJ.suvp||['people'];EXT_ADJ.suvl=EXT_ADJ.suvl||['lux'];EXT_ADJ.exo=EXT_ADJ.exo||['sport'];}
if(typeof SEG_INTO!=='undefined'){SEG_INTO.suvp='в класс «Внедорожник народный»';SEG_INTO.suvl='в класс «Внедорожник роскошный»';SEG_INTO.exo='в класс «Суперкар»';}
const EXO81_C={};   // горячая функция (каждый вызов segAnnual «Спортивного») — помним последний месяц по стране
function exoAnnual81(c,t){const C=EXO81_C[c];if(C&&C.t===t)return C.v;const W=tabAt(EXO_W81,t),D=EXO_D81[c],v=D?W*tabAt(D,t):0;EXO81_C[c]={t,v};return v;}
let segAnnual0_81=null;   // «Спортивный» по прежней таблице — до вычета суперкаров
{const f0=segAnnual;segAnnual0_81=(c,s)=>f0(c,'sport',s);segAnnual=function(c,g,s){const t=yf(s);
  if(g==='suv'||g==='suvp'||g==='suvl'){const tot=f0(c,'suv',s);if(!(tot>0))return 0;return tot*suvTier81(c,t)[SUVT81_I[g]];}
  if(g==='exo')return exoAnnual81(c,t);
  if(g==='sport'){const v=f0(c,g,s);return Math.max(v*0.5,v-exoAnnual81(c,t));}   // дорогие спортивные — из спортивного класса (не меньше половины класса)
  return f0(c,g,s);};}
/* 83.34 п. 3: «Роскошный» к цене «Среднего класса» — по годам: 1,6 у Super Wagoneer 1966–1970 ($5 978), 2,6–3,0 у Range Rover к 1990-м */
const SUVL83_P={1965:1.6,1970:1.6,1978:1.9,1984:2.2,1990:2.6,1999:2.8};
{const f0=prefP;prefP=function(g,c,s){if(g==='suvl')return tabAt(SUVL83_P,yf(s||G))*f0('middle',c,s);if(g==='suvp'||g==='suv')return SUVT81_P[g]*f0('middle',c,s);if(g==='exo')return exoK81(yf(s||G))*f0('sport',c,s);return f0(g,c,s);};}
function kappa81base(f0,c,g,s){if(g==='suvp'||g==='suvl'){const S=segAnnual(c,g,s),M=segAnnual(c,'middle',s);if(!(S>0)||!(M>0))return -99;return f0(c,'middle',s)+Math.log(S/M);}
  if(g==='exo'){const S=segAnnual(c,'exo',s),M=segAnnual(c,'sport',s);if(!(S>0)||!(M>0))return -99;return f0(c,'sport',s)+Math.log(S/M);}return f0(c,g,s);}
/* сила класса по объёму: у подклассов внедорожника и «Суперкара» своя цена (дороже — меньше семей по карману), поэтому сдвиг «по доле объёма»
   от соседнего класса не даёт нужного числа покупок (замер: Италия 1964 — 26 суперкаров в месяц вместо ~200). Раз в год на страну
   (по середине года, между серединами — по прямой) — поправка подбором: рынок без игрока считается три раза, и сила класса сдвигается так, чтобы его объём к объёму
   соседа был как в таблице: у «Суперкара» — к «Спортивному», у подклассов внедорожника — к «Среднему». «Спортивный» теряет ушедших
   в «Суперкар» без подбора: его сила — прежняя плюс логарифм доли, что осталась (класс выверен по истории, сдвиг мал и точен). */
let KCAL81_BUSY=0,KCAL81_IT=2;   // два подбора: после первого сдвига ошибка — доли процента (v60)
const KCAL81_G=['suvp','suv','suvl','exo'],KCAL81_REF={suvp:'middle',suv:'middle',suvl:'middle',exo:'sport'},KCAL81={};
function kcal81(c,s,Y){const key=c+'|'+Y+'|'+(s.diff||'');let D=KCAL81[key];if(D)return D;D=KCAL81[key]={};KCAL81_BUSY++;   // пустая поправка, пока подбор идёт (без зацикливания)
  try{const s2=Object.assign({},s,{y:Y,m:6}),gs=KCAL81_G.filter(g=>segAnnual(c,g,s2)>0&&kappa(c,g,s2)>-50);if(!gs.length)return D;
    const kap={};CARSEG.forEach(g=>kap[g]=kappa(c,g,s2));MOTOSEG.forEach(g=>kap[g]=kappa(c,g,s2));const E={};
    for(let it=0;it<KCAL81_IT;it++){const R=mkCountry(c,s2,[],null,kap);
      for(const g of gs){const rf=KCAL81_REF[g],zr=R.segs[rf]&&R.segs[rf].size,Ar=segAnnual(c,rf,s2),z=R.segs[g]&&R.segs[g].size;if(!(zr>0)||!(Ar>0)||!(z>0))continue;
        const tg=segAnnual(c,g,s2)/Ar*zr,d=Math.max(-6,Math.min(6,Math.log(tg/z)));kap[g]+=d;E[g]=(E[g]||0)+d;}}
    Object.assign(D,E);}catch(e){errQuiet(e);}finally{KCAL81_BUSY--;}return D;}
const KC81_G=new Set(['sport','suvp','suv','suvl','exo']);let KC81_M=null;   // поправка силы класса — раз в месяц на страну и класс (kappa зовут тысячи раз за ход)
function kc81Corr(c,g,S){const t=mi(S),d=S.diff||'';if(!KC81_M||KC81_M.t!==t||KC81_M.d!==d)KC81_M={t,d,m:new Map()};/* поправка зависит от страны, класса, месяца и уровня — не от копии партии */const M=KC81_M.m,key=c+g;let v=M.get(key);if(v!==undefined)return v;
  if(g==='sport'){v=0;const x=exoAnnual81(c,yf(S));if(x>0){const a=segAnnual0_81(c,S),n=segAnnual(c,'sport',S);if(a>0&&n>0)v=Math.log(n/a);}}
  else{const tt=yf(S)-0.5,Y=Math.floor(tt),f=tt-Y,a=kcal81(c,S,Y)[g]||0,b=f>0?kcal81(c,S,Y+1)[g]||0:a;v=a+(b-a)*f;}   // 0.82: ровно на середине года следующий год не нужен — иначе подбор звал подбор следующего года и так до переполнения стека (партия 1980 года: десятки секунд)
  if(!KCAL81_BUSY)M.set(key,v);return v;}   // пока идёт подбор — не запоминаем (поправка ещё не готова)
{const f0=kappa;kappa=function(c,g,s){const k=kappa81base(f0,c,g,s);if(!(k>-50)||!KC81_G.has(g))return k;return k+kc81Corr(c,g,s||G);};}   // между серединами лет — по прямой
// имя новой марки в этих классах — как в соседнем: та же разница с силой класса, что у «Среднего» (у «Суперкара» — у «Спортивного»)
const BK81_REF={suvp:'middle',suv:'middle',suvl:'middle',exo:'sport'};
// (разница сил класса и соседа — без двух полных kappa: доля объёма и поправки подбором; kappa зовёт ghostShare — дорого)
{const f0=brandK;brandK=function(c,g,s){const ref=BK81_REF[g];if(!ref)return f0.apply(this,arguments);const b=f0.call(this,c,ref,s);
  try{const S=s||G,A=segAnnual(c,g,S),Ar=segAnnual(c,ref,S);if(A>0&&Ar>0)return b+Math.log(A/Ar)+kc81Corr(c,g,S)-(KC81_G.has(ref)?kc81Corr(c,ref,S):0);}catch(e){errQuiet(e);}return b;};}
{const f0=segIn80;segIn80=function(md,c,s){const g=f0(md,c,s);if((g==='suvp'||g==='suvl'||g==='suv')&&!(segAnnual(c,g,s)>0))return SUVT81_OUT[g];if(g==='exo'&&!(segAnnual(c,'exo',s)>0))return 'sport';return g;};}
/* дилеры суперкара: покупатель Ferrari едет за машиной в другой город — марке хватает горстки салонов (у Ferrari в США 1960-х — два
   импортёра на побережьях, у Ford — 6 тыс. дилеров). Охват класса «Суперкар» — от сети в 10 % обычной нужной сети страны (не меньше трёх).
   Прежний «покупатель, не считающий денег» (10k-balance71.js) остался у спортивных машин в 1,5–2 цены класса; дороже — этот класс. */
const EXO_NEED81=0.1;
function exoReach81(s,c){const d=dealerCount(s,c);if(!d)return 0;return Math.pow(Math.min(1,d/Math.max(3,EXO_NEED81*dealerNeed(c,s))),0.7);}
{const f0=mkCountry;mkCountry=function(c,s,models,ov,kap,rhoOv){const R=f0.apply(this,arguments);if(kap||rhoOv!=null||!models||!models.length)return R;
  try{const ex=models.filter(m=>m.probe?m.probe.g==='exo':segIn80(m,c,s)==='exo');if(!ex.length)return R;const r1=exoReach81(s,c);if(!(r1>R.rho))return R;
    const R2=f0.call(this,c,s,ex,ov,null,r1),z=R.segs.exo,z2=R2.segs.exo;if(!z||!z2)return R;
    R.buyers+=(z2.inc+z2.you)-(z.inc+z.you);Object.assign(z,{inc:z2.inc,you:z2.you,size:z2.size});ex.forEach(m=>{R.by[m.id]=R2.by[m.id]||0;});R.exoRho81=r1;}catch(e){errQuiet(e);}return R;};}
// проходимость — и в народном, и в роскошном
{const f0=classCompare;classCompare=function(md,s){const C=f0(md,s);try{const k=kindKey(md);if(C&&(k==='suvp'||k==='suvl')&&C.ref&&C.ref.md&&!C.off81){const f=Math.pow(offroad81(md)/Math.max(0.05,offroad81(C.ref.md)),0.3);if(Math.abs(f-1)>1e-6){C.S*=f;C.off81=f;}}}catch(e){errQuiet(e);}return C;};}
