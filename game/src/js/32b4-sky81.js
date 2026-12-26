/* ===== 0.81 · медиа (8.11): заставка — небо =====
   Слово автора: «чтобы и авиа показывала… красочно, с разных ракурсов, как сейчас гонки». Решение 13 декабря: гонки, мотогонки
   и небо — без сцен боя. Здесь — небо: каждая четвёртая сцена за меню — авиагонка или парад машин эпохи над настоящим местом
   (Большая авиационная неделя в Реймсе 1909 года, Кубок Шнейдера, авиасалон), аэропланы года летят по кругу между пилонами,
   камера — как в кино: сзади, с земли у пилона, сбоку, сверху. Мир полёта — тот же, что в «Авиации» (49j/49k), аэропланы —
   эталоны года (AIR_RIVAL), полёт по кругу — как у соперников в небе (flKinStep). Оружия и боя нет. */
const SKY81=[
  {place:'reims',t:1909.6,m:7,n:'Большая авиационная неделя в Реймсе',roles:[['race',1909],['sport',1909],['sport',1907.5],['sport',1910],['race',1910]],mood:'evening',crowd:1},
  {place:'monaco',t:1914.3,m:3,n:'Кубок Шнейдера в Монако',sea:1,roles:[['race',1913],['race',1912],['sea',1913]],mood:'clear'},
  {place:'venice',t:1927.85,m:8,n:'Кубок Шнейдера в Венеции',sea:1,roles:[['race',1927],['race',1925],['race',1923]],mood:'clear'},
  {place:'cowes',t:1931.7,m:8,n:'Кубок Шнейдера: Солент',sea:1,roles:[['race',1929],['race',1927],['race',1929]],mood:'morning'},
  {place:'meet',t:1936.5,m:6,n:'Авиасалон: парад машин',roles:[['pax',1936.5],['mail',1929],['sport',1925],['train',1937],['pax',1933.3]],mood:'evening',crowd:1},
  {place:'bay_us',t:1959,m:5,n:'Реактивные лайнеры',roles:[['pax',1958.8],['pax',1953.3],['pax',1947.3]],mood:'clear'}];
const SKY81_PAINT=['#b7bcc0','#a8261d','#2e4a7a','#d8b13a','#3f6b3a','#e8e2d0'];
function sky81Pick(n){return SKY81[((n%SKY81.length)+SKY81.length)%SKY81.length];}
// аэропланы сцены: эталоны года по ролям, у каждого своя окраска и скорость
function sky81Fleet(sc){return sc.roles.map(([role,t],i)=>{const md={...airRefMd(role,t),paint:SKY81_PAINT[i%SKY81_PAINT.length]};if(sc.sea&&md.f!=='fw')md.g='g4';   /* гонка гидропланов: колёс нет */ let v=90;try{v=airStats(md,sc.t).v||v;}catch(e){errQuiet(e);}
  return {md,v,name:md.name};});}
// круг между пилонами: эллипс вокруг поля, высота — над землёй
function sky81Course(R1,R2,n,C){const P=[];C=C||[250,0];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([Math.sin(a)*R1+C[0],Math.cos(a)*R2+C[1]]);}return P;}
// 0.83 (83.10): гидросамолёты — над водой: ближайшее к берегу место, где под всем кругом море
function sky81Sea(R1,R2){let best=null,bs=-1;for(let r=0;r<=6000;r+=300)for(let q=0;q<12;q++){const a=q/12*Math.PI*2,C=[Math.sin(a)*r,Math.cos(a)*r],P=sky81Course(R1,R2,16,C).concat(sky81Course(R1*.5,R2*.5,8,C),[C]),w=P.filter(p=>fwHgt(FW.S,p[0],p[1])<=0.2).length/P.length;if(w>bs+.01){bs=w;best=C;}if(w>=.999)return C;if(!r)break;}return bs>.6?best:null;}
function sky81Start(){if(DEMO.on||!demoWanted())return false;const sc=sky81Pick(Math.floor(DEMO.n/4));
  const cv=document.getElementById('rgl'),scr=document.getElementById('raceScreen');if(!cv||!scr)return false;
  let ok=false;try{ok=g3Init(cv);}catch(e){ok=false;}if(!ok)return false;
  DEMO.on=true;DEMO.sky81={sc,P:[],t:0,pa:0,cut:-1,cutT:0,last:performance.now()};DEMO.key='sky:'+sc.place;DEMO.t=0;scr.classList.add('demo');demoStage('tex');
  try{FL.wx=null;}catch(_){errQuiet(_);}
  texPrepare(sc.mood,res=>{const S=DEMO.sky81;if(!S||S.sc!==sc)return;if(!res){sky81Fail('нет фото-материалов');return;}demoStage('build');
    setTimeout(()=>{const S=DEMO.sky81;if(!S||S.sc!==sc)return;
      try{fwBuild(sc.place,{y:sc.t,m:sc.m,A:[0,0],B:null,sea:!!sc.sea,objs:[],mood:sc.mood,seed:Math.floor(sc.t)});
        FW.objOpt={stands:!!sc.crowd,crowd:sc.crowd?600:0,parked:[],c:''};FW.sunAz=1.9+(hashStr(sc.place+sc.t)%100)/100*1.2;FW.loading=true;
        fwPrepare(sc.mood);FWR.sky=G3.cache.tx&&G3.cache.tx.sky[sc.mood];FWR.postOn=!!(G3.postOK&&gq().post&&!(AU.on&&AU.on.post===false));FWR.scale=1;FWR.lowQ=false;
        const gy=(x,z)=>Math.max(0,fwHgt(FW.S,x,z)),F=sky81Fleet(sc),wp=S.wp=sky81Course(1150,560,10,S.C=sc.sea?sky81Sea(1150,560):null);
        S.P=F.map((x,i)=>{const a=wp[(i*3)%wp.length],alt=gy(a[0],a[1])+55+i*22;
          const k=flKin({p:[a[0],alt,a[1]],psi:Math.PI/2+i*0.6,V:Math.max(18,x.v*0.82/3.6),alt,wp,i:(i*3+1)%wp.length,R:150,bm:0.6,md:x.md,name:x.name});
          k.mesh=air3dMesh(x.md,sc.t,'');return k;});
        for(let i=0;i<12;i++){const cam=sky81Cam(0.016);fwBuildSome(80);fwSelect(cam.eye,frustumOf((()=>{const V=m4(),P=m4(),VP=m4();m4view(V,cam.eye,cam.rt,cam.up,cam.fw);m4persp(P,cam.fov,1.5,20,95000);return m4mul(VP,P,V);})()));}
      }catch(e){console.warn('demo sky',e);sky81Fail('ошибка сборки неба: '+(e&&e.message||e));return;}
      S.fw=FW;setTimeout(()=>{if(FW&&FW===S.fw)FW.loading=false;},2500);
      const cap=document.getElementById('menuCap');if(cap)cap.innerHTML=`<b>Небо · ${esc(sc.n)}</b> · ${Math.floor(sc.t)}`;
      scr.hidden=false;MS.classList.add('live','ready');DEMO.fails=0;S.last=performance.now();DEMO.raf=requestAnimationFrame(sky81Loop);},30);});
  return true;}
function sky81Fail(why){DEMO.err=why;const was=DEMO.sky81;demoStop();if(was&&!MS.hidden)setTimeout(()=>{if(!MS.hidden&&!R&&!DEMO.on)demoStart();},200);}
function sky81Loop(now){const S=DEMO.sky81;if(!S||!DEMO.on){DEMO.raf=0;return;}DEMO.raf=requestAnimationFrame(sky81Loop);
  const dt=clamp((now-S.last)/1000,0,0.05);S.last=now;if(document.hidden)return;
  if((typeof FL!=='undefined'&&FL.on)||(S.fw&&FW!==S.fw)){S.fw=null;demoStop();return;}   // начался полёт — мир полёта его, заставка уходит, не трогая мир
  if(typeof sheet!=='undefined'&&sheet&&!sheet.hidden)return;   // поверх меню открыт лист — небо на паузе
  for(const k of S.P)flKinStep(k,dt);S.pa+=dt*95;
  const cam=sky81Cam(dt),items=S.P.map((k,i)=>{const ax=flKinAxes(k),m=k.Mx||(k.Mx=new Float32Array(16));m4basis(m,ax.rt,ax.up,ax.fw,k.p);
    return {mesh:k.mesh,M:m,p:k.p,rpm:0.95,pa:S.pa*(1+i*0.07)+i,me:k===S.car?1:0};});
  try{fwRender(cam,items,dt);}catch(e){console.warn('demo sky render',e);sky81Fail('ошибка показа неба: '+(e&&e.message||e));return;}
  DEMO.t+=dt;if(DEMO.t>60){demoStop();setTimeout(demoStart,50);}}
// камера: сзади за аэропланом, с земли у пилона, сбоку рядом, сверху — смена плана каждые 6–8 секунд
function sky81Cam(dt){const S=DEMO.sky81,cv=G3.cv,asp=Math.max(0.3,((cv&&cv.clientWidth)||1)/((cv&&cv.clientHeight)||1));let vf=asp<1?2*Math.atan(Math.tan(0.55)/asp):0.9;
  S.cutT-=dt;if(S.cutT<=0||!S.car){S.cut=(S.cut+1)%4;S.cutT=6+Math.random()*2.5;S.car=S.P[Math.floor(Math.random()*S.P.length)];S.ce=null;
    if(S.cut===1&&S.car){const C0=S.C||[0,0],x=C0[0]+Math.random()*250,z=C0[1]+(Math.random()-0.5)*200;S.pos=[x,Math.max(0,fwHgt(FW.S,x,z))+6,z];}}   /* зритель на лётном поле в середине круга: деревьев нет */
  const k=S.car;if(!k)return {eye:[0,60,-300],fw:[0,0,1],up:[0,1,0],rt:[1,0,0],fov:vf,near:0.5,mb:0,cock:false};
  const ax=flKinAxes(k),sp=(k.mesh&&k.mesh.span)||10;let eye,look=k.p;
  if(S.cut===0){const D=clamp(sp*1.3+6,10,40),tg=[k.p[0]-ax.fw[0]*D,k.p[1]+D*0.26,k.p[2]-ax.fw[2]*D];if(!S.ce)S.ce=tg.slice();const q=1-Math.exp(-dt*4);for(let i=0;i<3;i++)S.ce[i]+=(tg[i]-S.ce[i])*q;eye=S.ce;
    look=[k.p[0]-ax.fw[0]*D*0.25,k.p[1]-D*0.3,k.p[2]-ax.fw[2]*D*0.25];}   // аэроплан — в верхней половине кадра: внизу меню
  else if(S.cut===1){eye=S.pos;look=[k.p[0],k.p[1]-Math.hypot(k.p[0]-eye[0],k.p[2]-eye[2])*0.08,k.p[2]];vf*=clamp(240/Math.max(1,Math.hypot(k.p[0]-eye[0],k.p[2]-eye[2])),0.12,1);}
  else if(S.cut===2){const d=sp*0.9+5;eye=[k.p[0]+ax.rt[0]*d+ax.fw[0]*2,k.p[1]+1.5,k.p[2]+ax.rt[2]*d+ax.fw[2]*2];look=[k.p[0]+ax.fw[0]*3,k.p[1]-d*0.35,k.p[2]+ax.fw[2]*3];}
  else{const u=1-S.cutT/8;eye=[k.p[0]-ax.fw[0]*60+ax.rt[0]*30,k.p[1]+30-u*10,k.p[2]-ax.fw[2]*60+ax.rt[2]*30];look=[k.p[0]-ax.fw[0]*10,k.p[1]-7,k.p[2]-ax.fw[2]*10];}
  const g=Math.max(0,fwHgt(FW.S,eye[0],eye[2]))+1.5;if(eye[1]<g)eye=[eye[0],g,eye[2]];
  const fw=v3n([look[0]-eye[0],look[1]-eye[1],look[2]-eye[2]]),rt=v3n(v3x([0,1,0],fw)),up=v3x(fw,rt);return {eye,fw,up,rt,fov:vf,near:0.4,mb:0,cock:false};}
// очередь заставки: машины · мотоциклы · машины · небо (каждая четвёртая — небо)
{const f0=demoStart;demoStart=function(){if(!DEMO.on&&DEMO.n!==undefined&&(DEMO.n+1)%4===3&&!R&&demoWanted()){DEMO.n++;try{if(sky81Start())return;}catch(e){console.warn('demo sky',e);DEMO.on=false;DEMO.sky81=null;}}
  return f0.apply(this,arguments);};}
{const f0=demoStop;demoStop=function(fail){const S=DEMO.sky81;if(S){DEMO.sky81=null;if(DEMO.raf)cancelAnimationFrame(DEMO.raf);DEMO.raf=0;if(!S.fw||FW===S.fw)try{fwDispose();}catch(e){console.warn(e);}
    if(!R){const was=DEMO.on;DEMO.on=false;const scr=document.getElementById('raceScreen');if(scr&&was){scr.hidden=true;scr.classList.remove('demo');}MS.classList.remove('ready');if(fail){MS.classList.remove('live');demoNote();}return;}}
  return f0.apply(this,arguments);};}
