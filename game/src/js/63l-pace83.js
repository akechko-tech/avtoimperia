/* ================= 0.83: СТАРТ С ХОДУ — В СТРОЮ ЗА МАШИНОЙ-ЛИДЕРОМ (ТЗ 83.25, пп. 1–3) =================
   Слово автора: «В этой гонке и других старый авто безопасности, и все его обгоняют». Лидер ехал моделью 1900-х годов и трогался с места,
   а колонна обгоняла его за 3–4 секунды.
   • Облик лидера — машина своего года (dr82ScSpec, 49m4-safety82.js): открытая до 1970 года, потом купе; без чужих марок и эмблем.
   • В кадр входим на ходу: колонна по двое идёт за лидером 8–10 секунд, обгона нет; лидер уходит к боксам — зелёный флаг.
     Пока строй, машины ведёт строй: игрок может только сместиться в своём ряду, газ — с флага. */
const FORM83={sec:9,row:9,ahead:26};
function form83On(){const S=R&&R.scn;return !!(S&&S.fm83&&S.greenAt===null&&S.st==='rolling');}
scnPaceCar=function(){const y=R.rc.y,T=R.trk,oval=T.cfg&&T.cfg.oval||R.rc.t==='oval',k=oval||R.rc.c==='us'||y<1970?'pace':'sc',S0=dr82ScSpec(k,y),md=aiCarMd(y),e={you:false,name:'Машина-лидер',label:'Машина-лидер',drvName:y<=1912?'Карл Фишер':'Судья',md,prep:0,tyre:'hard',gear:0,color:S0.color,pw:1,num:0,sk:0.9};
  const c=mkRaceCar(e,y,T);c.style=S0.style;c.cls='car';c.wheel=wheelKind(md,y);c.color=S0.color;c.spriteKey='pace83|'+k+'|'+S0.b+'|'+S0.color+'|'+Math.floor(y/4);
  c.spec3=Object.assign({},S0,{key:c.spriteKey,y,wheel:c.wheel,mech:0,num:0,strip:0,crew:1});c.pace=true;c.fin=null;c.dnf=null;return c;};
// точка дороги на расстоянии prog от черты: место, направление, высота — между точками плавно
function formPt83(T,prog){const n=T.n,u=T.startIdx+prog/T.step,a=Math.floor(u),f=u-a,w=i=>T.closed?((i%n)+n)%n:clamp(i,0,n-1),i=w(a),j=w(a+1),P=T.pts[i],Q=T.pts[j],N=T.N[i],M=T.N[j],D=T.T[i],E=T.T[j],mx=(p,q)=>p+(q-p)*f;
  return {i,x:mx(P[0],Q[0]),y:mx(P[1],Q[1]),z:mx(P[2],Q[2]),nx:mx(N[0],M[0]),nz:mx(N[1],M[1]),tx:mx(D[0],E[0]),tz:mx(D[1],E[1])};}
function formPut83(c,T,prog,lat,v,dt){const q=formPt83(T,prog),was=c.fl;c.x=q.x+q.nx*lat;c.z=q.z+q.nz*lat;c.y=q.y;const dl=was===undefined||!(dt>0)?0:(lat-was)/dt;c.fl=lat;c.yaw=Math.atan2(q.tx,q.tz)+Math.atan2(dl*(q.nx*q.tz-q.nz*q.tx>0?1:-1),Math.max(4,v));
  if(T.closed)c.lap=prog<-T.step/2?-1:0;c.idx=T.closed?((Math.round(T.startIdx+prog/T.step)%T.n)+T.n)%T.n:clamp(Math.round(T.startIdx+prog/T.step),0,T.n-1);trackLocal(T,c);
  c.vx=v;c.vy=0;c.r=0;c.thr=0.35;c.brk=0;c.st&&(c.steer=0);if(c.gr&&c.gr.length>2){let g=1;for(let k=1;k<c.gr.length;k++)if(v/c.gr[k]>0.4)g=k;c.gear=g;c.rpm=clamp(v/c.gr[g],0.2,1);}}
{const f0=scnSetup;scnSetup=function(){const r=f0.apply(this,arguments);try{const S=R.scn,T=R.trk;if(!S||S.st!=='rolling'||R.rec)return r;
    const L=R.cars.slice().sort((a,b)=>b.prog-a.prog),rows=Math.ceil(L.length/2),len=rows*FORM83.row+8,v=S.vPace,room=(T.closed?T.len*0.45:T.startIdx*T.step-6)-len;
    const back=Math.min(v*FORM83.sec,room);if(back<v*3)return r;   // негде построиться — как раньше
    const w=Math.min(T.W/2-1.2,Math.max(1.35,T.W*0.17));S.fm83={s:-back,t:0};L.forEach((c,k)=>{c.fm83=1;c.fk83=Math.floor(k/2)*FORM83.row+(k%2?2.2:0);c.fw83=(k%2?1:-1)*w;c.fl=undefined;formPut83(c,T,S.fm83.s-c.fk83,c.fw83,v,0);});
    if(R.pace){R.pace.fl=undefined;formPut83(R.pace,T,S.fm83.s+FORM83.ahead,0,v,0);}}catch(e){errNote(e,'строй');}return r;};}
const scnPaceTick0=scnPaceTick;
scnPaceTick=function(dt){const S=R.scn,T=R.trk,F=S&&S.fm83;if(!F)return scnPaceTick0(dt);const v=S.vPace,P=R.pace;
  if(S.greenAt===null){F.s+=v*dt;F.t+=dt;const me=R.me;
    for(const c of R.cars){if(!c.fm83)continue;let lat=c.fw83;if(c===me&&R.mode==='drive'){const d=(rKeys.right?1:0)-(rKeys.left?1:0);c.fo83=clamp((c.fo83||0)+d*1.6*dt,-0.8,0.8);lat=clamp(c.fw83+c.fo83*(T.sgnR||1),-(T.W/2-1),T.W/2-1);}formPut83(c,T,F.s-c.fk83,lat,v,dt);}
    if(P){const sd=T.pit&&T.pit.sd?T.pit.sd:-1,out=clamp((F.s+v*2.2)/(v*2.2),0,1);formPut83(P,T,F.s+FORM83.ahead,sd*out*(T.W/2+2.4),v,dt);F.pl=sd*out*(T.W/2+2.4);}
    if(F.s>=-3){S.greenAt=R.time;R.cars.forEach(x=>{x.fm83=0;x.vCap=0;x.t0=R.time;x.fl=undefined;});if(R.mode!=='sim')rMsg('ЗЕЛЁНЫЙ ФЛАГ!',1.8);try{auSfx('cheer',1);annCall('pace');}catch(_){errQuiet(_);}}
  }else if(P){P.gs83=(P.gs83===undefined?F.s+FORM83.ahead:P.gs83)+Math.max(3,v*0.75)*dt;formPut83(P,T,P.gs83,F.pl||0,Math.max(3,v*0.75),dt);if(R.time-S.greenAt>5)R.pace=null;}};
{const f0=raceTick;raceTick=function(dt){try{if(R&&!R.done&&R.t<0&&form83On())scnPaceTick(dt);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=carStep;carStep=function(c){if(c.fm83)return;return f0.apply(this,arguments);};}
{const f0=carsCollide;carsCollide=function(A,B){if(A&&A.fm83||B&&B.fm83)return 0;return f0.apply(this,arguments);};}
