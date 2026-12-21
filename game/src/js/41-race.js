/* ================= RACE ENGINE: track, vehicle physics, AI, lifecycle ================= */
const GRAV=9.81;
// Жёсткость шин (на рад угла увода) и «держалка» для машины игрока — подобраны так, чтобы машина ехала туда, куда смотрит нос
// tk — жёсткость шины; hold — «держалка» игрока; 0.51: wt — доля переноса веса в торможении (1 — по физике); cap — сколько бокового
// ускорения (в долях сцепления) «держалка» может добавить, гася снос задних колёс (раньше — без предела: с переносом веса выходило вдвое
// больше, чем держат шины); rearUse — доля сцепления задней оси под тормоз в повороте; trail/trailH — с какого угла увода задней оси
// нога отпускает тормоз («Норма» и «Историк»), trailMin — до какой педали
const PHY={tk:11,hold:1,wt:1,cap:0.5,rearUse:0.65,trail:0.14,trailH:0.14,trailMin:0.25};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
// Покрытия: цвета псевдо-3D, сцепление, качение, живучесть шин, пыль, тряска
const TERR={
  dirt:{road:'#b39a6c',road2:'#a88f62',edge:'#8f7a52',edge2:'#9c865c',g:'#6f8f45',g2:'#67873f',mu:0.82,crr:1.5,tyre:0.7,dust:1,rough:1.3,ruts:1},
  macadam:{road:'#8f887b',road2:'#877f73',edge:'#6f6a60',edge2:'#7a7468',g:'#628b3e',g2:'#5a8338',mu:0.92,crr:1.15,tyre:0.85,dust:0.45,rough:1.0,ruts:1},
  asphalt:{road:'#6e6e70',road2:'#676769',edge:'#b8322a',edge2:'#efefea',line:'#e8e6de',g:'#5f8a3c',g2:'#588236',mu:1.0,crr:1,tyre:1,rough:0.8},
  brick:{road:'#9a4f36',road2:'#914a33',edge:'#efefea',edge2:'#3a3a3a',g:'#5f8a3c',g2:'#588236',mu:0.95,crr:1.1,tyre:0.9,rough:0.9,bricks:1},
  board:{road:'#b8905c',road2:'#ae8753',edge:'#efefea',edge2:'#8a6a44',g:'#7a8a5a',g2:'#728252',mu:0.97,crr:0.9,tyre:1.1,rough:0.7,planks:1},
  concrete:{road:'#a5a39c',road2:'#9d9b94',edge:'#6f6d68',edge2:'#7d7b75',g:'#5f8a3c',g2:'#588236',mu:0.97,crr:1,tyre:1,rough:0.9},
  snow:{road:'#d8dde3',road2:'#cfd5dc',edge:'#aab3bd',edge2:'#b8c0c8',g:'#eef1f4',g2:'#e6eaee',mu:0.55,crr:1.8,tyre:1.2,rough:1.1,ruts:1},
  mud:{road:'#6b5033',road2:'#62492f',edge:'#4d3a26',edge2:'#56422b',g:'#556b3a',g2:'#4e6335',mu:0.62,crr:2,tyre:0.8,rough:1.3,ruts:1},
  sand:{road:'#d9bb7c',road2:'#d1b373',edge:'#c2a263',edge2:'#cbab6b',g:'#e3cc92',g2:'#dcc488',mu:0.72,crr:2.2,tyre:0.8,dust:1.2,rough:1.0},
  mount:{road:'#a8977a',road2:'#9f8e72',edge:'#857658',edge2:'#8f7f60',g:'#7a8a52',g2:'#72824b',mu:0.85,crr:1.3,tyre:0.75,dust:0.9,rough:1.4,ruts:1},
  beach:{road:'#e2cfa0',road2:'#dac795',edge:'#ead9b0',edge2:'#e4d2a6',g:'#d8c28e',g2:'#d2bb86',mu:0.8,crr:1.6,tyre:1,dust:0.4,rough:0.8},
  // 0.61: соль Бонневиля — высохшее озеро в Юте: белая ровная корка до горизонта, ни моря, ни дюн (рекорды с 1935 года, «Неделя скорости»)
  salt:{road:'#eceeed',road2:'#e4e7e6',edge:'#3a3a3a',edge2:'#e9eceb',g:'#e6e9e8',g2:'#dfe3e2',mu:0.8,crr:1.6,tyre:1,dust:0.3,rough:0.8}
};
// Пейзаж по стране гонки
const SCEN_SETS={
  fr:{trees:['plane','poplar','oak'],alley:'plane',houses:['farm_fr','house_fr'],town:['house_fr','house_fr','cafe','house_fr'],church:'church',extra:['km','hay','vine','bush','cart'],sky:['#6fa0cc','#ecdfc4'],hills:'#7f9a6a',bd:'spire'},
  it:{trees:['cypress','olive','pine','cypress'],alley:'cypress',houses:['house_it'],town:['house_it','house_it','house_it'],church:'campanile',extra:['wall','olive','rock','cart','vine','cactus','agave'],sky:['#4f8ccf','#f1e2c0'],hills:'#9c9a78',mount:1,bd:'campanile'},
  de:{trees:['fir','oak','birch','fir'],alley:'oak',houses:['fachwerk'],town:['fachwerk','fachwerk'],church:'church',extra:['bush','hay','fence'],sky:['#6b94bd','#dfe3e2'],hills:'#5f7f55',bd:'spire'},
  uk:{trees:['oak','elm','oak'],alley:'oak',houses:['cottage','pub'],town:['cottage','pub','cottage'],church:'church_uk',extra:['hedge','wall','bush'],sky:['#7898b4','#dfe2e0'],hills:'#6f8d5c',bd:'square'},
  us:{trees:['elm','oak'],alley:'elm',houses:['farm_us','barn','windmill_us'],town:['farm_us','billboard','farm_us'],church:'church_us',extra:['fence','billboard','hay','windmill_us'],sky:['#5f95c8','#e6ecef'],hills:'#8a9a6a',flat:1,bd:'barn'},
  be:{trees:['fir','birch','oak'],alley:'poplar',houses:['house_fr','fachwerk'],town:['house_fr','cafe'],church:'church',extra:['bush','fence'],sky:['#6f92b4','#dde2e0'],hills:'#5f7f55',bd:'spire'},
  mc:{trees:['palm','pine'],alley:'palm',houses:['villa'],town:['villa','villa','cafe'],church:'campanile',extra:['lamp','bush','agave'],sky:['#4f98d6','#f3ead8'],hills:'#8a8a6a',sea:1,mount:1,bd:'campanile'},
  at:{trees:['fir','fir','birch'],alley:'fir',houses:['fachwerk'],town:['fachwerk'],church:'church_at',extra:['rock','fence'],sky:['#4f86c4','#e8ecef'],hills:'#6a7f60',mount:1,snow:1,bd:'onion_at'},
  ch:{trees:['fir','fir'],alley:'fir',houses:['fachwerk'],town:['fachwerk'],church:'church_at',extra:['rock','fence'],sky:['#4f86c4','#e8ecef'],hills:'#6a7f60',mount:1,snow:1,bd:'onion_at'},
  es:{trees:['pine','olive','cypress'],alley:'pine',houses:['house_it'],town:['house_it','house_it'],church:'campanile',extra:['wall','rock','agave'],sky:['#4f98d6','#f3e6c8'],hills:'#a89a74',mount:1,bd:'campanile'},
  // Россия: берёзы и ели, избы, полосатые вёрсты, колодцы-журавли, стога, мельницы, белые церкви с луковицами
  ru:{trees:['birch','birch','fir','pine','birch'],alley:'birch',houses:['izba','izba','mill_ru'],town:['izba','izba','izba'],church:'church_ru',extra:['well','stog','fence_ru','cart','stog','mill_ru'],sky:['#7a9cc0','#e6e6de'],hills:'#6f8a5a',flat:1,bd:'onion',verst:1},
  // Ирландия: белёные домики под соломой, каменные изгороди, круглые башни
  ie:{trees:['oak','elm','bush','oak'],alley:'elm',houses:['cottage_ie','cottage_ie','farm_fr'],town:['cottage_ie','pub','cottage_ie'],church:'church_uk',extra:['wall','hedge','bush','hay'],sky:['#7898b4','#dfe2e0'],hills:'#6f9a5c',bd:'square'},
  // Северная Африка (Триполи): пальмы, белые дома с плоскими крышами, минареты
  ly:{trees:['palm','palm','olive'],alley:'palm',houses:['house_ly'],town:['house_ly','house_ly','house_ly'],church:'minaret',extra:['wall','rock','cart','agave'],sky:['#5a9ad6','#f3e6c8'],hills:'#c8b07a',grass:'#b8aa78',dry:1,flat:1,bd:'minaret'},
  // 0.22: Нидерланды (Амстел) — тополя и вязы, кирпичные домики, польдеры; Китай (Наньков) — сосны и тополя, черепичные дома, пагоды
  nl:{trees:['poplar','elm','oak','poplar'],alley:'elm',houses:['cottage','house_fr'],town:['house_fr','cafe','house_fr'],church:'church',extra:['hedge','fence','bush','hay'],sky:['#7d9cba','#e3e6e2'],hills:'#6f8d5c',flat:1,bd:'spire'},
  cn:{trees:['pine','poplar','elm','pine'],alley:'poplar',houses:['house_it'],town:['house_it','house_it'],church:'pagoda',extra:['rock','wall','cart','bush'],sky:['#8aa6c0','#e8e2d0'],hills:'#8a8a68',mount:1,dry:1,bd:'square'},
  // 0.60, этап 6, часть 3: Швеция — ели, сосны и берёзы, красные дощатые дома, белые церкви со шпилем; Чехия — дубы, тополя и ели,
  // оштукатуренные дома, барочные церкви с луковичными главами; Япония — сосны и кипарисы, деревянные дома под серой черепицей, тории
  se:{trees:['fir','pine','birch','fir','birch'],alley:'birch',houses:['house_se','house_se','house_se'],town:['house_se','house_se','house_fr'],church:'church',extra:['fence','rock','bush','hay'],sky:['#6f94b8','#e2e6e6'],hills:'#5a7a52',bd:'spire'},
  cz:{trees:['oak','poplar','fir','birch','oak'],alley:'poplar',houses:['house_fr','farm_fr','fachwerk'],town:['house_fr','house_fr','cafe'],church:'church_at',extra:['hay','fence','bush','cart'],sky:['#6b94bd','#e2e4e0'],hills:'#6a8458',bd:'onion_at'},
  jp:{trees:['pine','pine','cypress','elm','pine'],alley:'pine',houses:['house_jp','house_jp'],town:['house_jp','house_jp','house_jp'],church:'torii',extra:['rock','bush','fence','cart'],sky:['#7aa0c4','#e8e6dc'],hills:'#5f7f55',mount:1,bd:'square'},
  other:{trees:['birch','fir','birch'],alley:'birch',houses:['izba'],town:['izba','izba'],church:'church',extra:['fence','cart'],sky:['#7a9cc0','#e2e4e0'],hills:'#6f8a5a',flat:1,bd:'spire'}
};
function trackCfg(rc){
  const early=rc.y<1910;
  let c={closed:false,laps:1,len:2400,curvy:0.45,hilly:0.35,crowd:0.25,terr:early?'dirt':rc.y<1920?'macadam':'asphalt',pits:false,night:false,uphill:false,oval:false,town:true,sprint:false,width:early?8:9,host:rc.host||'fr',banked:false};
  if(rc.t==='circuit')Object.assign(c,{closed:true,laps:2,len:1500,curvy:0.6,pits:true});
  if(rc.t==='endurance')Object.assign(c,{closed:true,laps:3,len:1400,curvy:0.45,pits:true,night:rc.id==='lemans'||rc.id==='spa24',town:false});
  if(rc.t==='hill')Object.assign(c,{len:1400,curvy:1,hilly:0.2,uphill:true,terr:'mount',town:false,crowd:0.2,width:7});
  // марафоны: зимой (Нью-Йорк — Париж, ралли Монте-Карло) — снег на первом этапе, в остальное время — грязь и пыль
  if(rc.t==='rally')Object.assign(c,{len:2600,curvy:0.55,hilly:0.6,stages:rc.m<=1||rc.m===11?['snow','mud','dirt']:['dirt','mud','dirt'],crowd:0.06});
  if(rc.t==='oval')Object.assign(c,{closed:true,laps:3,len:1250,oval:true,pits:true,town:false,crowd:0.6,width:14,terr:rc.y<1920?'concrete':'asphalt'});
  if(rc.t==='sprint')Object.assign(c,{len:1100,sprint:true,town:false,crowd:0.5,terr:'beach',width:16});
  if(rc.id==='bonneville')c.terr='salt';
  if(rc.rec)Object.assign(c,{hilly:0,crowd:0});   // 0.61: рекордная прямая — ровная, как стол (уклон в 1–2 % на мерной миле менял бы итог), и без зрителей у полосы
  if(rc.track==='indy')c.terr='brick';
  if(rc.id==='sebring')Object.assign(c,{hilly:0,town:false,crowd:0.35,width:12});   // 0.73: аэродром — ровное поле, широкие полосы
  if(rc.track==='board'){c.terr='board';c.banked=true;}
  if(rc.track==='brooklands'){c.terr='concrete';c.banked=true;}
  // 0.61 (ТЗ 7.3): у трасс сороковых–пятидесятых свой характер, чтобы круги не были на одно лицо (по описаниям гонок; числа — оценка)
  if(rc.y>=1946&&rc.t==='circuit'&&!rc.track&&typeof TRACK60!=='undefined'&&TRACK60[rc.id])Object.assign(c,typeof TRACK60[rc.id]==='function'?TRACK60[rc.id](rc.y):TRACK60[rc.id]);
  // 0.74: у автодрома с известным очертанием — и круг настоящей длины (Зандворт 4,19 км, Бремгартен 7,28, Сильверстоун 4,65–4,71), а не «сколько влезет в заезд»
  {const SH=typeof circuitShape==='function'&&!rc.track?circuitShape(rc):null,LP=SH&&typeof CIRCUIT_LAP73!=='undefined'&&CIRCUIT_LAP73[SH.k];if(LP)c.realLap=LP(rc.y);}
  if(rc.track==='monza')Object.assign(c,{curvy:0.35,len:1800});
  if(rc.track==='nurb')Object.assign(c,{curvy:0.95,hilly:0.9,len:1900,host:'de'});
  if(rc.track==='monaco')Object.assign(c,{curvy:1,hilly:0.25,town:true,crowd:0.7,len:1100,width:8,terr:'asphalt',host:'mc'});
  if(rc.track==='lemans')Object.assign(c,{curvy:0.35,len:1700});
  if(rc.track==='targa')Object.assign(c,{curvy:1,hilly:0.9,terr:'mount',host:'it'});
  // 0.30: дуэль с экспрессом — шоссе вдоль железной дороги: равнина, плавные повороты, сёла
  if(rc.dx==='train')Object.assign(c,{curvy:0.28,hilly:0.2,crowd:0.15,town:true});
  if(rc.crowd)c.crowd=0.7;
  if(rc.terr){c.terr=rc.terr;if(c.stages)c.stages=[rc.terr,'mud',rc.terr];}
  // 0.21: настоящая местность (40c-real.js). Круг в сотню километров в заезд не влезет — едем кусок круга по настоящим дорогам;
  // овал Индианаполиса — целиком, в настоящую величину
  const RD=typeof realData==='function'?realData(rc):null;
  if(RD){c.real=1;if(RD.closed){c.len=RD.pts.length*RD.step;c.realLap=c.len;
    /* 0.81 · трассы: гонка «по дорогам», которая на деле шла кругами по замкнутой трассе (Тарга 1937–1940 в парке Фаворита, зимний Гран-при у Рэмена) — круг, а не кусок */
    if(!c.closed){const PL=typeof realPlace81==='function'?realPlace81(rc):null;if(PL&&PL.loop)Object.assign(c,{closed:true,laps:2,pits:true});}}else Object.assign(c,{closed:false,laps:1,pits:false,town:true});
    {const h=typeof REAL_SCEN!=='undefined'?REAL_SCEN[RD.host]:null;if(h&&SCEN_SETS[h])c.host=h;}}
  if(!SCEN_SETS[c.host])c.host='fr';
  // 0.19: зрители прямо на дороге (Париж — Мадрид, Кубок Вандербильта) — гуще и ближе к колее
  try{const S=scnFor(rc);if(S.crowdRoad){c.crowd=Math.max(c.crowd,0.75);c.crowdRoad=1;}}catch(_){errQuiet(_);}
  return c;
}
/* ---------- track generation ---------- */
function buildTrack(rc,vref,opt){
  // длина под время заезда: 3–4 минуты игрового времени (подъём в гору и спринт — короче)
  const cfg=trackCfg(rc);if(vref){const dur={road:205,circuit:215,endurance:245,hill:175,rally:220,oval:185,sprint:65}[rc.t]||200,total=dur*vref*0.62;cfg.len=clamp(cfg.closed?total/cfg.laps:total+200,cfg.closed?800:700,cfg.closed?3800:9000);if(cfg.sprint)cfg.len=clamp(vref*62,700,2600);if(rc.recLen)cfg.len=rc.recLen;   /* 0.61: рекордный заезд — прямая под разгон образца */cfg.dur=dur;
    // настоящий овал: круг своей длины, кругов — сколько влезет в заезд
    if(cfg.realLap){cfg.len=cfg.realLap;cfg.laps=clamp(Math.round(total/cfg.realLap),1,3);}
    // 0.24: рекорд круга — ровно один круг
    if(rc.laps&&cfg.closed){cfg.laps=rc.laps;if(!cfg.realLap)cfg.len=clamp(total,800,3800);}}
  if(cfg.fullLen81)cfg.len=cfg.fullLen81;   // 0.81 · трассы (вопрос автора 14.12 «как было в жизни»): спецучасток ралли — целиком, а не кусок по времени заезда
  // 0.36: заставка меню — короткий кусок трассы: мир строится в разы быстрее, а за минуту машины дальше не уедут
  if(opt&&opt.maxLen&&!cfg.realLap&&cfg.len>opt.maxLen){cfg.len=opt.maxLen;if(cfg.closed)cfg.laps=1;}
  const rnd=mulberry32(hashStr(rc.key)),STEP=4;let pts=[];
  let RD=cfg.real&&typeof realData==='function'?realData(rc):null;
  // заставка: настоящий круг длиннее 6 км (Ле-Ман, Тарга) строится долго — берём обычную трассу той же местности
  if(RD&&opt&&opt.maxLen&&RD.closed&&RD.pts.length*RD.step>opt.maxLen*2.5){RD=null;cfg.real=0;delete cfg.realLap;cfg.len=opt.maxLen;cfg.laps=1;}
  const RP=RD?realPoints(RD,cfg):null;
  if(RP){pts=RP.pts;}
  else if(cfg.closed){
    const fine=[];const M=3000;
    if(cfg.oval){const Rr=cfg.len*0.11,Ls=(cfg.len-2*Math.PI*Rr)/2;
      for(let i=0;i<M;i++){const u=i/M*cfg.len;let x,z;
        if(u<Ls){x=Rr;z=-Ls/2+u;}else if(u<Ls+Math.PI*Rr){const a=(u-Ls)/Rr;x=Rr*Math.cos(a);z=Ls/2+Rr*Math.sin(a);}
        else if(u<2*Ls+Math.PI*Rr){x=-Rr;z=Ls/2-(u-Ls-Math.PI*Rr);}else{const a=(u-2*Ls-Math.PI*Rr)/Rr;x=-Rr*Math.cos(a);z=-Ls/2-Rr*Math.sin(a);}
        fine.push([x,0,z]);}}
    else if(typeof circuitShape==='function'&&circuitShape(rc)){// 0.61: очертания известного автодрома вместо «блина» (40d-shapes61.js)
      const SH=circuitShape(rc),F0=circuitFine(SH.p,M,cfg.len),Hy=[[1,rnd()*6.28],[2,rnd()*6.28]];cfg.shape=SH.k;
      for(let i=0;i<M;i++){const th=i/M*Math.PI*2;let y=0;Hy.forEach(([k,ph],j)=>y+=Math.sin(k*th+ph)*cfg.hilly*(9-j*2.5));fine.push([F0[i][0],y,F0[i][2]]);}}
    else{const R0=cfg.len/(2*Math.PI),H=[];let sum=0;for(let k=2;k<=5;k++){const a=rnd()*0.13*cfg.curvy*(k<4?1:0.6);sum+=a;H.push([k,a,rnd()*6.28]);}
      const sc=sum>0.38?0.38/sum:1,Hy=[[1,rnd()*6.28],[2,rnd()*6.28],[3,rnd()*6.28]];
      for(let i=0;i<M;i++){const th=i/M*Math.PI*2;let r=1;H.forEach(([k,a,ph])=>r+=a*sc*Math.cos(k*th+ph));r*=R0;
        let y=0;Hy.forEach(([k,ph],j)=>y+=Math.sin(k*th+ph)*cfg.hilly*(9-j*2.5));fine.push([Math.cos(th)*r,y,Math.sin(th)*r]);}}
    const cum=[0];for(let i=1;i<=M;i++){const a=fine[i-1],b=fine[i%M];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[2]-a[2]));}
    const L=cum[M],n=Math.floor(L/STEP);let j=0;
    for(let i=0;i<n;i++){const d=i*L/n;while(cum[j+1]<d)j++;const t=(d-cum[j])/(cum[j+1]-cum[j]||1),a=fine[j],b=fine[(j+1)%M];pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}
  }else{
    let x=0,y=0,z=0,h=0,slope=0;const push=()=>pts.push([x,y,z]);push();
    const straight=len=>{for(let d=0;d<len;d+=STEP){x+=Math.sin(h)*STEP;z+=Math.cos(h)*STEP;y+=slope*STEP;push();}};
    const arc=(R,ang)=>{const n=Math.max(2,Math.round(Math.abs(ang)*R/STEP)),da=ang/n;for(let i=0;i<n;i++){h+=da;x+=Math.sin(h)*STEP;z+=Math.cos(h)*STEP;y+=slope*STEP;push();}};
    // дорога не должна пересекать себя и подходить к своему же участку ближе, чем позволяет склон между ними
    // (иначе земля верхней петли накрывает нижнюю — дороги не видно); ножки одной шпильки — можно
    const gap=cfg.width+26,clash=s0=>{const n0=pts.length,lim=n0-31;if(lim<=0)return null;const C=40,Gd=new Map();
      for(let j=0;j<lim;j++){const q=pts[j],k=Math.floor(q[0]/C)*100003+Math.floor(q[2]/C);let L=Gd.get(k);if(!L)Gd.set(k,L=[]);L.push(j);}
      for(let i=Math.max(s0,31);i<n0;i++){const p=pts[i],cx=Math.floor(p[0]/C),cz=Math.floor(p[2]/C);
        for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=Gd.get((cx+a)*100003+cz+b);if(!L)continue;
          for(const j of L){if(j>=i-30)continue;const q=pts[j],dx=p[0]-q[0],dz=p[2]-q[2],g=gap+0.5*Math.min(60,Math.abs(p[1]-q[1]));if(dx*dx+dz*dz<g*g)return q;}}}
      return null;};
    const seg=()=>{slope=cfg.uphill?0.06+rnd()*0.05:(rnd()*2-1)*0.05*cfg.hilly;
      if(cfg.sprint){straight(200);return;}
      const r=rnd(),dir=rnd()<0.5?-1:1;
      if(r<0.35-cfg.curvy*0.2)straight(40+rnd()*160);
      else if(r<0.35+cfg.curvy*0.25){arc(12+rnd()*18,dir*(1.6+rnd()*1.3));straight(20+rnd()*30);}
      else arc(40+rnd()*160,dir*(0.4+rnd()*1.1));
      if(Math.abs(h)>1.75){arc(60,-Math.sign(h)*0.9);}};
    straight(120);
    // участок упёрся в старую дорогу — 8 попыток по-другому, потом шаг назад (отменить прошлый участок)
    const stack=[];let budget=160;
    for(;;){const sv=[x,y,z,h,pts.length];let ok=false;
      if(pts.length*STEP>=cfg.len-160){// финишная прямая (можно с поворотом перед ней)
        for(const a of [0,0.5,-0.5,1,-1]){[x,y,z,h]=sv;pts.length=sv[4];slope=cfg.uphill?0.03:0;if(a)arc(70,a);straight(a?160:200);if(!clash(sv[4])){ok=true;break;}}
        if(ok||budget--<=0||!stack.length)break;
      }else{
        for(let tr=0;tr<8;tr++){if(tr){[x,y,z,h]=sv;pts.length=sv[4];}seg();if(!clash(sv[4])){ok=true;break;}}
        if(ok){stack.push(sv);continue;}
        if(budget--<=0||!stack.length){stack.push(sv);continue;}
      }
      const pv=stack.pop();[x,y,z,h]=pv;pts.length=pv[4];}
  }
  const n=pts.length,closed=cfg.closed,T=[],N=[],K=[];
  for(let i=0;i<n;i++){const a=pts[closed?(i-1+n)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[2]-a[2];const l=Math.hypot(tx,tz)||1;T.push([tx/l,tz/l]);N.push([-tz/l,tx/l]);}
  for(let i=0;i<n;i++){const a=T[closed?(i-1+n)%n:Math.max(0,i-1)],b=T[closed?(i+1)%n:Math.min(n-1,i+1)];const cr=a[0]*b[1]-a[1]*b[0],dt=a[0]*b[0]+a[1]*b[1];K.push(Math.atan2(cr,dt)/(2*STEP));}
  const W=cfg.width,terrAt=i=>cfg.stages?cfg.stages[Math.min(2,Math.floor(i/n*3))]:cfg.terr;
  const trk={pts,T,N,K,n,step:STEP,closed,len:n*STEP,W,cfg,terrAt,col:[],grid:{},rc,spr:[],bar:[]};
  if(RP){trk.real={d:RD,a:RP.a,b:RP.b,dx:RP.dx,dz:RP.dz,dy:RP.dy,map:RP.map};try{trk.real.wm=realWaterOf(trk);}catch(e){console.warn('water',e);trk.real.wm=null;}}
  trk.startIdx=closed?0:30;trk.finishIdx=closed?0:n-40;
  // 0.26: решётка — на прямой. Настоящая дорога может начинаться у шпильки или на мосту: старт сдвигаем вперёд,
  // пока у решётки (±56 м) нет поворота круче R 45 м, а под передними рядами — моста
  if(!closed&&RP){const brg=new Set();(RD.bridges||[]).forEach(b=>{const i=realIdx(trk.real,b.i,0),sp=Math.max(9,Math.min(24,(b.i1-b.i0+2)))+2;for(let q=i-sp;q<=i+sp;q++)brg.add(q);});
    const ok=st=>{for(let d=-14;d<=14;d++){const i=st+d;if(i<0||i>=n)return false;if(Math.abs(K[i])>1/45)return false;if(d<=4&&brg.has(i))return false;}return true;};
    for(let sh=0;sh<=120;sh+=2){const st=30+sh;if(st>n-260)break;if(ok(st)){trk.startIdx=st;break;}}}
  if(rc.recOff&&!closed)trk.finishIdx=Math.max(trk.startIdx+60,n-Math.round(rc.recOff/STEP));   // 0.61: за финишем рекордной прямой — место, чтобы остановиться
  trk.raceLen=closed?cfg.laps*trk.len:(trk.finishIdx-trk.startIdx)*STEP;
  trk.cgrid={};for(let i=0;i<n;i+=2){const k=Math.floor(pts[i][0]/30)+','+Math.floor(pts[i][2]/30);(trk.cgrid[k]=trk.cgrid[k]||[]).push(i);}
  placeScenery(trk,rnd);
  try{pitLaneBuild(trk);}catch(_){errQuiet(_);trk.pit=null;trk.pitX=null;}   // 0.80: пит-лейн на кольце с боксами (41r-pits80.js)
  return trk;
}
// Ближе ли точка к оси дороги, чем rad (по отрезкам между точками трассы); skip — не смотреть ±8 точек вокруг своей
function nearTrack(trk,x,z,rad,skip){const cx=Math.floor(x/30),cz=Math.floor(z/30),n=trk.n,P=trk.pts;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=trk.cgrid[(cx+a)+','+(cz+b)];if(!L)continue;
    for(const i of L){if(skip!==undefined&&Math.abs(i-skip)<8)continue;for(const j of [i-1,i]){const j0=trk.closed?(j+n)%n:j,j1=trk.closed?(j+1)%n:j+1;if(j0<0||j1>=n)continue;
      const A=P[j0],B=P[j1],dx=B[0]-A[0],dz=B[2]-A[2],l2=dx*dx+dz*dz||1;let t=((x-A[0])*dx+(z-A[2])*dz)/l2;t=t<0?0:t>1?1:t;const qx=A[0]+dx*t-x,qz=A[2]+dz*t-z;if(qx*qx+qz*qz<rad*rad)return true;}}}
  return false;}
// Твёрдые предметы: круг (r) или прямоугольник [вдоль дороги, поперёк, сдвиг вдоль, сдвиг к дороге] — как у 3D-моделей
const APEX_CLEAR={lamp:1,pole:1,sign:1,km:1,verst:1,post:1,flagp:1,cboard:1,gend:1,photo:1,marsh:1,cart:1,crowd:1};
const SOLID={plane:{r:0.5},oak:{r:0.6},elm:{r:0.5},poplar:{r:0.32},cypress:{r:0.3},olive:{r:0.45},pine:{r:0.35},fir:{r:0.35},birch:{r:0.25},palm:{r:0.32},
  bush:{r:1.0},rock:{r:1.6},hay:{r:1.8},dune:{r:3.4},cliff:{box:[10.5,4.4]},fence:{box:[5,0.12]},wall:{box:[5,0.35]},hedge:{box:[5.8,0.8]},vine:{box:[5.5,0.5]},
  pole:{r:0.16},km:{r:0.3},sign:{r:0.14},gstone:{r:0.22},rgate:{r:0.2},rhut:{box:[2.2,1.8]},lamp:{r:0.16},cart:{box:[2.8,0.95,-0.35]},billboard:{box:[4,0.25]},verst:{r:0.2},well:{r:0.8},stog:{r:1.7},fence_ru:{box:[5,0.12]},cactus:{r:0.9},agave:{r:0.7},
  house_fr:{box:[4.5,3.5]},farm_fr:{box:[5.5,3.25]},house_it:{box:[4,3.5]},fachwerk:{box:[4,3.5]},cottage:{box:[4,3]},pub:{box:[4,3.1]},farm_us:{box:[5,4.5,0,1]},barn:{box:[6,4]},izba:{box:[3.9,4.05,0,0.75]},house_se:{box:[4,3]},house_jp:{box:[4,3.3,0,0.55]},torii:{box:[3.6,0.5]},
  church_ru:{box:[12.4,4.6,-4,0.2]},mill_ru:{box:[2.2,2]},campanile:{box:[2.9,2.9]},church_us:{box:[9,4.4,-0.6]},church_uk:{box:[10.2,4.4,-0.8]},church_at:{box:[10.2,4.4,-0.8]},minaret:{box:[5.5,6.3,0,4.2]},house_ly:{box:[4.5,3.5]},cottage_ie:{box:[4.5,3.2]},windmill_us:{box:[2,3,0,-0.6]},
  villa:{box:[6,4]},cafe:{box:[4.5,4.45,0,0.95]},church:{box:[9.4,4,-1.7]},pits:{box:[7.5,2.5]},stand:{box:[8,3.4]},crowd:{box:[2.8,0.6,0,-0.45]},marsh:{r:0.3},gend:{r:0.3},photo:{r:0.6},sbag:{box:[2.7,0.42]},
  cboard:{box:[1.5,0.2]},flagp:{r:0.12},anvil:{r:0.4},cans:{r:0.55},swheel:{r:0.45}};
// Препятствие у дороги: форма по типу, оси прямоугольника — вдоль дороги и к ней (как повёрнута 3D-модель)
function solidAt(trk,t,i,off){const S=SOLID[t];if(!S)return null;const p=trk.pts[i],nn=trk.N[i],tt=trk.T[i],x=p[0]+nn[0]*off,z=p[2]+nn[1]*off;
  if(S.r)return {x,z,r:S.r,kind:t};const sd=off>0?1:-1,ux=tt[0]*sd,uz=tt[1]*sd,vx=-nn[0]*sd,vz=-nn[1]*sd,[hu,hv,du,dv]=[S.box[0],S.box[1],S.box[2]||0,S.box[3]||0];
  return {x:x+ux*du+vx*dv,z:z+uz*du+vz*dv,r:Math.hypot(hu,hv),kind:t,box:{ux,uz,vx,vz,hu,hv}};}
// Не мешает ли предмет дороге: центр и углы дальше края дороги (с запасом)
function solidClear(trk,o){const W=trk.W,m=W/2+0.6;if(!o.box)return !nearTrack(trk,o.x,o.z,m+o.r);const b=o.box;
  for(const [a,c] of [[1,1],[1,-1],[-1,1],[-1,-1],[0,0],[1,0],[-1,0]]){const x=o.x+b.ux*b.hu*a+b.vx*b.hv*c,z=o.z+b.uz*b.hu*a+b.vz*b.hv*c;if(nearTrack(trk,x,z,m))return false;}return true;}
// 0.27: сетка тел по месту (клетки 12 м): машина ищет препятствия вокруг себя, а не у «своей» точки трассы —
// у шпильки и петли дом или стена другой ветки дороги раньше не находились, и сквозь них можно было проехать
const CGS=12;let colStamp=0;const COL_NONE=[];
function colGridAdd(trk,o){const G=trk.colG||(trk.colG=new Map()),r=(o.r||0)+0.5,a0=Math.floor((o.x-r)/CGS),a1=Math.floor((o.x+r)/CGS),b0=Math.floor((o.z-r)/CGS),b1=Math.floor((o.z+r)/CGS);
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const k=a*100003+b;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(o);}}
function colNear(trk,x,z,rad){const G=trk.colG;if(!G)return COL_NONE;const a0=Math.floor((x-rad)/CGS),a1=Math.floor((x+rad)/CGS),b0=Math.floor((z-rad)/CGS),b1=Math.floor((z+rad)/CGS),st=++colStamp,out=[];
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const L=G.get(a*100003+b);if(L)for(const o of L){if(o._cs===st)continue;o._cs=st;out.push(o);}}return out;}
function addCollider(trk,x,z,r,kind,i,o){o=o||{x,z,r,kind};trk.col.push(o);colGridAdd(trk,o);if(!trk.segCol)trk.segCol=[];const n=trk.n,sp=Math.ceil((o.r||r)/trk.step)+2;for(let k=-sp;k<=sp;k++){const j=trk.closed?((i+k)%n+n)%n:i+k;if(j<0||j>=n)continue;(trk.segCol[j]=trk.segCol[j]||[]).push(o);}}
// Приметы знаменитых мест: модель, привязка (start, finish или доля трассы), вперёд по трассе (м), вбок от края дороги (м, + влево; 0 — поперёк дороги), с какого года
const LANDMARKS={
  pbp:[['eiffel','start',760,-95]],pmp:[['eiffel','start',740,90]],pap:[['eiffel','start',780,-100]],tdf:[['eiffel','start',740,95]],gb1900:[['eiffel','start',760,-90]],pb1901:[['eiffel','start',740,95]],pv1902:[['eiffel','start',770,-95]],
  brighton:[['bigben','start',300,-38]],thousand:[['bigben','start',310,40]],
  x87575:[['gate_spb','start',60,0,0,1],['kremlin','finish',110,-60,0,1]],x80901:[['kremlin','start',200,-60,0,1],['gate_spb','finish',-50,0,0,1]],
  x17567:[['church_ru',0.35,0,-60],['mill_ru',0.6,0,35]],x2844:[['church_ru',0.3,0,60]],peking:[['church_ru',0.5,0,-70]],
  turbie:[['trophy','finish',60,-45,0,1]],ventoux:[['observatory','finish',40,-24,0,1]],semmering:[['viaduct',0.4,0,-150,0,1]],
  gb1904:[['castle',0.3,0,-170]],kaiser:[['castle',0.45,0,180]],herkomer:[['castle',0.6,0,-190]],henry:[['castle',0.35,0,200]],nurb1927:[['castle',0.2,0,-160]],eifel:[['castle',0.2,0,-160]],degp:[['castle',0.2,0,-160]],
  indy:[['pagoda','start',40,24,1913]],avus1926:[['funkturm','start',560,-90]],monaco:[['casino','finish',70,16]],
  x22765:[['obelisk',0.35,0,-110]],gb1903:[['round_tower',0.4,0,-80],['round_tower',0.8,0,95]],x38768:[['minaret','start',130,-24]]};
// Размер пятна примет (м): тут не ставятся деревья и дома
const LM_R={eiffel:72,bigben:12,gate_spb:20,kremlin:40,church_ru:16,mill_ru:7,trophy:16,observatory:14,viaduct:72,castle:22,pagoda:11,funkturm:13,obelisk:15,round_tower:5,minaret:12,casino:24};
// Место приметы: поперёк дороги — в точке трассы; остальные — от привязки по прямой вперёд и вбок (видны со старта), фасадом к дороге
// 0.22: на настоящей трассе — приметы с карты; 0.29: и знаменитые, которых на карте нет (6-е поле = 1): ворота Петербурга и Кремль
// у финиша гонки Петербург — Москва, римский трофей на Ла-Тюрби, обсерватория Ванту, виадук Земмеринга
function landmarksOf(trk){const real=!!(trk.real&&trk.real.d&&trk.real.d.lm&&typeof realMarks==='function');
  const L=(LANDMARKS[trk.rc.id]||[]).filter(q=>!real||q[5]),n=trk.n,P=trk.pts,out=real?realMarks(trk):[];
  L.forEach(([t,at,fw,off,y0])=>{if(y0&&trk.rc.y<y0)return;const a0=at==='start'?trk.startIdx:at==='finish'?trk.finishIdx:Math.round(at*(n-1)),wrap=i=>trk.closed?((i%n)+n)%n:clamp(i,2,n-3);
    if(!off){const i=wrap(a0+Math.round(fw/trk.step)),p=P[i];out.push({t,i,off:0,x:p[0],z:p[2],r:LM_R[t]||12});return;}
    const a=wrap(a0),p=P[a],tt=trk.T[a],nn=trk.N[a],R=LM_R[t]||12,need=R+trk.W/2+6;
    // другая часть трассы рядом — пробуем по другую сторону, дальше или ближе вдоль
    for(const [kf,ko] of [[1,1],[1,-1],[1,1.5],[1,-1.5],[0.7,1],[1.3,1],[0.7,-1],[1.3,-1],[1,2],[1,-2],[0.5,2.5],[0.5,-2.5]]){
      const o=Math.sign(off)*ko*(trk.W/2+Math.abs(off)),x=p[0]+tt[0]*fw*kf+nn[0]*o,z=p[2]+tt[1]*fw*kf+nn[1]*o;
      let bi=0,bd=1e18;for(let k=0;k<n;k++){const d=(P[k][0]-x)**2+(P[k][2]-z)**2;if(d<bd){bd=d;bi=k;}}
      if(Math.sqrt(bd)<need)continue;if(real&&out.some(q=>Math.hypot(q.x-x,q.z-z)<(q.r||8)+R))continue;const dx=P[bi][0]-x,dz=P[bi][2]-z;out.push({t,i:bi,off:Math.sqrt(bd)*Math.sign(o),x,z,rot:Math.atan2(-dz,dx),r:R,world:1});break;}});
  return out;}
// 0.29: столбы и провода по эпохе. Вдоль больших дорог шёл телеграф (с 1850-х — вдоль железных дорог и почтовых трактов),
// в США с 1900-х — ещё и телефон, даже к фермам. Электричество в деревню пришло позже: в Германии, Франции, Швейцарии — в 1920-е,
// в США к 1930 году — лишь к каждой десятой ферме, в России — после плана ГОЭЛРО. Так что в 1907 году столбы у дороги — телеграф,
// и не везде: линия идёт кусками по 1–3 км и держится одной стороны; на серпантинах, в городах (провода на домах), на пляже — без них.
// v: 0 — телеграф (две траверсы, 6 изоляторов), 1 — американский телефон (много проводов), 2 — линия электропередачи (3 провода, 1920-е)
function poleLine(trk,rnd){const {n,cfg,rc}=trk,y=rc.y,h=cfg.host,S=trk.segT||new Uint8Array(n);
  if(cfg.oval||cfg.sprint||rc.track==='board'||cfg.terr==='beach'||cfg.terr==='sand')return null;
  let p=y<1900?0.32:y<1910?0.42:y<1920?0.52:0.62;
  if(h==='us')p=Math.min(0.85,p+0.25);else if(['ru','other','cn','ly'].includes(h))p*=0.5;else if(['it','es'].includes(h))p*=0.8;
  if(cfg.uphill||cfg.terr==='mount')p*=0.45;
  const pw=['de','fr','ch','at','be','nl','uk','it'].includes(h)&&y>=1922?0.35:h==='us'&&y>=1925?0.15:0;
  const on=new Uint8Array(n),side=new Int8Array(n),kind=new Uint8Array(n),CH=100,runOn=5,runOff=Math.max(1,runOn*(1-p)/Math.max(0.05,p));
  const kindNow=()=>rnd()<pw?2:h==='us'?1:0;let st=rnd()<p,sd=rnd()<0.5?1:-1,kd=kindNow();
  for(let c=0;c*CH<n;c++){if(c){if(st&&rnd()<1/runOn)st=false;else if(!st&&rnd()<1/runOff){st=true;sd=rnd()<0.5?1:-1;kd=kindNow();}}
    for(let i=c*CH;i<Math.min(n,(c+1)*CH);i++){const sg=S[i];on[i]=st&&sg!==RSEG.serp&&sg!==RSEG.town&&sg!==RSEG.tunnel&&sg!==RSEG.coast?1:0;side[i]=sd;kind[i]=kd;}}
  return {on,side,kind,ph:Math.floor(rnd()*12)};}
// Декорации вдоль трассы: t — тип спрайта, off — смещение от оси (м, + влево), v — вариант
function placeScenery(trk,rnd){
  const {n,W,cfg,pts,N}=trk,set=SCEN_SETS[cfg.host],spr=trk.spr;trk.town=new Uint8Array(n);for(let i=0;i<n;i++){spr.push([]);trk.bar.push(null);}
  const LMs=trk.lm=landmarksOf(trk);
  const add=(i,t,off,v,kind,colR)=>{i=((i%n)+n)%n;const p=pts[i],nn=N[i],x=p[0]+nn[0]*off,z=p[2]+nn[1]*off;
    // 0.61 (слово автора о шпильке Монако: «начинаю раньше поворачивать… он это считает как удар в столб, хотя там столба нет»):
    // у внутренней кромки крутого поворота (радиус меньше 45 м) фонарей, столбов, знаков, телег и людей у самой дороги не ставим —
    // срезать по обочине можно, как это и делали гонщики
    if(APEX_CLEAR[t]&&Math.abs(off)<W/2+5&&Math.abs(trk.K[i])>1/45){const a=pts[(i+3)%n],b=pts[(i-3+n)%n],cx=a[0]+b[0]-2*p[0],cz=a[2]+b[2]-2*p[2];if((cx*nn[0]+cz*nn[1])*off>0)return false;}
    if(LMs.length&&LMs.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+2))return false;
    // настоящая вода (0.23): в море и в бухте — ни домов, ни деревьев, ни зрителей
    if(trk.real&&trk.real.wm&&Math.abs(off)>W/2+2&&realWet(trk,x,z)>0.2)return false;
    if(trk.dxRail&&Math.abs(off)>W/2+2&&dxRailNear(trk,x,z,6))return false;
    const o=solidAt(trk,t,i,off);if(o?!solidClear(trk,o):(Math.abs(off)>W/2+1&&nearTrack(trk,x,z,W/2+1.5,i)))return false;
    spr[i].push({t,off,v:v||0,k:kind||'s'});if(o)addCollider(trk,o.x,o.z,o.r,t,i,o);else if(colR)addCollider(trk,x,z,colR,t,i);return true;};
  const sharp=i=>Math.abs(trk.K[((i%n)+n)%n])>1/40;
  // 0.40: у крутого поворота (шпилька, разворот) постройки и случайные предметы не ставим — перед поворотом и за ним дорога чистая,
  // виден сам поворот и зрители (отзыв: «в американском Гран-при каша изображений и объектов перед крутым разворотом»)
  const bendNear=(i,r)=>{for(let k=-r;k<=r;k++)if(sharp(i+k))return true;return false;};
  const house=(i,t,off,v)=>!bendNear(i,10)&&add(i,t,off,v,'s',0);
  planRoute(trk,rnd);const S=trk.segT;
  // 0.30: дуэль с экспрессом — железная дорога вдоль шоссе (на ней ни домов, ни деревьев)
  if(trk.rc.dx==='train')try{dxRailBuild(trk);const o=trk.rc.dxO||{};[[trk.startIdx+4,o.from],[trk.finishIdx-6,o.to]].forEach(([i,nm])=>{if(nm&&i>=0&&i<n)spr[i].push({t:'tsign',off:W/2+2.6,v:0,k:'s',nm:nm});});}catch(e){console.warn('dxRail',e);trk.dxRail=null;}
  // 0.29: события гонки — где что будет (на выдуманной трассе город под титр ставит маршрут, до декораций)
  trk._add=add;try{scnPlan(trk);}catch(e){console.warn('scnPlan',e);trk.evx=[];trk.evc=[];}
  const townAt=i=>cfg.town&&!cfg.oval&&S[i]===RSEG.town;
  // ограды у сёл и полей — как принято в стране
  const fenceT={uk:'hedge',ie:'wall',fr:'wall',it:'wall',es:'wall',mc:'wall',ly:'wall',ru:'fence_ru',other:'fence_ru'}[cfg.host]||'fence';
  const forestT=(set.mount||cfg.terr==='mount'||cfg.uphill)?['fir','fir','pine','birch']:set.trees.filter(t=>t!=='palm'&&t!=='olive'&&t!=='cactus');
  let alley=0,church=0,lastPole=null;const PL=trk.cfg&&trk.cfg.park?null:poleLine(trk,mulberry32(hashStr('poles|'+trk.rc.key)));/* 0.80 (8.50 п. 6): автодром в парке — без телеграфных столбов */
  for(let i=0;i<n;i++){
    // тоннель: внутри — стены свода (ничего не ставим), у порталов — чисто
    if(trk.tunAt&&trk.tunAt[i]){trk.bar[i]={L:W/2-0.25,R:W/2-0.25};continue;}
    const tr=trk.terrAt(i),town=townAt(i)||(trk.rc.track==='monaco');if(town)trk.town[i]=1;const sg=S[i];
    if(trk.tunnels&&trk.tunnels.length&&tunNear(trk,i,5)){if(town)trk.bar[i]={L:W/2+2.2,R:W/2+2.2};continue;}
    if(cfg.oval){if(i%5===0&&(i%150)<75){add(i,'stand',-(W/2+10),0,'s',0);}if(i%7===3)add(i,'fence',W/2+2,0);if(i%9===0&&rnd()<0.6)add(i,rnd()<0.5?'elm':'oak',W/2+14+rnd()*10,0,'s',0.6);continue;}
    // 0.61: рекордная прямая — у начала и конца мерного участка судьи и хронометрист; на соли края полосы размечены столбиками через 100 м
    if(trk.rc.rec){const ti=trk.finishIdx-Math.round(((trk.rc.recO||{}).trap||1609)/trk.step);if(i===ti||i===trk.finishIdx){add(i,'marsh',W/2+2.2,0,'p');add(i,'marsh',-(W/2+2.2),1,'p');add(i,'photo',-(W/2+3.4),0,'p');}
      if(tr==='salt'&&i%25===0){add(i,'km',W/2+1.3,0,'s');add(i,'km',-(W/2+1.3),0,'s');}}   /* столбики — только разметка: без столкновений */
    if(tr==='salt'){trk.bar[i]=null;continue;}   // 0.61: на соляном озере у полосы нет ничего — ни деревьев, ни оград
    if(tr==='beach'){trk.bar[i]={L:W/2+11,sea:1};if(i%3===0)add(i,'sea',W/2+14,0);if(i%9===0)add(i,'dune',-(W/2+12+rnd()*8));if(i%11===0&&!trk.rc.rec&&rnd()<cfg.crowd)add(i,'crowd',-(W/2+4),Math.floor(rnd()*4),'p');continue;}
    if(town){
      // 0.61 (слово автора: «врезаюсь в невидимую стену… ты ограничил размеры трассы, но это неправильно»): вдоль улицы невидимой
      // стенки нет — останавливают дома, стены, столбы и трибуны, которые видно. Ограда остаётся только там, где она нарисована.
      trk.bar[i]=null;
      // 0.60, правка автора 23 ноября («врезался в невидимую стену»): встречный проход той же трассы рядом и на той же высоте
      // (бульвар и набережная в Монако) — посередине между ними видимая каменная стенка; коридор кончается у неё, а не посреди асфальта
      if(typeof branchLims==='function'&&typeof branchIdx==='function'){const BL=branchLims(trk);for(const sd of [1,-1]){const lim=BL[i*2+(sd>0?0:1)];if(lim>=7||lim<0.8)continue;
          const off=W/2+lim,j=branchIdx(trk,i,sd,W+2*lim);if(j<0||Math.abs(pts[j][1]-pts[i][1])>1.5)continue;trk.bar[i]=trk.bar[i]||{};trk.bar[i][sd>0?'L':'R']=Math.min(W/2+2.2,off+0.1);
          if(i<j&&i%2===0){const c0=trk.col.length;if(add(i,'wall',sd*off,0,'s')&&trk.col.length>c0)trk.col[trk.col.length-1].median=1;}}}
      if(i%4===0){[-1,1].forEach(sd=>{const t=set.town[Math.floor(rnd()*set.town.length)];add(i,t,sd*(W/2+7+rnd()*1.5),Math.floor(rnd()*3),'s',3.5);});}
      if(i%150===34)add(i,set.church||'church',-(W/2+9),Math.floor(rnd()*3),'s',4);
      if(set.verst&&i%150===20)add(i,rnd()<0.5?'well':'stog',(rnd()<0.5?-1:1)*(W/2+11),0,'s');
      if(i%6===2)add(i,'lamp',(i%12===2?1:-1)*(W/2+1.8),0,'s',0.25);
      if(rnd()<0.25+cfg.crowd*0.3)add(i,'crowd',(rnd()<0.5?-1:1)*(W/2+(cfg.crowdRoad?1.7:2.8)),Math.floor(rnd()*4),'p');
      if(i%37===0)add(i,'gend',(rnd()<0.5?-1:1)*(W/2+2.2),0,'p');
      if(i%53===7)add(i,'cart',(rnd()<0.5?-1:1)*(W/2+3.5),0,'s',1.2);
      continue;}
    const tree=(off,kind,v)=>add(i,kind||set.trees[Math.floor(rnd()*set.trees.length)],off,v===undefined?Math.floor(rnd()*3)+(tr==='snow'?1:0):v,'s',Math.abs(off)<W/2+10?0.55:0);
    // мост: парапет — каменная стенка 0,55 м по краю полотна (как в 3D); машина не заходит в неё ни с дороги, ни снаружи
    if(sg===RSEG.bridge){trk.bar[i]={L:W/2,R:W/2,par:0.55};continue;}
    if(sg===RSEG.rail){const rl=trk.rails.find(q=>Math.abs(q.i-i)<2);if(rl&&rl.i===i){[1,-1].forEach(sd=>{add(i-2*sd,'rgate',sd*(W/2+1.2),sd>0?0:1,'s',0.2);});add(i+3,'rhut',W/2+9,0,'s',2.5);}continue;}
    // аллеи: ровные ряды деревьев вдоль дороги
    if(sg===RSEG.avenue){if(i%4===0){add(i,set.alley,W/2+2.6,Math.floor(rnd()*3),'s',0.55);add(i,set.alley,-(W/2+2.6),Math.floor(rnd()*3),'s',0.55);}}
    else if(sg===RSEG.forest){// лес у самой дороги: густо с обеих сторон
      for(let k=0;k<3;k++)if(rnd()<0.62){const sd=rnd()<0.5?-1:1,off=sd*(W/2+3.2+Math.pow(rnd(),1.3)*18);tree(off,tr==='snow'?'fir':forestT[Math.floor(rnd()*forestT.length)]);}
      if(rnd()<0.18)add(i,'bush',(rnd()<0.5?-1:1)*(W/2+2.4+rnd()*3),Math.floor(rnd()*3),'s',0);}
    else if(sg===RSEG.village){// село: дома вдоль дороги, перед ними ограды, за ними сады
      const sd=(Math.floor(i/7)%2)?1:-1;
      if(i%7===0&&rnd()<0.85){if(house(i,set.houses[Math.floor(rnd()*set.houses.length)],sd*(W/2+10+rnd()*3),Math.floor(rnd()*3))&&rnd()<0.6)tree(sd*(W/2+21+rnd()*6));}
      if(i%3===0&&(i%7)<5)add(i,fenceT,sd*(W/2+3.4),0,'s',0.4);
      if(i%29===9&&rnd()<0.6)add(i,rnd()<0.5?'cart':set.verst?'well':'bush',-sd*(W/2+4+rnd()*3),0,'s',1.2);
      if(!church&&S[i-20]===RSEG.village&&S[i+20]===RSEG.village&&rnd()<0.08){church=1;add(i,set.church||'church',-sd*(W/2+12),Math.floor(rnd()*3),'s',4);}
      if(rnd()<0.08+cfg.crowd*0.2)add(i,'crowd',(rnd()<0.5?-1:1)*(W/2+(cfg.crowdRoad?1.8:3.2)),Math.floor(rnd()*4),'p');}
    else if(sg===RSEG.vine){// виноградники: ряды вдоль дороги
      if(i%3===0)[1,-1].forEach(sd=>{for(let k=0;k<5;k++)add(i,'vine',sd*(W/2+5+k*2.6),0,'s',0);});if(i%40===11&&rnd()<0.6)tree((rnd()<0.5?-1:1)*(W/2+22),cfg.host==='it'||cfg.host==='es'?'cypress':'oak');}
    else if(sg===RSEG.serp){// серпантин: у обрыва — столбики-отбойники, у скалы — камни
      const bend=trk.K[i]>0?1:-1;if(i%2===0)add(i,'gstone',-bend*(W/2+1.45),0,'s',0.18);/* 0.51, тема 10: было 1,1 м — столбик стоял у самой кромки */if(i%9===0&&rnd()<0.5)add(i,'rock',bend*(W/2+4+rnd()*3),Math.floor(rnd()*3),'s',1.2);
      // 0.40: скала со стороны горы — стена: на насыпь под 60° не заехать (отзыв: машина на Тарга Флорио вставала на бок у обочины)
      trk.bar[i]=Object.assign(trk.bar[i]||{},bend>0?{L:W/2+3.2}:{R:W/2+3.2});
      if(i%13===0&&rnd()<0.5)tree(bend*(W/2+6+rnd()*10),rnd()<0.6?'fir':'pine');}
    else if(sg===RSEG.coast){const c=trk.coast.find(q=>i>=q.i0&&i<=q.i1),sd=c?c.side:1;// у моря: низкая стена над водой, со стороны суши — сосны, пальмы, виллы
      if(i%3===0)add(i,'wall',sd*(W/2+1.5),0,'s',0.4);if(rnd()<0.2)tree(-sd*(W/2+4+rnd()*14),set.trees.includes('palm')?(rnd()<0.5?'palm':'pine'):rnd()<0.5?'pine':set.trees[0]);
      if(i%41===17&&rnd()<0.6)house(i,set.houses[Math.floor(rnd()*set.houses.length)],-sd*(W/2+14+rnd()*8),Math.floor(rnd()*3));}
    else{// поля: редкие деревья, стога, хутора, ограды кусками
      if(rnd()<(tr==='sand'?0.06:0.1)){const sd=rnd()<0.5?-1:1;tree(sd*(W/2+3.5+Math.pow(rnd(),1.4)*40),tr==='snow'?'fir':tr==='mount'&&set.mount&&rnd()<0.45?'rock':undefined);}
      if(i%17===5&&rnd()<0.45&&tr!=='snow'&&tr!=='sand'&&!bendNear(i,10))add(i,set.verst||cfg.host==='de'||cfg.host==='at'?'stog':'hay',(rnd()<0.5?-1:1)*(W/2+16+rnd()*26),0,'s',1.8);
      if(i%47===11&&rnd()<0.7){const sd=rnd()<0.5?-1:1;house(i,set.houses[Math.floor(rnd()*set.houses.length)],sd*(W/2+18+rnd()*18),Math.floor(rnd()*3));}
      if(Math.floor(i/60)%3===1&&i%3===0)add(i,fenceT,(Math.floor(i/180)%2?1:-1)*(W/2+2.2),0,'s',0.4);}
    if(i%31===5&&rnd()<0.5&&sg!==RSEG.forest&&sg!==RSEG.serp&&!bendNear(i,10)){const e=set.extra[Math.floor(rnd()*set.extra.length)];const near=e==='km'||e==='wall'||e==='hedge'||e==='fence';add(i,e,(rnd()<0.5?-1:1)*(near?W/2+1.6:W/2+6+rnd()*10),Math.floor(rnd()*4),'s',near?0.4:0);}
    if(i%50===0&&set.extra.includes('km'))add(i,'km',-(W/2+1.3),0,'s',0.25);
    if(set.verst&&i%60===7)add(i,'verst',-(W/2+1.5),0,'s');
    // 0.29: столбы — только там, где по эпохе шла линия (телеграф, телефон, позже электричество), с проводами до соседнего столба
    if(PL&&PL.on[i]&&i%12===PL.ph){const off=PL.side[i]*(W/2+3);if(add(i,'pole',off,PL.kind[i],'s',0.3)){const it=spr[i][spr[i].length-1];
      if(lastPole&&i-lastPole.i<=26&&lastPole.it.v===it.v&&Math.sign(lastPole.it.off)===Math.sign(off)){lastPole.it.nx=i;lastPole.it.noff=off;}lastPole={i,it};}}
    if((tr==='mount'||cfg.uphill)&&i%10===0&&set.mount&&sg!==RSEG.serp)add(i,'cliff',(i%20===0?1:-1)*(W/2+9),0,'s',0);
    // зрители, маршалы, фотографы — у поворотов и на старте
    if(sharp(i)&&rnd()<cfg.crowd*0.9){const sd=trk.K[i]>0?-1:1;add(i,'crowd',sd*(W/2+4+rnd()*2),Math.floor(rnd()*4),'p');if(rnd()<0.25)add(i,'marsh',sd*(W/2+2.2),Math.floor(rnd()*2),'p');if(rnd()<0.08)add(i,'photo',sd*(W/2+3),0,'p');}
    else if(rnd()<cfg.crowd*0.06)add(i,'crowd',(rnd()<0.5?-1:1)*(W/2+4),Math.floor(rnd()*4),'p');
    // знак перед крутым поворотом
    const ah=i+14;if((cfg.closed||ah<n)&&Math.abs(trk.K[ah%n])>1/45&&Math.abs(trk.K[i])<1/200&&i%4===0){const sd=trk.K[ah%n]>0?-1:1;add(i,'sign',sd*(W/2+2.4),trk.K[ah%n]>0?0:1,'s',0.3);}
  }
  // деревья по берегам рек (ивы и тополя у воды)
  (trk.rivers||[]).forEach(rv=>{const L=riverLine(trk,rv);for(let q=-26;q<=26;q++){if(Math.abs(q)<3)continue;const s0=q*9+(rnd()-0.5)*5;[1,-1].forEach(sd=>{if(rnd()<0.45)return;
      const m=Math.sin(s0/170+rv.ph)*22*sstep(20,120,Math.abs(s0))+Math.sin(s0/61+rv.ph*2)*6*sstep(20,120,Math.abs(s0)),e=m+sd*(rv.w/2+4+rnd()*6),x=L.p[0]+L.d[0]*s0+L.t[0]*e,z=L.p[2]+L.d[1]*s0+L.t[1]*e;
      let bi=rv.i,bd=1e18;for(let k=Math.max(0,rv.i-60);k<Math.min(n,rv.i+60);k++){const d=(pts[k][0]-x)**2+(pts[k][2]-z)**2;if(d<bd){bd=d;bi=k;}}if(Math.sqrt(bd)<W/2+6)return;
      // 0.27: и не на другой ветке дороги (у серпантина река проходит под несколькими петлями — раньше тополь вставал посреди дороги)
      if(nearTrack(trk,x,z,W/2+6))return;
      const tt=rnd()<0.5?'poplar':set.trees.includes('birch')?'birch':'elm';spr[bi].push({t:tt,off:0,v:Math.floor(rnd()*3),k:'W',wx:x,wz:z,rot:rnd()*6});
      addCollider(trk,x,z,SOLID[tt].r,tt,bi);});}});// 0.26: и эти деревья твёрдые
  // порталы тоннелей: скальная стена по сторонам от проёма — твёрдая
  (trk.tunnels||[]).forEach(q=>{[[q.i0,1],[q.i1,-1]].forEach(([i,dir])=>{const p=pts[i],nn=N[i],tt=trk.T[i],hw=W/2+0.6;
    // 0.51: стена не должна перегораживать соседнюю ветку трассы (в Монако невидимая скала стояла на полотне) — укорачиваем, пока мешает
    [1,-1].forEach(sd=>{for(const hv of [13,9,6,3.5,1.8]){const cx=p[0]+tt[0]*dir*1.6+nn[0]*sd*(hw+0.15+hv),cz=p[2]+tt[1]*dir*1.6+nn[1]*sd*(hw+0.15+hv),o={x:cx,z:cz,r:Math.hypot(1.6,hv),kind:'rock',box:{ux:tt[0],uz:tt[1],vx:nn[0],vz:nn[1],hu:1.6,hv}};
      let hit=false;for(const [a,c] of [[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,0.5],[0,0],[0,-0.5]]){const x=cx+tt[0]*1.6*a+nn[0]*hv*c,z=cz+tt[1]*1.6*a+nn[1]*hv*c;if(typeof branchNear==='function'&&branchNear(trk,x,z,W/2+0.8,i,24)){hit=true;break;}}
      if(hit)continue;addCollider(trk,cx,cz,o.r,'rock',i,o);break;}});});});
  // старт, финиш, трибуны, боксы
  const fi=trk.finishIdx;spr[fi].push({t:'banner',off:0,v:0,k:'s'});[1,-1].forEach(sd=>{const p=pts[fi],nn=N[fi],o=W/2+1.4+(sd===(typeof pitSd81==='function'?pitSd81(trk):1)&&cfg.pits&&cfg.closed?PITL.w+0.4:0);addCollider(trk,p[0]+nn[0]*sd*o,p[2]+nn[1]*sd*o,0.2,'post',fi);});
  if(!cfg.closed){const si=Math.min(n-1,trk.startIdx+1);[1,-1].forEach(sd=>{const p=pts[si],nn=N[si];addCollider(trk,p[0]+nn[0]*sd*(W/2+1.4),p[2]+nn[1]*sd*(W/2+1.4),0.2,'post',si);});}
  // 0.26: трибуны, зрители у финиша и боксы — твёрдые (раньше сквозь них проезжали); на чужой участок трассы не ставим
  const solidPut=(i,t,off,v,kind)=>{const o=solidAt(trk,t,i,off);if(o&&!solidClear(trk,o))return;spr[i].push({t,off,v,k:kind});if(o)addCollider(trk,o.x,o.z,o.r,t,i,o);};
  if(cfg.closed||cfg.crowd>0.3){const psd=cfg.pits&&cfg.closed&&typeof pitSd81==='function'?pitSd81(trk):1;[-9,-4,1].forEach(k=>solidPut(((fi+k)%n+n)%n,'stand',-psd*(W/2+9),0,'s'));for(let k=-8;k<=4;k+=2)solidPut(((fi+k)%n+n)%n,'crowd',(cfg.pits&&cfg.closed?-psd:1)*(W/2+3.5),Math.abs(k)%4,'p');}/* 0.80: на кольце с боксами слева — пит-лейн, зрители у линии — перед трибунами */
  if(cfg.pits){const psd=cfg.closed&&typeof pitSd81==='function'?pitSd81(trk):1;const ib=Math.round(PITL.sBox/trk.step);(cfg.closed?[-5,0,5]:[0]).forEach(k=>solidPut(((ib+k)%n+n)%n,'pits',psd*(W/2+8),0,'s'));}   // 0.81 · трассы, 81.Т14: ряд из трёх зданий боксов — у середины пит-лейна, с его стороны
  // приметы места: большие — вдали, без столкновений; ворота поперёк дороги — колонны твёрдые
  LMs.forEach(q=>{if(q.t==='rlm'){spr[q.i].push({t:'rlm',k:'R',lm:q.lm,off:q.off,v:0,wx:q.x,wz:q.z,rot:q.rot,far:q.far});
      // здание у дороги твёрдое (по меньшей стороне, не заходя на полотно)
      // 0.26: по всему следу постройки (повёрнутый прямоугольник), не заходя на полотно; не влезает — круг посередине
      // 0.27: крепостная стена с карты — твёрдая по всей длине (прямоугольник на каждый кусок ломаной)
      if(!q.far&&q.lm.line&&q.lm.line.length>1){const Lp=q.lm.line;for(let k=0;k+1<Lp.length;k++){const ax=q.x+Lp[k][0],az=q.z+Lp[k][1],bx=q.x+Lp[k+1][0],bz=q.z+Lp[k+1][1],dl=Math.hypot(bx-ax,bz-az);if(dl<0.5)continue;
          const ux=(bx-ax)/dl,uz=(bz-az)/dl,o={x:(ax+bx)/2,z:(az+bz)/2,r:Math.hypot(dl/2,1.6),kind:'rlm',box:{ux,uz,vx:uz,vz:-ux,hu:dl/2,hv:1.6}};if(solidClear(trk,o))addCollider(trk,o.x,o.z,o.r,'rlm',q.i,o);}}
      if(!q.far&&!q.lm.line){const L=(q.lm.l||8)/2,Wd=(q.lm.w||8)/2,ux=Math.sin(q.rot||0),uz=Math.cos(q.rot||0);let done=false;
        for(const k of [1,0.85,0.7,0.55,0.4]){const o={x:q.x,z:q.z,r:Math.hypot(L*k,Wd*k),kind:'rlm',box:{ux,uz,vx:uz,vz:-ux,hu:L*k,hv:Wd*k}};if(solidClear(trk,o)){addCollider(trk,q.x,q.z,o.r,'rlm',q.i,o);done=true;break;}}
        if(!done){const rr=Math.min(Math.min(q.lm.l||8,q.lm.w||8)*0.42,Math.abs(q.off)-W/2-1.5);if(rr>0.8)addCollider(trk,q.x,q.z,rr,'rlm',q.i);}}return;}
    spr[q.i].push(q.world?{t:q.t,off:q.off,v:0,k:'L',wx:q.x,wz:q.z,rot:q.rot}:{t:q.t,off:q.off,v:0,k:'L'});const p=pts[q.i],nn=N[q.i],tt=trk.T[q.i];
    if(q.t==='gate_spb')[6.6,11,15.4].forEach(x=>[-1,1].forEach(sx=>[-2.3,2.3].forEach(zz=>addCollider(trk,p[0]+nn[0]*sx*x+tt[0]*zz,p[2]+nn[1]*sx*x+tt[1]*zz,1.05,'gate',q.i))));
    else if(Math.abs(q.off)<70)addCollider(trk,q.x,q.z,Math.min(q.r*0.55,Math.abs(q.off)-W/2-1.5),q.t,q.i);});
  // 0.29: то, о чём говорят титры: толпа, солдаты, пост, табличка с названием города, поваленные деревья
  try{scnStage(trk);}catch(e){console.warn('scnStage',e);}
}
/* ---------- машина в гонке ---------- */
// Машина в гонке. Все поля заданы сразу в одном порядке: у всех машин одна «форма» объекта — расчёт быстрее
class RaceCar{constructor(e){
  this.you=!!e.you;this.player=!!e.player;this.name=e.name||'';this.label=e.label||'';this.drvName=e.drvName||'';this.drvId=e.drvId||null;this.sk=e.sk||0.8;
  this.md=e.md;this.prep=e.prep||0;this.tyreType=e.tyre||'hard';this.gearSet=e.gear||0;this.color=e.color||'#333';this.num=e.num||0;this.pw=e.pw||1;this.relK=e.relK||1;this.pitK=e.pitK||1;this.tc=e.tc||'';this.priv=!!e.priv;this.pmy=e.pmy||0;this.spec=!!e.spec;this.works=e.works||'';
  this.st=null;this.parIn=true;this.ghostT=0;this.pushN=0;this.wantPit=false;this.m=0;this.P=0;this.kd=0;this.crr=0;this.vtop=0;this.gr=null;this.brakeK=0;this.grip=1;this.wearK=1;this.rel=0.8;this.L=2.5;this.a=0;this.b=0;this.h=0.7;this.Iz=1;
  this.x=0;this.z=0;this.y=0;this.gy=0;this.yaw=0;this.vx=0;this.vy=0;this.r=0;this.delta=0;this.gear=1;this.rpm=0;this.shift=0;this.thr=0;this.brk=0;this.steer=0;
  this.idx=0;this.lat=0;this.segT=0;this.lap=0;this.prog=0;this.fin=null;this.lapSeen=-9;this.q=0;this.lane=0;this.laneT=undefined;this.follow=null;
  this.heat=0;this.tyre=0;this.fuel=100;this.eng=0;this.dmg=0;this.punct=false;this.punctN=0;this.dnf=null;this.stopT=0;this.stopWhy='';this.pitT=0;this.order='norm';this.pitCall=false;
  this.slipR=0;this.slipF=0;this.gu=0;this.spinw=0;this.off=0;this.stuck=0;this.lastIdx=0;this.overheat=0;this.limp=false;this.fix=0;this.draft=0;this.hit=0;this.err=0;this.st2=0;this.parked=0;this.outT=0;
  this.tyreRate=0;this.tyreSurf0=1;this.tyreSwap=false;this.tyrePh=0;this.punctRate=0;this.fuelRate=0;this.wheelChange=0;this.style='';this.wheel='';this.mech=false;this.spriteKey='';this.spec3=null;this.angI=0;this.angN=false;this.hold=0;this.punctSaid=0;this.skidSaid=0;this.fuelSaid=0;
  this.inj=null;this.mInj=null;this.fallen=0;this.rescueWhy='';this.svc=0;this.svcT=0;this.svcWhat='';this.svc1T=0;this.svcNo=0;this.goodProg=-1e9;this.goodIdx=-1;this.goodLap=0;this.npP=-1e9;this.npT=0;this.offIdx=-1;this.offProg=0;this.offDist=0;this.offLap=0;this.grade=0;
  this.crr0=0;this.surf='';this.surfIn=0;this.surfP=null;this.wetRoad=false;this.tun=0;this.muNow=0;this.flood=0;this.crash=null;this.inWater=0;this.wetT=0;this.waterY=0;this.rescueT=0;this.rescueIdx=0;this.trainHit=0;this.gateWait=0;
  // 0.30: четыре шины (41f-tyres.js): износ, «партия», прокол (1 — спущено, 2 — обод), путь на спущенном, сколько до обода, запаски
  this.tw=[0,0,0,0];this.tq=[1,1,1,1];this.tp=[0,0,0,0];this.tpd=[0,0,0,0];this.tpL=[400,400,400,400];this.spares=2;this.spare0=2;this.punctW=-1;this.punctWhy='';this.rimSaid=0;this.svcL=null;}}
// 0.51: 8,4 вместо 6,2. В 0.48 тормоза стали «по эпохе» в настоящих числах (0,27–0,54 g), а шины остались игровыми (1,0–1,3 g вбок):
// машина держала поворот как спортивная, а тормозила вдвое дольше прежнего (со 110 км/ч — 88 м вместо 48) — «при торможении не
// поворачивает, как по рельсам». Теперь тормоза — та же лестница эпохи (лента 0,42, задние барабаны 0,55, четыре колеса 0,72–0,9,
// гидравлика 0,86, серво 0,9), но в мере игровых шин: со 110 км/ч машина 1925 года встаёт за 68 м (в 0.50 — 88, до 0.48 — 48).
// У тормозов только на задних колёсах предел — не сами тормоза, а разгруженная задняя ось (см. перенос веса ниже): 3,5 м/с²
const BRK_CAP=8.4;/* м/с²: лучшие тормоза эпохи на сухом */
function brakeDec(c,mu){return (c.brakeK||0.5)*Math.min(mu*GRAV,BRK_CAP);}
// 0.51: перенос веса при торможении — нос «клюёт»: передние колёса нагружаются, задние разгружаются (высота центра тяжести c.h к базе).
// Раньше нагрузка осей в торможении не менялась: передние колёса брали 60 % тормоза при половине веса и теряли боковое сцепление,
// задние держали — машина с тормозом шла прямо («как по рельсам»): со 110 км/ч с рулём до упора курс менялся на 90° только к остановке.
// Теперь в торможении передок цепляется, зад облегчается — машина доворачивает на тормозе, а перебор (задние барабаны, полный тормоз
// в повороте) даёт занос задней оси
function brakeShift(c,brkF,mu){return brkF>0?Math.min(Math.min(brkF,mu*c.m*GRAV)*PHY.wt*(c.h||0.65)/c.L,c.m*GRAV*c.a/c.L*0.7):0;}
// наибольшая педаль (0…1), при которой ось занята торможением не больше доли use своего сцепления, — с переносом веса
function brakeCapR(c,mu,use){const fb=c.fb||0;return fb<1?use*mu*GRAV*(c.a/c.L)/((brakeDec(c,mu)+0.01)*((1-fb)+use*mu*PHY.wt*(c.h||0.65)/c.L)):9;}
function brakeCapF(c,mu,use){const fb=c.fb||0,den=fb-use*mu*PHY.wt*(c.h||0.65)/c.L;return fb>0&&den>0.02?use*mu*GRAV*(c.b/c.L)/((brakeDec(c,mu)+0.01)*den):9;}
// замедление, которого машина достигает на деле: тормоза эпохи, но не больше, чем держат оси до блокировки (use — доля сцепления оси):
// у машины с тормозами только на задних колёсах предел — разгруженная задняя ось, а не сами тормоза
function brakeReal(c,mu,use){return brakeDec(c,mu)*Math.min(1,brakeCapR(c,mu,use),brakeCapF(c,mu,use));}
function mkRaceCar(e,y,trk){
  const st=carStats(e.md,e.prep,y),terr=TERR[trk.cfg.terr]||TERR.dirt,c=new RaceCar(e);
  const m=st.kg,P=st.P*(e.pw||1),kd=st.kd,crr=st.crr*(terr.crr||1);
  let v=20;for(let i=0;i<30;i++){const f=kd*v*v*v+crr*m*GRAV*v-P,df=3*kd*v*v+crr*m*GRAV;v=Math.max(3,v-f/df);}
  const ng=y<1905?3:4,L=st.wb;
  c.st=st;c.m=m;c.P=P;c.kd=kd;c.crr=crr;c.crr0=st.crr;c.vtop=v;c.gr=(ng===3?[0.42,0.7,1.02]:[0.3,0.52,0.76,1.02]).map(g=>g*v*(1+(e.gear||0)*0.06));
  c.brakeK=st.brk;c.grip=st.grip*(e.tyre==='soft'?1.07:0.96);c.wearK=e.tyre==='soft'?1.25:0.8;c.rel=clamp(st.rel*(e.relK||1),0.3,0.995);
  c.L=L;c.a=L*0.46;c.b=L*0.54;c.h=st.cg;c.Iz=m*(L*L+1.9)/12*1.4;
  // 0.34: какие колёса тормозят: ленточный и барабаны на задних (k1, k2) — только задние; тормоза на четыре колеса — спереди
  // больше половины. Раньше в расчёте весь тормоз ложился на заднюю ось — и машина с четырьмя тормозами вела себя при
  // торможении так же неустойчиво, как с одними задними
  {const kid=parts(e.md).k.id,FB={k1:0,k2:0,k3:0.55,k5:0.55,k4:0.6,k6:0.6,mk1:0.3,mk2:0,mk3:0.55};c.fb=FB[kid]!==undefined?FB[kid]:0.5;}
  // 0.33: мотоцикл — свой зачёт и узкий корпус (обгоняет по краю дороги, в столкновении — меньше места)
  c.cls=isMoto(e.md)?'moto':'car';c.rad=CAR_R;
  if(c.cls==='moto'){const pb=parts(e.md);c.rad=(pb.b.seats||1)>1?0.62:pb.c.id==='mf1'&&y<1902?0.5:0.42;c.Iz=m*(L*L+0.3)/12*1.2;}   // коляска и трицикл — шире одиночки
  return c;
}
function trackLocal(trk,c){
  const {pts,n,closed}=trk;let best=c.idx,bd=1e18;
  const win=(k0,k1)=>{for(let k=k0;k<=k1;k++){let i=c.idx+k;if(closed)i=(i+n)%n;else if(i<0||i>=n)continue;const p=pts[i],d=(p[0]-c.x)**2+(p[2]-c.z)**2;if(d<bd){bd=d;best=i;}}};
  win(-5,5);if(Math.abs(best-c.idx)>=5&&Math.abs(best-c.idx)<n-5)win(-14,14);
  if(bd>900){for(let i=0;i<n;i+=3){const p=pts[i],d=(p[0]-c.x)**2+(p[2]-c.z)**2;if(d<bd){bd=d;best=i;}}}
  const p=pts[best],nn=trk.N[best],t=trk.T[best],lat=(c.x-p[0])*nn[0]+(c.z-p[2])*nn[1];
  if(closed){const di=best-c.idx;if(di<-n/2)c.lap++;else if(di>n/2)c.lap--;}
  c.idx=best;c.lat=lat;c.gy=p[1];c.segT=clamp(((c.x-p[0])*t[0]+(c.z-p[2])*t[1])/trk.step,-0.5,0.5);
  c.prog=closed?c.lap*trk.len+(best+c.segT)*trk.step:(best+c.segT-trk.startIdx)*trk.step;
  return lat;
}
// Уклон под машиной вдоль её курса (подъём на метр пути): на дороге — по высоте трассы, за обочиной — по земле 3D-мира
function gradeAt(c,trk,lat){const n=trk.n,i=c.idx,P=trk.pts,a=P[trk.closed?(i-1+n)%n:Math.max(0,i-1)],b=P[trk.closed?(i+1)%n:Math.min(n-1,i+1)];
  const t=trk.T[i],fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);let g=(b[1]-a[1])/(2*trk.step)*(fx*t[0]+fz*t[1]);
  const e=Math.abs(lat)-trk.W/2-1.5;
  if(e>0&&typeof R3!=='undefined'&&R3.on&&R3.F&&R3.T===trk){const w=Math.min(1,e/10),d=2,gt=(fH(c.x+fx*d,c.z+fz*d)-fH(c.x-fx*d,c.z-fz*d))/(2*d);g+=(gt-g)*w;}
  return clamp(g,-0.9,0.9);}
// Сервис у обочины (кнопка 🔧): машина тормозит до остановки, механик меняет шины, доливает бензин, подтягивает поломки
// Прокол у самого финиша: доехать на спущенном колесе быстрее, чем остановиться и менять
function flatRun(c,T){const rem=Math.max(0,T.raceLen-c.prog),vF=Math.max(6,c.vtop*0.45),vN=Math.max(8,c.vtop*0.75);return rem/vF-rem/vN<(c.wheelChange||8)+8;}
// Сколько бензина нужно до финиша (в процентах бака, при обычном газе)
// 0.29: шина по фазам износа. Зелёная (до 50%) — протектор цел, сцепление полное; жёлтая (50–80%) — протектор стёрт, держит хуже;
// красная (80–100%) — до корда близко, сцепление «обрывается» и шина вот-вот лопнет. Переходы плавные, чтобы машина не дёргалась.
function tyreGripK(w){w=w<0?0:w;
  if(w<0.45)return 1-0.03*w/0.45;
  if(w<0.55)return 0.97-0.05*(w-0.45)/0.1;
  if(w<0.75)return 0.92-0.04*(w-0.55)/0.2;
  if(w<0.85)return 0.88-0.1*(w-0.75)/0.1;
  return Math.max(0.68,0.78-0.1*(w-0.85)/0.15);}
function tyrePhase(w){return w<0.5?0:w<0.8?1:2;}
// Как покрытие под колёсами ест протектор (относительно своей дороги трассы): булыжник, щебень и камни — быстрее, трава и грязь — мягче
const TYRE_SURF={asphalt:0.85,concrete:0.9,brick:1,pave:1.3,board:0.8,macadam:1.1,dirt:0.9,mount:1.15,mud:0.7,sand:0.85,beach:0.8,salt:0.8,snow:0.6,
  verge:1.2,grass:0.6,field:0.7,forest:1.1,rock:1.9,dune:0.7,puddle:0.7,mudhole:0.7,water:0.5};
// 0.81 (81.38 п. 3): в боксы — когда не хватит до следующего круга (следующей возможности заехать), а не до финиша: при баке меньше
// остатка гонки соперник заезжал на каждом круге — заправлялся до полного, и «до финиша не хватает» оставалось правдой.
function pitNext81(T,rem){const L=T&&T.len>0&&T.cfg&&T.cfg.laps>1?T.len*1.15:rem;return Math.min(rem,L);}
function fuelNeed(c,T){return c.fuelRate?Math.max(0,T.raceLen-c.prog)*c.fuelRate*0.85:0;}
function pitAtLine(c,T){const cfg=T.cfg,rem=Math.max(0,T.raceLen-c.prog),must=!!(c.punct||c.tyre>60||c.dmg>40||c.limp||(c.fuelRate&&c.fuel<pitNext81(T,rem)*c.fuelRate*1.06+5)),slow=c.vx<Math.min(15,Math.max(2.5,(c.vtop||30)*0.5));
  return !!(((c.player?c.pitCall:c.wantPit)||(slow&&must))&&c.lap>0&&c.lap<cfg.laps);}
function svcNeed(c){return {tyre:c.punct||c.tyre>20,fuel:!!c.fuelRate&&c.fuel<92,dmg:c.dmg>15||!!c.limp};}
function svcPlan(c){const T=R.trk,need=svcNeed(c),what=[];let t=2.5;if(T.pit)return pitRoadPlan(c);/* 0.80: на кольце с боксами шины и бензин — только в пит-лейне */
  // 0.30: меняют пробитые и стёртые колёса по отдельности (41f-tyres.js)
  const pit0=!!(T.cfg.pits&&T.closed&&(((T.n-c.idx)%T.n)*T.step<70||c.idx*T.step<20));
  if(need.tyre){const L=twPlan(c,pit0,false);c.svcL=L;t+=twTime(c,L,pit0);what.push(twWhat(L));}else c.svcL=null;
  if(need.fuel){t+=(1+(100-c.fuel)*0.05)*((pit0?c.pfuelK:c.fuelK)||1);what.push('бензин');}
  if(need.dmg){t+=Math.min(8,c.dmg*0.08);what.push('ремонт');}
  // у боксов на кольце — своя бригада: вдвое быстрее, чем на обочине
  const pit=!!(T.cfg.pits&&T.closed&&(((T.n-c.idx)%T.n)*T.step<70||c.idx*T.step<20));
  return {t:t*(pit?0.6:1)*(c.pitK||1),what,pit};}
function svcDone(c){if(R.trk.pit){pitRoadDone(c);return;}const need=svcNeed(c);if(need.tyre){const T=R.trk,pit=!!(T.cfg.pits&&T.closed);twFix(c,c.svcL||twPlan(c,pit,false),pit);c.svcL=null;}if(need.fuel)c.fuel=100;if(need.dmg){c.dmg=Math.round(c.dmg*0.35);c.limp=false;}c.heat=Math.min(c.heat,45);c.overheat=0;c.fix=0;}
function playerService(c,dt){
  const lane=!!R.trk.pit;
  if(lane){if(c.fuelRate&&c.fuel<=0&&!c.dnf)pitEmptyTank(c,R.trk,dt);else{c.dryT=0;c.drySaid=0;}}
  else if(c.fuelRate&&c.fuel<=0&&!c.svc&&!(c.pitT>0)){c.svc=1;rMsg('БЕНЗИН КОНЧИЛСЯ — ДОЛЬЁМ ИЗ КАНИСТРЫ',2.6);}
  // 0.29: после отмены сервиса (газ) машина не встаёт снова на ремонт сразу — даём уехать
  if(c.punct&&c.vx<1.2&&c.vx>-0.3&&!c.svc&&!(c.pitT>0)&&!c.flat&&!((c.svcNo||0)>R.time)&&!(c.stopT>0)&&(!lane||(c.st&&c.st.mech&&c.spares>0)))c.svc=1;
  if(c.svc===1){if(!c.svc1T)c.svcRel=false;c.svc1T=(c.svc1T||0)+dt;if(!rKeys.gas)c.svcRel=true;
    // передумали: отпустили «Газ» и нажали снова — едем дальше (кроме пустого бака); газ, зажатый с самого начала, остановку не отменяет
    if(rKeys.gas&&c.svcRel&&c.svc1T>0.4&&!(c.fuelRate&&c.fuel<=0&&!lane)){c.svc=0;c.svc1T=0;c.svcNo=R.time+5;rMsg('ЕДЕМ ДАЛЬШЕ',1);return;}
    c.thr=0;c.brk=Math.abs(c.vx)>4?0.35:1;
    // 0.29: на склоне или в грязи машина сползает и не может «встать» — механик подкладывает башмаки под колёса
    if(c.svc1T>2.5){c.vx=0;c.vy=0;c.r=0;}
    if(Math.abs(c.vx)<0.6){c.svc1T=0;const S=svcPlan(c);c.svc=2;c.svcT=S.t;c.svcWhat=S.what.join(', ')||'осмотр';rMsg((S.pit?'БОКСЫ: ':S.road&&!(c.st&&c.st.mech)?'ПИЛОТ: ':'МЕХАНИК: ')+c.svcWhat,1.8);}}
  else if(c.svc===2){c.thr=0;c.brk=1;c.vx=0;c.vy=0;c.r=0;c.svcT-=dt;if(c.svcT<=0){svcDone(c);c.svc=0;c.svcNo=R.time+3;rMsg('ГОТОВО! ПОЕХАЛИ',1.4);}}}
// Боковая сила шины по углу увода (насыщение, за пиком — лёгкий спад)
function tyreSat(a,Fz,capK,mu){const x=PHY.tk*a,ax=x<0?-x:x,e=ax>1.6?(ax-1.6)/3:0,f=Math.tanh(x)*(1-0.12*(e<1?e:1));return -mu*Fz*capK*f;}
// Кочки: одномерный шум (два значения вместо четырёх и без замыканий — физика гонки считается тысячи раз в секунду)
function bumpNz(x,s){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f),H=q=>{let t=(Math.imul(q,374761393)+Math.imul(s,668265263))|0;t=Math.imul(t^(t>>>13),1274126177);return ((t^(t>>>16))>>>0)/4294967296;};const a=H(i);return a+(H(i+1)-a)*u;}
function carStep(c,trk,dt){
  if(c.ghostT>0)c.ghostT-=dt;
  const lat0=trackLocal(trk,c),lat=trk.pitX?pitLatE(trk,c,lat0):lat0,W=trk.W,bar=trk.bar[c.idx],su=surfUnder(c,trk,lat),sp0=Math.abs(c.vx);
  // покрытие под колёсами (0.18): асфальт, булыжник, грунт, трава, пашня, лужа, грязь; в дождь — мокрое
  if(su.k!==c.surf){c.surfIn=su.k==='puddle'||su.k==='mudhole'?Math.min(1.5,sp0/14):0;c.surf=su.k;}c.surfP=su.P;c.wetRoad=su.wet;c.tun=trk.tunAt?trk.tunAt[c.idx]:0;
  // 0.30: сцепление по осям — передняя и задняя пара колёс со своими шинами
  const kF=twAxle(c,0,1),kR=twAxle(c,2,3),kA=(kF+kR)/2||1;
  const pq=c.player?c.pq||0:0;/* 0.80: запас пилота за рулём машины игрока (41q-pilot80.js) */
  let mu=su.mu*c.grip*kA*(1+PIL.mu*pq),crr=(c.crr0||c.crr)*su.crr*twCrr(c);
  // 0.22: разбитая дорога — колея держит и бросает, ямы бьют, «гребёнка» и булыжник отнимают сцепление
  const rgh=trk.rg?roughStep(c,trk,lat,sp0,dt):ROUGH_OUT;mu*=rgh.mu;
  // лужа на скорости — аквапланирование: шина всплывает
  if(su.k==='puddle'&&sp0>20)mu*=clamp(1-(sp0-20)/30,0.5,1);
  c.muNow=mu;
  const al=Math.abs(lat);c.off=al>W/2+1.2?1:0;
  const stopped=c.stopT>0||c.pitT>0||c.svc===2||c.dnf||((c.punct&&!c.flat||c.tyreSwap)&&!c.player)||c.inWater===2;
  // после воды мотор кашляет: пропуски зажигания
  let fl=1;if(c.flood>0){c.flood-=dt;fl=1-0.6*Math.min(1,c.flood/10)*(Math.sin((R?R.time:0)*19+c.num*3)>0.1?1:0.25);}
  const pw=c.P*(1-c.dmg/250)*(c.overheat>0?0.3:1)*(c.fuel<=0?0.1:1)*(c.draft?1.06:1)*(c.limp?0.65:1)*fl*(1+PIL.pw*pq);
  const v=c.vx;
  let vg=c.gr[c.gear-1];c.rpm=Math.max(0.12,Math.abs(v)/vg);
  if(c.shift>0)c.shift-=dt;else{if(c.rpm>0.96&&c.gear<c.gr.length){c.gear++;c.shift=0.28*(1-PIL.shift*clamp(pq,-1.5,1));}else if(c.gear>1&&Math.abs(v)<c.gr[c.gear-2]*0.55){c.gear--;c.shift=0.2*(1-PIL.shift*clamp(pq,-1.5,1));}}
  vg=c.gr[c.gear-1];
  const Fzf=c.m*GRAV*c.b/c.L,Fzr=c.m*GRAV*c.a/c.L;
  // 0.48 (отзыв: «барабаны лёгкие, заносят машину и быстро её останавливают; на четыре колеса держат как на рельсах»):
  // замедление тормозов — не «сила тормоза × сцепление шин» (у ленточного тормоза 1895 года выходило 3,5 м/с², как у барабанов
  // двадцатых), а по эпохе: brakeDec — доля от 6,2 м/с² (лента 2,6, задние барабаны 3,4, четыре колеса 4,5, гидравлика 5,3);
  // на мокром и рыхлом — по сцеплению. Сила на ось — не больше, чем держит ось: лишнее уходит в юз (колесо скользит, а не
  // «тормозит сильнее»), и заблокированная ось всё-таки держит вбок часть (задняя — 30 %, передняя — 40 %): задние барабаны
  // на пределе дают скольжение, а не разворот, а тормоза на четыре колеса не превращают руль в рельсы
  const bdecN=brakeDec(c,mu)*(1+PIL.brk*clamp(pq,-2,1))*(c.player&&c.pilLate>0?PIL.late:1);
  // 0.34: машина «встаёт» (поломка, бак пуст, сервис, сход) — на скорости тормозит плавно, а не намертво: раньше полный тормоз
  // на ходу блокировал задние колёса, и машину разворачивало (отзыв: «кончился бензин — машину заносит и разворачивает»)
  let Fx=0;const thr=stopped?0:c.thr,brk=stopped?(Math.abs(c.vx)>4?Math.max(Math.min(c.brk,0.6),0.3):1):c.brk;
  // уклон: в гору машина теряет скорость, под гору разгоняется; крутой склон шинам не одолеть
  const grade=gradeAt(c,trk,lat);c.grade=grade;
  // на крутом подъёме первая передача «ползёт» (сцепление с проскальзыванием): слабые машины 1890-х не встают намертво
  const vLo=2.2+0.22*vg,vCr=c.gear===1&&grade>0.04?Math.max(1,vLo*(1-clamp((grade-0.04)/0.1,0,1)*0.6)):vLo;
  if(c.rev&&!stopped){// задняя передача: медленно (до ~9 км/ч), торможение — «Газом»
    const vr=-v;if(brk>0.05)Fx=vr>0.2?brk*c.m*bdecN:0;else if(thr>0.05)Fx=vr<2.4?-thr*Math.min(pw/2.2,c.m*2.4):-c.m*0.2;else Fx=vr>0.15?c.m*2.2:0;}
  else{
  if(brk>0.05&&v>0.3)Fx=-brk*c.m*bdecN;
  else if(brk>0.05&&v<=0.3&&!stopped){Fx=v>0.02?-brk*c.m*1.8:0;}
  else if(c.shift<=0&&v<vg*1.02){Fx=thr*pw/Math.max(v,vCr);}
  if(v<0&&brk<0.05)Fx=Math.max(Fx,c.m*2);}
  const muR=mu*kR/kA,muF=mu*kF/kA,Fxmax=muR*Fzr*0.98*(c.trK||1);/* 0.61: trK — рекордный образец (привод и балласт под свою тягу, сжатый разгон) */let spin=0;if(pq&&c.pilLaunch>0&&Fx>0&&!c.rev)Fx*=1+PIL.launch*pq;if(Fx>Fxmax){spin=(Fx-Fxmax)/Fxmax;Fx=Fxmax+(Fx-Fxmax)*0.2;
    // 0.80: сильный пилот не срывает колёса в пробуксовку, у слабого буксующие колёса тянут хуже
    if(pq>0)spin*=1-PIL.spin*Math.min(1,pq);else if(pq<0){Fx*=1+0.05*pq*Math.min(1,spin);spin*=1-0.3*pq;}}
  // 0.37: в грязи и на раскисшем склоне колесо буксует — мотоциклист толкает машину ногами (у ранних мотоциклов — и педалями),
  // механик выскакивает и толкает автомобиль. Раньше мотоцикл в грязи на подъёме Ла-Тюрби вставал намертво: «газ» есть — хода нет
  const wantGas=c.player&&R&&R.mode==='drive'?!!rKeys.gas:thr>0.2;
  c.push=0;if(!stopped&&!c.rev&&wantGas&&v<2.5&&v>-0.5&&(spin>0.05||mu<0.6||grade>0.05)){const moto=c.cls==='moto';
    const kp=moto?0.13:c.mech?0.05:0.02;if(kp>0){c.push=kp*c.m*GRAV*clamp((2.5-v)/1.5,0,1);Fx+=c.push;}}
  // вода в луже и жидкая грязь тормозят по квадрату скорости
  const wd=su.k==='puddle'?0.0016:su.k==='mudhole'?0.005:0;
  const drag=c.kd*v*Math.abs(v)+crr*c.m*GRAV*Math.sign(v)+c.m*GRAV*grade/Math.sqrt(1+grade*grade)+c.m*wd*v*Math.abs(v);
  const sp=Math.abs(v);
  // кочки и ямы: неровное покрытие толкает машину вбок (трава, пашня, лес — сильно, булыжник — мелкой дрожью)
  const bump=sp>5&&su.rough>0.95?(bumpNz(c.prog*0.45,c.num*7+3)-0.5)*2*1.7*(su.rough-0.9)*Math.min(1,sp/18):0;
  // пятно под одной стороной машины тянет её в сторону
  let pull=0;if(su.P&&sp>6){const dl=su.P.lat-lat;if(Math.abs(dl)>0.35)pull=-Math.sign(dl)*(su.k==='mudhole'?0.9:0.45)*Math.min(1,sp/20);}
  if(sp<2.5){c.r=v*Math.tan(c.delta)/c.L;c.vy*=0.85;c.vx+=(Fx-drag)/c.m*dt;c.slipR=0;c.slipF=0;c.gu*=0.9;if(stopped&&Math.abs(c.vx)<0.4)c.vx=0;
    // тормоз на месте держит машину (и на подъёме не катится назад)
    if(brk>0.3&&Math.abs(c.vx)<0.35)c.vx=0;}
  else{
    const af=Math.atan2(c.vy+c.a*c.r,sp)-c.delta*Math.sign(v),ar=Math.atan2(c.vy-c.b*c.r,sp);
    // сколько продольной силы у каждой оси: тяга — только задние колёса, тормоз — по осям (c.fb — доля передних)
    const brkF=brk>0.05&&!c.rev&&Fx<0?-Fx:0,fb=c.fb||0;let FxR=brkF?brkF*(1-fb):Math.abs(Fx),FxF=brkF*fb;
    // 0.48: ось не тормозит сильнее, чем держит: лишнее — юз (скользящее колесо даёт ещё 15 % сверх предела)
    // 0.51: перенос веса в торможении (brakeShift): нагрузка осей — уже с «клевком»
    // (в два прохода: перенос считается по силе, которая дошла до дороги, — с заблокированной осью она меньше той, что просит педаль)
    let dz=brakeShift(c,brkF,mu),FzfB=Fzf+dz,FzrB=Fzr-dz,lockR=0,lockF=0;
    if(brkF){const r0=FxR,f0=FxF;for(let it=0;it<2;it++){FxR=r0;FxF=f0;lockR=0;lockF=0;const lk=0.9*(1+PIL.lock*clamp(pq,-1.5,1)),cR=lk*muR*FzrB,cF=lk*muF*FzfB;
        if(pq>0){const m=1-PIL.abs*Math.min(1,pq);if(FxR>cR)FxR=cR+(FxR-cR)*m;if(FxF>cF)FxF=cF+(FxF-cF)*m;}/* 0.80: сильный пилот отпускает тормоз у порога блокировки */
        if(FxR>cR){lockR=Math.min(1,(FxR-cR)/cR);FxR=cR+(FxR-cR)*0.15;}if(FxF>cF){lockF=Math.min(1,(FxF-cF)/cF);FxF=cF+(FxF-cF)*0.15;}
        if(it||FxR+FxF>brkF*0.985)break;dz=brakeShift(c,FxR+FxF,mu);FzfB=Fzf+dz;FzrB=Fzr-dz;}
      Fx=-(FxR+FxF);}
    const rearCap=Math.max(lockR>0?0.3:0.05,Math.sqrt(Math.max(0.05,1-Math.pow(Math.min(1,FxR/(muR*FzrB+1)),2)))),frontCap=FxF?Math.max(0.4,Math.sqrt(Math.max(0.05,1-Math.pow(Math.min(1,FxF/(muF*FzfB+1)),2)))):1;c.lockR=lockR;c.lockF=lockF;
    const Fyf=tyreSat(af,FzfB,frontCap,muF),Fyr=tyreSat(ar,FzrB,1.15*rearCap*(1-Math.min(0.5,spin*0.5)),muR);
    const cd=Math.cos(c.delta),sd=Math.sin(c.delta);
    const dvx=(Fx-Fyf*sd-drag)/c.m+c.vy*c.r,dvy=(Fyf*cd+Fyr)/c.m-c.vx*c.r+bump+rgh.ay,dr=(c.a*Fyf*cd-c.b*Fyr)/c.Iz+bump*0.18+pull+rgh.dr+(c.punct?twPull(c)*(c.punctWhy==='wear'?0.3:0.6)*Math.min(1,sp/15):0);
    c.vx+=dvx*dt;c.vy+=dvy*dt;c.r+=dr*dt;c.r*=0.9995;c.slipR=Math.abs(ar);c.slipF=Math.abs(af);
    // сколько сцепления шин уже занято (1 — предел): боковая сила по углу увода + тяга или торможение
    const gl=Math.tanh(PHY.tk*Math.max(c.slipF,c.slipR)),gx=Math.min(1.3,Math.abs(Fx)/(mu*c.m*GRAV+1));c.gu+=(Math.min(1.5,Math.hypot(gl,gx)+spin*0.5)-c.gu)*Math.min(1,dt*20);
  }
  c.spinw=spin;
  // за обочиной — кочки, камни и канавы: на скорости бьют подвеску
  if(c.off&&sp>10)c.dmg=Math.min(100,c.dmg+(sp-10)*0.05*(su.rough||1)*(al>W/2+6?1.5:1)*dt);
  if(Math.abs(c.vx)<0.05&&c.thr<0.05&&c.brk<0.05){c.vx=0;c.vy*=0.5;}
  c.yaw+=c.r*dt;
  const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
  c.x+=(fx*c.vx+rx*c.vy)*dt;c.z+=(fz*c.vx+rz*c.vy)*dt;
  c.y+=((c.gy||0)-(c.y||0))*Math.min(1,dt*12);
  // износ: шины, топливо, мотор — по реальной дистанции гонки
  const dist=sp*dt,ord=c.order==='push'?1.25:c.order==='save'?0.8:1;
  // 0.29: протектор съедают нагрузка на шину (поворот на пределе, резкое торможение, разгон), пробуксовка, юз с заблокированными колёсами и покрытие
  // 0.30: по колёсам — задние от тяги и пробуксовки, передние от руля и юза, внешние в повороте сильнее (41f-tyres.js)
  {const use=c.gu||0,lock=brk>0.6&&use>0.95&&sp>5?1:0,surfW=(TYRE_SURF[su.k]||1)/(c.tyreSurf0||1);
    twWear(c,dist*c.tyreRate*(0.75+0.25*Math.min(2,sp/25))*1.45*surfW*c.wearK*ord*clamp(1-PIL.wear*pq,0.75,1.3),use,spin,lock,v*c.r);}
  // прокол: свежая шина держит, стёртая лопается чаще; на первых километрах у города дорога хорошая
  twPunctCheck(c,trk,dist);if(c.punct)twFlatStep(c,dist,dt);
  if(!c.punct)c.flat=false;
  // на ободе не едется (вязкая дорога, подъём) — соперник всё-таки меняет колесо
  if(c.flat&&!c.player){c.flatSlow=c.vx<2&&!(c.stopT>0)?(c.flatSlow||0)+dt:0;if(c.flatSlow>8){c.flat=false;c.flatSlow=0;}}
  if(c.fuelRate)c.fuel=Math.max(0,c.fuel-dist*c.fuelRate*fuelUse81(c));   // 0.81 (81.38 п. 4): расход — по газу и оборотам (41x-fuel81.js)
  // мотор: греется от нагрузки, остывает от встречного воздуха; медленный подъём на полном газу — перегрев
  const load=c.thr*(0.35+0.65*Math.min(1,c.rpm)),cool=0.55+0.45*Math.min(1,sp/20),heatT=15+62*load*(1.3-0.5*c.rel)*(c.order==='push'?1.25:c.order==='save'?0.85:1)*clamp(1-PIL.heat*pq,0.85,1.2)/cool;
  c.heat+=(heatT-c.heat)*Math.min(1,dt/(heatT>c.heat?7:11));
  if(c.heat>=100){c.overheat=4;c.heat=60;}if(c.overheat>0)c.overheat-=dt;
  if(!c.dnf&&c.fin===null&&sp>3&&c.prog>trk.raceLen*0.08&&!(R.scn&&R.scn.st==='rolling'&&R.scn.greenAt===null)){const stress=1+1.5*Math.max(0,(c.heat-75)/25)+(c.order==='push'?0.4:c.order==='save'?-0.35:0)+c.dmg/100-PIL.stress*pq;
    const h=R.hz0*Math.pow((1-c.rel)/R.relRef,1.6)*stress;
    if(Math.random()<h*dt)carFailure(c);}
  // столкновения с декорациями и стенами домов: отскок поперёк, вдоль — скольжение с трением
  const L=colNear(trk,c.x,c.z,2.8);
  // второй проход: удар разворачивает машину, и нос может задеть стену снова — выталкиваем ещё раз
  if(L)for(let ps=0;ps<2;ps++)for(const o of L){const dx=c.x-o.x,dz=c.z-o.z,rr=o.r+2.6;if(dx*dx+dz*dz>rr*rr)continue;obstacleHit(c,o,ps?0:dt);}
  if(bar&&bar.par){// 0.26: парапет моста с двух сторон: изнутри — бортом к стенке, снаружи — не перелезть на полотно
    const al=Math.abs(lat),sg=Math.sign(lat)||1,face=lat>0?bar.L:bar.R,inn=face-CAR_R,out=face+bar.par+CAR_R;
    let al2=al;if(al>inn&&al<out){const nn=trk.N[c.idx],inside=c.parIn!==false,to=inside?inn:out,ex=al-to;c.x-=nn[0]*sg*ex;c.z-=nn[1]*sg*ex;al2=to;
      if(inside)wallHit(c,-sg*nn[0],-sg*nn[1],0.2,1.1,'wall');else wallHit(c,sg*nn[0],sg*nn[1],0.2,1.1,'wall');}
    c.parIn=al2<=face+0.3;}
  else{c.parIn=Math.abs(lat)<=W/2+0.3;
    if(bar&&!(bar.sea&&typeof R3!=='undefined'&&R3.on&&R3.T===trk&&R3.beachY!==undefined)){const lim=lat>0?bar.L:bar.R;if(lim&&Math.abs(lat)>lim){const nn=trk.N[c.idx],sg=Math.sign(lat),ex=Math.abs(lat)-lim;c.x-=nn[0]*sg*ex;c.z-=nn[1]*sg*ex;wallHit(c,-sg*nn[0],-sg*nn[1],0.2,1.1,'wall');}}}
  // крутой склон горы — как стена: выше дороги по круче машина не въезжает, мягко скатывается назад
  if(c.off&&typeof R3!=='undefined'&&R3.on&&R3.F&&R3.T===trk){const e=1.2,h0=fH(c.x,c.z),gx=(fH(c.x+e,c.z)-fH(c.x-e,c.z))/(2*e),gz=(fH(c.x,c.z+e)-fH(c.x,c.z-e))/(2*e),sl=Math.hypot(gx,gz);
    if(sl>0.5&&h0>trk.pts[c.idx][1]+0.8){const ux=gx/sl,uz=gz/sl,k=Math.min(1,(sl-0.5)*2.5);c.x-=ux*0.04*k;c.z-=uz*0.04*k;wallHit(c,-ux,-uz,0.1,0.25,'slope');}}
  // обрыв (0.21): сорвались вниз — удар по высоте падения и скорости, дальше машину вытаскивают (или сход)
  if(c.off&&!c.fallen&&!c.dnf&&c.inWater!==2){const dr=dropUnder(c,trk,lat);if(dr>0){c.fallen=1;c.fallDrop=dr;const v=Math.hypot(c.vx,c.vy),imp=Math.hypot(v*0.45,Math.sqrt(2*GRAV*Math.min(dr,20)));
    crashNote(c,imp,'fall');c.vx*=0.1;c.vy=0;c.r=0;}}
}
// Машина — капсула вдоль курса (от заднего до переднего свеса), радиус — полширины
const CAR_R=0.78;
function carCapsule(c){const h=Math.max(0.6,(c.L||2.5)/2-0.2),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);return [c.x-fx*h,c.z-fz*h,c.x+fx*h,c.z+fz*h];}
function segPt(ax,az,bx,bz,px,pz){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1;let t=((px-ax)*dx+(pz-az)*dz)/l2;t=t<0?0:t>1?1:t;return [ax+dx*t,az+dz*t];}
// Ближайшие точки двух отрезков на плоскости
function segSeg(S,Q){const d1x=S[2]-S[0],d1z=S[3]-S[1],d2x=Q[2]-Q[0],d2z=Q[3]-Q[1],rx=S[0]-Q[0],rz=S[1]-Q[1],a=d1x*d1x+d1z*d1z||1e-9,e=d2x*d2x+d2z*d2z||1e-9,f=d2x*rx+d2z*rz,c=d1x*rx+d1z*rz,b=d1x*d2x+d1z*d2z,den=a*e-b*b;
  let s=den>1e-9?clamp((b*f-c*e)/den,0,1):0,t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}
  return [S[0]+d1x*s,S[1]+d1z*s,Q[0]+d2x*t,Q[1]+d2z*t];}
// Столкновение с препятствием: круг (дерево, столб) или прямоугольник (дом, забор, трибуна, толпа)
function obstacleHit(c,o,dt){const [ax,az,bx,bz]=carCapsule(c),ppl=!!PEOPLE61[o.kind],soft=ppl||!!BRUSH[o.kind];/* 0.61: люди у дороги разбегаются (41p-people61.js) *//* 0.51: куст и изгородь — не стена, машина продирается */
  if(!o.box){const q=segPt(ax,az,bx,bz,o.x,o.z),dx=q[0]-o.x,dz=q[1]-o.z,d=Math.hypot(dx,dz),rr=o.r+CAR_R-(soft?0.5:0);if(d>=rr)return;if(soft){if(ppl)peopleHit(c,o,dt);else brushHit(c,o,dt);return;}const pen=rr-d;
    // 0.51, тема 10 (Тарга Флорио: «касание столбика на 80 км/ч стоит половины машины»): ряд отбойных столбиков у обрыва работает как
    // низкое ограждение — отбрасывает машину к дороге поперёк, а не останавливает её лбом; удар считается по скорости поперёк дороги
    if(o.kind==='gstone'&&R&&R.trk&&R.trk.N[c.idx]){const T=R.trk,nn=T.N[c.idx],p=T.pts[c.idx],sd=Math.sign((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])||1,gx=-sd*nn[0],gz=-sd*nn[1];c.x+=gx*pen;c.z+=gz*pen;wallHit(c,gx,gz,0.15,0.6,'curb',o.x,o.z);return;}
    const nx=d>1e-4?dx/d:Math.sin(c.yaw+Math.PI),nz=d>1e-4?dz/d:Math.cos(c.yaw+Math.PI);c.x+=nx*pen;c.z+=nz*pen;wallHit(c,nx,nz,0.15,1.3,crashKindOf(o),o.x,o.z);return;}
  const b=o.box;let best=null;
  const hu=b.hu,hv=b.hv;
  for(let k=0;k<=8;k++){const t=k/8,px=ax+(bx-ax)*t,pz=az+(bz-az)*t,lx=(px-o.x)*b.ux+(pz-o.z)*b.uz,lz=(px-o.x)*b.vx+(pz-o.z)*b.vz,cx=lx<-hu?-hu:lx>hu?hu:lx,cz=lz<-hv?-hv:lz>hv?hv:lz,dx=lx-cx,dz=lz-cz;
    // далеко от коробки — дальше не считаем (корень — только для близких точек)
    if(dx*dx+dz*dz>=CAR_R*CAR_R&&(dx!==0||dz!==0))continue;const d=Math.hypot(dx,dz);let pen,nl;
    if(d>1e-4){if(d>=CAR_R)continue;pen=CAR_R-d;nl=[dx/d,dz/d];}else{const ex=b.hu-Math.abs(lx),ez=b.hv-Math.abs(lz);if(ex<ez){nl=[Math.sign(lx)||1,0];pen=ex+CAR_R;}else{nl=[0,Math.sign(lz)||1];pen=ez+CAR_R;}}
    if(!best||pen>best.pen)best={pen,nl};}
  if(!best)return;if(soft){if(ppl)peopleHit(c,o,dt);else brushHit(c,o,dt);return;}
  // 0.51, тема 10: кусок стены или забора вдоль дороги тоньше метра — в торец его не «таранят»: машина задевает угол и идёт вдоль
  // (раньше нос, попавший на торец стены в 1,2 м от кромки, останавливался как о скалу — 70 % повреждений на 80 км/ч)
  if(hv<0.5&&hu>hv*4&&Math.abs(best.nl[0])>Math.abs(best.nl[1])){const lz=(c.x-o.x)*b.vx+(c.z-o.z)*b.vz;best.nl=[0,lz>=0?1:-1];best.pen=Math.min(best.pen,0.35);}
  const nx=best.nl[0]*b.ux+best.nl[1]*b.vx,nz=best.nl[0]*b.uz+best.nl[1]*b.vz;c.x+=nx*best.pen;c.z+=nz*best.pen;wallHit(c,nx,nz,0.12,1.2,crashKindOf(o));}
// Удар о препятствие с нормалью (nx,nz), направленной к машине: поперечная скорость отражается с потерей,
// продольная теряет лишь трение удара, а сам удар разворачивает машину вдоль стены — она скользит и уходит от неё, а не липнет
function wallHit(c,nx,nz,e,dmgK,kind,hx,hz){
  let fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
  const Vx=fx*c.vx+rx*c.vy,Vz=fz*c.vx+rz*c.vy,vn=Vx*nx+Vz*nz;if(vn>=0)return;
  const tx=-nz,tz=nx,vt=Vx*tx+Vz*tz,imp=-vn,vt2=Math.sign(vt)*Math.max(0,Math.abs(vt)-0.3*(1+e)*imp),vn2=imp*e;
  const nVx=nx*vn2+tx*vt2,nVz=nz*vn2+tz*vt2;
  if(Math.abs(vt2)>0.5){const sg=Math.sign(vt2),dir=angWrap(Math.atan2(tx*sg,tz*sg)-c.yaw);
    if(Math.abs(dir)<1.5){c.yaw+=dir*Math.min(0.45,0.05+imp*0.05);c.r+=(clamp(dir*3,-2,2)-c.r)*Math.min(1,0.15+imp*0.12);}else c.r*=0.6;}
  else c.r*=0.6;
  fx=Math.sin(c.yaw);fz=Math.cos(c.yaw);rx=Math.cos(c.yaw);rz=-Math.sin(c.yaw);
  c.vx=nVx*fx+nVz*fz;c.vy=nVx*rx+nVz*rz;
  if(imp>2){c.dmg=Math.min(100,c.dmg+imp*dmgK);c.hit=Math.max(c.hit,imp);crashNote(c,imp,kind||'wall',hx,hz);}
}
function carFailure(c){
  // у своих машин механик почти всегда успевает починить на обочине; сход — только при тяжёлой поломке или после сильных ударов
  const early=R.rc.y<1906,terminal=Math.random()<(c.you?0.12+Math.min(0.5,c.dmg/200):0.6);
  const yF=(R&&R.rc&&R.rc.y)||1900,chainF=(typeof isMoto==='function'&&isMoto(c.md))||yF<1915;/* 0.61: цепной привод у автомобилей ушёл к Первой мировой — в 1951 году «цепь привода» рвалась на ралли Монте-Карло; дальше — кардан, сцепление, коробка */
  const what=pick(['мотор','зажигание',chainF?'цепь привода':yF<1935?'кардан':'сцепление','подшипник',yF<1950?'рессора':'подвеска','карбюратор','радиатор',early?'цепь':'клапан',yF>=1930?'коробка передач':'мотор']);
  if(c.you)(c.stopLog||(c.stopLog=[])).push(what);   // 0.34: что ломалось — КБ узнаёт слабое место (43-season.js, raceDevLearn)
  if(terminal){c.dnf=what;c.thr=0;if(c.you)rMsgT(`${c.drvName||c.label}: СХОД — ${what}`,2.5);}
  // 0.80 (ТЗ 8.7): на кольце с боксами поломку чинят в боксах — машина тянет до них на неполной тяге; на дороге — у обочины, как раньше,
  // но часть поломок своей машины на обочине не починить — сход, а не долгий ремонт
  else if(R.trk.pit){c.stopN=(c.stopN||0)+1;c.limp=true;c.fixNeed=(c.fixNeed||0)+(R.trk.cfg.dur||110)*(0.05+Math.random()*0.07)*0.6*(c.fixK||1);c.stopWhy=what;if(c.you)rMsgT(`${c.player?'':(c.drvName||c.label)+': '}${what} — ${c.lap<R.trk.cfg.laps-1?'тянем до боксов':'тянем до финиша'}`,2.5);}
  else if(c.you&&Math.random()<PITL.heavy){c.dnf=what;c.thr=0;rMsgT(`${c.drvName||c.label}: СХОД — ${what}: на обочине не починить`,2.5);}
  else{c.stopN=(c.stopN||0)+1;c.stopT=(R.trk.cfg.dur||110)*(0.05+Math.random()*0.07)*(c.st.mech?(c.subMech?0.8:0.6):1)*(c.fixK||1);c.stopWhy=what;c.limp=Math.random()<0.3;if(c.you)rMsgT(`${c.drvName||c.label}: ${c.st.mech?'механик чинит':'ремонт на обочине'} — ${what}, ~${Math.round(c.stopT)} с`,2.5);}
}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
// Машины — капсулы: сталкиваются корпусами (нос в корму тоже), удар в угол разворачивает
function carsCollide(A,B){if(A.ghostT>0||B.ghostT>0)return 0;const dx0=A.x-B.x,dz0=A.z-B.z;if(dx0*dx0+dz0*dz0>26)return 0;
  const S=carCapsule(A),Q=carCapsule(B),[px,pz,qx,qz]=segSeg(S,Q),ddx=px-qx,ddz=pz-qz,d=Math.hypot(ddx,ddz),rr=(A.rad||CAR_R)+(B.rad||CAR_R);if(d>=rr)return 0;
  const l0=Math.hypot(dx0,dz0)||1,nx=d>1e-4?ddx/d:dx0/l0,nz=d>1e-4?ddz/d:dz0/l0,push=(rr-d)/2;A.x+=nx*push;A.z+=nz*push;B.x-=nx*push;B.z-=nz*push;
  const V=c=>[Math.sin(c.yaw)*c.vx+Math.cos(c.yaw)*c.vy,Math.cos(c.yaw)*c.vx-Math.sin(c.yaw)*c.vy];
  const va=V(A),vb=V(B),rel=(va[0]-vb[0])*nx+(va[1]-vb[1])*nz;if(rel>=0)return 0;
  const j=-(1.3)*rel/2;const na=[va[0]+j*nx,va[1]+j*nz],nb=[vb[0]-j*nx,vb[1]-j*nz];
  const set=(c,w)=>{const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);c.vx=w[0]*fx+w[1]*fz;c.vy=w[0]*rx+w[1]*rz;};set(A,na);set(B,nb);
  // вращение от удара: плечо от центра до точки касания
  const mz=(c,lx,lz,jx,jz)=>{c.r=clamp(c.r+(lz*jx-lx*jz)*12/(1.4*((c.L||2.5)**2+1.9)),-2.5,2.5);};mz(A,px-A.x,pz-A.z,j*nx,j*nz);mz(B,qx-B.x,qz-B.z,-j*nx,-j*nz);
  const imp=-rel,dk=(A.you||B.you)?0.6:0.25;if(imp>1.5){A.dmg=Math.min(100,A.dmg+imp*dk);B.dmg=Math.min(100,B.dmg+imp*dk);}return imp;}
/* ---------- пилоты: ИИ и игрок ---------- */
function aiControl(c,trk,dt){
  // 0.32: гоночная линия (41j-line.js): точность — по мастерству пилота и уровню сложности
  const {pts,n,closed,step}=trk,sk=aiSkill(c),v=Math.max(0,c.vx),LN=lineOf(trk),pr=linePrec(c),LL=LN.lat;
  const look=(6+v*0.75)*(c.wide>0.6?0.75:1),ai=Math.round(look/step);let ti=c.idx+ai;if(closed)ti%=n;else ti=Math.min(n-1,ti);
  const tp=pts[ti],tn=trk.N[ti],off0=c.laneT!==undefined?c.laneT:(c.lane||0)+LL[ti]*pr,eB=trk.W/2-1-clamp((v-45)*0.05,0,1.2),offC=v>45&&c.laneT===undefined?clamp(off0,-eB,eB):off0,kM=trk.K[closed?(c.idx+(ai>>1))%n:Math.min(n-1,c.idx+(ai>>1))]||0,off=offC+(v>30?0.5*look*look*kM:0);/* 0.60, этап 9: на 160+ км/ч полоса обгона плюс линия не уводят цель за бровку (раньше машины 1950-х целились в обочину и на 250 км/ч улетали в деревья) */const tx=tp[0]+tn[0]*off,tz=tp[2]+tn[1]*off;
  const dx=tx-c.x,dz=tz-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);const lz=dx*fx+dz*fz,lx=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw);
  // руль: кривизна дуги до точки впереди + поправка по скорости вращения (шинам нужен угол увода)
  const kap=2*lx/Math.max(16,lz*lz+lx*lx);let want=Math.atan(c.L*kap);if(v>5)want+=clamp((kap*v-c.r)*0.3,-0.2,0.2);
  // 0.34: зад пошёл в занос — руль по ходу заноса (контрруль), как ловит машину живой гонщик (раньше ИИ крутил дальше в поворот)
  // (у шины предел — около 0,15 рад угла увода: до него это обычный быстрый поворот, дальше — занос)
  if(v>4&&c.slipR>0.17){const cs=Math.atan2(c.vy+c.a*c.r,Math.max(1,v)),kc=clamp((c.slipR-0.17)/0.25,0,0.85);want=want*(1-kc)+cs*kc;}
  // 0.34: на большой скорости руль — малыми углами и плавно (раньше на 150 км/ч ИИ мог дёрнуть руль на 0,2 рад — машину бросало)
  const dmax=Math.min(0.6/(1+v/20),1.5*c.L*(c.muNow||c.grip||1)*GRAV/Math.max(1,v*v)+0.09),dr=2.2/(1+v/25)*dt;c.delta+=clamp(clamp(want,-dmax,dmax)-c.delta,-dr,dr);
  // 0.34: машину развернуло поперёк или назад — разворот, как у живого гонщика: остановиться, сдать назад с обратным рулём,
  // вперёд с полным рулём (раньше через 1,5–3 с машину ставили на дорогу «телепортом» — отзыв: «вылетают и сразу возвращаются»)
  if(aiRecover(c,trk,dt,v))return;
  const ordK=c.order==='push'?1.03:c.order==='save'?0.91:1;
  const mu0=roadMuAt(trk,c.idx)*c.grip*twAll(c)*(c.punct?0.85:1),mu=mu0*(0.8+0.17*(typeof skA81==='function'?skA81(c,'spd',sk):sk))*ordK/* 0.81: параметры пилота (43b7-attr81.js) */,muC=mu*0.9;
  // тормозит тем позже, чем опытнее: новичок — с запасом
  const bdec=brakeDec(c,mu)*(0.78+0.1*clamp(((typeof skA81==='function'?skA81(c,'brk',sk):sk)-0.55)/0.45,0,1));let vt=c.vtop*1.05,aNeed=0;
  // скорость — по кривизне той дуги, которой пилот едет (ось дороги + доля гоночной линии);
  // 0.34: и какое замедление нужно, чтобы войти в поворот с этой скоростью — тормозить заранее и по прямой, а не в самом повороте
  // профиль скорости впереди «с конца» (как у гоночных симуляторов): в каждой точке — не больше, чем держат шины в повороте,
  // и не больше, чем успеть затормозить к следующей; тормозить в повороте можно лишь тем, что осталось от сцепления (круг трения),
  // поэтому перед плавным входом в поворот машина сбрасывает скорость ещё на прямой
  {const K=trk.K,KL=LN.K,mg=muC*GRAV,bp=bdec*0.85,onL=c.laneT===undefined,ds=step*2,v2=v*v,m=Math.max(2,Math.min(120,Math.ceil(Math.max(Math.min(200,40+v*5.5),Math.min(560,0.75*v2/(2*Math.max(3,bp))))/ds)));/* 0.60, этап 9: на 250–300 км/ч тормозной путь длиннее 200 м — профиль скорости смотрит дальше (до 560 м); до ~200 км/ч — как раньше */
    const KS=c._KS||(c._KS=new Float32Array(122)),VL=c._VL||(c._VL=new Float32Array(122));
    for(let it=0;it<=m;it++){let j=c.idx+2*it;if(closed)j%=n;else if(j>=n)j=n-1;const kk=onL?K[j]+pr*(KL[j]-K[j]):K[j];KS[it]=(kk<0?-kk:kk)+1e-4;}
    // тормозят задние колёса (в модели тормоз нагружает заднюю ось): в повороте им остаётся лишь доля сцепления задней оси —
    // поэтому тормозить надо до поворота, по прямой
    const rf=clamp(brakeCapR(c,mu0,0.9),0.3,1);/* 0.51: с переносом веса — задние колёса в торможении разгружены */
    let vn=Math.min(vt,Math.sqrt(mg/KS[m]));VL[m]=vn;
    for(let it=m-1;it>=0;it--){const k=KS[it],vc=Math.sqrt(mg/k),u=Math.min(1,vn*vn*k/mg),a=bp*Math.sqrt(Math.max(0.04,1-u*u))*(1-(1-rf)*Math.min(1,u/0.3));vn=Math.min(vc,Math.sqrt(vn*vn+2*a*ds));VL[it]=vn;}
    vt=Math.min(vt,VL[0]);
    for(let it=1;it<=m;it++){const dd=it*ds-1.5;if(dd<=0)continue;const w2=VL[it]*VL[it];if(v2>w2){const a=(v2-w2)/(2*dd);if(a>aNeed)aNeed=a;}}}
  // закрытый переезд: остановиться у шлагбаума
  const gs=aiGateStop(c,trk);c.gateWait=gs<6?1:0;if(gs<150){const va=Math.sqrt(2*bdec*Math.max(0,gs-1));if(va<vt)vt=va;}
  if(c.vCap)vt=Math.min(vt,c.vCap);
  // ошибка пилота: чуть быстрее, чем можно (новичок ошибается чаще)
  if(c.err>0){c.err-=dt;vt*=1.05;aNeed*=0.85;}else if(Math.random()<(1-(typeof skA81==='function'?skA81(c,'exp',sk):sk))*0.03*dt)c.err=1.2;
  const onL=c.laneT===undefined,kN=onL?(trk.K[c.idx]||0)+pr*((LN.K[c.idx]||0)-(trk.K[c.idx]||0)):(trk.K[c.idx]||0),latDem=Math.max(v*v*Math.abs(kN),Math.abs(v*c.r))/(mu*GRAV+0.01);
  c.thr=v<vt*0.97?(latDem>0.8?0.45:1):v<vt?0.35:0;
  // 0.34: тормоз — по профилю скорости: выше профиля — тормозить с нужным замедлением (заранее и твёрдо, без «качелей»
  // газ-тормоз), а не «чуть-чуть, когда уже быстро»: так машина входила в поворот быстрее, чем можно, и тормозила в самом
  // повороте — у машин с тормозами на задних колёсах это занос и разворот
  {const full=brakeDec(c,mu0)+0.01;c.brk=v>vt?clamp((Math.max(aNeed,0.5)/full)*1.1+(v-vt)*0.15,0.12,1):0;
    // в повороте тормоз — только в пределах сцепления, что осталось от поворота (круг трения)
    if(latDem>0.15)c.brk=Math.min(c.brk,clamp(1.1*Math.sqrt(Math.max(0,1-latDem*latDem))*(Math.min(brakeCapR(c,mu0,0.9),brakeCapF(c,mu0,0.9))+0.1),0.06,1));
    // и по прямой — не до блокировки задних колёс (заблокированные колёса не держат вбок — разворот)
    c.brk=Math.min(c.brk,clamp(Math.min(brakeCapR(c,mu0,0.88),brakeCapF(c,mu0,0.88)),0.35,1));}
  // выносит наружу поворота дальше своей линии (или к самой бровке) — сбросить газ; тормоз — только почти по прямой
  {const tl=c.laneT!==undefined?c.laneT:(c.lane||0)+LL[c.idx]*pr,out=-Math.sign(kN)*(c.lat-tl)-0.9,edge=-Math.sign(kN)*c.lat-(trk.W/2-0.7),wide=Math.max(out,edge);c.wide=Math.abs(kN)>1/400?wide:0;
    if(Math.abs(kN)>1/400&&wide>0&&v>8){c.thr=Math.min(c.thr,wide>0.6?0:0.2);if(latDem<0.35)c.brk=Math.max(c.brk,Math.min(0.3,wide*0.1));}}
  if(c.heat>82&&c.rpm>0.85)c.thr=Math.min(c.thr,c.order==='push'?0.7:0.5);
  // 0.34: газ — по сцеплению задних колёс (опытный гонщик не срывает колёса в пробуксовку): тяга не больше того, что держат шины
  // с учётом поворота; колёса всё-таки буксуют — газ меньше
  {const vg=c.gr[c.gear-1]||10,vCr=2.2+0.22*vg,Fzr=c.m*GRAV*c.a/c.L,pw=Math.max(1,c.P*(1-c.dmg/250)),avail=(c.muNow||mu0)*Fzr*Math.sqrt(Math.max(0.05,1-Math.min(1,latDem)**2));
    c.thr=Math.min(c.thr,clamp(0.95*avail*Math.max(v,vCr)/pw,0.12,1));if(c.spinw>0.03)c.thr*=0.7;}
  // зад скользит — отпустить тормоз и держать газ чуть-чуть: машина выравнивается
  if(c.slipR>0.19&&v>4){c.brk=Math.min(c.brk,0.08);c.thr=Math.min(c.thr,0.22);}
  // за обочиной: газ меньше, тормоз — только если быстро и почти по прямой
  if(c.off&&v>8){c.thr=Math.min(c.thr,0.35);if(v>15&&latDem<0.35)c.brk=Math.max(c.brk,0.25);}
  // боксы: шины, топливо, повреждения или приказ команды
  // 0.26: тормозим к боксам загодя (быстрые машины на овале не успевали — и оставались без бензина); заезд засчитан и на скорости
  // 0.30: бензин — и на последнем круге: если до финиша не хватит, заезжаем (раньше на последний круг в боксы не заезжали — и сходили «без топлива»)
  const cfg=trk.cfg,rem=Math.max(0,trk.raceLen-c.prog),nx=pitNext81(trk,rem),fuelLow=!!(c.fuelRate&&c.fuel<nx*c.fuelRate*1.06+5);c.wantPit=!!(cfg.pits&&((c.lap<cfg.laps-1&&(c.tyre+nx*c.tyreRate*1.5>97||c.dmg>55||c.pitCall||c.fixNeed>0))||(fuelLow&&c.lap<cfg.laps)));
  if(c.wantPit){const toLine=((n-c.idx)%n)*step+(trk.pit?PITL.sA:0)/* 0.80: тормозим к съезду в пит-лейн */,need=Math.max(0,(v*v-144)/(2*Math.max(1.5,bdec*0.9)))+25;if(toLine<Math.max(110,need)&&(!trk.pit||(toLine>-20&&c.lap<cfg.laps-1))){const vE=trk.pit?pitVLim(c)+6:13;c.brk=v>vE?0.8:0;c.thr=v<vE-3?0.4:0;}}
  // без боксов (дорожная гонка): бензина до финиша не хватит — остановка у обочины, механик заливает бак
  else if(!cfg.pits&&c.fuelRate&&c.fuel<rem*c.fuelRate+3&&c.fuel<30&&!(c.stopT>0)){c.stopT=18*(c.fuelK||1);c.stopWhy='заправка';c.fuel=100;if(c.you&&R.mode!=='sim')rMsgT(`${c.drvName||c.label}: заправка у обочины`,1.4);}
  if(c.follow&&!c.punct&&!c.tyreSwap){c.thr=0;if(c.vx>c.follow.vx+2)c.brk=Math.max(c.brk,0.35);}
  if(gs<2.5){c.thr=0;c.brk=1;}
  // на спущенном колесе у самого финиша — доезжаем осторожно, иначе останавливаемся менять
  if(c.punct||c.tyreSwap){if(c.flat&&!c.tyreSwap){const vF=Math.max(6,c.vtop*(twRimN(c)?0.38:0.45));c.thr=v<vF?Math.min(c.thr,v<3?0.9:0.6):0;if(v>vF+1.5)c.brk=Math.max(c.brk,0.3);}else{c.thr=0;c.brk=1;}}
  // 0.30: бак пуст — механик доливает из запасной канистры (их возили в машине): полминуты стоянки, бензина — до боксов; без механика (с 1925 года в Гран-при) — дольше
  if(c.fuelRate&&c.fuel<=0&&!(c.pitT>0)&&!(c.stopT>0)&&!c.dnf){c.canN=(c.canN||0)+1;if(c.canN>3){c.dnf='кончилось топливо';if(c.you)rMsgT(`${c.drvName||c.label}: СХОД — кончилось топливо`,2.5);}
    else{c.stopT=(R.rc&&R.rc.y>=1925&&R.rc.t!=='rally'&&R.rc.t!=='endurance'?40:24)*(c.fuelK||1);c.stopWhy='канистра';c.fuel=Math.min(100,22+rem*c.fuelRate*0.5);if(c.you&&R.mode!=='sim')rMsgT(`${c.drvName||c.label}: бензин кончился — доливают из канистры`,1.6);}}
}
// 0.34: разворот после заноса — как у живого гонщика: остановиться; если стоит задом наперёд — сдать назад с обратным рулём;
// вперёд с полным рулём, пока нос не смотрит вдоль дороги. Не выходит за три попытки — маршалы (aiStuckCheck)
function aiRecover(c,T,dt,v){
  if(c.player||c.dnf||c.fin!==null||c.stopT>0||c.pitT>0||c.wait||c.inWater)return false;
  const tdir=Math.atan2(T.T[c.idx][0],T.T[c.idx][1]),ang=angWrap(c.yaw-tdir),aa=Math.abs(ang),sg=ang<0?-1:1;
  // упёрся (в стену, скалу, чужую машину): газ есть, а машина стоит — сдать назад
  c.blkT=c.thr>0.4&&c.brk<0.1&&Math.abs(c.vx)<0.3&&!c.rec?(c.blkT||0)+dt:0;
  if(!c.rec){if(aa>1.2&&Math.abs(c.vx)<5&&R.t>3)c.rec={ph:'stop',t:0,n:0,tt:0};
    else if(c.blkT>1.2&&R.t>3){c.rec={ph:'back',t:0,n:0,tt:0,blk:1};c.blkT=0;}else return false;}
  const Q=c.rec;Q.t+=dt;Q.tt+=dt;
  const steerTo=(x)=>{c.delta+=clamp(x-c.delta,-2*dt,2*dt);};
  if(Q.ph==='stop'){c.rev=false;c.thr=0;c.brk=1;steerTo(0);if(Math.abs(c.vx)<0.4||Q.t>3){Q.ph=aa>1.9?'back':'fwd';Q.t=0;}}
  else if(Q.ph==='back'){c.rev=true;c.brk=0;c.thr=0.55;steerTo(Q.blk&&aa<0.6?-Math.sign(c.delta||sg)*0.35:sg*0.5);if((aa<1.0&&!Q.blk)||Q.t>(Q.blk?1.6:2.4)){Q.ph='halt';Q.t=0;}}
  else if(Q.ph==='halt'){c.rev=false;c.thr=0;c.brk=1;if(Math.abs(c.vx)<0.4||Q.t>1.5){Q.ph='fwd';Q.t=0;}}
  else if(Q.ph==='fwd'){c.rev=false;c.brk=0;c.thr=0.42;steerTo(-sg*Math.min(0.5,aa+0.1));
    if(aa<0.45||(Q.blk&&Q.t>1.2&&Math.abs(c.vx)>2)){c.rec=null;return false;}
    if(Q.t>3.5){Q.n++;Q.ph='stop';Q.t=0;}}
  if(Q.n>2||Q.tt>16){c.rec=null;c.rev=false;c.recFail=1;return false;}
  return true;}
// Движение в потоке: обгон медленной машины впереди, съезд к обочине для ремонта
function aiTraffic(T){
  const W2=T.W/2-1.3;
  R.cars.forEach(c=>{if(c.player||c.dnf||c.fin!==null)return;
    if(c.stopT>0||c.punct||c.tyreSwap||(c.pitT>0)){c.laneT=c.pitT>0?undefined:-W2;return;}
    let blk=null,best=1e9;
    R.cars.forEach(o=>{if(o===c||o.parked||(o.dnf&&Math.abs(o.lat)>T.W/2))return;const gap=o.prog-c.prog;if(gap<=0||gap>8+c.vx*0.9)return;const dl=o.lat-c.lat;if(Math.abs(dl)<2.3&&gap<best){best=gap;blk=o;}});
    if(blk&&blk.vx<c.vx+1){const L=blk.lat+2.9,Rr=blk.lat-2.9,okL=L<=W2,okR=Rr>=-W2;
      c.laneT=okL&&(!okR||Math.abs(L-c.lat)<=Math.abs(Rr-c.lat))?L:okR?Rr:c.lat;
      if(blk.vx>2&&best<5+c.vx*0.25&&Math.abs(blk.lat-c.lat)<1.9&&c.vx>blk.vx){c.follow=blk;}else c.follow=null;}
    else{c.laneT=undefined;c.follow=null;
      // яма с грязью впереди — объехать стороной, где хватает места (опытный пилот объезжает и лужи)
      if(T.patchAt)for(let d=3;d<=12;d+=3){const j=T.closed?(c.idx+d)%T.n:Math.min(T.n-1,c.idx+d),k=T.patchAt[j];if(!k)continue;const P=T.patches[k-1];if(P.kind!=='mudhole'&&(c.sk||0.8)<0.85)break;
        const L=P.lat+P.b+1.1,Rr=P.lat-P.b-1.1;if(L<=W2||Rr>=-W2)c.laneT=L<=W2&&(Rr<-W2||Math.abs(L-c.lat)<Math.abs(Rr-c.lat))?L:Rr;break;}}
  });
}
// 0.35: «Газ» — снова «всё или ничего» (дозировку кнопки убрали: на мотоцикле газ придерживает помощник — ПБС, см. playerControl)
const rKeys={left:false,right:false,gas:false,brake:false};
// Руль на экране: режим управления (колесо — вести пальцем, кнопки — половинки руля, наклон — датчик), перетаскивание и цель
const RW={mode:'keys',drag:null,target:0};
function playerControl(c,dt){
  if(c.wait||c.pitRail)return;
  pilTick(c,dt);const hk=clamp(1+PIL.hold*(c.pq||0),0.5,1.4);/* 0.80: пилот за рулём машины игрока — «руки» */
  // 0.34: на мотоцикле помощь «вшитая» на всех уровнях (и на «Историке»): руль, контрруль, газ в заносе — как на обычном
  const v=Math.max(0,c.vx),moto=c.cls==='moto',hist=G.diff==='hist'&&!moto;
  // руль сам медленно возвращается прямо (как от наклона шкворней): на скорости быстрее, на месте почти стоит
  const back=(1.6+1.4*Math.min(1,v/20))*dt;
  // шины держат дорогу: боковой снос гасится быстрее, машина не «плывёт»
  // на скользком (мокрый булыжник, трава, грязь, лёд) шины держат слабее — машина плывёт по-настоящему
  const gk=clamp(((c.muNow||c.grip)-0.25)/0.7,0.12,1);
  if(R.tilt&&R.tiltVal!==undefined)c.steer+=clamp(clamp(R.tiltVal/22,-1,1)-c.steer,-4*dt,4*dt);
  else if(RW.drag)c.steer+=clamp(RW.target-c.steer,-7*dt,7*dt);
  else{const dir=rKeys.left?-1:rKeys.right?1:0;
    // кнопки крутят руль, а не ставят его: короткое касание — лёгкая поправка, долгое нажатие разгоняет поворот
    // 0.40: с первого касания руль идёт быстрее (1,0 вместо 0,7 в секунду) и разгоняется за полсекунды — поворот откликается сразу
    if(dir){c.hold+=dt;const rate=1.0+2.2*Math.min(1,c.hold/0.5);c.steer=clamp(c.steer+dir*rate*(c.steer*dir<0?1.8:1)*dt,-1,1);}
    else{c.hold=0;c.steer-=clamp(c.steer,-back,back);}}
  // полный поворот — чуть за пределом сцепления на этой скорости: на прямой руль точный, в шпильке — полный угол колёс
  // 0.61: рекордный образец — на 300–800 км/ч постоянная добавка к углу колёс (0,09 рад, нужна шпилькам) была в десятки раз
  // больше того, что держат шины: любое касание руля кончалось разворотом. У образца на скорости руль — только в пределах сцепления
  const mu=c.muNow||c.grip,dmax=Math.min(0.5,(hist?1.7:1.3)*c.L*mu*GRAV/Math.max(1,v*v)+0.09*(c.recCar?clamp(1-(v-30)/40,0,1):1));
  let want=c.steer*dmax;
  // помощник: колёса чуть доворачиваются по ходу заноса (контрруль)
  // 0.51 (отзыв: «быстрые машины почти не поворачивают, как на рельсах; хуже всего на Монце»): контрруль шёл за углом кузова к пути
  // (до 0,12 рад), а на большой скорости этот угол есть в любом повороте (шинам нужен угол увода: 4–5° на 190 км/ч), полный же руль
  // там — всего 0,10–0,12 рад: помощник съедал руль наполовину, а в торможении, когда зад облегчён, — целиком (машина шла прямо).
  // Теперь в обычном повороте помощник берёт не больше трети руля (гасит рывки), а в полную силу включается, когда задние колёса
  // уже за пределом сцепления (угол увода больше 0,12) — то есть в настоящем заносе
  // 0.51, отзыв автора (мотоцикл 40 л.с. и выше: «жму на тормоза и вправо, а его несёт прямо»): у мотоцикла помощник брал весь
  // увод кузова (×1) и до 0,2 рад сверх — в торможении, когда заднее колесо разгружено, он возвращал руль почти в ноль (0,2–0,3°
  // вместо 4°), и мотоцикл поворачивал только заносом зада: с 150 км/ч путь за 2 с отклонялся на 27° (у автомобиля — на 40°).
  // Теперь доля помощника у мотоцикла меньше (×0,5 и до 0,08 рад): руль остаётся в руках — 40° за те же 2 с
  if(!hist&&v>4){const mA=PHY.motoA||[0.5,0.08],lim=0.3*dmax+clamp(((c.slipR||0)-0.12)/0.08,0,1)*(moto?mA[1]:0.12);want+=clamp(Math.atan2(c.vy,v)*(moto?mA[0]:0.7),-lim,lim);}
  c.delta+=clamp(want-c.delta,-2.6*dt,2.6*dt);
  // 0.40: «держалка» гасит только лишнее — вращение сверх того, что задаёт руль (rk — поворот по геометрии колёс), и снос задних
  // колёс за пиком шины (угол увода задней оси больше 0,15 — пик у 0,145). Раньше гасились всё вращение и весь увод: на малой скорости машина шла
  // по дуге вдвое шире, чем задаёт руль (25 км/ч: 11,6 м вместо 5–6, 0,42 g — «едем как по рельсам»), а на большой — держала 1,2 g,
  // больше, чем дают шины. Теперь в повороте работают шины, а помощь ловит только занос (отзыв: «летим боком»)
  if(PHY.hold&&v>1){const rk=v*Math.tan(c.delta)/Math.max(0.5,c.L),rEx=c.r*(c.r-rk)>0?c.r-rk:0;
    let kr=4*PHY.hold*gk;if(!hist&&v>4)kr+=15*Math.max(0,c.slipR-0.08);kr*=hk;
    if(rEx)c.r-=rEx*Math.min(0.5,dt*kr);
    const ar=Math.atan2(c.vy-c.b*c.r,v),ex=Math.abs(ar)>0.15?ar-0.15*Math.sign(ar):0;
    if(ex){const dv=ex*v*Math.min(0.3,dt*6*PHY.hold*gk*hk),lim=(PHY.cap||9)*mu*GRAV*dt;c.vy-=clamp(dv,-lim,lim);}}
  // задний ход (0.19): стоим и держим «Тормоз» полсекунды — включается задняя передача, «Тормоз» теперь едет назад,
  // «Газ» тормозит; остановились и жмём «Газ» — снова вперёд. На приборе — «R», звук переключения и надпись.
  const still=Math.abs(c.vx)<0.5;
  if(!c.rev){if(rKeys.brake&&still&&!rKeys.gas){c.revT=(c.revT||0)+dt;if(c.revT>0.45){c.rev=true;c.revT=0;rMsg('ЗАДНИЙ ХОД — «ТОРМОЗ» ВЕДЁТ НАЗАД',1.6);try{auSfx('shift',0.8);}catch(_){errQuiet(_);}}}else c.revT=0;}
  else if(rKeys.gas&&c.vx>-0.4){c.rev=false;c.revT=0;rMsg('ВПЕРЁД',0.8);try{auSfx('shift',0.6);}catch(_){errQuiet(_);}}
  const gIn=c.rev?rKeys.brake:rKeys.gas,bIn=c.rev?rKeys.gas:rKeys.brake;
  c.thr+=clamp((gIn?1:0)-c.thr,-6*dt,4*dt);c.brk+=clamp((bIn?1:0)-c.brk,-8*dt,4*dt);/* 0.48: педаль тормоза — треть секунды до полного */
  if(!hist&&c.slipR>0.16&&c.thr>0.4)c.thr*=0.6;
  // 0.34: мотоцикл — помощь гонщику, «вшитая»: газ не срывает заднее колесо в пробуксовку (сколько держит шина с учётом наклона
  // в повороте), тормоз не блокирует колёса (как ABS) — на мощном мотоцикле и вне асфальта иначе не проехать
  // (отзыв: «45 л.с. — с газом не повернёшь, сразу разворачивает»; «на мото точно нужно ставить вшитую АБС»). Помощь — на всех
  // уровнях, и на «Историке»: живой мотоциклист дозирует газ ручкой и чувствует колесо, а кнопка на экране этого не передаёт
  // 0.35: и с места — колесо не срывается, пока мотоцикл не тронулся (раньше помощь включалась с 2 км/ч, и на старте заднее колесо
  // успевало уйти в пробуксовку); заднее колесо пошло вбок — газ прочь, снос и вращение гасятся, как у ESP: мотоцикл не разворачивает.
  // Помощь — молча, без надписей на кнопках (отзыв: «зачем надпись АБС на тормоз? газ сплошной, не регулируемый»);
  // c.asTC и c.asABS — до какого времени гонки помощь придерживала газ и тормоз (для тестов)
  // 0.61: рекордный образец — та же помощь, что у мотоцикла: мотор в тысячи сил срывает колёса на любой скорости, а разворот на 500 км/ч — конец образцу
  // 0.61 (слово автора 7 декабря 2026: «сделай болид более управляемым, добавь АБС — его заносит от нажатия газа»): формульной машине — то же
  if((moto||c.recCar||c.prep===3)&&!c.rev){const muN=c.muNow||c.grip,Fzr=c.m*GRAV*c.a/c.L,u=Math.min(1,Math.abs(v*c.r)/(muN*GRAV+0.01)),side=Math.sqrt(Math.max(0.05,1-u*u));
    const vg=c.gr[c.gear-1]||10,pw=Math.max(1,c.P*(1-c.dmg/250)),tMax=clamp(0.9*muN*Fzr*(c.trK||1)*side*Math.max(v,2.2+0.22*vg)/pw,0.04,1);let tc=false;
    if(c.thr>tMax){c.thr=tMax;tc=true;}
    // 0.40: ESP мотоцикла гасит только вращение сверх поворота по рулю (rk2) — раньше гасило всё, и мотоцикл в заносе шёл прямо, боком
    const sl=c.slipR||0;let esc=false;if(v>2.5&&sl>0.1){const k=clamp(1-(sl-0.1)/0.08,0,1);if(c.thr>tMax*k){c.thr=tMax*k;tc=true;}if(c.brk>0.1+0.9*k){c.brk=0.1+0.9*k;esc=true;}
      const rk2=v*Math.tan(c.delta)/Math.max(0.5,c.L),ex2=c.r*(c.r-rk2)>0?c.r-rk2:0;if(ex2)c.r-=ex2*Math.min(0.5,dt*20*(sl-0.08));c.vy*=1-Math.min(0.25,dt*6*(sl-0.08));}
    if(tc&&gIn&&R)c.asTC=R.time+0.35;
    if(c.brk>0&&v>0.5){const cap=Math.max(0.1,Math.min(brakeCapR(c,muN,0.92*side),brakeCapF(c,muN,0.92*side)));if(c.brk>cap){c.brk=cap;esc=true;}}/* 0.51: с переносом веса */
    if(esc&&bIn&&R)c.asABS=R.time+0.35;}
  // 0.48: автомобиль — в повороте водитель отпускает тормоз настолько, чтобы передние колёса держали руль (передней оси — не больше
  // трёх четвертей её сцепления): тормоза на четыре колеса не «ставят на рельсы»; по прямой тормоз полный
  // задней оси — не больше двух третей (тормоза только на задние колёса на пределе в повороте — разворот)
  // 0.51: доли — с переносом веса (brakeCapF/R): в торможении зад разгружен, и задние колёса блокируются раньше, чем считалось
  if(!moto&&!c.rev&&c.brk>0.2&&v>3&&Math.abs(c.delta)>0.06){const muN=c.muNow||c.grip,cap=Math.min(brakeCapF(c,muN,0.75),brakeCapR(c,muN,PHY.rearUse));
    if(c.brk>cap){c.brk=Math.max(0.2,cap);if(bIn&&R)c.asABS=R.time+0.35;}}
  // 0.51: и по прямой нога не блокирует задние колёса (тормоза только на задних колёсах сильнее, чем держит разгруженная задняя ось):
  // заблокированные колёса не держат вбок — машину ставит поперёк. На «Историке» дозировать тормоз — дело гонщика
  if(!hist&&!moto&&!c.rev&&c.brk>0.3&&v>3){const cap=brakeCapR(c,c.muNow||c.grip,0.88);if(c.brk>cap)c.brk=Math.max(0.3,cap);}
  // 0.51: зад пошёл в занос на тормозе — помощник отпускает тормоз (как газ в пробуксовке): вес возвращается на задние колёса, и они
  // снова держат. На «Историке» нога отпускает тормоз так же (PHY.trailH), но контрруля нет и руль круче: полный тормоз с рулём до упора
  // на большой скорости — разворот, если не отпустить вовремя
  if((!hist||PHY.trailH)&&!moto&&!c.rev&&PHY.trail&&c.brk>PHY.trailMin&&v>4){const t0=hist?PHY.trailH:PHY.trail;if(c.slipR>t0){const k=clamp(1-(c.slipR-t0)/0.12,PHY.trailMin,1);if(c.brk>k)c.brk=k;}}
  // ограничение сценария: колонна за машиной-лидером, нейтрализация в городе
  if(c.vCap&&c.vx>c.vCap){c.thr=0;c.brk=Math.max(c.brk,Math.min(1,(c.vx-c.vCap)/3));}
}
/* ---------- гонка: старт, такт, финиш ---------- */
let R=null,rRaf=0;
function rMsg(t,dur=1.6){if(R&&R.mode!=='sim'){R.msg=t;R.msgT=dur;}}
function rMsgT(t,dur){if(R&&R.mode!=='sim'){R.msg=t;R.msgT=dur;}}
function dnfTarget(y,t){const base=y<1900?0.5:y<1906?0.45:y<1912?0.38:y<1920?0.32:y<1925?0.27:0.2;return base*({road:1.15,rally:1.2,endurance:1.3,hill:0.4,sprint:0.3,oval:1,circuit:1}[t]||1);}
// Параметры износа машины на конкретной гонке: шины, проколы, топливо
function wearSetup(c,trk,rc){
  const tr=TERR[trk.cfg.terr]||TERR.dirt,p=parts(c.md),km=Math.max(20,rc.km);
  const life=p.w.life*(tr.tyre||1)*(1+0.1*upgOf(c.md,p.w.id));
  // 0.80: кольцо с пит-лейном, а гонка — один круг (круг года по паспорту длинный: Монца 1922 — 10 км): боксы на последнем круге закрыты
  // (pitOpen), заехать некуда — значит, бака и шин должно хватать до финиша. Раньше расход считался «с остановкой»: бак кончался на 55 %
  // дистанции, шины стирались до проколов к 83 % — и все, игрок и соперники, дважды стояли с канистрой и доезжали на ободах
  const noStop=!!(trk.pit&&trk.cfg.laps<=1);
  const lifeFrac=noStop?clamp(life/km,1.8,3):clamp(life/km,0.7,3);c.tyreRate=100/(lifeFrac*trk.raceLen);c.tyreSurf0=TYRE_SURF[trk.cfg.terr]||1;
  const expP=clamp(km*p.w.punct*(tr.rough||1)/1100,0,1.4);c.punctRate=expP/trk.raceLen;
  // бака почти хватает на всю гонку — механики заливают с запасом, чтобы доехать без заправки; иначе нужна остановка
  if(trk.cfg.pits){const range=280/(p.e.fuel||1),f0=range/km,frac=f0>=0.9||noStop?clamp(Math.max(f0,1.15),1.15,1.6):clamp(f0,0.55,0.9);c.fuelRate=100/(frac*trk.raceLen);}else c.fuelRate=0;
  twInit(c,rc.y);
  c.wheelChange=(trk.cfg.dur||110)*(p.w.pit?0.022*p.w.pit/0.35:rc.y<1906?0.055:0.042)*(c.st.mech?(c.subMech?1.15:1):1.4)*(c.pitK||1);
}
function startRace(setup){
  if(setup.mode==='calc'&&!setup.rc.match&&!setup.rc.dx&&G.mode!=='racer'){const C=raceCalc(setup);if(setup.quiet)C.info.quiet=1;raceResults(setup.rc,C.res,'sim',C.info);return;}   // 0.51: расчёт без заезда
  if(setup.mode==='calc')setup.mode='sim';
  try{voiceUnlock();}catch(_){errQuiet(_);}
  const s=G,rc=setup.rc,dl=RDEPT[s.rdept||0],pio=PIONEERS[s.pioneer],pd=pio.drv&&DRIVERS.find(d=>d.id===pio.drv);
  // хозяин в больнице — в режиме «за рулём» вы ведёте первую машину команды вместо её пилота
  const noMe=!setup.entries.some(e=>e.drv==='me');
  // 0.28: путь гонщика — одна машина: заводская (сила команды) или своя (по классу и состоянию)
  const teamCars=s.mode==='racer'?[racerEntryCar(s,setup)]:setup.entries.map((e,i)=>{const d=e.drv==='me'?null:DRIVERS.find(x=>x.id===e.drv),me=e.drv==='me';
    return {you:true,name:s.company,label:entryLabel(s,rc,e),drvName:me?(setup.mode==='drive'?'Вы':meHead82(s)):d.n,drvId:e.drv,sk:Math.min(0.99,(me?pioSk(s):d.sk*moodK(s,d.id))+kitAdd(s,'sk')),
    md:e.md,prep:e.prep,tyre:e.tyre,gear:e.gear,color:e.md.paint,num:i+1,player:setup.mode==='drive'&&(me||(noMe&&i===0)),pw:(1+bn('race',0))*(dl.pw||1)*kitK(s,'pw')*(e.md.legend?legendK(e.md,'race'):1),relK:(dl.rel||1)*kitK(s,'trel'),pitK:(dl.pit||1)*kitK(s,'pit')};});
  // 0.24: матч один на один и спор о скорости — на трассе только машина соперника
  const ai=rc.dx||rc.rec?[]:rc.match?matchField(rc,s,setup.entries.map(e=>e.drv)):raceField(rc,s,setup.entries.length,setup.entries.map(e=>e.drv));
  const vref=Math.max(...teamCars.concat(ai).map(e=>carStats(e.md,e.prep,rc.y).vmax));
  const trk=buildTrack(rc,vref);
  const mechOut=typeof injOf==='function'&&injOf(s,'mech');
  const cars=[...ai,...teamCars].map((e,i)=>{const c=mkRaceCar(Object.assign(e,{num:e.num||i+10}),rc.y,trk);if(c.you&&mechOut&&c.st.mech)c.subMech=true;c.mech=c.st.mech;
    // ваша машина — такая же, как в конструкторе: её цвет и кузов; соперники — гоночные машины в цветах своих стран
    const fdrv=c.drvId==='me'?(s.racer&&s.racer.id&&s.racer.id!=='custom'?s.racer.id:(pio.drv||'')):c.drvId;
    if(c.you||c.spec){const sp=modelSpec(c.md,c.prep,rc.y,{country:c.you&&!c.works?s.country:c.tc,num:c.num,mech:c.mech,drv:fdrv});c.style=sp.style;c.wheel=sp.wheel;c.spriteKey=sp.key;c.spec3=sp;}
    else{c.style=carStyle(c.md,c.prep,rc.y);let strip=0;
      // облик по марке: «рейсэбауты» Мерсера и Стаца — как с завода; в 24-часовых гонках 1920-х — спортивные машины с крыльями и фарами (Бентли — туринг)
      if(/^gp/.test(c.style)){if(['Mercer','Stutz'].includes(c.name)&&rc.y>=1911&&rc.y<1920){c.style='sport';strip=1;}else if(rc.t==='endurance'&&rc.y>=1920)c.style=c.name==='Bentley'?'tourer':'sport';}
      c.wheel=rc.y>=1924&&c.style==='gp1925'&&(c.name==='Bugatti'||i%3===0)?'alloy':wheelKind(c.md,rc.y);const bid=parts(c.md).b.id;c.spriteKey=c.style+c.color+c.num+c.wheel+(c.mech?1:0)+bid+'|'+c.name+strip+(c.tc||'');
      const fd=fdrv&&typeof faceOf==='function'&&faceOf(fdrv)?fdrv:'';
      c.spec3={key:c.spriteKey+(fd?'|'+fd:''),style:c.style,color:c.color,y:rc.y,wheel:c.wheel,mech:c.mech,num:c.num,b:bid,mq:c.name,strip,hp:3,drv:fd,cc:c.tc||''};}
    wearSetup(c,trk,rc);if(c.you)try{kitRaceCar(s,c);}catch(e){console.warn('kit',e);}return c;});
  if(rc.rec)try{cars.forEach(c=>recFit(c,rc));}catch(e){console.warn('recFit',e);}   // 0.61: рекордный заезд — машина по расчёту образца
  // стартовая решётка: быстрые и опытные впереди, немного случайности
  cars.forEach(c=>c.q=c.vtop*(0.9+0.2*(typeof skA81==='function'?skA81(c,'spd',c.sk||0.8):(c.sk||0.8)))*(0.94+Math.random()*0.12));cars.sort((a,b)=>b.q-a.q);
  cars.forEach((c,i)=>{const row=Math.floor(i/2),col=i%2?1:-1,back=(row+1)*9;let idx=trk.startIdx-Math.round(back/trk.step);if(trk.closed)idx=(idx+trk.n)%trk.n;else idx=Math.max(0,idx);
    const p=trk.pts[idx],nn=trk.N[idx],t=trk.T[idx];c.idx=idx;c.x=p[0]+nn[0]*col*trk.W*0.22;c.z=p[2]+nn[1]*col*trk.W*0.22;c.y=p[1];c.yaw=Math.atan2(t[0],t[1]);if(trk.closed)c.lap=idx>trk.n/2?-1:0;c.lane=[-1.2,1.2,0,-2,2][i%5]*trk.W/9;trackLocal(trk,c);});
  const me=cars.find(c=>c.player)||null,team=cars.filter(c=>c.you);
  // погода гонки: в дождь шины держат хуже
  const wx=r3dWeather(trk);planPatches(trk,!!wx.rain);try{planRough(trk);}catch(e){console.warn('rough',e);trk.rg=null;}
  R={rc,trk,cars,all:cars,me,team,follow:me||team[0],mode:setup.mode,t:setup.mode==='sim'?0:-5,time:0,done:false,lastT:performance.now(),msgT:0,msg:'',shake:0,parts:[],tilt:(AU.on.steer||(AU.on.tilt?'tilt':'wheel'))==='tilt',speed:1,setup,wx,
    hz0:-Math.log(1-dnfTarget(rc.y,rc.t)*(rc.dnfK||1))/(0.66*Math.max(40,trk.cfg.dur||120)),relRef:(()=>{const fac=cars.filter(c=>!c.you&&!c.priv);return fac.length?Math.max(0.05,1-fac.reduce((a,c)=>a+c.rel,0)/fac.length):fieldRelRef(rc,s);})()};
  if(typeof SCN_OFF==='undefined'||!SCN_OFF)try{scnSetup();const S=R.scn;if(S.wetEver&&!wx.rain){planPatches(trk,true);(trk.patches||[]).forEach(P=>{if(P.kind==='puddle')P.rain=1;});}}catch(e){console.warn('scenario',e);R.scn=null;}
  // 0.30: дуэль — соперник (поезд, аэроплан, рысак) и его темп по пробному заезду вашей машины
  if(rc.dx)try{dxRaceStart();}catch(e){console.warn('dx',e);R.dx=null;}
  if(rc.rec)try{recRaceStart();}catch(e){console.warn('rec',e);R.rec=null;}
  if(setup.mode==='sim'){let f=0;const dt=1/20;while(R&&!R.done&&f<20*900){f++;R.time+=dt;R.t+=dt;raceTick(dt);}if(R&&!R.done)finishRace(false);return;}
  try{raceOldFilm(false);}catch(_){errQuiet(_);}
  document.getElementById('raceScreen').hidden=false;document.getElementById('rName').textContent=`${rc.name} · ${rc.y}`;
  document.getElementById('fuelBox').style.visibility=trk.cfg.pits?'visible':'hidden';
  document.getElementById('hLapL').firstChild.textContent=trk.cfg.laps>1?'Круг':'Дистанция';
  document.getElementById('rTips').hidden=true;setupRaceUI();setupRender();auRaceStart(rc);R.lastT=performance.now();rRaf=requestAnimationFrame(raceLoop);
}
// Соперники: заводские команды своего года (те же, что и в зачёте сезона), с реальными пилотами
function fieldTeams(rc,s,nTeam){
  const y=rc.y,intl=rc.c==='intl'||rc.major,host=COUNTRIES[rc.c]?rc.c:null;
  // 0.80 (8.51, п. 3): кто едет в эту гонку — одно правило teamRuns (43d2-duel80.js): годы, перерывы, «Индианаполис» (0.60, этап 9), виды гонок команды
  let teams=RACE_TEAMS.filter(t=>teamRuns(t,rc)&&!pkIs(t,s)&&(intl||t.c===host||(!host)));
  teams.sort((a,b)=>b.str-a.str);
  if(/^gb\d/.test(rc.id)){const cnt={[s.country]:nTeam};teams=teams.filter(t=>['fr','de','uk','us','it'].includes(t.c)&&(cnt[t.c]=(cnt[t.c]||0)+1)<=3);}
  const want=clamp((rc.major?8:5)-nTeam+2,3,8),out=[];teams.forEach(t=>{if(out.length<want&&!out.some(p=>p.n===t.n))out.push(typeof botTeam==='function'?botTeam(s,t):t);});/* 0.41: команда бота сильнее на его бюджет гонок */
  return out;
}
// Гоночная машина соперников: самая прочная рама, самый мощный мотор, который она выдержит, лучшие коробка, тормоза и шины своего года
// Подготовка заводских машин: на выносливость, в марафонах и в «Милле Милья» — серийный кузов, иначе гоночный
function aiPrep(rc){return rc.t==='endurance'||rc.t==='rally'||rc.id==='mille'?1:2;}
// 0.32: детали мотоциклов в автомобильную гоночную машину не ставим
/* ---------- 0.51: заводские команды отвечают игроку (ТЗ 0.51, тема 5) ----------
   Автор: «выигрывал практически всё; ни Bugatti, ни другие не ответили — не увеличивали бюджеты». Замеры: машина с деталями
   из будущего выигрывала 8–9 гонок из 10, сила команд от побед игрока не зависела. Теперь ответа два.
   Копирование: деталь, которую история ещё не освоила, соперники видят на вашей машине — на трассе или в серии (markSeen) —
   и через COPY_LAG лет ставят на свои гоночные машины (aiHas): преимущество «из будущего» живёт год-два, а не десятилетие.
   Бюджеты: чем больше гонок вы выиграли за этот и два прошлых сезона, тем сильнее заводские команды (raceHeat): до четверти
   побед прибавки нет, дальше +1,5 % к силе за каждый процент побед, не больше +30 %. Сбавите — остынут и они.
   Общая калибровка 0.51: было «от трети, +0,75 %» — бот при этом выигрывал 36–47 % гонок, а в 1909–1914 годах 40–58 %
   (мера ТЗ — не больше трети): ответ начинался там, где должен был уже остановить. */
const COPY_LAG={kids:4,easy:3,normal:2,hard:2,hist:1},HEAT_K={kids:0.3,easy:0.6,normal:1,hard:1.15,hist:1.3},HEAT_MAX=0.3,HEAT_FROM=globalThis.HEATFROM??0.25,HEAT_SLOPE=globalThis.HEATSLOPE??1.5;
function copyLag(s){return COPY_LAG[(s&&s.diff)||'normal']||2;}
function markSeen(s,md){if(!s||!md)return;const S=s.seenPart=s.seenPart||{};['e','g','c','k','w'].forEach(k=>{const x=partById(md[k]);if(x&&x.y>s.y&&S[x.id]==null)S[x.id]=s.y;});}
function aiHas(x,y){if(x.y<=y)return true;const s=typeof G!=='undefined'?G:null,S=s&&s.seenPart;return !!(S&&S[x.id]!=null&&y>=S[x.id]+copyLag(s));}
function raceHeat(s){if(!s||!s.raceLog||s.mode==='racer')return 0;let n=0,w=0;for(let i=s.raceLog.length-1;i>=0;i--){const e=s.raceLog[i];if(e.y<s.y-2)break;n++;if(e.place===1)w++;}
  return n<4?0:clamp((w/n-HEAT_FROM)*HEAT_SLOPE,0,HEAT_MAX)*(HEAT_K[s.diff]||1);}
// новости ответа: что скопировали и насколько выросли бюджеты — по строке, когда меняется
function rivalNews(s){if(!s||s.mode==='racer')return;const S=s.seenPart||{},said=s.copySaid=s.copySaid||{},lag=copyLag(s);
  for(const id in S){if(said[id]||s.y<S[id]+lag)continue;said[id]=1;const x=partById(id);if(x&&x.y>s.y)addLog(`Заводские команды разобрались в вашей новинке: «${x.name}» теперь стоит и на их гоночных машинах — на ${x.y-s.y} ${plural(x.y-s.y,'год','года','лет')} раньше истории.`,'bad');}
  const h=Math.round(raceHeat(s)*100),was=s.heatSaid||0;if(Math.abs(h-was)>=8||(h===0&&was>0)){s.heatSaid=h;
    addLog(h>was?`Соперники ответили на ваши победы: бюджеты заводских команд выросли, их машины и гонщики сильнее на ${h} %.`:h>0?`Заводские команды сбавили обороты: вы побеждаете реже, их перевес — ${h} %.`:'Заводские команды вернулись к обычным бюджетам: гонку за вами они больше не ведут.',h>was?'bad':'');}}
function bestPart(arr,y,key,f){return arr.filter(x=>aiHas(x,y)&&!x.moto&&!x.heavy&&(!f||f(x))).reduce((a,x)=>!a||x[key]>a[key]?x:a,null);}
function aiCarMd(y,name){const c=bestPart(CHASSIS,y,'max'),e=bestPart(ENGINES,y,'hp',x=>x.hp<=c.max)||ENGINES[0];
  return {e:e.id,g:bestPart(GEARBOX,y,'eff').id,c:c.id,k:bestPart(BRAKES,y,'brk').id,b:'b1',w:TYRES.filter(x=>aiHas(x,y)&&!x.moto&&(!x.solid||y<1895)).reduce((a,x)=>!a||x.grip+(x.pit?0.004:0)>a.grip+(a.pit?0.004:0)?x:a,null).id,t:'t0',paint:'#333',name:name||'',made:0,ai:1};}
// Типичная ненадёжность соперников: от неё считается частота поломок в гонке
function fieldRelRef(rc,s){const T=fieldTeams(rc,s,1);if(!T.length)return 0.2;const prep=aiPrep(rc),st=carStats(aiCarMd(rc.y),prep,rc.y);return Math.max(0.05,1-T.reduce((a,t)=>a+clamp(st.rel*Math.pow(t.str,0.6),0.3,0.995),0)/T.length);}
function teamBoost(t,rc){return (t.boost&&Object.keys(t.boost).some(k=>rc.y>=+k)?1.06:1)*(rc.t==='endurance'&&t.endur?t.endur:1);}
function teamDrivers(t,y,used){return DRIVERS.filter(d=>d.from<=y&&d.to>=y&&!(used&&used.has(d.id))&&d.mq.some(m=>t.mq.includes(m)));}
function raceField(rc,s,nTeam,taken){
  const y=rc.y,pickT=fieldTeams(rc,s,nTeam),host=COUNTRIES[rc.c]?rc.c:null,PR=privRule(rc);
  const nPriv=Math.min(PR.n+(rc.major&&PR.n>=3?1:0),Math.max(0,14-nTeam-pickT.length));
  while(pickT.length+nPriv<3)pickT.push({n:'Частная машина',c:host||'fr',str:0.85,mq:[]});
  const pio=PIONEERS[s.pioneer],used=new Set([...(s.drivers||[]),...(taken||[]),pio.drv,s.racer&&s.racer.id].filter(Boolean)),out=[];
  DRIVERS.forEach(d=>{if(aiOut(s,d.id)||!drvAllowed(d,rc))used.add(d.id);});   // 0.22: Генри Форд в чужих заявках не появляется
  pickT.forEach((t,i)=>{
    // 0.60, этап 9: «частная машина» на местной гонке после 1929 года (Тамагава, лёд Рэмена) — местный любитель, а не звезда Гран-при
    const loc=y>=1930&&t.n==='Частная машина'&&!(rc.c==='intl'||rc.major),AM=AMATEUR[host||'fr']||AMATEUR.fr;
    const pool=teamDrivers(t,y,used),any=loc?[]:DRIVERS.filter(d=>d.from<=y&&d.to>=y&&!used.has(d.id)&&!(y>=1930&&typeof MQY!=='undefined'&&MQY[d.id])),L=pool.length?pool:any;
    const d=L.sort((a,b)=>b.sk-a.sk)[Math.floor(Math.random()*Math.min(2,L.length))]||(loc?{n:AM[0]+' '+AM[1+((i*5+y)%(AM.length-1))],sk:0.62+0.04*(i%3)}:{n:'',sk:0.75});if(d.id)used.add(d.id);
    const md=aiCarMd(y,t.n);
    const boost=teamBoost(t,rc)*DIF().race*(1+raceHeat(s));   // 0.51: ответ на победы игрока
    out.push({you:false,name:t.n,label:t.n,drvName:d.n,drvId:d.id||null,sk:d.sk||0.75,md,prep:aiPrep(rc),tyre:Math.random()<0.5?'soft':'hard',gear:0,color:y>=1903?(t.c==='intl'||!COUNTRIES[t.c]?'#F28C00':COUNTRIES[t.c].race):['#2b2320','#3a2a1c','#1f2b3a','#4a1f1a'][i%4],pw:Math.pow(t.str,1.6)*boost,relK:Math.pow(t.str,0.6),tc:t.c});
  });
  return out.concat(privField(rc,s,used,nPriv)).concat(motoField(rc,s));
}
// 0.33: мотоциклы в гонках с их зачётом: заводские мотоциклы марок эпохи (страна гонки, затем Франция и другие) —
// самый сильный мотор, который выдержит рама, лучшие передача, тормоз и шины своего года; гонщики — местные любители
function aiMotoMd(y){const E=ENGINES.filter(x=>x.moto&&x.y<=y).sort((a,b)=>b.hp-a.hp),C=CHASSIS.filter(x=>x.moto&&x.y<=y);
  const eng=E.find(x=>C.some(c=>c.max>=x.hp))||E[E.length-1],c=C.filter(x=>x.max>=eng.hp).sort((a,b)=>a.kg-b.kg)[0]||C[C.length-1];
  const g=GEARBOX.filter(x=>x.moto&&x.y<=y).sort((a,b)=>b.eff-a.eff)[0],k=BRAKES.filter(x=>x.moto&&x.y<=y).pop(),w=TYRES.filter(x=>x.moto&&x.y<=y).pop();
  return {e:eng.id,g:g.id,c:c.id,k:k.id,b:'mb0',w:w.id,t:'t0',paint:'#333',made:0,ai:1};}
function motoField(rc,s){if(!raceMoto(rc)||!ENGINES.some(x=>x.moto&&x.y<=rc.y))return [];const y=rc.y,host=COUNTRIES[rc.c]?rc.c:'fr',ss={y,m:6},L=[];
  [host,'fr','uk','de','us','it','ru'].forEach(c=>(MCOMPS[c]||[]).forEach((cp,i)=>{if(!cp.imp&&compVol(cp,ss)>0&&!(s&&ownComp(cp,s))&&!L.some(o=>o.cp.n===cp.n)&&!(s&&typeof mholdOf==='function'&&mholdOf(s,c,i)))L.push({cp,c});}));
  const n=Math.min(L.length,['hill','sprint'].includes(rc.t)?3:4),names=AMATEUR[host]||AMATEUR.fr,md=aiMotoMd(y);
  return L.slice(0,n).map((o,i)=>{const nm=compName(o.cp,ss),col=['#3a2a1c','#1f2b3a','#7a1f1a','#2b3a24'][i%4];return {you:false,spec:1,cls:'moto',name:nm,label:nm+(y<1902?' · трицикл':' · мотоцикл'),drvName:names[0]+' '+names[1+((i*3+y)%(names.length-1))],drvId:null,sk:0.72+0.05*((i+y)%3),md:{...md,name:nm,paint:col},prep:2,tyre:'soft',gear:0,
    color:col,pw:DIF().race,relK:1,tc:o.c};});}
/* ---------- частники: любители на купленных машинах ---------- */
// Регламент эпохи: Кубок Гордона Беннетта — только сборные стран, Гран-при до 1925 года — только заводы.
// В открытых гонках по дорогам, в горах, марафонах, на выносливость и в клубных гонках едут и любители — в том числе на ваших машинах.
// k: 'race' — купленная у завода гоночная машина, 'prod' — серийная; my — какие ваши машины покупают частники для этой гонки
const GP_FACTORY=['gpacf','dieppe','lyon1914','lm1921','brescia','monza1922','europe1924','itgp'];
function privRule(rc){
  const id=rc.id,y=rc.y,t=rc.t;
  if(/^gb\d/.test(id))return {n:0,txt:'Кубок наций: до трёх машин от страны, целиком построенных в ней. Частников нет.'};
  if(id==='daytona1927')return {n:0,txt:'Попытка рекорда скорости: на пляже только машины-рекордсмены.'};
  if(GP_FACTORY.includes(id))return y>=1925?{n:1,k:'race',txt:'Гран-при: заявляют заводы, но допускают и частников на купленных гоночных машинах.'}:{n:0,txt:'Гран-при — гонка заводов: заявки принимают только от изготовителей машин. Частников нет.'};
  if(id==='monaco')return {n:3,k:'race',my:'sport',txt:'Свободная формула: больше половины участников — частники на купленных гоночных машинах.'};
  if(id==='savannah'||id==='kaiser'||id==='bgp1926')return {n:1,k:id==='kaiser'?'prod':'race',my:'sport',txt:'В основном заводские команды, частных заявок — единицы.'};
  if(id==='indy'||/^board/.test(id))return {n:id==='indy'?2:1,k:'race',txt:'Правила AAA: многие машины принадлежат самим гонщикам и частным владельцам.'};
  if(t==='road'&&y<1904)return {n:4,k:'race',my:'all',txt:'Открытая гонка: вместе с заводскими машинами едут частники — тяжёлые машины, лёгкие и вуатюретки в одном потоке.'};
  if(t==='rally')return {n:4,k:'prod',my:'all',txt:'Испытание туристических машин: за рулём и заводские экипажи, и владельцы-любители.'};
  if(t==='hill')return {n:3,k:'prod',my:'all',txt:'Гонка в гору открыта всем: и заводам, и любителям на своих машинах.'};
  if(t==='endurance')return {n:3,k:'prod',my:'all',txt:'Серийные машины с полным оснащением: заявляют и заводы, и частные владельцы.'};
  if(id==='mille')return {n:4,k:'prod',my:'all',txt:'Серийные машины на дорогах Италии: большинство экипажей — частники.'};
  if(id==='brooklands'||id==='jcc200')return {n:3,k:'prod',my:'all',txt:'Клубные гонки Бруклендса: много любителей на своих машинах.'};
  if(id==='ormond')return {n:2,k:'race',my:'sport',txt:'Скоростная неделя: рекорды ставят и заводы, и богатые любители.'};
  if(id==='tt')return {n:2,k:'prod',my:'all',txt:'Турист Трофи: туристические машины заводов и частных владельцев.'};
  if(id==='santamonica'||id==='elgin')return {n:2,k:'prod',my:'sport',txt:'Гонка серийных машин: заявляют заводы, дилеры и частные владельцы.'};
  return {n:2,k:y>=1910?'prod':'race',my:'sport',txt:'Заявки принимают и от заводов, и от частных владельцев.'};
}
// «Джентльмены-гонщики» эпохи, которые гонялись на собственных купленных машинах: марка (или [до какого года, марка])
const PRIV_DRV={chasseloup:'De Dion-Bouton',jellinek:'Mercedes',e_zborowski:'Mercedes',de_crawhez:'Panhard et Levassor',rolls:'Panhard et Levassor',vanderbilt:'Mercedes',m_farman:'Panhard et Levassor',h_farman:'Panhard et Levassor',
  jarrott:[[1902,'Panhard et Levassor'],[1904,'De Dietrich']],du_gast:'De Dietrich',de_caters:'Mercedes',levitt:'Napier',poge:'Mercedes',florio:'Itala',moore_brabazon:'Minerva',borghese:'Itala',bragg:'Fiat',
  wishart:[[1912,'Mercedes'],[1914,'Mercer']],nagel:'Руссо-Балт',suvorin:'Benz',l_zborowski:'Aston Martin',g_masetti:[[1921,'Fiat'],[1926,'Mercedes']],materassi:[[1924,'Itala'],[1929,'Bugatti']],junek:'Bugatti',vizcaya:'Bugatti',
  sabipa:'Bugatti',campbell:[[1922,'Sunbeam'],[1935,'Bugatti']],kaye_don:'Sunbeam',etancelin:'Bugatti',williams:'Bugatti',helle_nice:'Bugatti',nuvolari:[[1926,'Bianchi'],[1929,'Bugatti']],stuck:'Austro-Daimler',
  ivanowski:'Alfa Romeo',barnato:'Bentley',birkin:'Bentley',kidston:'Bentley',rubin:'Bentley',benjafield:'Bentley',c_durant:'Miller',woodbury:'Miller',devore:'Miller',souders:'Duesenberg'};
// 0.60, этап 9: до какого года «джентльмен» ездил на своей машине (потом — гонщик заводской команды)
const PRIV_UNTIL={nuvolari:1929,stuck:1933,campbell:1935};
const NAT_C={'Франция':'fr','Бельгия':'fr','Монако':'fr','Испания':'fr','США':'us','Канада':'us','Великобритания':'uk','Австралия':'uk','Германия':'de','Австро-Венгрия':'de','Чехословакия':'de','Швейцария':'de','Венгрия':'de','Россия':'ru','Италия':'it'};
const AMATEUR={fr:['Месье','Бертен','Дюбуа','Лефевр','Моро','Жирар','Ренье','Фавр','Лакомб'],uk:['Мистер','Эшворт','Кларк','Хардинг','Беннет','Филдинг','Прайс','Лоуренс'],de:['Герр','Шмидт','Вебер','Краус','Хоффман','Беккер','Ланге','Фогель'],
  us:['Мистер','Келлер','Бёрнс','Мейсон','Прескотт','Картер','Холлоуэй','Рид'],it:['Синьор','Галли','Риччи','Бьянки','Конти','Марини','Фаббри','Серра'],
  ru:['Господин','Волков','Лебедев','Соколов','Орлов','Арсеньев','Кудрявцев','Белозёров']};
function playerMarque(m,s){return RACE_TEAMS.some(t=>pkIs(t,s)&&(t.n===m||t.mq.includes(m)))||Object.values(COMPS).some(L=>L.some(b=>pkIs(b,s)&&(b.n.includes(m)||(b.models||[]).some(x=>x[1].includes(m)))));}
function privMarque(id,y){const v=PRIV_DRV[id];if(typeof v==='string')return v;const x=v.find(a=>y<=a[0]);return x?x[1]:v[v.length-1][1];}
function wpick(a,wf){const w=a.map(wf),t=w.reduce((x,y)=>x+y,0);let r=Math.random()*t;for(let i=0;i<a.length;i++){r-=w[i];if(r<=0)return a[i];}return a[a.length-1];}
const TRIM_OF={people:'t0',middle:'t1',lux:'t2',sport:'t3'};
const brandShort=n=>n.replace(/ & Cie\.| \(.*\)| \/ .*$/g,'');
// Какие ваши машины частники покупают для этой гонки: сколько-то уже продано, не грузовики
function privMyModels(rc,s,PR){if(!PR.my)return [];
  return s.models.filter(m=>(m.status==='prod'||m.status==='sale')&&!isTruck(m)&&!isMoto(m)&&(m.totalSold||0)>=10&&(PR.my==='all'||['sport','lux'].includes(segOf(m))));}
// Серийная машина частника: типичная для класса машина эпохи, в цвете владельца
function privProdCar(y,brand,segs){
  let seg=null;if(brand&&brand.mix){const L=segs.filter(g=>brand.mix[g]);if(L.length)seg=wpick(L,g=>brand.mix[g]);}
  if(!seg)seg=wpick(segs,g=>({lux:3,middle:2,sport:3,people:1})[g]);
  const r=rivalCar(seg,y);return {...r[2],t:TRIM_OF[seg],paint:pick(PAINTS).id,name:'',made:0,ai:1};}
function privField(rc,s,used,n){
  const PR=privRule(rc);if(n===undefined)n=PR.n;if(!PR.n||n<=0)return [];
  const y=rc.y,host=COUNTRIES[rc.c]?rc.c:COUNTRIES[rc.host]?rc.host:'fr',intl=rc.c==='intl'||!!rc.major,out=[],names=new Set(),dr=DIF().race;
  const segs=rc.id==='jcc200'?['people','middle']:['lux','middle'].concat(y>=1910?['sport']:[],rc.id==='mille'||rc.t==='rally'?['people']:[]);
  const amateur=c=>{const L=AMATEUR[c]||AMATEUR[host]||AMATEUR.fr;for(let k=0;k<20;k++){const nm=L[0]+' '+L[1+Math.floor(Math.random()*(L.length-1))];if(!names.has(nm)){names.add(nm);return {n:nm,sk:0.58+Math.random()*0.12,c};}}return {n:'Любитель',sk:0.6,c};};
  // джентльмены своей страны; на международных гонках — и гости из-за границы
  const gent=()=>{const L=DRIVERS.filter(d=>PRIV_DRV[d.id]&&d.from<=y&&d.to>=y&&!used.has(d.id)&&!(PRIV_UNTIL[d.id]&&y>PRIV_UNTIL[d.id])),H=L.filter(d=>NAT_C[d.nat]===host);
    const reg=c=>c==='us'?1:0,F=L.filter(d=>intl||reg(NAT_C[d.nat]||'fr')===reg(host)),P=H.length&&Math.random()<(intl?0.7:0.9)?H:intl||Math.random()<0.3?F:[];if(!P.length)return null;
    const d=pick(P);used.add(d.id);return {n:d.n,sk:d.sk,id:d.id,c:NAT_C[d.nat]||host,m:privMarque(d.id,y)};};
  const who=()=>Math.random()<0.55&&gent()||amateur(Math.random()<(intl?0.6:0.85)?host:pick(Object.keys(AMATEUR)));
  const col=c=>y>=1903&&COUNTRIES[c]?COUNTRIES[c].race:pick(PAINTS).id;
  // 1) ваши машины: их покупают любители — чем больше вы продаёте в стране гонки, тем вероятнее встретить их на старте
  const my=privMyModels(rc,s,PR);
  const addMy=d=>{const md=wpick(my,m=>1+(m.totalSold||0)+(m.lastSold||0)*6);
    out.push({you:false,priv:1,pmy:md.id,spec:1,name:s.company,label:md.name,drvName:d.n,drvId:d.id||null,sk:d.sk,md,prep:['rally','endurance'].includes(rc.t)?0:1,tyre:'hard',gear:0,color:md.paint,pw:1,relK:0.97,tc:s.country});};
  if(my.length){const mk=s.last&&s.last.mk&&s.last.mk[host],sh=mk&&mk.size>0?mk.sold/mk.size:0,sold=my.reduce((a,m)=>a+(m.totalSold||0),0),here=host===s.country||((s.dealers||{})[host]||0)>0;
    let p=clamp(0.2+sh*3+Math.min(0.3,sold/4000),0,0.85)*(here?1:0.35);
    for(let k=0;k<2&&out.length<n;k++){if(Math.random()>=p)break;p*=0.4;addMy(Math.random()<0.3&&gent()||amateur(host));}}
  // 2) «джентльмены» эпохи и безымянные любители: на купленных гоночных машинах или на серийных
  const teams=RACE_TEAMS.filter(t=>t.from<=y&&t.to>=y&&!pkIs(t,s)&&COUNTRIES[t.c]&&(y<1930||(rc.id==='indy'?t.c==='us':!t.indyOnly)));
  while(out.length<n){const d=who();
    // джентльмен гонялся на марке, которой в этой истории управляете вы: теперь он на вашей машине
    if(d.m&&playerMarque(d.m,s)){if(my.length){addMy(d);continue;}d.m=null;}
    if(PR.k==='race'&&teams.length){
      const t=d.m?(teams.find(t=>t.n===d.m||t.mq.includes(d.m))||{n:d.m,c:d.c,str:0.95}):wpick(teams,t=>t.c===host?3:1);
      out.push({you:false,priv:1,name:t.n,label:t.n,drvName:d.n,drvId:d.id||null,sk:d.sk,md:aiCarMd(Math.max(1894,y-1),t.n),prep:2,tyre:Math.random()<0.5?'soft':'hard',gear:0,color:col(d.c),pw:Math.pow(t.str||0.95,1.6)*0.9*dr,relK:0.95,tc:t.c||d.c});
    }else{
      const pool=[].concat(...Object.keys(COMPS).map(c=>COMPS[c].filter(b=>b.since<=y&&(!b.until||b.until>=y)&&!b.imp&&!pkIs(b,s)&&segs.some(g=>b.mix[g])).map(b=>({b,c}))));
      let bc=null;if(d.m)bc=pool.find(x=>x.b.n.includes(d.m)||(x.b.models||[]).some(m=>m[1].includes(d.m)));
      if(!bc&&!d.m&&pool.length)bc=wpick(pool,x=>(x.c===host?3:intl?0.5:0.05)*Math.pow(tabAt(x.b.v,y)||1,0.35));
      const md=privProdCar(y,bc&&bc.b,segs),mm0=bc?(bc.b.models||[]).filter(m=>m[0]<=y&&y-m[0]<=8).pop():null,mm=mm0&&[mm0[0],mm0[1].replace(/\s*«.*?»/g,'')],bnm=bc?brandShort(bc.b.n):d.m||'Серийная машина';
      const w0=bnm.split(/[ -]/)[0].toLowerCase(),label=d.m?d.m:mm?(mm[1].toLowerCase().includes(w0)?mm[1]:bnm.toLowerCase().includes(mm[1].toLowerCase())?bnm:bnm+' '+mm[1]):bnm;md.name=label;
      out.push({you:false,priv:1,spec:1,name:d.m||bnm,label,drvName:d.n,drvId:d.id||null,sk:d.sk,md,prep:['rally','endurance'].includes(rc.t)?0:1,tyre:'hard',gear:0,color:md.paint,pw:Math.pow(dr,0.5),relK:0.97,tc:bc?bc.c:d.c});
    }}
  return out;
}
// Сила частника для быстрого итога гонки (без вас): его машина против заводской гоночной машины эпохи
function rankOf(md,prep,y){const st=carStats(md,prep,y);return st.vmax*(0.55+0.45*st.rel)/(1+st.acc/60);}
function privPerf(e,rc){const pr=aiPrep(rc),ref=rankOf(aiCarMd(rc.y),pr,rc.y);return Math.pow(rankOf(e.md,e.prep,rc.y)/ref,1.6)*Math.pow(e.pw||1,0.8)*(0.8+0.4*((e.sk||0.65)-0.5));}
function raceTick(dt){
  const T=R.trk,cfg=T.cfg;
  if(R.t<0){R.cars.forEach(c=>{c.thr=0;c.brk=1;});return;}
  if(R.scn)scnTick(dt);
  if(R.dx)dxTick(dt);if(R.rec)recTick(dt);
  aiTraffic(T);
  R.cars.forEach(c=>{
    if(c.dnf&&c.slideT>0)try{fallSlide(c,T,dt);}catch(_){errQuiet(_);}   // 0.61: сошедшая после падения машина съезжает по склону, а не висит у кромки
    if(c.fin!==null||c.dnf){if(!c.player&&!c.dnf){c.ghostT=Math.max(c.ghostT||0,1);c.laneT=-(T.W/2-1.3);if(T.closed){aiControl(c,T,dt);const vC=Math.max(9,(c.vtop||20)*0.45);if(c.vx>vC){c.thr=0;c.brk=0.3;}else{c.thr=Math.min(c.thr,0.35);c.brk=0;}return;}if(c.vx>0.5)aiControl(c,T,dt);c.thr=0;c.brk=0.4;return;}if(c.dnf&&!c.player){if(c.vx>0.5){c.laneT=-(T.W/2+1.5);aiControl(c,T,dt);}else if(!c.parked){c.parked=1;const p=T.pts[c.idx],nn=T.N[c.idx],o=-(T.W/2+2.4);c.x=p[0]+nn[0]*o;c.z=p[2]+nn[1]*o;c.lat=o;c.vx=c.vy=c.r=0;}}c.thr=0;c.brk=c.dnf?0.6:0.4;if(c.dnf&&!c.outT){c.outT=R.time;}return;}
    if(c.inWater===2){rescueTick(c,dt);return;}
    if(c.wait){scnWaitControl(c,dt);return;}
    if(T.pit&&pitTick(c,T,dt))return;   // 0.80: машина в пит-лейне — её ведёт рельс (41r-pits80.js)
    // 0.29: шины в красной фазе, до финиша далеко, боксов нет — пилот сам встаёт на обочине и ставит запасные (в машине их возили по 2–4)
    if(!c.player&&!cfg.pits&&!c.punct&&!c.tyreSwap&&!c.dnf&&c.fin===null&&c.tyre>88&&T.raceLen-c.prog>T.raceLen*0.12){c.flat=false;c.tyreSwap=true;}
    if(!c.player||R.mode!=='drive')aiControl(c,T,dt);else playerService(c,dt);
    if(cfg.pits){if(c.pitT>0){c.pitT-=dt;c.thr=0;c.brk=1;if(c.pitT<=0)pitDone(c);}
      else if(c.lapSeen!==c.lap&&c.lap>=0&&c.idx<6){c.lapSeen=c.lap;
        // 0.50 (отзыв: «зачем меня заправлять в конце каждого круга на овале, если бензина хватает?»): в боксы заезжают по делу, а не потому, что
        // линию проехали медленнее 54 км/ч — машина 1896 года быстрее и не умеет, и её (и соперников) останавливали на каждом круге.
        // Теперь: соперник — когда решил сам (шины, бензин, поломка), вы — когда сбросили ход у линии (вдвое ниже своей наибольшей скорости)
        // и есть что делать: прокол, шины стёрты, кузов побит или бензина не хватит до финиша. Остальное — кнопкой «Сервис»
        if(!T.pit&&pitAtLine(c,T)){c.pitT=(4+(c.fuel<60?2*(c.pfuelK||1):0)+(c.punct||c.tyre>50?c.wheelChange*0.4:0))*(parts(c.md).w.pit||1)*(c.pitK||1);if(c.player)rMsg('БОКСЫ',2);}else if(c.player&&c.lap>0&&c.lap<cfg.laps)rMsg('КРУГ '+(c.lap+1)+'/'+cfg.laps,1.2);}}
    if(c.stopT>0){c.stopT-=dt*(Math.abs(c.vx)<1.5?1:0.3);c.thr=0;c.brk=Math.abs(c.vx)>4?0.35:1;if(c.stopT<=0){c.stopT=0;if(c.you)rMsgT((c.player?'':(c.drvName||c.label)+': ')+'СНОВА В ПУТИ',1);}}
    else if((c.punct&&!c.flat||c.tyreSwap)&&c.vx<1.2&&!(cfg.pits&&c.pitT>0)&&!(c.player&&R.mode==='drive')){c.fix=(c.fix||0)+dt;
      // 0.30: меняют только нужные колёса: пробитые (и совсем стёртые); износ всех — все четыре
      const L=c.tyreSwap?[0,1,2,3]:twPlan(c,false,true);if(c.fix>twTime(c,L,false)){twFix(c,L,false);c.fix=0;if(c.you)rMsgT((c.player?'':(c.drvName||c.label)+': ')+(c.tyreSwap?'НОВЫЕ ШИНЫ':L.length>1?'КОЛЁСА ЗАМЕНЕНЫ':'КОЛЕСО ЗАМЕНЕНО'),1.2);c.tyreSwap=false;}}
  });
  const sub=R.mode==='sim'?3:4,h=dt/sub;
  for(let k=0;k<sub;k++){R.cars.forEach(c=>{if(c.pitRail)return;if(!c.dnf||c.vx>0.2)carStep(c,T,h);});for(let i=0;i<R.cars.length;i++)for(let j=i+1;j<R.cars.length;j++){const A=R.cars[i],B=R.cars[j];if(A.dnf&&B.dnf)continue;const imp=carsCollide(A,B);if(imp>1.5&&(A===R.follow||B===R.follow)){R.shake=Math.min(0.6,imp*0.05);auSfx('bump',Math.min(1,imp/10));}}}
  // аварии, вода, поезд (0.18)
  {const w3=R.gl&&typeof R3!=='undefined'&&R3.on;R.cars.forEach(c=>{if(c.crash)crashResolve(c);if(w3){waterCheck(c,T,dt);trainCheck(c,T);}if(R.dx&&R.dx.k==='train')dxTrainCheck(c,T);});}
  R.cars.forEach(c=>{c.draft=0;if(c.dnf)return;R.cars.forEach(o=>{if(o===c||o.dnf)return;const gap=o.prog-c.prog;if(gap>4&&gap<25){const dx=o.x-c.x,dz=o.z-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),latd=Math.abs(dx*fz-dz*fx);if(latd<1.6)c.draft=1;}});});
  const me=R.me;
  try{pitSignal(me,T);}catch(_){errQuiet(_);}
  if(me){if(me.hit){if(me.hit>6){R.shake=0.6;rMsg('УДАР!',0.9);auSfx('crash',Math.min(1,me.hit/15));}else auSfx('bump',0.5);me.hit=0;}
    if(me.overheat>3.9)rMsg('ПЕРЕГРЕВ!',2);
    {const ph=tyrePhase(me.tyre/100);if(ph>me.tyrePh&&!me.punct){rMsg(ph===1?'ШИНЫ СТЁРТЫ НАПОЛОВИНУ — СЦЕПЛЕНИЕ НИЖЕ':T.pit?'ШИНЫ НА ПРЕДЕЛЕ — ДЕРЖАТ ПЛОХО. В БОКСЫ!':'ШИНЫ НА ПРЕДЕЛЕ — ДЕРЖАТ ПЛОХО, ЖМИТЕ 🔧',2.2);}me.tyrePh=ph;}
    if(me.punct&&!me.punctSaid){me.punctSaid=1;const w=twPunctTxt(me).toUpperCase();rMsg(me.flat?`ПРОКОЛ: ${w}! ДО ФИНИША БЛИЗКО — ДОТЯНИТЕ`:me.punctWhy==='wear'?`ШИНА СТЁРТА ДО КОРДА — ЛОПНУЛА: ${w}. ${T.pit?'В БОКСЫ!':'ЖМИТЕ 🔧'}`:`ПРОКОЛ: ${w}! ${T.pit&&!(me.st&&me.st.mech&&me.spares>0)?'В БОКСЫ!':'ЖМИТЕ 🔧'}`,2.4);}if(!me.punct)me.punctSaid=0;
    if(me.punct&&twRimN(me)&&!me.rimSaid){me.rimSaid=1;rMsg('ПОКРЫШКА РАЗЛЕТЕЛАСЬ — ЕДЕМ НА ОБОДЕ!',2.2);}
    if(me.slipR>0.22&&me.vx>10&&!me.skidSaid){me.skidSaid=1;rMsg('ЗАНОС!',0.9);}if(me.slipR<0.1)me.skidSaid=0;
    // 0.37: буксуем в грязи — человек толкает (см. c.push в физике)
    if(me.push>0){me.pushT=(me.pushT||0)+dt;if(me.pushT>0.8&&!me.pushSaid){me.pushSaid=1;rMsg(me.cls==='moto'?'ГОНЩИК ТОЛКАЕТ МОТОЦИКЛ ИЗ ГРЯЗИ':me.mech?'МЕХАНИК ВЫСКОЧИЛ И ТОЛКАЕТ':'ТОЛКАЕМ ИЗ ГРЯЗИ',1.6);}}else{me.pushT=0;if(me.vx>5)me.pushSaid=0;}
    if(me.fuelRate&&me.fin===null&&!me.fuelSaid&&me.fuel<fuelNeed(me,T)&&me.fuel<32&&!R.pitSig&&!me.pitRail){me.fuelSaid=1;rMsg(T.pit?'БЕНЗИНА ДО ФИНИША НЕ ХВАТИТ — В БОКСЫ!':'БЕНЗИНА ДО ФИНИША НЕ ХВАТИТ — ЖМИТЕ 🔧',2.8);}if(me.fuel>60)me.fuelSaid=0;
    {const wr=Math.abs(angWrap(me.yaw-Math.atan2(T.T[me.idx][0],T.T[me.idx][1])))>1.25;me.stuck=(latOut(me,T)>3||me.vx<1.5||wr)&&R.t>2&&!me.pitRail&&!me.wait&&!(me.stopT>0)&&!(me.pitT>0)&&!me.svc&&!me.dnf&&me.fin===null&&me.inWater!==2?me.stuck+dt:0;
      // 0.29: последняя точка, где машина шла по дороге вперёд, — сюда и возвращаем
      if(latOut(me,T)<0.5&&!wr&&me.prog>me.goodProg){me.goodProg=me.prog;me.goodIdx=me.idx;me.goodLap=me.lap;}
      // 0.29: застрял, даже если колёса крутятся (склон между ветками серпантина, упёрся в насыпь): нет продвижения к финишу
      const busy=me.wait||me.stopT>0||me.pitT>0||me.pitRail||me.svc===2||me.dnf||me.fin!==null||me.inWater===2||R.t<=2;
      if(busy||me.prog>me.npP+6){me.npP=me.prog;me.npT=0;}else me.npT+=dt;
      // 0.37: стоит за обочиной (после аварии, ремонт ещё не вызван) — кнопка «Вернуться на трассу» нужна и тогда
      me.offStill=latOut(me,T)>1.2&&Math.abs(me.vx)<1.5&&!me.dnf&&me.fin===null&&R.t>2?(me.offStill||0)+dt:0;
      // без продвижения маршалы сами выталкивают машину на дорогу (время потеряно, но гонка не встаёт)
      // 0.51: упёрлись и газуем на месте — подсказка, что делать (раз на случай); маршалы выталкивают через 12 с, а не через 20
      if(R.mode==='drive'&&rKeys.gas&&!me.rev&&Math.abs(me.vx)<1&&!busy&&!me.svc){me.jamT=(me.jamT||0)+dt;if(me.jamT>2.2&&!me.jamSaid){me.jamSaid=1;rMsg('ЗАСТРЯЛИ? «ВЕРНУТЬСЯ НА ТРАССУ» ИЛИ ЗАДНИЙ ХОД: ДЕРЖИТЕ «ТОРМОЗ»',3.2);}}else{me.jamT=0;if(me.vx>4)me.jamSaid=0;}
      if(me.npT>12){racerBackOnTrack(me,true);}
      else try{hangTick(me,T,dt);}catch(e){console.warn('hang',e);}}
    // срезать нельзя: если по трассе «продвинулись» дальше, чем проехали по полю, — назад, туда, где съехали
    if(!me.dnf&&me.fin===null){const off=latOut(me,T)>2.5;
      if(off){if(me.offIdx<0){me.offIdx=me.idx;me.offProg=me.prog;me.offDist=0;me.offLap=me.lap;}me.offDist+=Math.abs(me.vx)*dt;
        if(me.vx>8)R.shake=Math.max(R.shake,0.06+Math.random()*0.08);
        // вылетели на другой участок трассы (петля серпантина, шпилька): ближайшая точка дороги далеко впереди
        const nb=(R.cutT=(R.cutT||0)+dt)>0.2?(R.cutT=0,nearestOnTrack(T,me.x,me.z)):null,di=nb&&nb.d<T.W/2+2?nb.i-me.offIdx:0,ahead=T.closed?((di%T.n)+T.n)%T.n*T.step:di*T.step;
        if(me.prog-me.offProg>me.offDist+16||(ahead>me.offDist+30&&(!T.closed||ahead<T.len*0.7))){respawnAt(me,me.offIdx,me.offLap);rMsg('СРЕЗАТЬ НЕЛЬЗЯ!',1.8);}
        else if(latOut(me,T)>24){respawnAt(me,me.offIdx,me.offLap);rMsg('ВНЕ ТРАССЫ',1.6);}}
      else me.offIdx=-1;}}
  R.cars.forEach(c=>{const wrong=Math.abs(angWrap(c.yaw-Math.atan2(T.T[c.idx][0],T.T[c.idx][1])))>1.1;
    // проколотое колесо «до финиша на ободе» (flat) — тоже вытаскиваем на дорогу, если машина увязла в траве
    // 0.34: на дорогу ставим только того, кто сам не выбрался: далеко в поле, разворот не вышел или машина встала;
    // на глазах у гонщика — не раньше чем через 12 с (раньше — через 1,5–3 с после любого заноса: «вылетают и сразу возвращаются»)
    if((!c.player)&&!c.dnf&&!c.wait&&!(c.stopT>0)&&!(c.pitT>0)&&(!c.punct||c.flat)&&!c.tyreSwap&&c.fin===null&&R.t>4){const far=Math.abs(c.lat)>T.W/2+14,bad=(far||c.recFail||(c.vx<0.5&&!c.rec))&&!c.gateWait&&c.inWater!==2;
      c.st2=bad?(c.st2||0)+dt:Math.max(0,(c.st2||0)-dt*0.5);const me2=R.me,seen=R.mode==='drive'&&me2&&me2!==c&&!me2.dnf&&Math.hypot(me2.x-c.x,me2.z-c.z)<160;
      if(c.st2>(c.recFail&&!seen?1.5:seen?12:6)){respawn(c);c.st2=0;c.recFail=0;c.rec=null;}}
    // 0.18: машина соперника (или вашего пилота) минуту не двигается к финишу — сход «застрял» (гонка не тянется бесконечно)
    // 0.26: застрял (машина поперёк, упёрся в препятствие или в чужую машину) — через 15 с маршалы выталкивают его на дорогу дальше;
    // время потеряно, но гонка продолжается. Сход — если и после пяти раз дальше не едет
    if(!c.player&&!c.dnf&&!c.wait&&c.fin===null&&R.t>4){if(c.pgP===undefined||c.prog>c.pgP+8){c.pgP=c.prog;c.pgT=0;}else if(!(c.pitT>0)&&!c.gateWait&&!(c.stopT>0)&&!(c.punct&&!c.flat)&&!c.tyreSwap&&!c.inWater&&!c.svc){c.pgT=(c.pgT||0)+dt;
      if(c.pgT>15){c.pgT=0;c.pushN=(c.pushN||0)+1;if(c.pushN>5){c.dnf='застрял';c.thr=0;if(c.you&&R.mode!=='sim')rMsgT(`${c.drvName||c.label}: СХОД — машина застряла`,2.5);}else{unstick(c,T);if(c.you&&R.mode!=='sim')rMsgT(`${c.drvName||c.label}: маршалы вытолкнули машину`,1.6);}}}}
    if(c.fin===null&&!c.dnf&&c.prog>=T.raceLen){c.fin=R.time;if(c.you&&!c.player&&R.mode!=='sim')rMsgT(`${c.drvName||c.label} финишировал!`,1.6);}});
  const live=R.cars.filter(c=>c.fin===null&&!c.dnf),teamLive=R.cars.filter(c=>c.you&&c.fin===null&&!c.dnf);
  if(R.endT===undefined&&!R.demo){
    if(me&&(me.fin!==null||me.dnf)){R.endT=me.dnf?2:2.5;if(me.fin!==null){rMsg('ФИНИШ!',3);auSfx('cheer',1);try{ambEvent('finish',{win:raceOrder()[0]===me});}catch(_){errQuiet(_);}}}
    else if(!me&&(!teamLive.length||!live.length)){R.endT=R.mode==='sim'?0:2;if(R.cars.some(c=>c.you&&c.fin!==null))auSfx('cheer',1);}
    else if(R.time>(T.cfg.dur||120)*4)R.endT=0;}
  if(R.endT!==undefined){R.endT-=dt;if(R.endT<=0){if(!R.replayed&&R.me&&R.me.fin!==null&&R.mode==='drive'&&!R.ff){R.replayed=1;if(replayStart())return;}finishRace(false);return;}}
  if(R.msgT>0)R.msgT-=dt;R.shake=Math.max(0,R.shake-dt*1.5);
}
// Досчитать гонку мгновенно (режим руководителя): та же физика без отрисовки
function raceFastForward(){if(!R||R.done)return;R.ff=true;if(R.t<0)R.t=0;const dt=1/20;let f=0;while(R&&!R.done&&f<20*900){f++;R.time+=dt;R.t+=dt;raceTick(dt);}if(R&&!R.done)finishRace(false);}
function unstick(c,T){const n=T.n;let i=c.idx+5;if(T.closed)i%=n;else i=Math.min(n-1,i);
  const busy=o=>R.cars.some(q=>q!==c&&!q.parked&&Math.abs(q.idx-i)<5&&Math.abs(q.lat-o)<2.4);const lanes=[0,-T.W/4,T.W/4];const o=lanes.find(x=>!busy(x));
  c.idx=i;respawn(c);if(o){const nn=T.N[i];c.x+=nn[0]*o;c.z+=nn[1]*o;}c.ghostT=2.5;c.st2=0;trackLocal(T,c);c.pgP=c.prog;}
function respawn(c){const T=R.trk,p=T.pts[c.idx],t=T.T[c.idx];c.x=p[0];c.z=p[2];c.yaw=Math.atan2(t[0],t[1]);c.vx=0;c.vy=0;c.r=0;c.delta=0;c.stuck=0;c.rev=false;c.revT=0;}
// Ближайшая точка оси дороги по всей трассе (сетка 30 м): индекс и расстояние
function nearestOnTrack(trk,x,z){const cx=Math.floor(x/30),cz=Math.floor(z/30);let bi=-1,bd=1e18;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=trk.cgrid[(cx+a)+','+(cz+b)];if(!L)continue;for(const i of L){const p=trk.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;bi=i;}}}
  return bi<0?null:{i:bi,d:Math.sqrt(bd)};}
// Вернуть машину на дорогу в точку i (там, где она съехала), с тем же кругом
function respawnAt(c,i,lap){const T=R.trk;i=clamp(i,0,T.n-1);
  // 0.37: точка возврата в пятне грязи или в луже — ставим за пятно (иначе машину вернут туда же, где она застряла)
  {const k=T.patchAt&&T.patchAt[i],P=k?T.patches[k-1]:null;if(P&&(P.kind==='mudhole'||P.kind==='puddle')&&i>=P.i0-2&&i<=P.i1+2)i=Math.min(T.n-1,P.i1+3);}
  c.idx=clamp(i,0,T.n-1);if(lap!==undefined)c.lap=lap;respawn(c);c.offIdx=-1;trackLocal(T,c);}
// 0.29: «Вернуться на трассу» — туда, где машина съехала, или в последнюю точку, где она шла по дороге; отменяет зависший сервис
function racerBackOnTrack(m,auto){const T=R.trk;if(m.svc===1){m.svc=0;m.svc1T=0;m.svcNo=R.time+4;}
  if(m.offIdx>=0)respawnAt(m,m.offIdx,m.offLap);else if(m.goodIdx>=0)respawnAt(m,m.goodIdx,m.goodLap);else respawn(m);
  m.npT=0;m.npP=m.prog;m.stuck=0;m.ghostT=Math.max(m.ghostT||0,2);rMsg(auto?'МАРШАЛЫ ВЫТОЛКНУЛИ МАШИНУ НА ДОРОГУ':'НА ТРАССЕ',auto?2.2:1);}
function raceWaitFF(){const m=R&&R.me;if(!m||R.mode!=='drive'||m.dnf||m.fin!==null||!(R.t>0))return 1;
  const t=m.inWater===2?m.rescueT:m.svc===2?m.svcT:m.stopT>0?m.stopT:0;if(!(t>3))return 1;
  if(!(R.msgT>0.05))rMsgT('⏩ '+(m.inWater===2?(m.rescueWhy==='fall'?'Машину поднимают на дорогу':'Машину вытаскивают из воды'):m.svc===2?'Механик работает':'Ремонт')+' — ещё '+Math.ceil(t)+' с',0.5);
  return 4;}
function raceLoop(now){
  if(!R||R.done)return;
  const dt=clamp((now-R.lastT)/1000,0,0.05);R.lastT=now;
  if(R.loading){rRaf=requestAnimationFrame(raceLoop);return;}
  if(R.hold){renderRace(dt);rRaf=requestAnimationFrame(raceLoop);return;}
  const tPrev=R.t;
  const ff=raceWaitFF();   // 0.61: пока свою машину чинят или поднимают на дорогу, время идёт вчетверо быстрее — ждать незачем
  for(let k=0;k<(R.speed||1)*ff;k++){R.t+=dt;if(R.t>0){R.time+=dt;if(R.me)playerControl(R.me,dt);}raceTick(dt);if(!R||R.done)break;}
  if(R&&!R.done&&R.mode!=='sim')raceCue(tPrev,R.t);
  if(R&&!R.done){if(R.gl)replayRec(dt*(R.speed||1)*ff);renderRace(dt);auRaceTick();}
  if(R&&!R.done)rRaf=requestAnimationFrame(raceLoop);
}
// звуковые вехи старта: диктор «Внимание!», отсчёт, «Марш!», гудки и гул трибун
function raceCue(a,b){try{if(a<-4.9&&b>=-4.9)ambEvent('ready');if(a<-2.97&&b>=-2.97&&R.scn&&R.scn.st!=='lemans')ambEvent('countdown');if(a<0&&b>=0)ambEvent('start');}catch(_){errQuiet(_);}}
function raceOrder(){if(R.scn&&R.scn.timed)return R.cars.slice().sort((a,b)=>{if(a.dnf&&!b.dnf)return 1;if(b.dnf&&!a.dnf)return -1;return scnOrderKey(a)-scnOrderKey(b);});
  return R.cars.slice().sort((a,b)=>{const fa=a.fin!==null?a.fin:null,fb=b.fin!==null?b.fin:null;if(fa!==null&&fb!==null)return fa-fb;if(fa!==null)return -1;if(fb!==null)return 1;if(a.dnf&&!b.dnf)return 1;if(b.dnf&&!a.dnf)return -1;return b.prog-a.prog;});}
function finishRace(quit){
  const s=G;if(!R||R.done)return;R.done=true;cancelAnimationFrame(rRaf);if(R.mode!=='sim')auRaceStop();try{dxSndStop();}catch(_){errQuiet(_);}
  const T=R.trk;
  R.cars.forEach(o=>{if(o.fin!==null)o.dnf=null;});
  // незавершённые: игрок, покинувший гонку, сходит; остальных досчитываем — с шансом поломки на оставшейся дистанции
  R.cars.forEach(o=>{if(o.fin!==null||o.dnf)return;if(quit&&o.player){o.dnf='сошёл';return;}
    const left=Math.max(0,T.raceLen-o.prog)/Math.max(o.vtop*0.6*(0.86+0.175*(o.sk||0.8)),1),/* 0.80: досчёт — по мастерству пилота (0,8 — как раньше) */h=R.hz0*Math.pow((1-o.rel)/R.relRef,1.6)*1.1*0.6;
    if(Math.random()<1-Math.exp(-h*left))o.dnf=pick(['мотор','зажигание','подшипник','рессора','радиатор']);else o.fin=R.time+left;});
  const order=raceOrder(),rc=R.rc,res=order.map((c,i)=>({pos:i+1,cls:c.cls||'car',name:c.name,drv:c.drvName,you:!!c.you,player:!!c.player,label:c.label,fin:c.fin!==null&&R.scn?scnElapsed(c,c.fin):c.fin,dnf:c.dnf,md:c.you?c.md:null,drvId:c.drvId,tc:c.tc,num:c.num,prep:c.prep,punct:c.punctN||0,priv:c.priv?1:0,pmy:c.pmy||0,inj:c.inj||null,mInj:c.mInj||null,dmg:c.you?c.dmg||0:0,works:c.works||'',stops:c.you?(c.stopLog||[]).slice(0,6):[]}));
  // 0.33: совместная гонка — у автомобилей и мотоциклов свои зачёты: места считаются внутри класса
  {const pc={};res.forEach(r=>{pc[r.cls]=(pc[r.cls]||0)+1;r.pos=pc[r.cls];});}
  document.getElementById('raceScreen').hidden=true;if(R.gl)try{r3dDispose();}catch(_){errQuiet(_);}
  const mode=R.mode,info={len:T.raceLen,quit:!!quit},dxo=R.dx?dxOutcome():null,reco=R.rec?(()=>{const o=recRunOutcome(quit);if(o){const m=res.find(r=>r.player||r.you);if(m){o.inj=m.inj;o.mInj=m.mInj;}}return o;})():null;R=null;
  if(rc.dx){dxAfterRace(rc,dxo,quit);return;}
  if(rc.rec){recAfterRace(rc,reco,quit);return;}
  raceResults(rc,res,mode,info);
}
