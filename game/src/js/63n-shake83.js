/* ================= 0.83: МАШИНА И КАМЕРА НЕ ТРЯСУТСЯ (ТЗ 83.15, пп. 2–6; пп. 1, 5 для пит-лейна — 63e-pits83.js) =================
   Слово автора: «Машина и камера трясутся порой (пит-стоп, по завершению гонки)».
   • Дрожь от скорости — плавная волна, её сила — неровность дороги: на асфальте, бетоне и в пит-лейне её нет; стоим — камера неподвижна.
   • Повтор финиша: 30 записей в секунду, место и курс — гладкой кривой, точка трассы считается заново; камера — через «операторский кран».
   • Настройка «Тряска камеры»: полная, слабая, нет. */
const SHK83={full:1,soft:0.4,off:0};
function shkMode83(){const v=AU.on.shake83;return SHK83[v]===undefined?'full':v;}
function shake83(cm,F,sp,rough,dt){const K=SHK83[cm.sm83||(cm.sm83=shkMode83())],v=Math.abs(F.vx),still=v<0.4||F.pitRail,hit=Math.max(R.shake||0,0)*0.5*K,road=still||F.fm83?0:sp*0.03*Math.max(0,rough-0.95)*K;
  cm.sr83=(cm.sr83||0)+(road-(cm.sr83||0))*Math.min(1,dt*4);cm.sw83=(cm.sw83||0)+dt*(5+Math.min(v,40)*0.2);const t=cm.sw83,a=cm.sr83+(still&&!(hit>0.02)?0:hit);cm.shake=a;
  return [(Math.sin(t*1.7)+Math.sin(t*2.9+1.3)*0.6)*0.32*a,(Math.sin(t*2.3+0.7)+Math.sin(t*3.7+2.1)*0.6)*0.32*a];}
// гладкая кривая через четыре записи (Катмулл — Ром)
function cr83(a,b,c,d,u){return b+0.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));}
replayApply=function(tm){const P=R.rpl,nc=R.cars.length,b=P.buf,T=R.trk,at=q=>(P.head-P.n+clamp(q,0,P.n-1)+P.cap*2)%P.cap;let lo=0,hi=P.n-1;while(lo<hi){const m=(lo+hi+1)>>1;if(P.times[at(m)]<=tm)lo=m;else hi=m-1;}
  const k0=at(lo-1),k1=at(lo),k2=at(lo+1),k3=at(lo+2),t1=P.times[k1],t2=P.times[k2],u=t2>t1?clamp((tm-t1)/(t2-t1),0,1):0;
  R.cars.forEach((c,ci)=>{const o=[k0,k1,k2,k3].map(k=>(k*nc+ci)*RPL_F),jump=Math.hypot(b[o[2]]-b[o[1]],b[o[2]+1]-b[o[1]+1])>12,g=q=>b[o[1]+q]+(b[o[2]+q]-b[o[1]+q])*(jump?0:u);
    if(jump||Math.hypot(b[o[1]]-b[o[0]],b[o[1]+1]-b[o[0]+1])>12||Math.hypot(b[o[3]]-b[o[2]],b[o[3]+1]-b[o[2]+1])>12){c.x=g(0);c.z=g(1);c.yaw=b[o[1]+2]+(jump?0:angWrap(b[o[2]+2]-b[o[1]+2])*u);}
    else{c.x=cr83(b[o[0]],b[o[1]],b[o[2]],b[o[3]],u);c.z=cr83(b[o[0]+1],b[o[1]+1],b[o[2]+1],b[o[3]+1],u);const y1=b[o[1]+2],y0=y1+angWrap(b[o[0]+2]-y1),y2=y1+angWrap(b[o[2]+2]-y1),y3=y2+angWrap(b[o[3]+2]-y2);c.yaw=cr83(y0,y1,y2,y3,u);}
    c.idx=u<0.5?b[o[1]+3]:b[o[2]+3];const lap=c.lap;trackLocal(T,c);c.lap=lap;c.vx=g(6);c.r=g(7);c.delta=g(8);c.brk=g(9);c.slipR=g(10);});};
// камера повтора: плавно, на смене плана — сразу на место; низкая камера спереди едет вместе с машиной, без её рывков
function rplCrane83(Rp,eye,tg,dt,W,H){const S=Rp.sm83;if(!S||Rp.sc83!==Rp.cut){Rp.sc83=Rp.cut;Rp.sm83={o:[eye[0]-tg[0],eye[1]-tg[1],eye[2]-tg[2]],l:tg.slice(),e:eye.slice()};}
  else{const k=1-Math.exp(-Math.min(dt,0.05)*9),fx=!!Rp.pos&&Rp.cut!==1;for(let q=0;q<3;q++){if(fx)S.e[q]+=(eye[q]-S.e[q])*k;else{S.o[q]+=(eye[q]-tg[q]-S.o[q])*k*0.5;}}
    S.l[1]+=(tg[1]-S.l[1])*k;S.l[0]=tg[0];S.l[2]=tg[2];if(!fx)for(let q=0;q<3;q++)S.e[q]=S.l[q]+S.o[q];}
  const q=Rp.sm83;r3dCamSet(q.e,q.l,Rp.fov,W,H,0.1);}
{const f0=replayEnd;replayEnd=function(){if(R&&R.replay)R.cars.forEach(c=>{c.v3=null;});return f0.apply(this,arguments);};}
ACT.shake83=d=>{AU.on.shake83=d.v;auApply();if(typeof R3!=='undefined'&&R3.cam)R3.cam.sm83=null;openSettings();};
{const f0=gasSetHTML83;gasSetHTML83=function(){const m=shkMode83();return f0.apply(this,arguments)+`<div class="label" style="margin-top:14px">Тряска камеры</div><div class="btns" style="margin-top:6px">${[['full','Полная'],['soft','Слабая'],['off','Нет']].map(([k,l])=>`<button class="btn ${m===k?'primary':''}" data-act="shake83" data-v="${k}">${l}</button>`).join('')}</div>`;};}
