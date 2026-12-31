/* ================= 0.86: ГОНОЧНЫЕ МАШИНЫ ДО 1914 ГОДА — НАСТОЯЩАЯ МОЩНОСТЬ И ВЕС (ТЗ 84.8) =================
   Было: гоночную машину собирали из серийных деталей каталога, и заводской Panhard 1903 года имел 20 л. с. вместо 70–80.
   Теперь у заводской машины — мощность своего завода и года (PW87). Источники: протокол веса и мощности Гран-при 1906 года (motorracinghistory.com,
   ACF), goldenera.fi (кубки Гордона Беннетта 1902, 1904, 1905), таблица заявок Гран-при 1914 года (Wikipedia), Motor Sport (ноябрь 1951, январь 1935),
   Scientific American 1903, supercars.net (Mors 1901, Mercedes 1908), revsinstitute.org. e — оценка: между известными годами или по машинам того же класса.
   Чтобы места в гонках не сдвинулись, «заводской гоночный кузов» игрока-фирмы получает гоночный мотор на ту же долю сильнее, «облегчённая» — на
   четыре пятых; в заезде разница заводов сглажена: сила команды уже учтена в str. После 1914 года поправка сходит на нет к 1927-му. */
const G87=[[1895,4],[1896,7],[1898,10],[1899,16],[1900,24],[1901,50],[1902,60],[1903,70],[1904,85],[1905,100],[1906,120],[1908,125],[1909,105],[1911,105],[1912,120],[1913,115],[1914,110],[1915,95],[1916,101],[1919,97],[1922,90],[1925,90],[1927,113]];
const KG87=[[1895,600],[1898,800],[1900,1000],[1901,1000],[1907,1000],[1908,1150],[1911,1150],[1912,1250],[1914,1080],[1916,980],[1922,900],[1927,0]];   // сухой вес: с 1902 года предел 1000 кг, 1908 — не меньше 1100, 1914 — не больше 1100
const KD87=[[1895,1.1],[1899,1.35],[1903,1.45],[1906,1.55],[1908,1.5],[1912,1.4],[1914,1.25],[1919,1.1],[1922,1]];   // открытая машина с высоким радиатором, сиденьями и запасками: без этого Fiat 1906 года ехал бы 190 км/ч вместо 160
const PW87={'Panhard et Levassor':{1896:8,1899:16,1900:24,1901:40,1902:70,1903:'80e',1904:'90e',1906:[130,1005]},Mors:{1899:16,1900:'24e',1901:[60,1007],1902:60,1903:70,1904:90,1908:'100e'},Mercedes:{1901:35,1902:40,1903:90,1904:98,1905:120,1906:[125,990],1908:135,1914:[115,1092]},
  Renault:{1902:'16e',1903:30,1904:60,1906:[105,985],1908:115},'De Dietrich':{1903:45,1906:[130,1005]},Darracq:{1902:'20e',1903:'40e',1904:'80e',1906:[125,860]},Brasier:{1904:80,1905:96,1906:[105,1000]},'Clément-Bayard':{1903:'32e',1904:'80e',1906:100,1908:120},
  FIAT:{1903:'60e',1904:75,1905:110,1906:[135,995],1907:130,1911:'190e',1914:[135,1025]},Itala:{1905:'100e',1906:[110,1000],1908:120},Napier:{1902:40,1903:'45e',1904:80,1905:100},Benz:{1901:'30e',1903:'60e',1908:120},Opel:{1904:'80e',1908:'100e',1914:[105,935]},
  Peugeot:{1912:148,1913:'115e',1914:112},Delage:{1913:'105e',1914:'110e'},Sunbeam:{1912:'74e',1913:'107e',1914:[115,1095]},Vauxhall:{1912:'80e',1914:[130,1070]},Nazzaro:{1914:'120e'},Locomobile:{1905:90,1906:'100e',1908:'120e'},Winton:{1903:'80e'},Marmon:{1911:'110e'},National:{1912:'100e'},Lozier:{1911:'88e'},Mercer:{1911:'58e',1913:'90e'},Stutz:{1911:'60e',1913:'80e'}};
const ER87_Y1=1927;
function lin87(L,y){if(y<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(y<=L[i][0]){const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return L[L.length-1][1];}
// мощность завода: свой год — из таблицы; соседние — по росту всего поля; дальше трёх лет — среднее поля с силой команды
function team87(n,y){const T=PW87[n],g=lin87(G87,y);if(y<1916&&T){const K=Object.keys(T).map(Number).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y)||a-b),k=K[0];if(Math.abs(k-y)<=3){const v=T[k],hp=Array.isArray(v)?v[0]:parseFloat(v);return {hp:Math.round(hp*(k===y?1:g/lin87(G87,k))),kg:Array.isArray(v)&&k===y?v[1]:0,e:k!==y||/e$/.test(String(v))?1:0};}}
  const t=RACE_TEAMS.find(x=>x.n===n&&x.from<=y&&x.to>=y);return {hp:Math.round(g*(t?.85+.15*t.str:1)),kg:0,e:1};}
// лучший мотор каталога у соперника этого года — от него доля гоночного мотора
const CAT87={};
function cat87(y){if(CAT87[y])return CAT87[y];ER87_OFF=1;try{const st=carStats(aiCarMd(y),2,y);return CAT87[y]={hp:st.hp,dry:st.kg-185};}finally{ER87_OFF=0;}}
let ER87_OFF=0;
function k87(y){return y>=ER87_Y1||y<1895?1:Math.max(1,lin87(G87,y)/cat87(y).hp);}
function solve87(o,w){const m=o.kg,g=9.81;let v=20;for(let i=0;i<30;i++){const f=o.kd*v*v*v+o.crr*m*g*v-o.P,df=3*o.kd*v*v+o.crr*m*g;v=Math.max(3,v-f/df);}let t=0,x=.5,t30=999;const mu=.75*(w||1);while(x<16.7&&t<120){const a=Math.min(mu*g*.56,(o.P/Math.max(x,3.5)-o.kd*x*x-o.crr*m*g)/m);if(a<=.02){t=999;break;}x+=a*.05;t+=.05;if(x>=8.33&&t30===999)t30=t;}o.vmax=v;o.acc=t;o.acc30=t30;return o;}
{const f0=aiCarMd;aiCarMd=function(y,name){const m=f0.apply(this,arguments);if(m&&y<ER87_Y1&&!isMoto(m))m.er87={y,n:name||''};return m;};}
// 88.10: поправка эпохи считается от машины без доводки, доводка «Мастерской» (u84) — поверх неё: раньше мощность и вес здесь назначались заново и ступени мотора, коробки, шасси и кузова не действовали
let ER87_HIT=0;
{const f0=carStats;carStats=function(md,prep,y){const u=md&&md.u84;if(!u||ER87_OFF)return era87(f0,this,md,prep,y,arguments);const m0=Object.assign({},md);delete m0.u84;ER87_HIT=0;const r0=era87(f0,this,m0,prep,y,[m0,prep,y]);if(!ER87_HIT||!r0)return f0.apply(this,arguments);
  const o=tune84(r0,u);let w=1;try{w=parts(m0).w.grip;}catch(e){errQuiet(e);}return solve87(o,w*(r0.grip?o.grip/r0.grip:1));};}
function era87(f0,self,md,prep,y,args){const r=f0.apply(self,args);if(ER87_OFF||!r||!md||md.legRace||md.g84)return r;y=y||(G?G.y:1895);const E=md.er87,yb=E?E.y:y;prep=prep||0;if(!(yb<ER87_Y1)||prep>2||(!E&&prep<1))return r;let p;try{p=parts(md);}catch(e){return r;}if(p.b.moto||p.b.truck)return r;
  let hp,dry=0;if(E&&E.hp){hp=E.hp*(prep>=2?1.12:prep===1?1.05:1);dry=E.kg||0;}else{const K=k87(yb);if(K<=1.001)return r;const C=cat87(yb);if(E){const T=team87(E.n,yb);hp=T.hp*(prep>=2?1:.8);dry=T.kg||Math.round(Math.max(C.dry,lin87(KG87,yb))*(.96+.05*((hashStr(E.n||'x')%100)/100)));if(prep<2)dry*=.95;}
    else{const k=prep>=2?K:1+(K-1)*.8;hp=r.hp*k;dry=r.kg-185+(Math.max(0,lin87(KG87,yb)-C.dry))*(prep>=2?1:.7)*clamp((K-1)/1.2,0,1);}}
  const q=hp/Math.max(1,r.hp),o=Object.assign({},r,{hp,P:r.P*q,kd:r.kd*(1+(lin87(KD87,yb)-1)*(E&&E.hp||prep>=1?1:0)*clamp((q-1)/.8,0,1))});if(dry>0)o.kg=Math.round(Math.max(r.kg*.9,dry+185));o.hpKg=o.hp/o.kg*1000;ER87_HIT=1;return solve87(o,p.w.grip);}
// в заезде сила команды уже в её множителе — разницу моторов сглаживаем, чтобы не считать дважды
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{const E=e.md&&e.md.er87;if(!E||E.hp||!(E.y<1916)||c.cls==='moto')return c;const T=team87(E.n,E.y),k=Math.pow(lin87(G87,E.y)/T.hp,e.you?.5:.85);if(Math.abs(k-1)<.02)return c;c.P*=k;const v0=c.vtop;let v=v0;for(let i=0;i<30;i++){const f=c.kd*v*v*v+c.crr*c.m*GRAV*v-c.P,df=3*c.kd*v*v+c.crr*c.m*GRAV;v=Math.max(3,v-f/df);}c.gr=c.gr.map(g=>g*v/v0);c.vtop=v;}catch(x){errQuiet(x);}return c;};}
/* ---------- серийная спортивная с мощностью в названии — столько и есть ---------- */
const PROD87=[[/Mercedes 35 HP/,35,1000],[/Simplex 60/,60,1000],[/Itala Grand Prix/,60,1100],[/Prinz-Heinrich/,75,1100],[/Prince Henry/,86,1000],[/Mercer Raceabout/,58,1030],[/Stutz Bearcat/,60,1130],[/Vauxhall 30.98/,90,1200]];
function prodHp87(name,y,md){const n=String(name||''),R0=PROD87.find(x=>x[0].test(n));if(R0)return {hp:R0[1],kg:R0[2]};const m=/(\d{1,3})(?:[\/–-](\d{2,3}))?\s*(?:HP|PS|CV|л\. ?с)/i.exec(n);if(m)return {hp:+(m[2]||m[1]),kg:0};let h=0;try{h=engineHp(parts(md).e,md);}catch(e){errQuiet(e);}return h>0?{hp:Math.round(h*(1+(k87(y)-1)*.4)),kg:0,e:1}:null;}
function carEr87(C){if(!C||!C.md||C.md.er87)return;const y=C.y||(G&&G.y)||1903;if(!(y<1916))return;if(C.prod){const o=prodHp87(C.name,y,C.md);if(o)C.md.er87={y,n:C.mq||'',hp:o.hp,kg:o.kg};}else{const m=/(18|19)\d\d/.exec(C.name||'');const yy=m?+m[0]:y,t=RACE_TEAMS.find(t=>brandShort(t.n)===C.mq&&t.from<=yy+1&&t.to>=yy)||RACE_TEAMS.find(t=>brandShort(t.n)===C.mq);C.md.er87={y:yy,n:t?t.n:C.mq||''};}}
{const f0=racerCarOffers;racerCarOffers=function(s){const L=f0.apply(this,arguments);if(s.y<1916)L.forEach(c=>{c.y=c.y||s.y;carEr87(c);});return L;};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{const X=s&&s.racer;if(X&&s.mode==='racer'&&X.car)carEr87(X.car);}catch(e){errQuiet(e);}return s;};}
/* ---------- паспорт гонки: читаемо ---------- */
{const f0=passHTML80;passHTML80=function(rc){let h=f0.apply(this,arguments);if(!h)return h;try{h=h.replace(/ \((?:S\d+(?:[,;] ?S\d+)*|[^()]*(?:стать|источник|раздел)[^()]*)\)/g,'');const P=pass80(rc),m=/^((?:[А-ЯЁ][а-яё’-]+|[дф]е|ван|фон|дю|ди|да)(?: (?:[А-ЯЁ][а-яё’-]+|де|ван|фон|дю|ди|да)){1,4}) \(/.exec(rc.win||'');
  h=h.replace(/(<b>Итог в истории:<\/b> )([^<]*)/,(z,a,b)=>{if(m&&P.w&&b.startsWith(esc(P.w)))b=m[1]+b.slice(esc(P.w).length);return a+b.replace(/ \(([^()]*?) \((«[^»]*»)\)\)/,' ($1 $2)').replace(/\(([^()]*)\(([^()]*)\)([^()]*)\)/g,'($1— $2$3)');});
  h=h.replace(/[,;:(]?\s*[^,;:(<>]*…/g,'');h=h.replace(/(Источник: )([^<]*)/,(z,a,b)=>{try{b=decodeURIComponent(b);}catch(e){errQuiet(e);}return a+b.replace(/&(?!amp;)/g,'&amp;');});}catch(e){errQuiet(e);}return h;};}
