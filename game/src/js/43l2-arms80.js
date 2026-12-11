/* ================= 0.80, блок 10 (ТЗ 8.13, 4.13): ОРУЖИЕ, ПРИЦЕЛ, ПРИБОРЫ И УПРАВЛЕНИЕ В БОЮ — ПО ЭПОХЕ =================
   Слово автора 8 декабря: «В боевых вылетах важно, чтобы вооружение и управление самолётом тоже менялись в соответствии со временем».
   Раздел 4 ТЗ: «Ракет „воздух — воздух“ нет: Фантом и F-15 в бою пушечные».
   Было: оружие — пулемёты, разные только скорострельностью и боезапасом; прицел, приборы и кнопки — одни и те же с 1914 по 1999 год.
   Стало — набор кабины по машине и году (arms80):
     • стволы — по вооружению машины: пулемёт, «Шпандау» парой, восемь «Браунингов», пушки 20 и 30 мм, шестиствольная пушка; калибр — сила попадания;
     • прицел — открытый (до массового коллиматора), коллиматорный, гироскопический, с радиодальномером, данные на стекле кабины;
     • ракеты «воздух — воздух»: тепловая с захватом только с хвоста (AIM-9B, 1956), радиолокационная (AIM-7, 1958), всеракурсная тепловая
       (AIM-9L, 1977), дальняя (AIM-54 «Феникс», 1974); попадает не каждая — вероятность по годам боевого применения (пачка 8);
     • тепловые ловушки, радар, предупреждение о ракете;
     • управление: у ранних — газ и ручка; с реактивными — форсаж отдельной кнопкой (если мотор с форсажем), тормозные щитки;
       у монопланов с тридцатых — закрылки; с пятидесятых — автопилот, держащий высоту.
   Источники (research/0.80/sky/tech/weapons.jsonl — адрес у каждой строки; claude/issledovanie-0.80-chatgpt-2.md, пачка 8):
     отсекатели Гарроса — апрель 1915 (Morane-Saulnier L); синхронизатор — июль 1915 (Fokker); коллиматорный прицел — 1918 (Oigee), массово —
     в 1930-е; гироскопический прицел — июль 1941 (Ferranti Mk I), массово 1942–1944; радиодальномер в прицеле — 1951 (F-86, A-1CM и APG-30);
     пушки 20 мм на истребителях — 1936 (MG FF); бортовой радар перехвата — июль 1940 (Beaufighter); ракета с тепловой головкой AIM-9B —
     1956, первый бой — 24 сентября 1958 года; AIM-7 — 1958; всеракурсная AIM-9L — 1977, в бою — Фолкленды 1982; AIM-54 на F-14 — 1974;
     данные на стекле кабины — 1958 (Buccaneer); форсаж — 1941 (опыт), на серийных истребителях — пятидесятые; катапульта — 13 января 1942 года (He 280).
     Вероятность попадания ракеты (пачка 8): «Раскаты грома» 1965–1968 — AIM-7 8 %, AIM-9B 15–16 %; 1972–1973 — AIM-7 10–11 %, AIM-9 11–19 %;
     Залив 1991 — AIM-7 34–51 %, AIM-9 55–67 %.
   Что — мерка игры (источника нет, записано в журнале блока на проверку): дальности и углы захвата, сколько ловушек и как они сбивают
   ракету, сила попадания по калибру, год, с которого у истребителя есть закрылки и автопилот. */
const ARM80_W={// стволы по вооружению: n — стволов, rate — очередей в секунду на ствол (в игре), ammo — патронов всего, dmg — сила попадания, nm — как называется
  w1:{n:1,rate:1.6,ammo:30,dmg:0.6,nm:'карабин'},w2:{n:1,rate:8,ammo:500,dmg:1,nm:'пулемёт стрелка'},w3:{n:1,rate:8,ammo:400,dmg:1,nm:'пулемёт «Льюис»'},
  w4:{n:1,rate:9,ammo:400,dmg:1,nm:'пулемёт через винт'},w5:{n:1,rate:10,ammo:500,dmg:1,nm:'синхронный пулемёт'},w6:{n:2,rate:10,ammo:1000,dmg:1,nm:'два синхронных пулемёта'},
  w7:{n:1,rate:10,ammo:500,dmg:1,nm:'синхронный пулемёт и стрелок'},w11:{n:4,rate:10,ammo:2400,dmg:1,nm:'восемь пулемётов'},w12:{n:2,rate:9,ammo:1100,dmg:1.8,nm:'пушки 20 мм и пулемёты'},
  w13:{n:2,rate:8,ammo:360,dmg:3.2,nm:'пушки 30 мм'},w16:{n:2,rate:10,ammo:400,dmg:2.2,nm:'пушки'},w17:{n:1,rate:25,ammo:640,dmg:2,nm:'шестиствольная пушка 20 мм',y0:1967,no:'без пушки (первые «Фантомы» — одни ракеты)'},
  w18:{n:1,rate:25,ammo:940,dmg:2,nm:'шестиствольная пушка 20 мм'},w19:{n:1,rate:25,ammo:675,dmg:2,nm:'шестиствольная пушка 20 мм'}};
// ракеты: k — вид, n — сколько, r — дальность захвата (м), cone — угол захвата от носа, tail — только с хвоста цели (угол от хвоста), y — с какого года
const ARM80_MSL={
  ir:{nm:'тепловая ракета (AIM-9B, Р-3С)',r:[900,4200],cone:0.35,tail:1.05,v:820,t:22,turn:0.42},
  rd:{nm:'ракета с радиолокационным наведением (AIM-7)',r:[1600,18000],cone:0.3,tail:0,v:900,t:40,turn:0.32,radar:1},
  ia:{nm:'всеракурсная тепловая ракета (AIM-9L)',r:[600,8000],cone:0.45,tail:0,v:880,t:30,turn:0.55},
  lr:{nm:'дальняя ракета (AIM-54 «Феникс»)',r:[3000,40000],cone:0.35,tail:0,v:1100,t:60,turn:0.25,radar:1}};
// вероятность попадания по годам боевого применения (пачка 8); между точками — по прямой
const ARM80_PK={ir:[[1958,0.15],[1968,0.15],[1972,0.15],[1982,0.5],[1991,0.6]],ia:[[1977,0.4],[1982,0.5],[1991,0.6]],rd:[[1958,0.08],[1968,0.08],[1972,0.1],[1991,0.4]],lr:[[1974,0.2],[1991,0.4]]};
function arm80Pk(k,y){const L=ARM80_PK[k]||ARM80_PK.ir;if(y<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(y<=L[i][0]){const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return L[L.length-1][1];}
// какие ракеты у вооружения машины; страны без радиолокационных ракет в войнах игры (Северный Вьетнам, КНДР, Китай, Египет) — только тепловые
const ARM80_MSLW={w16:[['ir',2]],w17:[['rd',4],['ir',4]],w18:[['rd',4],['ia',4]],w19:[['lr',4],['rd',2],['ia',2]]};
const ARM80_IRONLY=['vn','kp','cn','eg','sy','iq','ly','pk','ar','x'];
// набор кабины: стволы, ракеты, прицел, приборы, управление
function arms80(md,t,c){const P=airParts(md),a=P.a||{},e=P.e||{},f=P.f||{},jet=!!e.jet,y=t||1914;
  let W=ARM80_W[a.id]||{n:1,rate:10,ammo:500,dmg:1,nm:'пулемёт'};if(W.y0&&y<W.y0)W={n:0,rate:0,ammo:0,dmg:0,nm:W.no};let msl=[];const ironly=ARM80_IRONLY.includes(c);
  for(const [k,n] of ARM80_MSLW[a.id]||[]){let kk=k;if(ARM80_IRONLY.includes(c)&&(k==='rd'||k==='lr'))continue;if(kk==='ir'&&y>=1977&&a.id!=='w16')kk='ia';const nn=ironly?Math.min(n,2):n;msl.push({k:kk,n:nn,left:nn});}
  const radar=!!msl.find(m=>ARM80_MSL[m.k].radar)||(jet&&y>=1951&&f.id!=='fjl'&&f.id!=='fwb'&&['fight'].includes(md.role)&&y>=1958);
  const sight=y<1935?'open':y<1943?'reflector':jet&&y>=1951?(y>=1972&&(msl.length||radar)?'hud':'radar'):'gyro';
  return {gun:W,msl,radar,sight,hud:sight==='hud',rwr:y>=1965&&jet&&!!msl.length,flares:y>=1972&&jet&&!!msl.length?24:0,ab:jet&&!!e.ab,abrk:jet,flaps:!jet&&y>=1935&&['fa','ff','fh'].includes(f.id)||jet,altHold:y>=1950&&!['fc','fp','fm','fb','fs','ft','fx','fw','fk','fr'].includes(f.id),eject:jet&&y>=1949,sync:a.id==='w4'||a.id==='w5'||a.id==='w6'||a.id==='w7'};}
const ARM80_SIGHT={open:'открытый прицел',reflector:'коллиматорный прицел',gyro:'гироскопический прицел',radar:'прицел с радиодальномером',hud:'данные на стекле кабины'};
// строка в кабине и на листе вылета: чем воюет машина
function arms80Line(K){const L=[K.gun.nm,ARM80_SIGHT[K.sight]];K.msl.forEach(m=>L.push(m.n+' × '+ARM80_MSL[m.k].nm));if(K.radar)L.push('радар');if(K.flares)L.push('тепловые ловушки');if(K.ab)L.push('форсаж');if(K.altHold)L.push('автопилот высоты');if(K.eject)L.push('катапульта');return L.join(' · ');}
// стволы: калибр и скорострельность по вооружению; прицел и ракеты — в набор боя
{const f0=frGunOf;frGunOf=function(md,skill){const g=f0(md,skill),K=arms80(md,typeof tNow==='function'&&typeof G!=='undefined'&&G?tNow(G):1914,md._c80);
  if(g.fwd&&!K.gun.n){g.fwd=false;g.ammo=0;}else if(g.fwd){g.n=K.gun.n;g.rate=K.gun.rate;g.ammo=K.gun.ammo;g.dmg=K.gun.dmg;}g.k80=K;g.msl=K.msl.map(m=>({...m}));g.flares=K.flares;g.mcd=0;return g;};}

/* ---------- ракеты в полёте ---------- */
function msl80Lock(a,t,k){const S=ARM80_MSL[k],d=[t.p[0]-a.p[0],t.p[1]-a.p[1],t.p[2]-a.p[2]],R=Math.hypot(d[0],d[1],d[2]);if(R<S.r[0]||R>S.r[1])return 0;
  const cosN=(d[0]*a.fw[0]+d[1]*a.fw[1]+d[2]*a.fw[2])/R;if(cosN<Math.cos(S.cone))return 0;
  if(S.tail){const c2=-(d[0]*t.fw[0]+d[1]*t.fw[1]+d[2]*t.fw[2])/R;if(c2>-Math.cos(S.tail)){}const toUs=[-d[0]/R,-d[1]/R,-d[2]/R],back=[-t.fw[0],-t.fw[1],-t.fw[2]];if(toUs[0]*back[0]+toUs[1]*back[1]+toUs[2]*back[2]<Math.cos(S.tail))return 0;}
  return R;}
function msl80Best(a,foes,k){let best=null,br=1e9;for(const t of foes){if(t.crash||t.down||t.side===a.side)continue;const r=msl80Lock(a,t,k);if(r&&r<br){br=r;best=t;}}return best;}
function msl80Fire(a,M,tgt,m,y){const S=ARM80_MSL[m.k],L=FL.msl||(FL.msl=[]);m.left--;const pk=arm80Pk(m.k,y);
  L.push({p:[a.p[0]+a.fw[0]*4,a.p[1]-1,a.p[2]+a.fw[2]*4],v:[a.v[0]+a.fw[0]*60,a.v[1]+a.fw[1]*60,a.v[2]+a.fw[2]*60],tgt,k:m.k,t:0,side:a.side,good:Math.random()<pk,err:[(Math.random()-0.5)*0.4,(Math.random()-0.5)*0.4],ir:m.k==='ir'||m.k==='ia'});
  if(a===FL.me){flToast('Ракета пошла!','');M.msl80n=(M.msl80n||0)+1;}else if(tgt===FL.me){M.warn80=FL.t;frSnd('aa',0.4);}}
function msl80Tick(dt,M){const L=FL.msl;if(!L||!L.length)return;
  for(let i=L.length-1;i>=0;i--){const q=L[i],S=ARM80_MSL[q.k];q.t+=dt;const tg=q.tgt;
    if(q.t>S.t||!tg||tg.crash){L.splice(i,1);continue;}
    // ловушка: тепловая ракета на ловушку уходит с вероятностью 0,5 (мерка игры)
    if(q.ir&&tg.flare80&&FL.t-tg.flare80<1.2&&!q.decoy){q.decoy=Math.random()<0.5?1:-1;if(q.decoy>0){q.good=false;if(tg===FL.me)flToast('Ракета ушла на ловушку!','good');}}
    const sp=Math.min(S.v,Math.hypot(q.v[0],q.v[1],q.v[2])+dt*250),aim=[tg.p[0]-q.p[0],tg.p[1]-q.p[1],tg.p[2]-q.p[2]],R=Math.hypot(aim[0],aim[1],aim[2]);
    // наведение с упреждением; не попавшая — уходит с ошибкой
    const tl=R/Math.max(200,sp),want=v3n([aim[0]+tg.v[0]*tl+(q.good?0:q.err[0]*R),aim[1]+tg.v[1]*tl+(q.good?0:q.err[1]*R),aim[2]+tg.v[2]*tl]),cur=v3n(q.v);
    const k=Math.min(1,S.turn*dt*6),nd=v3n([cur[0]+(want[0]-cur[0])*k,cur[1]+(want[1]-cur[1])*k,cur[2]+(want[2]-cur[2])*k]);q.v=[nd[0]*sp,nd[1]*sp,nd[2]*sp];
    q.p=[q.p[0]+q.v[0]*dt,q.p[1]+q.v[1]*dt,q.p[2]+q.v[2]*dt];
    fwPart(q.p[0],q.p[1],q.p[2],0,0.3,0,1.2,3.5,2.2,[200,198,192],0.4);fwPart(q.p[0],q.p[1],q.p[2],0,0,0,0.5,0,0.06,[255,220,160],-2);
    if(R<14&&q.good){L.splice(i,1);for(let j=0;j<10;j++)fwPart(q.p[0],q.p[1],q.p[2],(Math.random()-0.5)*6,(Math.random()-0.5)*6,(Math.random()-0.5)*6,2,8,1.5,j<4?[255,170,60]:[60,56,50],j<4?-1.5:0.4);
      frHit(tg,'eng',8,M);frHit(tg,'wing',6,M);if(tg!==FL.me&&!tg.down){tg.down=1;if(M.onDown)M.onDown(tg);}frSnd('boom',tg===FL.me?1:0.5);if(tg===FL.me)flToast('Ракета попала!','bad');continue;}
    if(q.p[1]<Math.max(0,fwHgt(FW.S,q.p[0],q.p[2]))){L.splice(i,1);}}}
// бой с ракетами: игрок — кнопкой «Ракета», противник — сам, когда есть захват; ловушки — кнопкой
function arms80Tick(dt,M){const me=FL.me;if(!me||!me.gun)return;const y=tNow(G),K=me.gun.k80;
  // игрок
  if(FLY.keys&&FLY.keys.KeyM)FLY.msl80=FLY.mslK80=true;else if(FLY.mslK80){FLY.msl80=FLY.mslK80=false;}if(FLY.keys&&FLY.keys.KeyF)FLY.flr80=true;
  if(FLY.msl80&&!FLY.msl80Held&&me.gun.msl&&!me.crash){FLY.msl80Held=1;const m=me.gun.msl.find(x=>x.left>0&&(!ARM80_MSL[x.k].radar||me.gun.k80.radar));
    if(!m)flToast('Ракет нет','');else{const t=msl80Best(me,M.foes||[],m.k);if(t)msl80Fire(me,M,t,m,y);else flToast(ARM80_MSL[m.k].tail?'Нет захвата: зайдите в хвост, '+fmtN(ARM80_MSL[m.k].r[0])+'–'+fmtN(ARM80_MSL[m.k].r[1])+' м':'Нет захвата: цель — перед носом, '+fmtN(ARM80_MSL[m.k].r[0])+'–'+fmtN(ARM80_MSL[m.k].r[1])+' м','');}}
  if(!FLY.msl80)FLY.msl80Held=0;
  if(FLY.flr80&&!FLY.flr80Held&&me.gun.flares>0){FLY.flr80Held=1;me.gun.flares--;me.flare80=FL.t;for(let j=0;j<6;j++)fwPart(me.p[0],me.p[1]-2,me.p[2],(Math.random()-0.5)*20,-8-Math.random()*6,(Math.random()-0.5)*20,1.2,0,2.2,[255,230,170],-2.5);}
  if(!FLY.flr80)FLY.flr80Held=0;
  // противник: ракету — когда есть захват; не чаще раза в 12 с; на «Юном магнате» реже
  for(const f of M.foes||[]){const g=f.gun;if(!g||!g.msl||!g.msl.length||f.crash||f.down)continue;g.mcd=(g.mcd||0)-dt;if(g.mcd>0)continue;
    const m=g.msl.find(x=>x.left>0);if(!m)continue;const r=msl80Lock(f,me,m.k);if(r){msl80Fire(f,M,me,m,y);g.mcd=12+Math.random()*8;f.flare80=0;}}
  // противник отстреливает ловушки, если на него идёт ракета (с семидесятых)
  for(const q of FL.msl||[])if(q.side===0&&q.tgt&&q.tgt.gun&&q.tgt.gun.flares>0&&q.ir&&q.t>0.5&&!q.tgt.flare80){q.tgt.flare80=FL.t;q.tgt.gun.flares--;}
  msl80Tick(dt,M);
  // форсаж, щитки, закрылки, автопилот высоты — у машин, где они есть
  const c=me.ctl;if(K){if(K.ab&&!FLY.ab80)c.thr=Math.min(c.thr,0.97);else if(K.ab&&FLY.ab80)c.thr=1;
    me.cdX=K.abrk&&FLY.abk80?0.06:0;me.flapK=K.flaps&&FLY.flap80?0.3:0;if(me.flapK)me.cdX+=0.02;
    if(K.altHold&&FLY.alt80&&!me.gnd&&Math.abs(FLY.st.y||0)<0.05&&Math.abs(FLY.ky||0)<0.05){if(FLY.alt80H==null)FLY.alt80H=me.p[1];const err=FLY.alt80H-me.p[1],want=clamp(err*0.12,-12,12);c.sy=clamp((want-me.v[1])*0.04,-0.45,0.45);}else if(!FLY.alt80)FLY.alt80H=null;}}
// предупреждение и захват — строкой в задании
function arms80Goal(M){const me=FL.me;if(!me||!me.gun||!me.gun.k80)return '';const K=me.gun.k80,L=[];
  const m=me.gun.msl&&me.gun.msl.find(x=>x.left>0);if(m){const t=msl80Best(me,M.foes||[],m.k);L.push(`ракеты ${me.gun.msl.reduce((a,x)=>a+x.left,0)}${t?' · <b class="lock80">ЗАХВАТ</b>':''}`);}
  if(K.flares)L.push('ловушки '+me.gun.flares);if(M.warn80&&FL.t-M.warn80<4)L.push('<b class="warn80">'+(K.rwr?'РАКЕТА! ':'')+'ловушки, вираж!</b>');
  return L.length?' · '+L.join(' · '):'';}
// подключение к боевому вылету (43j-dogfight.js): набор кабины у своих и у противника, ракеты и управление — каждый шаг, строка в задании
{const f0=frMission;frMission=function(cfg,M){const r=f0(cfg,M);try{arms80Hook(cfg,M);}catch(e){errQuiet(e);}return r;};}
function arms80Hook(cfg,M){const t=tNow(G);cfg.md._c80=G.country;(M.foes||[]).forEach(f=>{f.md._c80=f.c;f.gun=frGunOf(f.md,f.ai?f.ai.sk:0.6);});
  FLY.ab80=false;FLY.abk80=false;FLY.flap80=false;FLY.alt80=false;FLY.alt80H=null;FL.msl=[];M.k80=arms80(cfg.md,t,G.country);
  const ai0=M.ai;M.ai=(dt)=>{ai0(dt);try{arms80Tick(dt,M);}catch(e){errQuiet(e);}};
  const g0=M.goal;M.goal=()=>{const h=g0();return h.replace(/<\/span>$/,arms80Goal(M)+'</span>');};}
// кнопки кабины по набору машины; приборы — по эпохе: у ранних нет курса и перегрузки, у поздних — радар и «на стекле»
function arms80Hud($,M,me){const K=M&&M.k80,g=me&&me.gun,on=!!(K&&M.guns&&!me.crash);
  const msl=on&&g&&g.msl&&g.msl.some(x=>x.left>0),fl=on&&g&&g.flares>0;$('fMsl').hidden=!msl;$('fFlr').hidden=!fl;
  const tg=$('fTog80');if(!tg)return;const show=(id,v)=>{const b=$(id);if(b){b.hidden=!v;b.classList.toggle('on',!!FLY[{fAB80:'ab80',fAbk80:'abk80',fFlap80:'flap80',fAlt80:'alt80'}[id]]);}};
  const k=K&&!me.crash;show('fAB80',k&&K.ab);show('fAbk80',k&&K.abrk);show('fFlap80',k&&K.flaps);show('fAlt80',k&&K.altHold);tg.hidden=!(k&&(K.ab||K.abrk||K.flaps||K.altHold));
  const ins=$('fIns');if(ins&&K&&me){ins.dataset.era80=K.sight;let x='';
    if(K.radar){let r=1e9;(M.foes||[]).forEach(f=>{if(!f.crash&&!f.down){const d=Math.hypot(f.p[0]-me.p[0],f.p[1]-me.p[1],f.p[2]-me.p[2]);if(d<r)r=d;}});x+=`<div>РАДАР<b>${r<1e8?(r/1000).toFixed(1).replace('.',','):'—'}</b><small>км до цели</small></div>`;}
    if(K.sight==='hud'||K.ab){const a=340*Math.sqrt(Math.max(0.6,1-me.p[1]/44300));x+=`<div>МАХ<b>${(me.V/a).toFixed(2).replace('.',',')}</b><small>${K.ab?(FLY.ab80?'форсаж':'без форсажа'):''}</small></div>`;}
    if(x)ins.insertAdjacentHTML?ins.insertAdjacentHTML('beforeend',x):0;}}
// стиль кнопок (без правки общего style.css)
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){try{const st=document.createElement('style');st.textContent=`
.f-msl80,.f-flr80{position:absolute;z-index:6;left:calc(80px + env(safe-area-inset-left,0px));bottom:calc(245px + env(safe-area-inset-bottom,0px));width:72px;height:72px;border-radius:50%;border:2px solid #e06a3a;background:rgba(80,30,16,.6);color:#ffd8c0;font-weight:800;font-size:11px;touch-action:none}
.f-flr80{left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(245px + env(safe-area-inset-bottom,0px));width:62px;height:62px;border-color:#f3c86a;background:rgba(60,48,20,.6);color:#f3d38a;font-size:10px}
.f-msl80.down,.f-flr80.down{filter:brightness(1.6)}.f-msl80[hidden],.f-flr80[hidden],.f-tog80[hidden],.f-tog80 button[hidden]{display:none}
.f-tog80{position:absolute;z-index:6;right:calc(8px + env(safe-area-inset-right,0px));top:calc(96px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;gap:4px}
.f-tog80 button{font-size:11px;padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(5,12,22,.55);color:#dfe6ee}
.f-tog80 button.on{background:#d9b25a;color:#1a1408;border-color:#d9b25a}
.lock80{color:#7dff8a}.warn80{color:#ff6a5a;animation:fInsBlink .5s steps(2) infinite}
#fIns[data-era80="hud"]{background:rgba(0,30,10,.35);color:#8dff9a;font-family:monospace}#fIns[data-era80="hud"] b{color:#a8ffb0}
#fIns[data-era80="open"]{background:rgba(40,30,16,.6);color:#d8c8a0}`;document.head.appendChild(st);}catch(_){errQuiet(_);}}
