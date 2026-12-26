/* ================= 0.82 · живой заезд, 82.28 и 82.5: ТРАССА, ОБОРУДОВАННАЯ ПО ТРЕБОВАНИЯМ СВОЕГО ГОДА =================
   Слово автора (18 декабря, Гран-при Бразилии 1984 года): «Недостаточно просто положить дорогу для гонок — её нужно оборудовать по
   требованиям организаторов»: зоны безопасности, гравий, барьеры, отбойники, трибуны, реклама. И «Нет стены» (19 декабря).
   Раньше обочину автодрома строил тот же генератор, что у деревенской дороги: дерево у кромки, забор, стог — и сходы «удар о дерево».
   Теперь после расстановки декораций круг получает «оборудование» по эпохе и виду трассы:
     — вид: автодром (auto), городская (city), кольцо из дорог (road), овал (oval);
     — эпоха: 0 — до 1930, 1 — 1930–1965, 2 — 1966–1971, 3 — 1972–1989, 4 — с 1990;
     — ширина зоны вылета — по скорости поворота; за ней барьер эпохи; ближе барьера нет ни дерева, ни дома, ни столба;
     — удар о каждый барьер — свой: тюки и шины мягкие, отбойник скользящий, бетон жёсткий; гравий тормозит и держит.
   Таблица эпох с источниками — research/0.82/circuit-dress82.tsv. Облик — 49m-dress82.js (сессия «0.82 · 3D»): рисует T.dress82.runs и items,
   их собирает dressRuns82; в 2D — спрайты 47d-dress2d82.js. */
const DRESS82={
  // база — от края дороги до барьера на прямой, м; k — ширина зоны вылета на м/с скорости поворота сверх 14 м/с; mx — не шире; c — чем стоит на прямой и в повороте; grav — гравий в зоне; clear — деревья и дома не ближе, м от края (где барьера нет)
  auto:[null,
    {base:0,k:0.12,mx:7,line:'',turn:'straw',clear:6,grav:0},
    {base:4,k:0.16,mx:9,line:'',turn:'rail1',clear:7,grav:0},
    {base:4.5,k:0.27,mx:13.5,line:'rail2',turn:'tyres',clear:8,grav:1975},
    {base:5,k:0.32,mx:13.5,line:'rail3',turn:'tyresb',clear:9,grav:1}],
  city:[null,
    {base:0,k:0,mx:1.8,line:'',turn:'straw',clear:0,grav:0},
    {base:1.3,k:0,mx:1.6,line:'',turn:'rail1',clear:0,grav:0},
    {base:1.2,k:0.04,mx:2.4,line:'rail2',turn:'rail2',clear:0,grav:0},
    {base:1.2,k:0.05,mx:3,line:'rail3',turn:'tyresb',clear:0,grav:0}],
  road:[null,
    {base:0,k:0.05,mx:3,line:'',turn:'straw',clear:0,grav:0},
    {base:2,k:0.05,mx:3.2,line:'',turn:'rail1',clear:0,grav:0},
    {base:2,k:0.08,mx:4.5,line:'rail2',turn:'rail2',clear:0,grav:0},
    {base:2.4,k:0.18,mx:9,line:'rail3',turn:'tyresb',clear:0,grav:1}],
  oval:[null,
    {base:0.7,k:0,mx:0.7,line:'wood',turn:'wood',clear:16,grav:0},
    {base:0.7,k:0,mx:0.7,line:'conc',turn:'conc',clear:18,grav:0},
    {base:0.7,k:0,mx:0.7,line:'concn',turn:'concn',clear:20,grav:0},
    {base:0.7,k:0,mx:0.7,line:'concn',turn:'concn',clear:20,grav:0}]};
/* 83.17, Северная петля: до перестройки 1970–1971 годов лес и насыпи стоят у самой дороги, ни отбойников, ни соломы; после — отбойники вдоль всего круга и обочины пошире (Википедия) */
const NORD_DR83={base:0,k:0,mx:0,line:'',turn:'',clear:2.2,grav:0},NORD_DR83B={base:1.8,k:0.16,mx:7,line:'rail2',turn:'rail2',clear:4,grav:0};
// чем ударились: отскок, доля повреждений, вид удара
const BAR82={straw:{e:0.08,d:0.3,k:'straw82',h:0.7},rail1:{e:0.18,d:0.6,k:'rail82',h:0.75},rail2:{e:0.18,d:0.6,k:'rail82',h:1},rail3:{e:0.18,d:0.55,k:'rail82',h:1.15},
  tyres:{e:0.1,d:0.35,k:'tyres82',h:1.05},tyresb:{e:0.1,d:0.3,k:'tyres82',h:1.15},wood:{e:0.12,d:0.7,k:'fence',h:1},conc:{e:0.15,d:0.9,k:'wall',h:1},concn:{e:0.15,d:0.9,k:'wall',h:1.05}};
const CITY82=/monaco|pau|macau|long_beach|detroit|belle_isle|toronto|surfers|norisring|alemannenring|lakefront|boavista|pedralbes|valentino|trefontane|trois_rivieres|fiera|livorno|cambre|lyon47|skarpnack|vram|adelaide_street|birmingham|montjuic/;
const ROAD82=/^(nurb|spa|sarthe|gueux|targa|avus|lasarte|tripoli|ards|comminges|dieppe|lyon|iom|strasbourg|tours|savannah|santamonica|sf1915|roma|montichiari|savio|bologna|giogo|terramar)$|m83r_|sarthe|gueux|rouen|bremgarten|charade|sudschleife|brno30|brno49|florio|monsanto|bathurst|rabelov|aindiab|circuit_mont_tremblant0/;
function era82(y){return y<1930?0:y<1966?1:y<1972?2:y<1990?3:4;}
// вид трассы для оборудования; null — дорога как есть (дорожные гонки, ралли, подъёмы, рекорды, дощатые треки, Бруклендс)
function kind82(T){const rc=T.rc,c=T.cfg;if(!rc||!T.closed&&!(T.real&&(rc.t==='circuit'||rc.t==='endurance'))||rc.rec||rc.dx)return null;if(rc.track==='board'||rc.track==='brooklands'||c.terr==='beach'||c.terr==='salt'||c.terr==='snow')return null;if(c.oval)return rc.y>=1930?'oval':null;
  if(rc.t!=='circuit'&&rc.t!=='endurance')return null;const id=T.real&&T.real.d?T.real.d.id||'':'';if(CITY82.test(id)||rc.track==='monaco')return 'city';if(id){if(/^m83r_(nord|gesamt|sud|monza\d\d)$/.test(id))return "auto";/* 83.17: гоночная трасса в лесу, а не деревенская дорога */if(/^m81c_spa$|^m81c_charade$/.test(id))return rc.y>=1979?'auto':'road';if(rc.y<1930)return /monza|montlhery|miramas|sitges|solitude0/.test(id)?'auto':'road';/* до 1930 года автодромов единицы — остальное дороги */return ROAD82.test(id)?'road':'auto';}
  return rc.y>=1950?'auto':'road';}
// скорость машины эпохи по точкам круга, м/с: сцепление и тормоза года, наибольшая — года
function vRef82(T){const y=T.rc.y,g=GRAV*(y<1960?0.8:y<1972?1.1:y<1980?1.6:2.1),vm=(y<1950?230:y<1966?260:300)/3.6,n=T.n,K=new Float32Array(n),V=new Float32Array(n);
  for(let i=0;i<n;i++){let k=0;for(let d=-2;d<=2;d++)k+=T.K[((i+d)%n+n)%n];K[i]=k/5;V[i]=Math.min(vm,Math.sqrt(g/Math.max(1e-5,Math.abs(K[i]))));}
  for(let q=0;q<2;q++){for(let i=n-1;i>=0;i--){const a=V[(i+1)%n];V[i]=Math.min(V[i],Math.sqrt(a*a+2*g*0.8*T.step));}for(let i=0;i<n;i++){const a=V[(i-1+n)%n];V[i]=Math.min(V[i],Math.sqrt(a*a+2*Math.min(4.5,300/Math.max(10,a))*T.step));}}
  return {V,K};}
// вещи деревенской дороги, которым у автодрома не место
const HOUSE82=/house|farm|cottage|izba|villa|barn|fachwerk|pub|cafe|church|windmill|mill_ru|minaret|campanile|torii/;
const VILL82=new Set(['fence','fence_ru','hedge','wall','vine','gstone','cart','well','stog','hay','km','verst','cliff','lamp','sbag','ftree']);
const KEEP82=new Set(['banner','rlm','stand','pits','tsign','sea','rgate','rhut','billboard']);
function dress82(T){T.dress82=null;const kd=kind82(T);if(!kd)return;const y=T.rc.y,rid=T.real&&T.real.d?T.real.d.id||'':'';let er=era82(y);
  // дорожные кольца: отбойники — с 1969–1971 (кампания гонщиков за безопасность); на Сарте в поворотах — раньше, после 1955 года (оценка)
  if(kd==='road'){if(y<(rid==='m83r_nord'?1971:1969)&&er>1)er=1;if(/sarthe/.test(rid)&&y>=1956&&er<2)er=2;}const nd83=/^m83r_(nord|gesamt|sud)$/.test(rid);if(nd83&&y>=1971&&er<3)er=3;const D=nd83&&er?(er<3?NORD_DR83:NORD_DR83B):DRESS82[kd][er]||(er===0&&kd!=='oval'?{base:0,k:0,mx:0,line:'',turn:'',clear:kd==='auto'?5:0,grav:0}:null);if(!D)return;/* до 1930 года барьеров нет, но круг — уже место гонки: боксы, помост стартёра, зрители за канатом */
  const n=T.n,W=T.W,st=T.step,ix=j=>((j%n)+n)%n,{V,K}=vRef82(T),SL=typeof branchLims==='function'?branchLims(T):null,bk=kd==='oval'&&typeof bank82==='function'?bank82(T):null;
  // o[sd] — расстояние от края дороги до барьера (0 — барьера нет), b[sd] — чем стоит, gr[sd] — откуда начинается гравий (0 — нет)
  const S=[1,-1].map(sd=>({sd,o:new Float32Array(n),b:new Array(n).fill(''),gr:new Float32Array(n),turn:new Uint8Array(n)}));
  let sum=0;for(let i=0;i<n;i++)sum+=T.K[i];const out0=bk?bk.sd:sum>0?-1:1;
  for(const Q of S){const sd=Q.sd,w=new Float32Array(n);
    if(kd==='oval'){if(sd!==out0)continue;const ln=D.line==='wood'&&bk&&bk.deg>=9?'conc':D.line;/* Индианаполис и асфальтовые овалы с виражом — стена, ярмарочные круги — доски */for(let i=0;i<n;i++){Q.o[i]=D.base;Q.b[i]=ln;}}
    else if(D.turn){// зона вылета: снаружи поворота, от торможения до выхода; ширина — по скорости в повороте
      for(let i=0;i<n;i++){const k=K[i];if(Math.abs(k)<1/420||k*sd>0)continue;const v=V[i];if(v>78&&Math.abs(k)<1/330)continue;const z=clamp(D.base+Math.max(0,v-14)*D.k,D.turn==='straw'?1.6:1.2,D.mx),L=Math.round(clamp(v*0.9,16,60)/st);
        for(let d=-Math.round(L*0.5);d<=L;d++){const j=ix(i+d);if(z>w[j])w[j]=z;Q.turn[j]=1;}}
      for(let i=0;i<n;i++){if(Q.turn[i]){Q.o[i]=w[i];Q.b[i]=D.turn;}else if(D.line){Q.o[i]=D.base;Q.b[i]=D.line;}}}
    if(typeof osmBar82==='function')osmBar82(T,Q,D,er,kd,y);
    // чего не заслонять: мосты, тоннели, вода у пляжа, пит-лейн; соседняя ветка трассы и внутренняя сторона крутого поворота — барьер ближе
    for(let i=0;i<n;i++){if(!Q.o[i])continue;const bar=T.bar[i],key=sd>0?'L':'R';let lim=SL?SL[i*2+(sd>0?0:1)]:14;if(lim<14)lim-=0.6;
      let km=0;for(let d=-3;d<=3;d++){const k=T.K[ix(i+d)]*sd;if(k>km)km=k;}if(km>0)lim=Math.min(lim,0.82/km-W/2-0.6);
      const pit=T.pit&&sd===T.pit.sd&&Math.max(T.pitX?T.pitX[i]:0,T.pitFlat?T.pitFlat[i]:0,T.plWall?T.plWall[i]:0)>0;
      if(pit||bar&&(bar.par||bar.sea)||T.tunAt&&T.tunAt[i]||T.bridge&&T.bridge[i]||lim<0.9||bar&&bar[key]&&bar[key]<W/2+1){Q.o[i]=0;Q.b[i]='';continue;}
      if(Q.o[i]>lim)Q.o[i]=lim;if(bar&&bar[key]&&bar[key]<W/2+Q.o[i])Q.o[i]=Math.max(0.9,bar[key]-W/2);}
    // приметы (дома-памятники) и вода: барьер — перед ними
    for(let i=0;i<n;i++){if(!Q.o[i]||kd==='oval')continue;const p=T.pts[i],nn=T.N[i];while(Q.o[i]>1.3){const o=sd*(W/2+Q.o[i]+0.8),x=p[0]+nn[0]*o,z=p[2]+nn[1]*o;if((T.lm||[]).some(q=>Math.hypot(x-q.x,z-q.z)<(q.r||0)+0.5)||T.real&&T.real.wm&&realWet(T,x,z)>0.2)Q.o[i]=Math.max(1.2,Q.o[i]-0.8);else break;}}
    // линия барьера плавная: не круче 0,7 м на точку (4 м); в разрывах — концы у обочины
    for(let q=0;q<2;q++){for(let i=1;i<2*n;i++){const a=ix(i-1),b=ix(i);if(Q.o[a]&&Q.o[b])Q.o[b]=Math.min(Q.o[b],Q.o[a]+0.7);}for(let i=2*n;i>0;i--){const a=ix(i),b=ix(i-1);if(Q.o[a]&&Q.o[b])Q.o[b]=Math.min(Q.o[b],Q.o[a]+0.7);}}
    for(let i=0;i<n;i++){if(!Q.o[i])continue;const key=sd>0?'L':'R',B=BAR82[Q.b[i]],lim=W/2+Q.o[i]-(typeof CAR_R==='number'?CAR_R:0.78);T.bar[i]=Object.assign({},T.bar[i]||{},{[key]:Math.max(W/2+0.05,lim),['k'+key]:Q.b[i]});
      if(D.grav&&y>=D.grav&&Q.turn[i]&&Q.o[i]>=6)Q.gr[i]=2.4;}}
  T.dress82={kind:kd,era:er,D,L:S[0],R:S[1],out:out0,V};
  if((kd==='auto'||kd==='oval')&&T.town)T.town.fill(0);   // автодром — не деревенская улица: тротуаров и мостовой у него нет
  // ---------- запретная полоса: ближе барьера (или clear) — ничего твёрдого; деревенского добра у автодрома нет ----------
  const cold=T.real&&T.real.d&&T.real.d.ll0&&T.real.d.ll0[0]>44.6;/* севернее Болоньи — ни опунций, ни пальм */const auto=kd==='auto'||kd==='oval',need=(i,sd)=>{const Q=sd>0?S[0]:S[1];return Q.o[i]?Math.max(Q.o[i]+1.2,auto?D.clear:0):auto?D.clear:0;},HALF={stand:3.6,pits:3};let gone=0,moved=0;
  const half=t=>{const s=SOLID[t];return !s?0.5:s.box?Math.max(s.box[1],Math.min(s.box[0],2.5)):s.r;};
  // крона ели или дуба шире ствола: за барьером и у края гоночной дороги ветви не нависают над полотном
  const CR=/^(fir|pine|oak|plane|elm|birch|tree|ftree)$/,crown=(t,i,sd,nd)=>er>=1&&CR.test(t||'')?Math.max(nd?nd+1.6:0,3.2):nd;
  for(let i=0;i<n;i++){const L=T.spr[i];if(!L)continue;T.spr[i]=L.filter(it=>{if(it.wx!==undefined&&it.k==='W'){const e=(it.wx-T.pts[i][0])*T.N[i][0]+(it.wz-T.pts[i][2])*T.N[i][1],nd=need(i,e>0?1:-1);if(nd&&Math.abs(e)-W/2<nd){gone++;return false;}return true;}if(it.k==='R'||it.t==='banner'||it.t==='rlm'||it.t==='pits'||it.t==='sea'||it.wx!==undefined||it.off===undefined||it.b82)return true;
      const sd=it.off>0?1:-1,a=Math.abs(it.off)-W/2,nd=need(i,sd);if(auto&&VILL82.has(it.t)&&a<34){gone++;return false;}if(cold&&/^(cactus|agave|palm)$/.test(it.t)){gone++;return false;}if(auto&&(it.t==='pole'&&a<20||HOUSE82.test(it.t)&&a<45)){gone++;return false;}if(!nd&&!(er>=1&&CR.test(it.t)))return true;
      if(it.k==='p'||it.t==='sign'){if(a<nd){it.off=sd*(W/2+nd+(it.t==='sign'?0:0.6));moved++;}return true;}
      if(it.t==='stand'){if(a-3.6<nd-1){it.off=sd*(W/2+nd+3.8);moved++;}return true;}
      if(a-half(it.t)<crown(it.t,i,sd,nd)){gone++;return false;}return true;});}
  // твёрдые тела тех же предметов
  if(T.segCol){const seen=new Set();for(let i=0;i<n;i++){const C=T.segCol[i];if(!C)continue;const p=T.pts[i],nn=T.N[i],tt=T.T[i];for(const o of C){if(o.x>9e6||o.median||seen.has(o))continue;const al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1];if(Math.abs(al)>st*0.51)continue;seen.add(o);
        const e=(o.x-p[0])*nn[0]+(o.z-p[2])*nn[1],sd=e>0?1:-1,a=Math.abs(e)-W/2,nd=need(i,sd);if(o.kind==='post'||o.kind==='pits'||KEEP82.has(o.kind)&&o.kind!=='stand')continue;
        if(o.kind==='stand'){if(nd&&a-3.6<nd-1){const q=W/2+nd+3.8-Math.abs(e);o.x+=nn[0]*sd*q;o.z+=nn[1]*sd*q;}continue;}
        if(cold&&/^(cactus|agave|palm)$/.test(o.kind||'')||auto&&(VILL82.has(o.kind)&&a<34||o.kind==='pole'&&a<20||HOUSE82.test(o.kind||'')&&a<45)||a-half(o.kind)<crown(o.kind,i,sd,nd)&&(nd||er>=1&&CR.test(o.kind||''))){o.x=1e7;o.z=1e7;}}}}
  dressAdd82(T,kd,er);T.dress82.gone=gone;T.dress82.moved=moved;dressRuns82(T);}
// ---------- что ставится: трибуны у прямой и в медленных поворотах, щиты рекламы (марки вымышленные), посты маршалов ----------
function dressAdd82(T,kd,er){const n=T.n,W=T.W,st=T.step,DR=T.dress82,ix=j=>((j%n)+n)%n,rnd=mulberry32(hashStr('dress|'+T.rc.key)),pit=T.pit?T.pit.sd:1;
  const off=(i,sd)=>{const Q=sd>0?DR.L:DR.R;return W/2+Math.max(Q.o[i],1.6);},has=(i,sd,m)=>{for(let k=-m;k<=m;k++)if((T.spr[ix(i+k)]||[]).some(q=>q.off!==undefined&&(q.off>0?1:-1)===sd&&(q.t==='stand'||q.t==='pits'||q.t==='billboard')))return true;return false;};
  const put=(i,t,o,v,k)=>{const r=T._add?T._add(ix(i),t,o,v||0,k||'s',0):false;if(r){const L=T.spr[ix(i)];L[L.length-1].b82=1;}return r;};
  if(kd==='oval'){if(!(T.osm82n>=6))for(let i=0;i<n;i+=5)if(Math.abs(T.K[i])<1/900&&!has(i,DR.out,3))put(i,'stand',DR.out*(W/2+DR.D.base+5.2),0);}
  else if(kd==='auto'&&er>=1){// главная прямая — напротив боксов; ещё трибуны — снаружи трёх-пяти самых медленных поворотов
    const N=[0,3,5,8,10][er];for(let q=0,i=-Math.round(N/2)*5;q<N;q++,i+=5)if(!has(i,-pit,3))put(i,'stand',-pit*(off(ix(i),-pit)+4.8),0);
    if(er>=2&&!(T.osm82n>=4)){const A=[];for(let i=0;i<n;i++)if(DR.V[i]<=DR.V[ix(i-1)]&&DR.V[i]<DR.V[ix(i+1)]&&DR.V[i]<45)A.push(i);A.sort((a,b)=>DR.V[a]-DR.V[b]);let c=0;for(const i of A){if(c>=(er===2?2:er===3?4:6))break;const sd=T.K[i]>0?-1:1;if(!has(i,sd,14)&&put(i+4,'stand',sd*(off(ix(i+4),sd)+5),0)){put(i+9,'stand',sd*(off(ix(i+9),sd)+5),0);c++;}}}}
  if(er>=1&&kd!=='road'||er>=2)for(let i=8,q=0;i<n;i+=Math.round((er>=3?110:260)/st),q++){const Q=T.K[i]>0?-1:1,sd=Math.abs(T.K[i])>1/500?Q:rnd()<0.5?1:-1;if(kd==='city'||T.pit&&sd===pit&&(T.pitX&&T.pitX[i]>0||T.pitFlat&&T.pitFlat[i]>0)||has(i,sd,4))continue;put(i,'billboard',sd*(off(i,sd)+(er>=3?2.2:4)),q%4);}
  if(er>=2)for(let i=20;i<n;i+=Math.round(260/st)){const sd=Math.abs(T.K[i])>1/500?(T.K[i]>0?-1:1):1;put(i,'marsh',sd*(off(i,sd)+1.1),i%2,'p');}}
// ---------- то же — полосами и предметами для 3D (договор — в шапке 49m-dress82.js) ----------
function dressRuns82(T){const D=T.dress82,n=T.n,W=T.W,y=T.rc.y,ix=j=>((j%n)+n)%n,runs=[],items=[],id=T.real&&T.real.d?T.real.d.id||'':'';D.y=y;{const h=[T.rc.c,T.rc.host].find(q=>q&&typeof DR82_ADS!=='undefined'&&DR82_ADS[q]);if(h)D.lang=h;}D.runs=runs;D.items=items;
  // непрерывные куски одинакового ключа вдоль круга: [начало, конец]
  const parts=key=>{const R=[],k=[];for(let i=0;i<n;i++)k.push(key(i));let st=-1;if(T.closed){for(let i=0;i<n;i++)if(k[i]!==k[ix(i-1)]){st=i;break;}}else st=0;
    if(st<0){if(k[0]){const h=n>>1;R.push([0,h,k[0]],[h,n,k[0]]);}return R;}for(let q=0;q<n;){const i=ix(st+q),v=k[i];let e=q;while(e<n&&k[ix(st+e)]===v)e++;if(v)R.push([st+q,st+e,v]);q=e;}return R;};
  const LOOK={straw:{k:'bales',h:y<1950?1:2},rail1:{k:'rail',rows:1},rail2:{k:'rail',rows:2},rail3:{k:'rail',rows:3},tyres:{k:'tyres',rows:2,belt:0},tyresb:{k:'tyres',rows:2,belt:1,c:['#b8322a','#e9e4d8']},wood:{k:'picket',h:1.1},conc:{k:'wall'},concn:{k:'wall',fence:2.6,ads:y>=1978?1:0}};
  const block=D.kind==='city'&&y>=1974&&!/monaco|pau|macau/.test(id);   // уличные трассы США, Канады, Австралии — бетонные блоки с сеткой
  for(const Q of [D.L,D.R]){const sd=Q.sd,put=(a,b,o)=>{const e=Q.o[ix(b)]&&(T.closed||b<n)?b:b-1;if(e<=a)return;const off=[];for(let i=a;i<=e;i++)off.push(W/2+Q.o[ix(i)]);runs.push(Object.assign({sd,i0:ix(a),i1:ix(e),off},o));};
    for(const [a,b,v] of parts(i=>Q.o[i]?Q.b[i]:'')){let o=LOOK[v];if(block&&/^rail/.test(v))o={k:'wall',fence:2.4,ads:1};else if(v==='rail3'&&D.kind==='city')o={k:'rail',rows:3,fence:1.6};put(a,b,o);
      if(o.k==='tyres'){const r=runs[runs.length-1];if(r&&r.k==='tyres')runs.push({k:'rail',rows:y<1990?2:3,sd,i0:r.i0,i1:r.i1,off:r.off.map(x=>x+1.5),fence:y>=1985&&D.kind==='auto'?1.8:0});}}
    for(const [a,b] of parts(i=>Q.gr[i]>0?1:0)){const off=[],off2=[];for(let i=a;i<b;i++){off.push(W/2+Q.gr[ix(i)]);off2.push(W/2+Math.max(Q.gr[ix(i)]+0.1,Q.o[ix(i)]-0.25));}if(b-a>2)runs.push({k:'gravel',sd,i0:ix(a),i1:ix(b-1),off,off2});}}
  if(D.kind!=='oval'&&(D.era>=2&&D.kind!=='road'||D.era>=4)){const pitOn=(i,sd)=>T.pit&&sd===T.pit.sd&&(T.pitX&&T.pitX[i]>0||T.pitFlat&&T.pitFlat[i]>0);
    for(const [a,b,v] of parts(i=>{const k=T.K[i];if(Math.abs(k)<1/260||T.bridge&&T.bridge[i])return 0;const sd=k>0?1:-1;return pitOn(i,sd)?0:sd;}))if(b-a>1)runs.push({k:'curb',sd:v,i0:ix(a),i1:ix(b),off:W/2-0.1,w:0.8,len:2});}
  // предметы: трибуны и посты — там, где их поставила расстановка (и твёрдые тела), щиты — рядом с барьером; прочее — по одному у старта
  for(let i=0;i<n;i++)for(const it of T.spr[i]){if(it.off===undefined)continue;const sd=it.off>0?1:-1;
    if(it.t==='stand'){it.b82=1;items.push({k:'stand',i,off:it.off});}else if(it.b82&&it.t==='marsh')items.push({k:'post',i,off:it.off+sd*1.2});
    else if(it.b82&&it.t==='billboard'){const e=Math.min(i+4,T.closed?i+4:n-1);runs.push({k:'boards',sd,i0:i,i1:ix(e),off:Math.abs(it.off),h:1,seed:it.v||0});}}
  if(D.era>=3&&(D.kind==='auto'||D.kind==='oval')||D.kind==='city'&&D.era>=3){const f=T.finishIdx,far=T.pit?-T.pit.sd:1,o=i=>W/2+Math.max((far>0?D.L:D.R).o[i],2),clear=(i,m)=>!items.some(q=>q.k==='stand'&&q.off*far>0&&Math.min(ix(q.i-i),ix(i-q.i))<m);
    items.push({k:'lights',i:ix(f+3),off:0});if(D.kind!=='city')for(const [k,q,x] of [['tv',26,5],['score',-30,8]]){const i=ix(f+q);if(clear(i,4))items.push({k,i,off:far*(o(i)+x)});}
    let best=-1,bl=0;for(const [a,b] of parts(i=>Math.abs(T.K[i])<1/1500&&!(T.bridge&&T.bridge[i])?1:0))if(b-a>bl&&Math.min(ix(a-f),ix(f-a))>60&&Math.abs(ix((a+b)>>1)-f)>60){bl=b-a;best=ix((a+b)>>1);}if(best>=0&&bl>24)items.push({k:'bridge',i:best,off:0,v:hashStr(T.rc.key)%4});}
  return D;}
{const f0=pitLaneBuild;pitLaneBuild=function(trk){const r=f0.apply(this,arguments);try{dress82(trk);}catch(e){errQuiet(e);trk.dress82=null;}return r;};}
/* ---------- гравий ---------- */
SURF.gravel82={mu:0.6,crr:9,wet:0.95,wc:1,rough:2.4,n:'гравий'};
function gravAt82(T,i,lat){const D=T.dress82;if(!D)return false;const Q=lat>0?D.L:D.R,a=Math.abs(lat)-T.W/2;return Q.gr[i]>0&&a>Q.gr[i]&&a<Q.o[i];}
{const f0=offSurfKey;offSurfKey=function(trk,c,al){if(trk.dress82&&gravAt82(trk,c.idx,c.lat<0?-al:al))return 'gravel82';return f0.apply(this,arguments);};}
// в гравии машина тормозит тем сильнее, чем быстрее в него влетела: колёса режут камень
{const f0=surfUnder;surfUnder=function(c,trk,lat){const o=f0.apply(this,arguments);if(o.k==='gravel82')o.crr*=1+2.2*clamp(Math.abs(c.vx)/22,0,1);return o;};}
/* ---------- удар о барьер ---------- */
Object.assign(CRASH_TXT,{rail82:'удар об отбойник',tyres82:'удар о шинный барьер',straw82:'удар о тюки соломы'});
{const f0=crashTier;crashTier=function(imp,kind){if(kind==='straw82')return imp<9?0:imp<17?1:2;if(kind==='tyres82')return imp<8?0:imp<14?1:imp<22?2:imp<33?3:4;if(kind==='rail82')return imp<6.5?0:imp<11?1:imp<17?2:imp<27?3:4;return f0.apply(this,arguments);};}
