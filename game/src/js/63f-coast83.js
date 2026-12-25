/* ================= 0.83: НАКАТОМ К ФИНИШУ И ОДНО ПРАВИЛО ПОСЛЕ УДАРА (ТЗ 83.43, 83.19, 83.1 п. 4) =================
   Было: «сход» ставился в миг поломки — машина пересекала линию на 160 км/ч, а финиш не засчитан; на ходу сама тормозила. После любого
   удара — вынужденная стоянка, хотя машина может ехать; стоянка ничего не чинила.
   Стало: • сход — когда машина встала. Пока катится: тяги нет, руль и тормоз у водителя; пересекла линию — финишировала. Для всех машин.
   • Игра знает, хватит ли хода: «катитесь, до финиша 180 м» или «остановитесь у обочины».
   • Не докатился до ста метров — до 1965 года (кроме «Инди»: там с 1912 года — только своим ходом) машину можно толкать: держите «Газ».
     Брэбем в Себринге 1959 года толкал 400 ярдов и стал чемпионом; Де Пальма в 1912-м дотолкал «Мерседес», но круги не засчитали.
   • После удара машина, которая может ехать, едет сразу: медленнее, её уводит; ремонт — в боксах или по кнопке 🔧. Стоянка чинит. */
const COAST83={push:100,pushY:1965,pushV:1.4};
// сколько метров машина прокатится без тяги: сопротивление дороги, воздуха, мотора и уклон впереди
function coastM83(c){const T=R.trk,m=c.m||900,ds=8;let v2=c.vx*c.vx,s=0,i=c.idx;const crr=(c.crr0||c.crr||0.015)*1.15+(c.limp?0.004:0);
  for(let k=0;k<400&&v2>1;k++){const j=T.closed?i%T.n:Math.min(T.n-1,i),j2=T.closed?(j+Math.max(1,Math.round(ds/T.step)))%T.n:Math.min(T.n-1,j+Math.max(1,Math.round(ds/T.step))),g=(T.pts[j2][1]-T.pts[j][1])/ds;v2-=2*ds*((c.kd||0.4)*v2/m+crr*GRAV+GRAV*g+0.12);s+=ds;i=j2;}return s;}
function toLine83(c){return Math.max(0,R.trk.raceLen-c.prog);}
function last83(c){const d=toLine83(c);return c.vx>3&&(d<800||coastM83(c)>d);}
function pushOk83(rc){return !!rc&&rc.id!=='indy'&&rc.y<=COAST83.pushY;}
// тяги больше нет: катимся
function coast83(c,what){if(c.dnf||c.fin!==null||c.cst83)return;c.cst83={why:what,t:0,still:0,push:0};c.stopT=0;c.thr=0;c.cstN83=1;const d=toLine83(c),ok=c.vx>1&&coastM83(c)>d*1.04;
  if(!c.you)return;const m=d>=1000?(d/1000).toFixed(1).replace('.',',')+' км':Math.max(10,Math.round(d/10)*10)+' м';
  rMsgT(c.player&&R.mode==='drive'?(ok?`${what.toUpperCase()}: МОТОР ЗАГЛОХ — КАТИТЕСЬ, ДО ФИНИША ${m}`:`${what.toUpperCase()}: МОТОР ЗАГЛОХ — ОСТАНОВИТЕСЬ У ОБОЧИНЫ`):`${c.drvName||c.label}: ${what}, мотор заглох${ok?' — катится к финишу':''}`,3);}
function coastEnd83(c){const K=c.cst83;c.cst83=null;c.dnf=K.why;c.thr=0;if(c.you)rMsgT(`${c.drvName||c.label}: СХОД — ${K.why}`,2.5);}
function coastTick83(c,T,dt){const K=c.cst83;if(!K)return;if(c.fin!==null){c.cst83=null;c.rolled83=K.push?'push':'roll';return;}if(c.dnf){c.cst83=null;return;}
  K.t+=dt;c.thr=0;const d=toLine83(c),pl=c.player&&R.mode==='drive';if(!pl&&c.lat!==undefined&&coastM83(c)>d*0.9)c.brk=Math.min(c.brk||0,0.12);
  if(c.vx>0.7){K.still=0;return;}
  const can=d<COAST83.push&&pushOk83(R.rc)&&latOut(c,T)<4;
  if(can&&(pl?rKeys.gas:d<60)){if(!K.push){K.push=1;if(c.you)rMsgT('ВЫСКОЧИЛИ И ТОЛКАЕМ!',1.4);}K.still=0;c.vx=Math.max(c.vx,COAST83.pushV);c.brk=0;c.push83=1;if(pl)rMsg(`ТОЛКАЕМ: ДО ФИНИША ${Math.ceil(d)} м`,0.3);return;}
  K.still+=dt;if(pl&&can&&!K.said){K.said=1;rMsg('ДО ФИНИША '+Math.ceil(d)+' м — ДЕРЖИТЕ «ГАЗ»: ТОЛКАЕМ',4);}
  if(K.still>(can&&pl?7:1.2))coastEnd83(c);}
{const f0=aiControl;aiControl=function(c){const r=f0.apply(this,arguments);if(c.cst83){c.thr=0;c.wantPit=false;}return r;};}
{const f0=playerControl;playerControl=function(c){const r=f0.apply(this,arguments);if(c&&c.cst83)c.thr=0;return r;};}
{const f0=carStep;carStep=function(c,trk,dt){if(c.cst83)c.thr=0;const r=f0.apply(this,arguments);
  // помятую машину уводит в сторону — тем сильнее, чем сильнее побита
  if(c.player&&c.dmg>45&&c.vx>8&&!c.pitRail){if(!c.bent83)c.bent83=Math.random()<0.5?-1:1;c.r+=c.bent83*(c.dmg-45)*0.0011*Math.min(1,c.vx/25)*dt*8;}return r;};}
{const f0=raceTick;raceTick=function(dt){const r=f0.apply(this,arguments);if(R&&!R.done&&R.trk)for(const c of R.cars)if(c.cst83)try{coastTick83(c,R.trk,dt);}catch(e){errQuiet(e);c.cst83=null;}
  // ремонт на обочине — за кромкой, а не на гоночной линии
  const c=R&&!R.done&&R.me;if(c&&R.mode==='drive'&&c.stopT>0&&Math.abs(c.vx)<1.5&&!c.pitRail&&c.inWater!==2){const T=R.trk,W=T.W/2,al=Math.abs(c.lat||0),b=T.bar&&T.bar[c.idx],sg=(c.lat||0)<0?-1:1,lim=b&&(sg>0?b.L:b.R),to=Math.min(W+1.4,lim?lim-1.5:1e9);if(al<to-0.1){const n=T.N[c.idx],k=Math.min(1.6*dt,to-al)*sg;c.x+=n[0]*k;c.z+=n[1]*k;}}return r;};}
// ---------- после удара ----------
// true — машина едет дальше без вынужденной стоянки
function drive83(c,tier,soft,what,kind){if(!c.player||R.mode!=='drive')return false;const go=tier===2||tier===3&&c.dmg<80&&!/^(tree|rock|house|stand|fall|train)$/.test(kind||'');/* в дерево или дом на полном ходу — чиниться всё-таки придётся */c.fix83=tier>=4?45:35;if(!go)return false;
  if(tier===3)c.limp=c.limp||Math.random()<0.5;const T=R.trk,last=toLine83(c)<2500&&(!T.closed||c.lap>=T.cfg.laps-1),w=(tier===3?'СИЛЬНЫЙ ':'')+what.toUpperCase();
  rMsgT(soft?`${w}! ВЫБИРАЕМСЯ`:last?`${w}! ДО ФИНИША ${(toLine83(c)/1000).toFixed(1).replace('.',',')} КМ — МОЖНО ДОТЯНУТЬ`:`${w}! ЕДЕМ — РЕМОНТ ${T.pit?'В БОКСАХ':'ПО КНОПКЕ 🔧'}`,2.6);return true;}
// финишировал накатом — в журнал фирмы и в газету итогов
{const f0=finishRace;finishRace=function(q){let t='';try{const c=!q&&R&&R.me;if(c&&c.fin!==null&&c.rolled83&&R.mode==='drive')t=c.rolled83==='push'?`Последние метры: ${c.drvName||'пилот'} дотолкал машину до финиша.`:`${c.drvName||'Пилот'} докатился до финиша с заглохшим мотором.`;}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);if(t)try{addLog(t,'good');toast(t);}catch(e){errQuiet(e);}return r;};}
