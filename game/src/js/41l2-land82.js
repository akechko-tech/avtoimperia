/* ================= 0.82 · авиация: ПОСАДКА НА ПОЛОСУ, СКОРОСТЬ СВАЛИВАНИЯ, ТЯЖЁЛЫЕ МАШИНЫ (82.20, 82.24) =================
   Слово автора 17 декабря: «Сел не на ВПП; пусть автопилот старается садиться верно», «Посадка крайне сложная на бомбардировщике».
   Было: автопилот посадки (flAutoLand, 0.38–0.61) шёл с любой стороны к кругу посреди поля — так садились в 1910-х; полосы он не знал.
   Тяжёлая машина на чистом крыле кружила на 340 км/ч, а «Мала скорость» и «СРЫВ!» считались от скорости срыва без закрылков.
   Стало:
     • flAutoLand82 — заход по схеме: параллельно полосе против посадочного курса → разворот на прямую → глиссада 3° (у тихоходов 4°) → выравнивание →
       касание в первой трети → пробег по оси с тормозами. Торец — против ветра и там, где подход чище; неустойчивый заход — второй круг;
     • закрылки выпускаются на заходе полностью: прибавка подъёмной силы — по эпохе (FLAP82), убираются на земле и при уходе;
     • скорость сваливания сейчас (flVs82) — по весу, закрылкам, высоте и крену; от неё — предупреждение «Мала скорость» за 12 %;
     • тяжёлая машина (flHeavy82): лётчик не тянет ручку за срыв, крен больше 35° — предупреждение, а не падение. */
/* прибавка подъёмной силы полностью выпущенных закрылков (доля от чистого крыла) — оценка по наибольшему Cy: щитки 1930-х — +0,35 (B-29: около 2,2–2,4);
   щелевые закрылки 1945–1959 годов — +0,45 (Boeing 707 — около 2,2–2,5); с предкрылками и трёхщелевыми с 1960 года у тяжёлых — +0,6 (Boeing 727, 747 — 2,5–2,8) */
function flapLand82(ac){if(!ac.flapAuto||ac.heli)return 0;const y=ac.y;return y<1945?0.35:y<1960?0.45:flHeavy82(ac.md,ac.st)?0.6:0.45;}
// тяжёлая машина: бомбардировщик, лайнер, транспортный от 4,5 т и любая не истребитель от 15 т
function flHeavy82(md,st){if(!md||!st||st.A&&st.A.P&&st.A.P.f.heli)return false;const W=st.W||0;return W>=4500&&['bomb','pax','mail','cargo'].includes(md.role)||W>=15000&&!['fight','race','sport','train'].includes(md.role);}
// скорость сваливания (истинная, м/с): по весу сейчас, закрылкам, плотности воздуха и крену (load — перегрузка виража; undefined — по крену)
function flVs82(ac,flp,load){if(ac.heli)return 0;const h=Math.max(0,ac.p[1]),agl=h-Math.max(0,flW().H(ac.p[0],ac.p[2])),f=flp===undefined?flFlap80(ac,ac.V,agl):flp,n=load===undefined?(ac.gnd?1:1/Math.max(0.26,Math.cos(flBank(ac)))):load;
  return ac.Vs*Math.sqrt(ac.m/ac.A.W/(1+f)*n/airSig(h));}
// полоса под посадку: своя запись аэродрома {x, z, hw, hl} у точки at (или null — поле, вода, авианосец)
function rwAt82(at){const R=typeof FW!=='undefined'&&FW&&FW.rw80;if(!R)return null;for(const r of R)if(Math.hypot(r.x-at[0],r.z-at[1])<60)return {x:r.x,z:r.z,hw:r.hw,hl:r.hl,y:at[2]!==undefined?at[2]:Math.max(0,flW().H(r.x,r.z))};return null;}
// координаты полосы: st — вдоль посадочного курса от торца (0 — порог), xt — вбок (вправо +), dir = +1 (курс 0°) или −1 (180°)
function rwPos82(R,p,dir){return {st:(p[2]-R.z)*dir+R.hl,xt:(p[0]-R.x)*dir};}
// торец: против ветра; где подход закрыт склоном — другой; без ветра — тот, к которому ближе
function rwDir82(R,p){const W=flW(),w=FL.wx?FL.wx.w0:FL.wind||[0,0,0];const sc=dir=>{let q=-w[2]*dir;for(let d=200;d<=3000;d+=200){const h=W.H(R.x,R.z-dir*(R.hl+d))+30-(R.y+d*0.052);if(h>0)q-=Math.min(6,h*0.15);}if(p)q+=(p[2]-R.z)*dir<0?0.6:0;return q;};return sc(1)>=sc(-1)?1:-1;}
// глиссада: 3° (4° у тихоходов); перед торцом холм — круче, но не больше 5°
function rwGlide82(R,dir,g0){const W=flW();let g=g0;for(let d=150;d<=3000;d+=150){const h=Math.max(0,W.H(R.x,R.z-dir*(R.hl+d)))+18-R.y;if(h>0)g=Math.max(g,h/(d+60));}return Math.min(g,Math.max(g0,0.087));}
// точка, куда идёт глиссада: выравнивание съедает около полутора секунд полёта
function rwAim82(RL,vA){return clamp(RL*0.1,30,300)-vA*1.1;}
// длина посадки от порога до остановки: заход 1,3 скорости сваливания, выравнивание, торможение
function ldDist82(md,y){const ac=flCraft(md,y,{rnd:()=>0.5});if(ac.sea||ac.heli)return 0;const v=ac.Vs*1.3/Math.sqrt(1+flapLand82(ac));return Math.round((v*4+v*v*0.94/(2*(ac.brakes?2.7:1.1)))/10)*10;}
/* заход по схеме. R — полоса; o.pass — не садиться, а пройти над полосой на этой высоте (м). Состояние — в L; L.st: 'down' → 'base' → 'final' → 'flare' → 'roll' → 'done', 'go' — второй круг */
function flPat82(ac,R,L,dt,o){o=o||{};const c=ac.ctl,g0=R.y+flHcg(ac,ac.gr.gp>0.05?ac.gr.gp*0.6:0.05),heavy=flHeavy82(ac.md,ac.st),W=flW();
  if(!L.dir){L.gs=0;L.dir=o.dir||rwDir82(R,ac.p);L.st='down';L.t=0;L.it=0.4;}
  const dir=L.dir,q=rwPos82(R,ac.p,dir),h=ac.p[1]-g0,hr=dir>0?0:Math.PI,ws=FL.wx?FL.wx.ws:0,k0=Math.sqrt(ac.m/ac.A.W/airSig(Math.max(0,ac.p[1]))),vmx=ac.st.v/3.6;L.t+=dt;
  const fl=flapLand82(ac),vA=Math.min(ac.Vs*k0*1.3/Math.sqrt(1+fl)+Math.min(4,ws*0.35),Math.max(vmx*0.88,ac.Vs*1.08)),vP=Math.min(ac.Vs*k0*(ac.flapAuto?1.38:1.45)*(o.pass?1.06:1),vmx*0.92),
    phi=heavy?0.44:0.55,Rt=vP*vP/(FLG*Math.tan(phi)),gs=L.gs||(L.gs=rwGlide82(R,dir,vA>38?0.0524:0.07)),Df=clamp(vA*38,700,4200),hP=Math.max(o.pass||0,Math.min(Df*gs,170),heavy?110:55);
  const trk=Math.hypot(ac.v[0],ac.v[2])>3?Math.atan2(ac.v[0],ac.v[2]):flHdg(ac),fly=(track,alt,spd,x)=>{const e=angWrap(track-trk);flAuto(ac,Object.assign({hdg:flHdg(ac)+e,alt,bank:phi,vmin:Math.min(spd*0.93,flVs82(ac,undefined,1)*1.14)/ac.Vs,floor:Math.min(45,hP*0.6),dive:clamp(0.16-(ac.V/spd-1.1)*0.4,0.035,0.16)},x||{}));
    // газ: держит скорость сам (с накоплением) — 0,55 «по умолчанию» реактивному много, а слабому мотору мало
    const acc=(ac.V-(L.v0===undefined?ac.V:L.v0))/Math.max(1e-3,dt);L.v0=ac.V;L.ac=(L.ac||0)+(acc-(L.ac||0))*Math.min(1,dt*2);const ev=spd-ac.V,low=clamp((alt-ac.p[1])*0.012,-0.1,0.35);
    L.it=clamp(L.it+(ev*0.02-L.ac*0.03)*dt*3,0,1);c.thr=clamp(L.it+ev*0.09-L.ac*0.12+low,0,1);const br=ac.y>=1935&&(heavy||ac.P.e.jet)&&ac.V>spd*1.1;L.br=clamp((L.br||0)+(br?dt:-dt),0,1);},
    flap=(v)=>{ac.flapL82=clamp((ac.flapL82||0)+clamp(v-(ac.flapL82||0),-dt*0.12,dt*0.08),0,1);};
  const cd=()=>{ac.cdL82=(L.br||0)*0.045+Math.max(0,(ac.flapL82||0)-0.25)*0.12;};
  // к оси: прямой угол вдали, плавное касание оси вблизи — без перелёта (дуга радиусом 1,4 радиуса виража)
  const toAxis=()=>{const a=Math.abs(q.xt),far=Math.acos(clamp(1-a/(1.5*Rt),0,1)),near=a/(vA*4.5);return hr-Math.sign(q.xt)*Math.min(far,near);};
  if(ac.gnd){flap(0);ac.flapL82=Math.max(0,(ac.flapL82||0)-dt*0.8);ac.cdL82=ac.flapAuto?0.06:0;c.aCmd=null;c.thr=0;c.lvl=false;c.hold=0;c.rd=0;c.sy=ac.gr.gp>0.05&&(ac.Vg||0)>6?0.6:0;c.brk=ac.brakes&&(ac.Vg||0)>3?1:0;
    const e=angWrap(hr-clamp(q.xt/70,-0.14,0.14)-flHdg(ac));c.sx=(ac.Vg||0)>2?clamp(e*3,-1,1):0;L.st=(ac.Vg||0)<2.5?'done':'roll';if(L.st==='done')ac.cdL82=0;return L.st;}
  c.rd=0;
  if(L.st==='go'){flap(0.25);fly(hr,g0+hP+20,vP,{thr:1,bank:0.2,floor:30});c.thr=1;cd();if(h>hP*0.7&&ac.V>vP*0.95||L.t>40){L.st='down';L.t=0;}return L.st;}
  if(L.st==='down'){flap(0.25);
    if(!L.sd)L.sd=Math.abs(q.xt)>30?Math.sign(q.xt):(L.t<0.1&&trk!==undefined?(angWrap(trk-hr)>=0?1:-1):1);
    const Lo=Math.max(2.3*Rt,450),ready=ac.V<vP*1.3&&h<hP+90;
    // уже на прямой и далеко (подошли с подходящей стороны) — сразу к оси
    if(q.st<-(Df+Rt*0.3)&&Math.abs(q.xt)<Lo*3&&(ready||q.st<-(Df+7000))){L.st='base';L.t=0;}
    else{const e=q.xt-L.sd*Lo;fly(hr+Math.PI+Math.sign(e)*Math.min(1.25,Math.abs(e)/Rt),g0+hP,vP);cd();return L.st;}}
  if(L.st==='base'){flap(o.pass?0.25:Math.min(fl,0.25+fl*0.4));const tr=toAxis(),late=q.st>-Df*0.5;fly(tr,g0+hP,o.pass?vP:vP*0.4+vA*0.6);cd();
    if(Math.abs(q.xt)<Rt*0.35&&Math.abs(angWrap(trk-hr))<0.5&&!late){L.st='final';L.t=0;}else if(late){L.st='down';L.sd=Math.sign(q.xt)||1;L.t=0;}return L.st;}
  /* прямая */
  const RL=R.hl*2,aim=o.pass?0:rwAim82(RL,vA),glide=Math.max(0,(aim-q.st)*gs),hw=Math.max(0,h);
  if(o.pass){flap(0.25);fly(toAxis(),g0+Math.max(o.pass,Math.min(hP,o.pass+glide)),vP,{floor:Math.min(o.pass*0.6,45)});cd();if(q.st>RL+200){L.st='down';L.dir=0;L.sd=0;}return L.st;}
  flap(fl);
  if(L.st==='final'){const dx=Math.abs(q.xt),off=Math.abs(angWrap(trk-hr));
    // неустойчивый заход у земли — на второй круг (не больше трёх раз): сбоку, высоко, быстро или полоса уходит под нос
    if((L.go||0)<3&&(h<45&&h>6&&(dx>R.hw*1.1||off>0.22||ac.V>vA*1.28)||q.st>aim-250&&h>glide+22||q.st>RL*0.3&&h>8)){L.go=(L.go||0)+1;L.st='go';L.t=0;return L.st;}
    const sink=Math.max(0,-ac.v[1]),hF=clamp(sink*(heavy?2.6:2.2),3,16);
    if(hw>hF||q.st<aim-900){const tgt=g0+Math.min(glide,hP)-(glide<hP?gs/0.012:0);fly(toAxis(),tgt,vA,{bank:h<40?0.22:phi,floor:q.st<-900?18:0,dive:0.11});cd();return L.st;}L.st='flare';L.t=0;}
  // выравнивание: снижение гасится плавно, нос — по оси полосы (снос убирается педалями), газ убран
  const sink=-ac.v[1],V=Math.max(4,ac.V),qd=0.5*RHO0*airSig(Math.max(0,ac.p[1]))*V*V*(FL.wx?FL.wx.sig:1),sT=clamp(0.55+hw*0.32,0.6,heavy?4:3.2);
  const eh=angWrap(hr-clamp(q.xt/(vA*3),-0.12,0.12)-trk);flAuto(ac,{hdg:flHdg(ac)+eh,alt:ac.p[1]-0.6,thr:0,floor:0,edge:1,bank:hw>3?0.12:0.05});
  c.rd=hw<5?clamp(angWrap(hr-flHdg(ac))*2.5,-1,1):0;c.aCmd=clamp(ac.a0+ac.m*(FLG+(sink-sT)*1.6)/Math.max(1,qd*ac.A.S*ac.CLa*(1+flFlap80(ac,ac.V,hw))),ac.an,ac.as-0.01);
  c.thr=sink>sT+1.5&&ac.V<vA*0.92?0.5:0;cd();return L.st;}
function flAutoLand82(ac,R,dt){let L=ac.ld;if(!L||!L.rw82)L=ac.ld={rw82:1};const st=flPat82(ac,R,L,dt);if(st==='done'){ac.flapL82=0;ac.cdL82=0;ac.ctl.rd=0;}return st;}
// отпустили автопилот («Сам» → вручную): закрылки и щитки остаются за лётчиком-помощником — убираются на скорости
function flFlapMan82(ac,on,dt){if(ac.heli||!ac.flapAuto||ac.gnd){ac.flapL82=Math.max(0,(ac.flapL82||0)-dt*0.8);ac.cdL82=0;return;}const v=ac.Vs*Math.sqrt(ac.m/ac.A.W),want=on&&ac.V<v*1.6?flapLand82(ac):on&&ac.V<v*1.9?0.25:0;
  ac.flapL82=clamp((ac.flapL82||0)+clamp(want-(ac.flapL82||0),-dt*0.12,dt*0.08),0,1);ac.cdL82=Math.max(0,ac.flapL82-0.25)*0.12+(on&&ac.ctl.thr<0.2&&ac.V>v*1.45&&ac.y>=1935&&(ac.P.e.jet||flHeavy82(ac.md,ac.st))?0.045:0);}   // газ убран на заходе — тормозные щитки гасят лишнюю скорость
/* ---------- вертолёт: лётчик ведёт к точке, висит и садится (раньше автопилот самолёта ему не подходил) ---------- */
function flHeli82(ac,o){const c=ac.ctl,dx=o.x-ac.p[0],dz=o.z-ac.p[2],d=Math.hypot(dx,dz),hd=flHdg(ac),f=[Math.sin(hd),Math.cos(hd)],r=[f[1],-f[0]],gy=Math.max(0,flW().H(ac.p[0],ac.p[2])),h=ac.p[1]-gy-flHcg(ac,0);
  c.aCmd=null;c.hold=0;const vmx=Math.min(o.spd||30,ac.st.v/3.6*0.6),vw=Math.min(vmx,Math.max(0,d-2)*0.16),ux=d>0.5?dx/d:0,uz=d>0.5?dz/d:0;
  const ex=ux*vw-ac.v[0],ez=uz*vw-ac.v[2],ef=ex*f[0]+ez*f[1],er=ex*r[0]+ez*r[1];c.sy=clamp(-ef*0.1,-0.8,0.8);c.sx=clamp(er*0.09,-0.6,0.6);
  c.rd=d>40?clamp(angWrap(Math.atan2(dx,dz)-hd)*1.2,-1,1):0;const land=o.land&&d<6&&Math.hypot(ac.v[0],ac.v[2])<2.5,hT=o.land?(land?-5:Math.max(8,Math.min(o.h||40,8+d*0.12))):o.h||25,vyT=land?-clamp(0.5+h*0.12,0.6,2.2):clamp((hT-h)*0.35,-3.5,5);
  c.thr=clamp(1/1.35+(vyT-ac.v[1])*0.16,0,1);if(ac.gnd&&o.land)c.thr=0;return {d,h};}
