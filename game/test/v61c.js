// 0.61, 7 декабря 2026 — по слову автора: выставки после 1930 года, пилот в больнице, танки и новая военная техника,
// автопосадка тяжёлой машины, помощь формульной машине, полоса на аэродроме, Корея, очертания автодромов, календарь гонок.
// node game/test/v61c.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
const run=n=>{const t0=mi(G);for(let i=0;i<n*4&&mi(G)<t0+n&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];for(const k of C){if(!k)continue;try{resolve(k);}catch(_){}if(G.pending[0]!==P)break;}if(G.pending[0]===P)G.pending.shift();}if(G.cash<20000)G.cash+=200000;step();}};
const src=f=>require('fs').readFileSync(__dirname+'/../src/js/'+f,'utf8');
console.warn=function(){};
seed(71);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(8);G.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(G)-3;}});run(2);
const s=G;s.y=1950;s.m=6;s.cash=9e8;s.pending=[];s.rdept=3;

/* ---------- танки вернулись, новая военная техника ---------- */
{const B=unlockedP(BODIES,s).map(b=>b.id),W=unlockedP(TYRES,s);
  CK(B.includes('b29')&&B.includes('b39')&&B.includes('b25'),'гусеничные кузова (лёгкий и средний танк, трактор) снова в конструкторе');
  CK(!W.some(x=>x.trk)&&unlockedTrk(s).length>=2,'гусеницы по-прежнему не предлагают колёсным машинам');
  CK(['ltank','mtank','apc','spg','htank'].every(k=>kindOpen(k,s)),'1950 год: открыты лёгкий, средний и тяжёлый танк, бронетранспортёр, самоходное орудие');
  CK(!kindOpen('ifv',s)&&kindYear('ifv')===1966,'боевая машина пехоты — «в истории с 1966 года»');
  CK(KIND_GRP.mil.kinds.length===10&&['apc','spg','htank'].every(k=>kindPool(k,s)>0),'у новой техники есть заказчик — армия: '+['apc','spg','htank'].map(k=>k+' '+Math.round(kindPool(k,s))).join(', ')+' в месяц');
  const md={id:'t9',name:'Т',...RIVAL_CAR.htank[0][2],status:'prod',price:60000},st=carStats(md,0,1950);CK(st.kg>30000&&st.vmax>5&&jobsOf(md).includes('htank'),'тяжёлый танк считается: '+st.kg+' кг, '+Math.round(st.vmax*3.6)+' км/ч');}

/* ---------- пилот в больнице ---------- */
{const d=availDrivers(s)[0];CK(!!d,'свободные гонщики 1950 года есть');
  if(d){s.inj=s.inj||{};s.inj[d.id]={until:mi(s)+4,txt:'перелом'};CK(!availDrivers(s).some(x=>x.id===d.id),'приглашённый гонщик в больнице в списке больше не стоит: '+d.n);
    const rc=RACES.find(r=>r.y===1950&&r.m>=6),e=defaultEntry(s,rc,[]);CK(e.drv!==d.id&&!(e.drv&&drvOut(s,e.drv)),'в новую машину садится только тот, кто может ехать');delete s.inj[d.id];}
  const t=src('40-race-setup.js');CK(!/class="chip" disabled>Вы за рулём/.test(t)&&/Не могут ехать/.test(t),'недоступных пилотов нет среди кнопок — одна строка «Не могут ехать»');}

/* ---------- выставки после 1930 года ---------- */
{const ids=SHOWS.map(x=>x.id),by=(h,a,b)=>SHOWS.filter(x=>x.h===h&&x.y>=a&&x.y<=b).length;
  CK(SHOWS[SHOWS.length-1].y===1999&&SHOWS.filter(x=>x.y>1930&&x.y<=1960).length>100&&SHOWS.filter(x=>x.y>1960).length>150,'календарь выставок идёт до 1999 года');
  CK(by('paris',1931,1938)===8&&by('paris',1939,1945)===0&&ids.includes('paris-1946-9')&&!ids.includes('paris-1920-9'),'Париж: ежегодно, без 1939–1945, с октября 1946-го; салона 1920 года не было');
  CK(by('london',1939,1947)===0&&ids.includes('london-1948-9')&&by('ny',1941,1955)===0&&ids.includes('ny-1940-9')&&by('chicago',1941,1949)===0&&ids.includes('chicago-1950-1'),'Лондон вернулся в 1948-м, Чикаго — в 1950-м, Нью-Йорк — в 1956-м');
  CK(by('berlin',1940,1960)===0&&ids.includes('frankfurt-1951-3')&&SHOW_HOST.frankfurt.c==='de','Берлин — до 1939 года, с 1951-го — Франкфурт');
  const now=mi(s),up=SHOWS.filter(sh=>showMi(sh)>=now&&showMi(sh)<=now+13&&showRelevant(sh,s));CK(up.length>=2,'в июне 1950 года впереди есть выставки: '+up.map(x=>x.id).join(', '));
  const a=showAwardOf('london',1950,s);CK(!a.byWiki&&!/Симмс/.test(a.by),'медаль 1950 года вручает общество, а не человек начала века: '+a.by);
  SHOWS.forEach(x=>{if(!SHOW_HOST[x.h])bad++;});const k={};CK(ids.every(i=>!k[i]&&(k[i]=1)),'у выставок нет повторов');}

/* ---------- календарь гонок: не больше трёх в месяц ---------- */
{const Y={};RACES.forEach(r=>{if(r.heat81)return;const k=r.y*12+r.m;   // заезды митинга «Бруклендса» (решение автора 14.12) — один день, не лишние гонки месяца
  Y[k]=(Y[k]||0)+1;});const mx=Math.max(...Object.values(Y)),mv=RACES.filter(r=>r.m0!==undefined);
  CK(mx<=3,'в любом месяце любого года — не больше трёх гонок (было до пяти)');
  CK(mv.length>20&&mv.every(r=>r.id==='dakar'?r.m===0&&r.m0===11:/* 0.82: старт в конце декабря, гонка — январь следующего года */Math.abs(r.m-r.m0)<=4&&r.m>=1&&r.m<=10),'переехало '+mv.length+' гонок — не дальше четырёх месяцев, настоящий месяц записан');
  CK(RACES.filter(r=>['indy','lemans','monaco','mille'].includes(r.id)).every(r=>r.m0===undefined),'Индианаполис, Ле-Ман, Монако и Милле Милья остались на своих местах');
  CK(RACES.every((r,i)=>!i||RACES[i-1].y<r.y||(RACES[i-1].y===r.y&&RACES[i-1].m<=r.m)),'календарь по-прежнему по порядку');}

/* ---------- Корея ---------- */
{airInit(s);s.air.lv=3;s.air.models=['fight','bomb','recon'].map((r,i)=>({...airRefMd(r,1950),id:'a'+i,role:r,status:'prod',name:'М'+i}));
  CK(frKorea('us',1951)&&frKorea('ru',1951)&&!frKorea('de',1951)&&!frKorea('us',1950.3)&&!frKorea('us',1953.7),'Корея: июнь 1950 — июль 1953, США, Британия и СССР');
  s.y=1951;s.m=3;CK(!airWarOn('us',tNow(s))&&frWarOn(s)&&!isWar(1951,3,'us'),'дома мир: рынок не военный, а фронт в «Небе» открыт');
  const L=frMissions(s);CK(L.length===1&&L[0].h.id==='k51a'&&L[0].k==='bomb'&&frFoeFor(s,L[0],'fight',tNow(s)).name==='МиГ-15','апрель 1951 года: «Мосты через Ялу», противник — МиГ-15');
  s.y=1950;s.m=10;s.pending=[];frHistNews(s);CK(s.pending.length===1&&/Первый бой реактивных/.test(s.pending[0].title)&&frMissions(s)[0].k==='bomb','приказ на вылет приходит газетой: '+(s.pending[0]||{}).title);s.pending=[];
  s.y=1953;s.m=8;CK(frMissions(s).length===0&&!frWarOn(s),'после перемирия вылетов нет');
  const K=FR_HIST.filter(h=>/^k5/.test(h.id));CK(K.length===12&&K.filter(h=>h.cs.includes('us')).length===8&&K.filter(h=>h.cs.includes('ru')).length===3&&K.every(h=>h.y>=1950&&h.y<=1953&&h.d&&h.after),'двенадцать операций: восемь американских, три советских, одна британская');
  const sr=Object.assign({},s,{country:'ru',y:1951,m:3});const Lr=frMissions(sr);CK(Lr.length===1&&Lr[0].k==='intercept'&&frFoeFor(sr,Lr[0],'recon',1951.3).name==='Boeing B-29','за СССР: перехват B-29 12 апреля 1951 года');
  s.y=1950;s.m=6;}

/* ---------- автопосадка тяжёлой машины ---------- */
{FL.noFail=true;const land={H:()=>30,surf:()=>'grass',obst:()=>null},dt=1/120,e=airRefEntry('bomb',1950),md={...e[2],role:'bomb',name:e[1]};FW=land;FL.wind=[-10,0,0];FL.wx=null;
  const ac=flCraft(md,1950,{rnd:()=>0.3});flPlace(ac,300,300,1,{h:150,v:ac.st.v/3.6*0.8,thr:0.6});ac.ld=null;let st='',T=0;while(T<600&&!ac.crash){st=flAutoLand(ac,[0,0],30,dt);flStep(ac,dt);T+=dt;if(st==='done')break;}
  CK(st==='done'&&!ac.crash&&!(ac.ld&&ac.ld.go)&&T<200,'четырёхмоторный бомбардировщик после пролёта над полем садится с первого захода: '+(ac.crash||st)+', '+Math.round(T)+' с, уходов на второй круг — '+((ac.ld&&ac.ld.go)||0)+' (было три)');
  FW=FW0;FL.wind=[0,0,0];FL.noFail=false;}

/* ---------- формульная машина: помощь водителю; полоса; поломки по эпохе; список снимков ---------- */
{const t=src('41-race.js');CK(/[(]moto[|][|]c[.]recCar[|][|]c[.]prep===3[)]&&!c[.]rev/.test(t),'формульной машине — та же помощь, что мотоциклу: газ не срывает колёса, тормоз не блокирует, занос гасится');
  CK(/chainF[?]'цепь привода'/.test(t)&&/'сцепление'/.test(t),'«цепь привода» у автомобиля рвётся только до 1915 года — дальше кардан, сцепление, коробка');
  const a=src('49j-air3d.js');CK(/if[(]y>=1936[)][{]const RL=f[.]r[*]1[.]8/.test(a)&&/FW[.]rwy=/.test(a),'аэродром с 1936 года — с бетонной полосой');
  CK(/<details[^>]*><summary[^>]*>Список снимков/.test(src('31-sheets.js')),'список фотографий в настройках свёрнут');}

/* ---------- очертания автодромов и карты местности ---------- */
{const rc=k=>RACES.find(r=>r.key===k);
  CK(circuitShape(rc('bgp-1950')).k==='silverstone'&&circuitShape(rc('nlgp-1950')).k==='zandvoort'&&circuitShape(rc('swissgp-1950')).k==='bremgarten'&&!circuitShape(rc('bgp-1955'))&&!circuitShape(rc('monaco-1950')),'Сильверстоун, Зандворт и Бремгартен — со своими очертаниями (Эйнтри 1955 года — нет)');
  const F=circuitFine(CIRCUIT_SHAPES.silverstone,3000,3800);let per=0;for(let i=0;i<3000;i++){const a=F[i],b=F[(i+1)%3000];per+=Math.hypot(b[0]-a[0],b[2]-a[2]);}CK(Math.abs(per-3800)<5,'длина круга по очертаниям равна заданной: '+Math.round(per)+' м');
  CK(realIdOf(rc('begp-1950'))==='m83r_spa50'&&realIdOf(rc('gpacf-1950'))==='gueux'&&realIdOf(rc('gpacf-1952'))==='m81r_rouen52'&&realIdOf(rc('gpacf-1934'))==='m81_montlhery_1925'&&realIdOf(rc('tt-1932'))==='m83r_ards','карты местности — гонкам после 1930 года: Спа, Реймс, Монлери, Ардс; Руан 1952 года — своя карта (слово автора 14.12)');
  const n=RACES.find(r=>r.id==='nurb1000');CK(n&&realIdOf(n)==='m83r_nord','1000 км Нюрбургринга — на карте Нюрбургринга');}
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
