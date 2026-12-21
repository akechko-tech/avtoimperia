/* ================= 0.82 (82.12): ГРУЗОВОЙ РЫНОК ПОСЛЕ 1950 ГОДА =================
   Замер бота: «Ламборгини» к 1980 году жила грузовиками — 27 тыс. машин в год на кузове 1910 года с мотором малолитражки. Причины:
   1. ПОКУПАТЕЛЕЙ БЫЛО В 3–6 РАЗ БОЛЬШЕ, ЧЕМ ГРУЗОВИКОВ. Фирмы «на лошади», которых в 1920-х хватало, остались в расчёте навсегда: Италия 1980 года —
      519 тыс. желающих при 150 тыс. проданных. Удачный грузовик брал не чужих покупателей, а этих. Теперь к 1962 году запас сверх истории — треть рынка;
      продажи мира без игрока прежние: сила марок поднята ровно на столько же (trkLift82).
   2. РАБОТА — как в 1929 году: перевозки между городами — партия 2,6 т, тяжёлые — 8 т, эталон — полуторатонка с мотором в 350 сил. Теперь доли работ, партии
      и пробеги — по годам (США — продажи по полной массе, Европа — парк ФРГ), эталоны — свои у каждой работы.
   3. МОТОР ЛЕГКОВУШКИ В ТЯГАЧЕ ничего не стоил. Теперь — норма мощности на тонну полной массы (ФРГ, §35 StVZO: 6 л. с. с 1958 года, 8 — в 1970-х).
   Источники — research/0.82/econ/truck-market82.tsv. Старые партии переходят за два года (ageIn82). */
const TRK82={y0:1950,y1:1962,room:1.35,
  // доли грузовых работ среди четырёх: по району (до 1 т), по городу (1,5–3 т), между городами (4–9 т), тяжёлые грузы и магистраль
  us:{1950:[.55,.24,.15,.06],1960:[.64,.18,.12,.06],1970:[.78,.09,.08,.05],1980:[.86,.05,.04,.05],1990:[.91,.035,.02,.035],2000:[.93,.03,.015,.025]},
  eu:{1950:[.38,.36,.18,.08],1960:[.34,.4,.17,.09],1970:[.33,.4,.15,.12],1980:[.38,.36,.11,.15],1990:[.48,.28,.09,.15],2000:[.55,.23,.08,.14]},
  s:{city:{1950:1.6,1960:2.2,1975:2.5,2000:2.5},haul:{1950:3.2,1960:5,1970:6.5,2000:7},bulk:{1950:8,1962:14,1975:20,1990:24}},                 // партия, т
  d:{haul:{1950:160,1980:180},bulk:{1950:140,1965:215,1980:240,1995:300}},                      // км в день: тягачи США 1965 — 65 тыс. км в год, ФРГ 1980 — 66,5 тыс.
  pw:{1950:4,1958:6,1970:6,1973:8,1985:9,2000:10},                                              // л. с. на тонну полной массы
  ref:{city:[[1950,{e:'e71',g:'g7',c:'c15',k:'k4',b:'b7',w:'w11'}],[1959,{e:'e81t5',g:'g7',c:'c14',k:'k4',b:'b93',w:'w11'}],[1970,{e:'e61',g:'g10',c:'c14',k:'k8',b:'b93',w:'w12'}],[1984,{e:'e68',g:'g10',c:'c14',k:'k8',b:'b93',w:'w14'}],[1991,{e:'e40',g:'g10',c:'c14',k:'k8',b:'b93',w:'w14'}]],
    haul:[[1950,{e:'e71',g:'g7',c:'c15',k:'k4',b:'b92',w:'w11'}],[1959,{e:'e70',g:'g7',c:'c15',k:'k4',b:'b94',w:'w11'}],[1964,{e:'e57',g:'g10',c:'c24',k:'k8',b:'b94',w:'w12'}]],
    haul2:[[1950,{e:'e71',g:'g7',c:'c15',k:'k4',b:'b92',w:'w11'}],[1978,{e:'e57',g:'g10',c:'c24',k:'k8',b:'b94',w:'w12'}]],   // Индия, Китай, СССР, Корея, Чехословакия, Япония до 1970: четыре-пять тонн держались дольше (ЗИЛ-130, «Цзефан», Tata 1210)
    bulk:[[1950,{e:'e70',g:'g7',c:'c15',k:'k4',b:'b13',w:'w11'}],[1964,{e:'e57',g:'g10',c:'c24',k:'k8',b:'b86',w:'w12'}],[1970,{e:'e56',g:'g10',c:'c24',k:'k8',b:'b86',w:'w12'}],[1986,{e:'e69',g:'g10',c:'c24',k:'k8',b:'b87',w:'w14'}]]}};
const TRK82_LATE=new Set(['in','cn','ru','kr','cz']);
function trkLag82(c){return TRK82_LATE.has(c)?14:c==='jp'?8:0;}   // на сколько лет позже Европы растут партии и пробеги (оценка)
const TRK82_W=['van','city','haul','bulk'];
function trkF82(s){const t=yf(s);return t<=TRK82.y0?0:clamp((t-TRK82.y0)/(TRK82.y1-TRK82.y0),0,1)*(typeof ageIn82==='function'?ageIn82(s):1);}
/* ---------- 1. сколько покупателей ---------- */
const truckPool82raw=truckPool;
// c, s → {p — запас покупателей, d — на сколько поднять силу марок, чтобы без игрока мир продавал столько же}
function trkRoom82(c,s){const p0=truckPool82raw(c,s),f=trkF82(s);if(!(f>0)||!(p0>0))return {p:p0,d:0};
  const S=segAnnual(c,'truck',s)/12*SEASON[s.m];if(!(S>0)||p0<=S*TRK82.room)return {p:p0,d:0};
  const p=Math.exp(Math.log(p0)*(1-f)+Math.log(S*TRK82.room)*f),lg=x=>Math.log(x/(1-x));return {p,d:lg(Math.min(.97,S/p))-lg(Math.min(.97,S/p0))};}
truckPool=function(c,s){return trkRoom82(c,s).p;};
function trkLift82(c,s){return trkRoom82(c,s).d;}
{const f0=kappa;kappa=function(c,g,s){const k=f0.apply(this,arguments);return g==='truck'&&k>-50?k+trkLift82(c,s||G):k;};}
{const f0=brandK;brandK=function(c,g,s){const k=f0.apply(this,arguments);return g==='truck'&&k>-50?k+trkLift82(c,s||G):k;};}
/* ---------- 2. работа по годам ---------- */
function trkSh82(c,t){const T=TRK82[c==='us'?'us':'eu'],ys=Object.keys(T).map(Number);let a=ys[0],b=ys[ys.length-1];for(const y of ys){if(y<=t)a=y;if(y>=t){b=y;break;}}const f=b>a?(t-a)/(b-a):0;return T[a].map((x,i)=>x+(T[b][i]-x)*f);}
{const f0=truckUseSh;truckUseSh=function(c,s,md){const o=f0.call(this,c,s),f=trkF82(s);if(f>0){const k=TRK82_W.reduce((a,u)=>a+(o[u]||0),0),v=trkSh82(c,yf(s));TRK82_W.forEach((u,i)=>{o[u]=(o[u]||0)*(1-f)+v[i]*k*f;});}
  if(md)TUSE.forEach(u=>{if(!jobFits(u,md))o[u]=0;});return o;};}
function trkRefRow82(u,y,c){const L=TRK82.ref[u==='haul'&&(TRK82_LATE.has(c)||c==='jp'&&y<1970)?'haul2':u];if(!L)return null;let r=null;for(const x of L)if(x[0]<=y)r=x[1];return r;}
{const f0=truckRef;truckRef=function(u,y,c){const r=f0.apply(this,arguments),q=y>TRK82.y0&&(typeof G==='undefined'||!G||trkF82(G)>.5)?trkRefRow82(u,y,c):null;return q?{...q,t:'t0',ref:1,rl:r.rl}:r;};}
// мощность на тонну: ниже нормы — дороже каждый тонно-километр (подъёмы на низшей передаче, ремонт, в ФРГ — и запрет)
function trkPw82(md,s){const b=byId(BODIES,md.b);if(!b||!b.truck||!(b.pay>0))return null;const ch=charOf(md,s.y),m=(ch.kg||0)/1000+(ch.cap||b.pay),n=tabAt(TRK82.pw,yf(s));return {x:ch.hp/Math.max(.5,m),n,m};}
// кузов, у которого есть преемник: без цельнометаллической кабины, с клёпаной рамой — шофёр и ремонт дороже (через 10 лет после преемника — на 12 %)
const TRK82_NEXT={b7:1959,b8:1947,b12:1959,b13:1962};
function trkOld82(md,t){const n=md&&TRK82_NEXT[bodyRoot(md.b)];return n?.12*clamp((t-n)/10,0,1):0;}
{const f0=truckCost;truckCost=function(md,u,c,s,P){const U=TRUCK_USE[u],f=trkF82(s);if(!(f>0)||!U||(U.m&&U.m!=='t'))return f0.apply(this,arguments);
  const t=yf(s),tl=t-trkLag82(c),s0=U.s,d0=U.d;let r;try{if(TRK82.s[u])U.s=s0+(tabAt(TRK82.s[u],tl)-s0)*f;if(TRK82.d[u])U.d=d0+(tabAt(TRK82.d[u],tl)-d0)*f;r=f0.apply(this,arguments);}finally{U.s=s0;U.d=d0;}
  const o=trkOld82(md,t);if(o>0)r.cpk*=1+o*f;
  const w=trkPw82(md,s);if(w&&w.x<w.n){const k=1+(Math.pow(w.n/Math.max(.3,w.x),.8)-1)*f;r.cpk*=k;r.weak82=w;}return r;};}
// какой работе принадлежит кузов в списке «Новая модель»
{const f0=kindPool;kindPool=function(kind,s,body){if((kind==='van'||kind==='truck')&&trkF82(s)>.5){const b=byId(BODIES,body||(BODIES.find(b=>kindBodyOk(kind,b))||{}).id)||{},p=b.pay||1.5,sh=truckUseSh(s.country,s);return truckPool(s.country,s)*sh[p<=1.2?'van':p<=3?'city':p<8?'haul':'bulk'];}return f0.apply(this,arguments);};}
Object.assign(TRUCK_USE.haul,{who:'большие партии между соседними городами'});
// подсказка на карточке: мотор слаб для такого груза
{const f0=truckHint;truckHint=function(md,s){let h=f0.apply(this,arguments);try{if(h&&trkF82(s)>.5){const w=trkPw82(md,s);if(w&&w.x<w.n)h+=`<p class="small warn">Мотор слаб для такого груза: ${w.x.toFixed(1).replace('.',',')} л. с. на тонну полной массы, в ${s.y} году нужно ${w.n.toFixed(0)}. Тонно-километр дороже — нужен мотор от ${Math.ceil(w.n*w.m/5)*5} л. с.</p>`;}}catch(e){errQuiet(e);}return h;};}
