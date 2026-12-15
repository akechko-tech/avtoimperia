/* ================= 0.81 · трассы, 81.Т11: ПОВРЕЖДЕНИЯ ПО МЕСТУ УДАРА — И ИХ ВИДНО =================
   Слово автора (12 декабря, видео «Индианаполис 500» 1974): «От ударов должны повреждаться соответствующие ключевые узлы, шины,
   крылья, кузов, и это должно быть визуально видно».
   Было: удар о стену или машину добавлял одно число c.dmg (0–100): мотор слабее, после 55 — в боксы; на виду — только гуще дым.
   Стало: удар раскладывается по месту — нос, корма, левый и правый бок (c.dz81, 0–100) — по направлению удара в осях машины:
     нос    — с 1968 года (антикрылья) переднее крыло: машина хуже держит поворот (−4 %, нос оторван — −10 %); до того — радиатор:
              мотор греется;
     корма  — заднее крыло (с 1968): −6 % сцепления; коробка и выхлоп: −5 % мощности;
     бок    — подвеска и колесо этой стороны: машину тянет в сторону (руль сбит), сильный удар — прокол этой шины;
     кузов  — смятые панели: сопротивление воздуха выше (до +12 %).
   Видно: нос и корма сминаются, бока вмяты, на месте удара — тёмные следы; оторванный нос пропадает (49-race3d: свой облик меш
   с повреждениями, по трём ступеням на каждое место). В боксах — новый нос и крыло, бока выправляют наполовину; у обочины — на треть.
   Все числа — оценки игры. */
const DMG81={thr:[25,60],      // ступени: помято / сорвано
  frontGrip:[0.04,0.10],rearGrip:0.06,rearPow:0.05,drag:0.0012,pull:0.014,pull1:0.25,punct:70,heat:0.6,aeroY:1968};
function dz81(c){return c.dz81||(c.dz81={f:0,r:0,l:0,rt:0});}
function dmgLv81(x){return x>=DMG81.thr[1]?2:x>=DMG81.thr[0]?1:0;}
function dmgV81(c){const d=c.dz81;if(!d)return '';const v=[d.f,d.r,d.l,d.rt].map(dmgLv81).join('');return v==='0000'?'':v;}
// удар: направление удара (hx,hz — куда толкает машину, мировые оси) и сколько прибавилось повреждений
function dmgHit81(c,hx,hz,add){if(!c||!(add>0))return;const D=dz81(c),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
  // откуда пришёл удар: против направления толчка
  const f=-(hx*fx+hz*fz),r=-(hx*rx+hz*rz),k=add*1.6;
  if(Math.abs(f)>=Math.abs(r)*0.9){if(f>0)D.f=Math.min(100,D.f+k);else D.r=Math.min(100,D.r+k);}
  else{if(r>0)D.rt=Math.min(100,D.rt+k);else D.l=Math.min(100,D.l+k);}
  dmgApply81(c,true);}
// пересчёт последствий по зонам (от исходных значений машины)
function dmgApply81(c,say){const D=dz81(c),y=(R&&R.rc&&R.rc.y)||1950,aero=y>=DMG81.aeroY&&/^gp/.test(c.style||'');   // крылья — у гоночных одноместных с 1968 года
  if(c.grip0===undefined){c.grip0=c.grip;c.kd0=c.kd;c.P0=c.P;}
  const fl=dmgLv81(D.f),rl=dmgLv81(D.r);let g=1;if(aero){if(fl)g*=1-DMG81.frontGrip[fl-1];if(rl)g*=1-DMG81.rearGrip*(rl===2?1:0.5);}
  c.grip=c.grip0*g;c.kd=c.kd0*(1+DMG81.drag*(D.f+D.r+D.l+D.rt)/4*4/4);c.P=c.P0*(1-(rl===2?DMG81.rearPow:0));
  {const k=v=>dmgLv81(v)>1?1:dmgLv81(v)>0?DMG81.pull1:0;c.pull81=(k(D.rt)*D.rt-k(D.l)*D.l)/100*DMG81.pull;}   // тянет в сторону: погнутая подвеска (вторая ступень) — полностью; помятый бок — чуть-чуть (решение автора 14.12: «тянуть и при лёгком ударе»)
  // сильный удар в бок — прокол шины этой стороны
  if(!c.punct&&(D.l>=DMG81.punct||D.rt>=DMG81.punct)&&!c.punct81){c.punct81=1;c.punct=true;if(typeof twSync==='function')try{twSync(c);}catch(e){errQuiet(e);}}
  const lv=dmgV81(c);try{if(c.spec3&&(c.spec3.dmgV||'')!==lv)c.spec3=Object.assign({},c.spec3,{dmgV:lv});}catch(e){errQuiet(e);}
  if(say&&c.you&&c.player&&lv!==c.dmgSaid81){const old=c.dmgSaid81||'0000';c.dmgSaid81=lv;const L=(lv||'0000').split('').map(Number),O=old.split('').map(Number);
    const W=[aero?['ПЕРЕДНЕЕ КРЫЛО ПОМЯТО — хуже держит поворот','НОС ОТОРВАН — машина плохо поворачивает']:['НОС ПОМЯТ','РАДИАТОР ПРОБИТ — мотор греется'],
             aero?['ЗАДНЕЕ КРЫЛО ПОМЯТО','ЗАДНЕЕ КРЫЛО ОТОРВАНО, коробка задета']:['КОРМА ПОМЯТА','КОРМА СМЯТА — коробка задета'],
             ['ЛЕВЫЙ БОК ПОМЯТ — тянет влево','ЛЕВАЯ ПОДВЕСКА ПОГНУТА'],['ПРАВЫЙ БОК ПОМЯТ — тянет вправо','ПРАВАЯ ПОДВЕСКА ПОГНУТА']];
    for(let i=0;i<4;i++)if(L[i]>O[i]){rMsgT(W[i][L[i]-1],1.8);break;}}}
// удары: стена, препятствие, другая машина
{const f0=wallHit;wallHit=function(c,nx,nz){const d0=c?c.dmg:0;const r=f0.apply(this,arguments);try{dmgHit81(c,nx,nz,(c.dmg||0)-d0);}catch(e){errQuiet(e);}return r;};}
{const f0=carsCollide;carsCollide=function(A,B){const a0=A?A.dmg:0,b0=B?B.dmg:0;const imp=f0.apply(this,arguments);
  try{if(imp>1.5){const dx=A.x-B.x,dz=A.z-B.z,d=Math.hypot(dx,dz)||1;dmgHit81(A,dx/d,dz/d,A.dmg-a0);dmgHit81(B,-dx/d,-dz/d,B.dmg-b0);}}catch(e){errQuiet(e);}return imp;};}
// руль сбит: машину тянет в сторону погнутой подвески
{const f0=carStep;carStep=function(c,trk,dt){const p=c&&c.pull81;if(p)c.delta+=p;try{return f0.apply(this,arguments);}finally{if(p)c.delta-=p;if(c&&c.dz81)try{dmgHeat81(c,dt);}catch(e){errQuiet(e);}}};}
// радиатор (машины до антикрыльев): мотор греется — в шаге машины (raceTick не оборачиваем: v51 читает его текст)
function dmgHeat81(c,dt){const D=c.dz81;if(!D||D.f<DMG81.thr[1]||c.dnf||!(c.vx>3)||!R||!R.rc)return;if(R.rc.y>=DMG81.aeroY&&/^gp/.test(c.style||''))return;
  c.heat=Math.min(130,(c.heat||0)+DMG81.heat*dt*(D.f-50)/50);}
// ремонт: в боксах — новый нос и крыло, бока выправлены наполовину; у обочины — на треть
{const f0=pitDone;pitDone=function(c){const r=f0.apply(this,arguments);try{const D=c.dz81;if(D){D.f=0;D.r=0;D.l*=0.5;D.rt*=0.5;c.punct81=0;dmgApply81(c,false);c.dmgSaid81=dmgV81(c);}}catch(e){errQuiet(e);}return r;};}
{const f0=pitRoadDone;pitRoadDone=function(c){const r=f0.apply(this,arguments);try{const D=c.dz81;if(D){D.f*=0.7;D.r*=0.7;D.l*=0.7;D.rt*=0.7;dmgApply81(c,false);c.dmgSaid81=dmgV81(c);}}catch(e){errQuiet(e);}return r;};}

/* ---------- облик: помятая машина ---------- */
// смять меш модели по ступеням повреждений v = 'fрlп' (каждая 0–2): нос и корма короче и ниже, бока вмяты, следы удара темнее;
// на второй ступени носа/кормы самые крайние детали (не колёса) сорваны
function dmgMesh81(M,v){if(!M||!M.F||!v)return M;const L=v.split('').map(Number),len=M.len||[-1.6,1.6],z0=len[0],z1=len[1];
  let xm=0;M.F.forEach(f=>f.p.forEach(q=>{if(Math.abs(q[0])>xm)xm=Math.abs(q[0]);}));xm=xm||0.8;
  const W=(M.wheels||[]).map(w=>[w[0],w[1],w[2],Math.abs(w[3])]),nearW=q=>W.some(w=>Math.hypot(q[0]-w[0],q[1]-w[1],q[2]-w[2])<w[3]+0.12);
  const hsh=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s);};
  const cut=(lv,lo)=>lv===2?(lo?z0+0.28:z1-0.32):null;
  const F=[];
  for(const f of M.F){const pts=f.p;
    if(L[0]===2&&pts.every(q=>q[2]>cut(2,false))&&!pts.some(nearW))continue;    // нос сорван
    if(L[1]===2&&pts.every(q=>q[2]<cut(2,true))&&!pts.some(nearW))continue;     // корма сорвана
    let dark=0;
    const P=pts.map(q=>{let [x,y,z]=q;const h=hsh(x,y,z)-0.5;if(nearW(q))return q;
      if(L[0]){const t=clamp((z-(z1-0.75))/0.75,0,1);if(t>0){z-=t*0.22*L[0];y-=t*(0.05+0.06*h)*L[0];x*=1-t*0.07*L[0]*(1+h);dark=Math.max(dark,t*L[0]);}}
      if(L[1]){const t=clamp(((z0+0.65)-z)/0.65,0,1);if(t>0){z+=t*0.18*L[1];y-=t*(0.04+0.04*h)*L[1];dark=Math.max(dark,t*L[1]);}}
      if(L[2]&&x<0){const t=clamp((-x-(xm-0.28))/0.28,0,1);if(t>0){x+=t*(0.08+0.06*h)*L[2];y-=t*0.03*h*L[2];dark=Math.max(dark,t*L[2]);}}
      if(L[3]&&x>0){const t=clamp((x-(xm-0.28))/0.28,0,1);if(t>0){x-=t*(0.08+0.06*h)*L[3];y-=t*0.03*h*L[3];dark=Math.max(dark,t*L[3]);}}
      return [x,y,z];});
    const g=Object.assign({},f,{p:P});
    if(dark>0&&f.col&&f.mat!==MATS.glass){const k=1-Math.min(0.6,dark*0.3);g.col=[Math.round(f.col[0]*k+18*(1-k)),Math.round(f.col[1]*k+16*(1-k)),Math.round(f.col[2]*k+14*(1-k))];}
    if(f.vn)g.vn=f.vn;F.push(g);}
  return Object.assign({},M,{F});}
// меш с повреждениями — свой ключ в кэше (у неповреждённых — прежний)
{const f0=r3dCarMesh;r3dCarMesh=function(spec,near){if(!spec||!spec.dmgV)return f0.apply(this,arguments);
  const key='dmg81|'+spec.dmgV+'|'+(spec.key||'')+'|'+[spec.style,spec.color,spec.wheel,spec.b,spec.y,spec.num||0].join('|')+(near?'|h':'|l');let m=R3.carM.get(key);if(m)return m;
  const base=f0(Object.assign({},spec,{dmgV:''}),near);   // колёса, глаз, выхлоп — как у целой машины
  const M=dmgMesh81(carModel(Object.assign({},spec,{lod:near?'hi':'lo'})),spec.dmgV),op=new MB(),gl=new MB();mbFromMesh(op,M,{lift:0.004,step:0.0016,glass:gl,car:true});
  m=Object.assign({},base,{op:g3Mesh(op),gl:g3Mesh(gl)});R3.carM.set(key,m);return m;};}
// облик меняется, когда меняется ступень повреждений: spec3 с новой ступенью (r3dCarUpdate не оборачиваем: v40 читает его текст)
