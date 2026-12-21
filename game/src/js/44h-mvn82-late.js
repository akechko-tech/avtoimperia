/* 0.82 · экономика, 82.29: «Минивэн» — эталоны, титулы и доля у марок-соперников (объявлено в файлах позже 10e5-mvn82.js).
   Модели — research/0.82/econ/minivan-models82.tsv, продажи марок — minivan-brands82.tsv. */
{const D0={e:'e41',g:'g13',c:'c16',k:'k8',b:'b76',w:'w14'},D1={e:'e44',g:'g16',c:'c16',k:'k8',b:'b76',w:'w14'};
 RIVAL_CAR.mvn=[[1983,'Plymouth Voyager',D0],[1991,'Plymouth Voyager 1991 года',D1]];
 RIVAL_CAR.mvnp=RIVAL_CAR.mvn.map(r=>[r[0],r[1],r[2]]);RIVAL_CAR.mvnl=RIVAL_CAR.mvn.map(r=>[r[0],r[1],r[2]]);}
const MVN82_REF={
  us:{mvnp:[{y:1983,n:'Dodge Caravan',hp:96,mk:'Dodge',t:1990},{y:1991,n:'Dodge Caravan',hp:100,mk:'Dodge',t:2000,alt:{n:'Chevrolet Lumina APV',hp:120,mk:'Chevrolet'}}],
    mvn:[{y:1983,n:'Plymouth Voyager',hp:104,mk:'Plymouth',t:1990,alt:{n:'Ford Aerostar',hp:115,mk:'Ford'}},{y:1991,n:'Plymouth Grand Voyager',hp:142,mk:'Plymouth',t:1994},{y:1995,n:'Ford Windstar',hp:155,mk:'Ford',t:1995},{y:1996,n:'Plymouth Grand Voyager',hp:158,mk:'Plymouth',t:2000,alt:{n:'Honda Odyssey',hp:140,mk:'Honda'}}],
    mvnl:[{y:1983,n:'Chrysler Town & Country',hp:142,mk:'Chrysler',t:1995},{y:1996,n:'Chrysler Town & Country',hp:166,mk:'Chrysler',t:2000}]},
  fr:{mvnp:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1995},{y:1996,n:'Renault Mégane Scénic',hp:95,mk:'Renault',t:2000}],mvn:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1995},{y:1996,n:'Renault Espace III',hp:115,mk:'Renault',t:2000,alt:{n:'Peugeot 806',hp:121,mk:'Peugeot'}}],mvnl:[{y:1991,n:'Renault Espace V6',hp:153,mk:'Renault',t:2000}]},
  de:{mvn:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1994},{y:1995,n:'Volkswagen Sharan',hp:115,mk:'Volkswagen',t:2000,alt:{n:'Ford Galaxy',hp:115,mk:'Ford'}}]},
  uk:{mvn:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1994},{y:1995,n:'Ford Galaxy',hp:115,mk:'Ford',t:2000}]},
  it:{mvn:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1993},{y:1994,n:'Fiat Ulysse',hp:121,mk:'Fiat',t:2000}]},
  se:{mvn:[{y:1984,n:'Renault Espace',hp:110,mk:'Renault',t:1990},{y:1991,n:'Chrysler Voyager',hp:142,mk:'Chrysler',t:2000}]},
  jp:{mvn:[{y:1983,n:'Nissan Prairie',hp:102,mk:'Nissan',t:1989,alt:{n:'Mitsubishi Chariot',hp:100,mk:'Mitsubishi'}},{y:1990,n:'Toyota Estima',hp:135,mk:'Toyota',t:1993},{y:1994,n:'Honda Odyssey',hp:140,mk:'Honda',t:2000}]},
  kr:{mvn:[{y:1998,n:'Kia Carnival',hp:177,mk:'Kia',t:2000}]}};
for(const c in MVN82_REF){REF80[c]=REF80[c]||{};const R=MVN82_REF[c];for(const k of MVN82_G)if(!REF80[c][k])REF80[c][k]=(R[k]||R.mvn).map(r=>({...r,src81:1}));}
if(typeof TRIM_OF!=='undefined'){TRIM_OF.mvnp=TRIM_OF.mvnp||TRIM_OF.people;TRIM_OF.mvn=TRIM_OF.mvn||TRIM_OF.middle;TRIM_OF.mvnl=TRIM_OF.mvnl||TRIM_OF.lux;}
if(typeof HM_KIND80!=='undefined')MVN82_G.forEach(g=>{HM_KIND80[g]=HM_KIND80[g]||g;});
// титулы года: без названия класса ход месяца обрывался (yearAwards: «undefined».charAt — замер «Ламборгини» 1963, январь 1967 года)
if(typeof KING_SEG!=='undefined'){const K={exo:'Король суперкаров',suv:'Король внедорожников',suvp:'Король народных внедорожников',suvl:'Король роскошных внедорожников',mvn:'Король минивэнов',mvnp:'Король народных минивэнов',mvnl:'Король роскошных минивэнов'};for(const k in K)if(!KING_SEG[k])KING_SEG[k]=K[k];for(const g of CARSEG)if(!KING_SEG[g])KING_SEG[g]='Первый в классе «'+((SEG[g]||{}).name||g)+'»';}
if(typeof SEG_LOC!=='undefined'){const A={mvnp:'в народных минивэнах',mvn:'в минивэнах',mvnl:'в роскошных минивэнах',suvp:'в народных внедорожниках',suv:'во внедорожниках',suvl:'в роскошных внедорожниках',exo:'в суперкарах'};for(const k in A)if(!SEG_LOC[k])SEG_LOC[k]=A[k];}
/* доля минивэнов в продажах марок: Chrysler (Dodge и Plymouth) — по их продажам (229 тыс. в 1985-м, 403 тыс. в 1988-м, 475 тыс. в 1993-м), Ford — Aerostar
   и Windstar, Chevrolet — Astro и Lumina APV, Toyota — Previa, Nissan — Quest; Renault — Espace и Scénic, Volkswagen — Sharan. Продажи марки целиком — оценка. */
const MVN82_MIX={us:{'Maxwell / Chrysler':{1983:0,1984:.1,1985:.12,1988:.19,1993:.235,1999:.2},'Ford':{1984:0,1986:.042,1990:.054,1995:.058,2000:.054},'Chevrolet':{1984:0,1986:.04,1988:.05,1996:.07,2000:.075},'Toyota (США)':{1990:0,1991:.05,1994:.017,1997:.004,1998:.05},'Nissan (США)':{1992:0,1993:.05,2000:.04}},
  fr:{'Renault':{1984:0,1985:.01,1990:.03,1995:.036,1996:.04,1997:.16,1999:.21}},de:{'Volkswagen':{1994:0,1996:.018,2000:.016}}};
function mvnMix82(c,n,t){const T=MVN82_MIX[c]&&MVN82_MIX[c][n];if(!T||!(mvnAnnual82(c,t)>0))return 0;return Math.max(0,t<+Object.keys(T)[0]?0:tabAt(T,t));}
{const CC=new WeakMap(),LL=new WeakMap();
 for(const c in MVN82_MIX)for(const cp of (COMPS[c]||[])){const T=MVN82_MIX[c][cp.n];if(!T)continue;const D=Object.getOwnPropertyDescriptor(cp,'mix');if(!D)continue;const get0=D.get?D.get:(()=>D.value),y0=Math.min(...Object.keys(T).map(Number));
  Object.defineProperty(cp,'mix',{get(){const M=get0.call(this);if(!M||M.mvn!=null)return M;const t=typeof COMP_CLK!=='undefined'&&COMP_CLK>0?COMP_CLK:(typeof G!=='undefined'&&G?yf(G):0);if(t<=y0)return M;
    const L=LL.get(this);if(L&&L.t===t&&L.M===M)return L.o;const from=M.middle>0.02?'middle':M.people!=null?'people':null;let o=M;if(from){const x=Math.min(M[from]*0.9,mvnMix82(c,cp.n,t));
      if(x>0){const C=CC.get(M);if(C&&C.x===x)o=C.o;else{o={...M,mvn:x};o[from]=M[from]-x;CC.set(M,{x,o});}}}LL.set(this,{t,M,o});return o;},enumerable:true,configurable:true});}}
