/* ================= 0.81 · трассы, 81.Т14: МЕХАНИКИ НА ПИТ-СТОПЕ В 3D =================
   Работа бригады из pitJob81 (41v-pitstop81.js) — живыми людьми: стоят у бокса; машина встала — идут к ней, домкратчик поднимает
   нос и корму, колёсные снимают колесо (молотком по «бабочке», гайковёртом или срезают шину с обода — по году), несут новое,
   заправщик льёт из бидона или держит шланг (бак на вышке самотёком, закрытая заправка FIA), пилот выходит, если работает сам.
   Колесо, снятое с машины, пропадает с неё (u_tf = 2); поднятая домкратом машина висит на нём. Только у двух ближних машин.
   Одежда — по эпохе: куртка и кепи до 1920 года, светлый комбинезон, комбинезон цвета команды, огнеупорный костюм и шлем с 1994-го. */
const PC81={R:140,cars:2,walk:3.2,run:4.6,lift:0.12,M:new Float32Array(16),M2:new Float32Array(16),list:[]};
function kit81(y,col,role){const team=col||'#3a4a6a',light=c=>shade(c,0.35);
  if(role==='drv'){return {top:y<1950?'#6b5235':team,leg:y<1950?'#4a3a28':team,hat:y<1950?'leather':'helmet',hatC:y<1950?'#4a3524':'#e8e4dc',skin:'#d0a07a'};}
  if(y<1920)return {top:'#5b4f42',leg:'#3a332c',hat:'cap',hatC:'#4a4038',skin:'#cf9f7a'};
  if(y<1950)return {top:'#d9d3c2',leg:'#d1cab8',hat:'cap',hatC:'#cfc8b4',skin:'#cf9f7a'};
  if(y<1970)return {top:'#e6e2d6',leg:'#e0dccf',hat:'',hatC:'',skin:'#d2a37e'};
  if(y<1994)return {top:light(team),leg:shade(team,-0.1),hat:'',hatC:'',skin:'#d2a37e'};
  return {top:team,leg:shade(team,-0.15),hat:'helmet',hatC:'#f0ece4',skin:'#d2a37e'};}
// суставы позы (лицом к +z): бедро, колени, ступни, грудь, шея, голова, плечи, локти, кисти, инструмент
function pose81(name,fr){const J={hip:[0,0.95,0],kL:[-0.1,0.5,0],aL:[-0.1,0.08,0],kR:[0.1,0.5,0],aR:[0.1,0.08,0],ch:[0,1.36,0],nk:[0,1.5,0],hd:[0,1.63,0],
    sL:[-0.2,1.42,0],eL:[-0.24,1.12,0],hL:[-0.26,0.86,0.03],sR:[0.2,1.42,0],eR:[0.24,1.12,0],hR:[0.26,0.86,0.03],tool:''};
  const s=fr?-1:1;
  if(name==='walk'||name==='carry'){J.kL=[-0.1,0.52,0.13*s];J.aL=[-0.1,0.09,0.3*s];J.kR=[0.1,0.52,-0.1*s];J.aR=[0.1,0.12,-0.26*s];
    if(name==='walk'){J.eR=[0.24,1.13,0.1*s];J.hR=[0.26,0.88,0.2*s];J.eL=[-0.24,1.13,-0.1*s];J.hL=[-0.26,0.88,-0.2*s];}
    else{J.eL=[-0.26,1.16,0.2];J.hL=[-0.24,1.06,0.4];J.eR=[0.26,1.16,0.2];J.hR=[0.24,1.06,0.4];}}
  if(name==='kneel'||name==='kneelGun'||name==='help'){J.hip=[0,0.52,-0.06];J.kR=[0.13,0.52,0.3];J.aR=[0.13,0.08,0.3];J.kL=[-0.13,0.07,0.02];J.aL=[-0.13,0.09,-0.36];
    J.ch=[0,0.97,0.14];J.nk=[0,1.1,0.2];J.hd=[0,1.22,0.24];J.sL=[-0.19,1.0,0.16];J.sR=[0.19,1.0,0.16];
    if(name==='kneel'){J.eL=[-0.22,0.72,0.32];J.hL=[-0.12,0.44,0.52];J.tool='hammer';
      if(fr){J.eR=[0.24,1.05,0.3];J.hR=[0.2,1.18,0.42];}else{J.eR=[0.24,0.74,0.36];J.hR=[0.08,0.46,0.56];}}
    else if(name==='kneelGun'){J.eL=[-0.2,0.72,0.34];J.hL=[-0.06,0.46,0.52+(fr?0.01:0)];J.eR=[0.2,0.72,0.34];J.hR=[0.06,0.46,0.52];J.tool='gun';}
    else{J.eL=[-0.22,0.74,0.34];J.hL=[-0.14,0.5,0.56];J.eR=[0.22,0.74,0.34];J.hR=[0.14,0.5,0.56];}}
  if(name==='pour'){J.eL=[-0.22,1.3,0.22];J.hL=[-0.12,1.34,0.44];J.eR=[0.22,1.24,0.24];J.hR=[0.12,1.2+(fr?0.03:0),0.46];J.tool='can';}
  if(name==='hose'){J.ch=[0,1.32,0.1];J.nk=[0,1.45,0.14];J.hd=[0,1.57,0.17];J.sL=[-0.2,1.38,0.1];J.sR=[0.2,1.38,0.1];
    J.eL=[-0.22,1.08,0.3];J.hL=[-0.08,0.92,0.5];J.eR=[0.22,1.08,0.3];J.hR=[0.08,0.92+(fr?0.02:0),0.5];J.tool='nozzle';}
  if(name==='jack'){J.hip=[0,0.7,-0.25];J.kL=[-0.12,0.45,0.05];J.aL=[-0.12,0.08,-0.05];J.kR=[0.12,0.45,0.05];J.aR=[0.12,0.08,-0.05];
    J.ch=[0,1.1,-0.02];J.nk=[0,1.22,0.04];J.hd=[0,1.34,0.08];J.sL=[-0.19,1.13,0];J.sR=[0.19,1.13,0];
    const h=fr?0.42:0.66;J.eL=[-0.2,h+0.25,0.25];J.hL=[-0.08,h,0.45];J.eR=[0.2,h+0.25,0.25];J.hR=[0.08,h,0.45];}
  if(name==='bend'){J.ch=[0,1.22,0.28];J.nk=[0,1.32,0.4];J.hd=[0,1.4,0.5];J.sL=[-0.2,1.28,0.3];J.sR=[0.2,1.28,0.3];
    J.eL=[-0.22,1.06,0.46];J.hL=[-0.14,0.96+(fr?0.04:0),0.62];J.eR=[0.22,1.06,0.46];J.hR=[0.14,0.98,0.62];}
  return J;}
function pSph81(mb,c,rx,ry,rz,col,mat,nu,nv){nu=nu||10;nv=nv||6;const cc=Array.isArray(col)?col:hex2rgb(col);
  const P=(i,j)=>{const t=i/nu*6.2832,f=-1.5708+j/nv*3.1416,n=[Math.cos(f)*Math.cos(t),Math.sin(f),Math.cos(f)*Math.sin(t)];return [[c[0]+n[0]*rx,c[1]+n[1]*ry,c[2]+n[2]*rz],n];};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=P(i,j),b=P(i+1,j),d=P(i+1,j+1),e=P(i,j+1),m=v3n([a[1][0]+b[1][0]+d[1][0]+e[1][0],a[1][1]+b[1][1]+d[1][1]+e[1][1],a[1][2]+b[1][2]+d[1][2]+e[1][2]]);
    mb.polyN([a[0],b[0],d[0],e[0]],m,[a[1],b[1],d[1],e[1]],cc,mat);}}
function crew81Mesh(y,col,role,name,fr){const C=G3.cache,K=kit81(y,col,role),key='pc81|'+K.top+K.leg+K.hat+'|'+name+'|'+(fr?1:0);if(C[key])return C[key];
  const mb=new MB(),J=pose81(name,fr),sk=K.skin,cl=MID.cloth;
  const limb=(a,b,r0,r1,c,m)=>pCyl(mb,a,b,r0,r1,c,6,m===undefined?cl:m);
  limb(J.hip,J.kL,0.075,0.062,K.leg);limb(J.kL,J.aL,0.06,0.05,K.leg);limb(J.hip,J.kR,0.075,0.062,K.leg);limb(J.kR,J.aR,0.06,0.05,K.leg);
  [J.aL,J.aR].forEach(a=>pSph81(mb,[a[0],0.05,a[2]+0.05],0.055,0.055,0.13,'#2a2522',MID.leather,8,4));
  pCyl(mb,[J.hip[0],J.hip[1]-0.06,J.hip[2]],J.ch,0.16,0.18,K.top,8,cl);pCyl(mb,J.ch,J.nk,0.18,0.09,K.top,8,cl);
  limb(J.nk,[J.hd[0],J.hd[1]-0.06,J.hd[2]],0.05,0.05,sk,MID.skin);pSph81(mb,J.hd,0.088,0.11,0.095,sk,MID.skin);
  pSph81(mb,[J.hd[0],J.hd[1]-0.01,J.hd[2]+0.085],0.018,0.03,0.02,shade(sk,-0.08),MID.skin,5,3);   // нос
  // плечи, локти, колени — шарниры, чтобы руки и ноги не были «палками»
  [J.sL,J.sR].forEach(q=>pSph81(mb,q,0.07,0.065,0.07,K.top,cl,8,4));[J.eL,J.eR].forEach(q=>pSph81(mb,q,0.047,0.047,0.047,K.top,cl,6,3));[J.kL,J.kR].forEach(q=>pSph81(mb,q,0.066,0.066,0.066,K.leg,cl,6,3));
  pSph81(mb,[J.hip[0],J.hip[1]-0.02,J.hip[2]],0.17,0.09,0.12,K.leg,cl,8,4);
  if(K.hat==='cap'){pSph81(mb,[J.hd[0],J.hd[1]+0.05,J.hd[2]-0.005],0.1,0.075,0.105,K.hatC,cl,10,4);pBox(mb,J.hd[0],J.hd[1]+0.045,J.hd[2]+0.12,0.075,0.012,0.045,shade(K.hatC,-0.15),cl);}
  else if(K.hat==='helmet'||K.hat==='leather'){pSph81(mb,[J.hd[0],J.hd[1]+0.015,J.hd[2]-0.005],0.122,0.13,0.13,K.hatC,K.hat==='helmet'?MID.paint:MID.leather,12,6);
    if(K.hat==='helmet')pBox(mb,J.hd[0],J.hd[1]-0.02,J.hd[2]+0.1,0.085,0.055,0.03,'#20262c',MID.glass);}
  else pSph81(mb,[J.hd[0],J.hd[1]+0.035,J.hd[2]-0.012],0.094,0.085,0.1,'#2c241c',MID.matte,10,4);
  limb(J.sL,J.eL,0.052,0.045,K.top);limb(J.eL,J.hL,0.045,0.038,K.top);limb(J.sR,J.eR,0.052,0.045,K.top);limb(J.eR,J.hR,0.045,0.038,K.top);
  [J.hL,J.hR].forEach(h=>pSph81(mb,[h[0],h[1]-0.03,h[2]+0.01],0.04,0.05,0.035,sk,MID.skin,6,4));
  const h=J.hR;
  if(J.tool==='hammer'){const d=v3n([h[0]-J.eR[0],h[1]-J.eR[1],h[2]-J.eR[2]]),e=[h[0]+d[0]*0.28,h[1]+d[1]*0.28,h[2]+d[2]*0.28];limb(h,e,0.016,0.016,'#7a5a3a',MID.wood);pCyl(mb,[e[0]-0.06,e[1],e[2]],[e[0]+0.06,e[1],e[2]],0.04,0.04,'#b8733a',8,MID.metal);}
  if(J.tool==='gun'){pCyl(mb,[0,h[1],h[2]-0.12],[0,h[1],h[2]+0.14],0.05,0.04,'#2d2f33',8,MID.metal);pCyl(mb,[0,h[1]-0.02,h[2]-0.12],[0,h[1]-0.25,h[2]-0.3],0.012,0.012,'#1b1b1b',4,MID.tyre);}
  if(J.tool==='can'){pBox(mb,0,h[1]-0.14,h[2]+0.08,0.13,0.3,0.08,'#9c2a22',MID.paint,0);pCyl(mb,[0,h[1]+0.1,h[2]+0.16],[0,h[1]-0.1,h[2]+0.42],0.025,0.015,'#8a8a86',6,MID.metal);}
  if(J.tool==='nozzle')pCyl(mb,[0,h[1],h[2]],[0,h[1]-0.08,h[2]+0.3],0.045,0.03,'#5a5c60',8,MID.metal);
  return C[key]=g3Mesh(mb);}
// реквизит: колесо (ось по x), бидон, домкрат, бак на вышке, заправочная установка, отрезок шланга
function prop81(k){const C=G3.cache,key='pp81|'+k;if(C[key])return C[key];const mb=new MB();
  if(k==='wheel'){pCyl(mb,[-0.5,0,0],[0.5,0,0],1,1,'#1d1d1e',16,MID.tyre);pCyl(mb,[0.5,0,0],[0.56,0,0],0.68,0.25,'#9a9a96',12,MID.metal);pCyl(mb,[-0.5,0,0],[-0.56,0,0],0.68,0.25,'#9a9a96',12,MID.metal);}
  if(k==='tyre'){pCyl(mb,[-0.5,0,0],[0.5,0,0],1,1,'#262422',16,MID.tyre,false);}
  if(k==='jack'){pBox(mb,0,0,0,0.12,0.14,0.22,'#c33a26',MID.paint);pCyl(mb,[0,0.1,-0.2],[0,0.75,-0.9],0.025,0.025,'#c33a26',6,MID.paint);}
  if(k==='hjack'){pBox(mb,0,0,0,0.09,0.2,0.09,'#3a3a3c',MID.metal);pCyl(mb,[0,0.15,0],[0,0.35,-0.45],0.015,0.015,'#3a3a3c',4,MID.metal);}
  if(k==='tower'){[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]].forEach(([x,z])=>pCyl(mb,[x,0,z],[x*0.8,2.6,z*0.8],0.04,0.04,'#5a5e64',4,MID.metal));pCyl(mb,[0,2.6,0],[0,3.6,0],0.55,0.55,'#b8b4aa',14,MID.metal);pCyl(mb,[0,2.6,0],[0,0.4,0.4],0.05,0.05,'#1e1e1e',6,MID.tyre);}
  if(k==='rig'){pBox(mb,0,0,0,0.45,1.3,0.35,'#d8d4cc',MID.paint);pBox(mb,0,1.3,0,0.2,0.25,0.2,'#c33a26',MID.paint);}
  if(k==='drum'){pCyl(mb,[0,0,0],[0,0.9,0],0.3,0.3,'#7a2a22',12,MID.paint);pBox(mb,0.36,0,0,0.06,0.8,0.06,'#5a5a5a',MID.metal);}
  if(k==='can'){pBox(mb,0,0,0,0.13,0.32,0.08,'#9c2a22',MID.paint);}
  if(k==='hose'){pCyl(mb,[0,0,0],[0,0,1],1,1,'#1b1b1b',6,MID.tyre,false);}
  return C[key]=g3Mesh(mb);}
// машина в стоянке: где кто, что держит; возвращает {crew:[…], props:[…], lift:[перед, зад], off:{угол: 1 — без шины, 2 — без колеса}}
function pitScene81(c){const J=c.job81,m=c.spec3?r3dCarMesh(c.spec3,true):null;if(!J||!m||!c.v3||!c.v3.mat)return null;
  const t=pitJobT81(c);if(t<0)return null;const T=R.trk,P=J.P,y=R.rc.y,cw=m.cw,len=m.len,M=c.v3.mat,rt=[M[0],M[1],M[2]],fw=[M[8],M[9],M[10]];
  const nn=T.N[c.idx]||[1,0],sdW=T.pit?T.pit.sd:1,out=[nn[0]*sdW,0,nn[1]*sdW],sOut=(out[0]*rt[0]+out[2]*rt[2])>=0?1:-1;
  const hw=Math.max(0.7,...cw.filter(Boolean).map(w=>Math.abs(w[0])+w[3]*0.35));
  const rear=len[0],front=len[1],fuelRear=y<1960,fast=P.crew>=7;
  // цели работ (в осях машины): x — вправо, z — вперёд; f — куда смотрит
  const tgt=j=>{const k=j.k;if(k==='wheel'||k==='help'){const w=cw[j.c]||[sOut*0.7,0.3,j.c<2?1.2:-1.2,0.32],sx=w[0]<0?-1:1,x=w[0]+sx*(0.55+w[3]*0.3),dz=k==='help'?(w[2]>0?0.7:-0.7):0;return {p:[x,w[2]+dz],f:[-sx,0]};}
    if(k==='fuel')return fuelRear?{p:[0,rear-0.55],f:[0,1]}:{p:[sOut*(hw+0.5),0],f:[-sOut,0]};
    if(k==='vent')return fuelRear?{p:[sOut*0.7,rear-0.5],f:[0,1]}:{p:[sOut*(hw+0.5),-0.9],f:[-sOut,0]};
    if(k==='jack'||k==='down'){const e=j.e==='f';return e?{p:[0,front+0.9],f:[0,-1]}:{p:[fuelRear?-sOut*0.6:0,rear-0.9],f:[0,1]};}
    if(k==='fix')return {p:[sOut*0.35,(y<1960?front-0.5:rear+0.5)],f:[-sOut*0.4,y<1960?-0.9:0.9]};
    return {p:[sOut*(hw+1.5),0],f:[-sOut,0]};};
  const home=(i,w)=>{if(w.r==='drv'||w.r==='rm')return {p:[sOut*(hw+0.25),w.r==='rm'?0.1:-0.3],f:[sOut,0]};const row=Math.floor(i/6),col=i%6;return {p:[sOut*(hw+2.2+row*0.9),-2.3+col*0.92],f:[-sOut,0]};};
  const crew=[],props=[],off=[0,0,0,0];let lf=0,lr=0;
  const byW=J.W.map(()=>[]);J.jobs.forEach(j=>byW[j.w].push(j));
  byW.forEach((L,i)=>{const w=J.W[i],h=home(i,w);L.sort((a,b)=>a.a-b.a);let pos=h.p,face=h.f,pose='stand',carry=null,done=false,spd=fast?PC81.run:PC81.walk;
    let prev=h;for(let q=0;q<=L.length;q++){const j=L[q];
      if(!j){// всё сделано — назад к стенке
        const d=Math.hypot(h.p[0]-prev.p[0],h.p[1]-prev.p[1]),last=L[L.length-1],t0=last?last.b:0,tt=d/spd;
        if(t<t0+tt&&last){const u=(t-t0)/Math.max(0.01,tt);pos=[prev.p[0]+(h.p[0]-prev.p[0])*u,prev.p[1]+(h.p[1]-prev.p[1])*u];face=[h.p[0]-prev.p[0],h.p[1]-prev.p[1]];pose=last.k==='wheel'&&P.wheel!=='tyre'?'carry':'walk';if(pose==='carry')carry='wheel';}
        else{pos=h.p;face=h.f;pose='stand';}
        done=true;break;}
      const g=tgt(j),d=Math.hypot(g.p[0]-prev.p[0],g.p[1]-prev.p[1]),tt=d/spd;
      if(t<j.a-tt){pos=prev.p;face=prev.f;pose='stand';break;}
      if(t<j.a){const u=clamp((t-(j.a-tt))/Math.max(0.01,tt),0,1);pos=[prev.p[0]+(g.p[0]-prev.p[0])*u,prev.p[1]+(g.p[1]-prev.p[1])*u];face=[g.p[0]-prev.p[0],g.p[1]-prev.p[1]];
        pose=j.k==='wheel'&&P.wheel!=='tyre'?'carry':'walk';if(pose==='carry')carry='wheel';break;}
      if(t<j.b){pos=g.p;face=g.f;const u=(t-j.a)/Math.max(0.01,j.b-j.a);
        pose=j.k==='wheel'?(P.wheel==='gun'?'kneelGun':'kneel'):j.k==='help'?'help':j.k==='fuel'?(P.fuel==='can'?'pour':'hose'):j.k==='vent'?'hose':j.k==='jack'||j.k==='down'?'jack':j.k==='fix'?'bend':'stand';
        if(j.k==='wheel'){if(P.wheel==='tyre'){if(u>0.15&&u<0.85)off[j.c]=Math.max(off[j.c],1);}else if(u>0.3&&u<0.65)off[j.c]=2;
          const cwk=cw[j.c];if(cwk){const sx=cwk[0]<0?-1:1;
            if(P.wheel==='tyre'){if(u>0.15)props.push({k:'tyre',p:[cwk[0]+sx*(0.7+cwk[3]),0.04,cwk[2]+0.3],ax:'flat',r:cwk[3]});}
            else{if(u<0.65)props.push({k:'wheel',p:[cwk[0]+sx*(u>0.3?0.25:0.95),u>0.3?cwk[1]:cwk[3]*0.32,cwk[2]+(u>0.3?0:0.55)],ax:u>0.3?'x':'flat',r:cwk[3]});
              if(u>0.3)props.push({k:'wheel',p:[cwk[0]+sx*0.95,cwk[3]*0.32,cwk[2]-0.55],ax:'flat',r:cwk[3]});}}}
        break;}
      prev=g;}
    // в поднятой машине: домкрат
    crew.push({p:pos,f:face,pose,role:w.r,carry,fr:Math.floor((t*(pose==='walk'||pose==='carry'?2.6:3.2)+i*0.37))%2});});
  // домкраты: подъём по ходу работы, машина висит до «опустить»
  ['f','r'].forEach(e=>{const up=J.jobs.find(j=>j.k==='jack'&&j.e===e);if(!up||t<up.a)return;const dn=J.jobs.find(j=>j.k==='down'&&j.e===e),uu=j=>clamp((t-j.a)/Math.max(0.01,j.b-j.a),0,1);
    const v=t<up.b?uu(up):!dn||t<dn.a?1:t<dn.b?1-uu(dn):0;if(e==='f')lf=v*PC81.lift;else lr=v*PC81.lift;
    if(!dn||t<dn.b+0.6)props.push({k:P.jack==='lever'?'jack':'hjack',p:[e==='f'?0:(fuelRear?-sOut*0.6:0),0,e==='f'?front+0.35:rear-0.35],ax:e});});
  // заправочная установка у бокса
  if(P.fuel==='grav'||P.fuel==='rig'||P.fuel==='hose')props.push({k:P.fuel==='grav'?'tower':P.fuel==='rig'?'rig':'drum',p:[sOut*(hw+2.6),0,fuelRear?rear-0.8:0.6],ax:'up',hose:true});
  return {crew,props,lift:[lf,lr],off,rt,fw,M,sOut,fuelRear,hw,rear,front};}
// подъём машины и снятые колёса — при отрисовке машины
{const f0=r3dCarUniforms;r3dCarUniforms=function(P,c,st,m){f0.apply(this,arguments);try{const S=c.pc81;if(!S||c.pitRail!==2)return;const gl=G3.gl;
    const [lf,lr]=S.lift;if(lf||lr){const M=PC81.M2;M.set(st.mat);const wb=Math.max(1.5,S.front-S.rear),h=(lf+lr)/2,a=Math.atan2(lf-lr,wb),ca=Math.cos(a),sa=Math.sin(a);
      // поворот вокруг поперечной оси машины и подъём
      const up=[M[4],M[5],M[6]],fw=[M[8],M[9],M[10]];const nu=[up[0]*ca-fw[0]*sa,up[1]*ca-fw[1]*sa,up[2]*ca-fw[2]*sa],nf=[fw[0]*ca+up[0]*sa,fw[1]*ca+up[1]*sa,fw[2]*ca+up[2]*sa];
      M[4]=nu[0];M[5]=nu[1];M[6]=nu[2];M[8]=nf[0];M[9]=nf[1];M[10]=nf[2];M[13]+=h;gl.uniformMatrix4fv(P.u.u_model,false,M);}
    if(P.u.u_tf&&S.off.some(v=>v)){const f=st.tf||[0,0,0,0];gl.uniform4f(P.u.u_tf,S.off[0]||f[0],S.off[1]||f[1],S.off[2]||f[2],S.off[3]||f[3]);}}catch(e){errQuiet(e);}};}
// пилот вышел из машины: у машины — облик без экипажа
{const f0=r3dCarMesh;r3dCarMesh=function(spec,near){if(!spec||!spec.out81)return f0.apply(this,arguments);
  const key='out81|'+(spec.dmgV||'')+'|'+(spec.key||'')+'|'+[spec.style,spec.color,spec.wheel,spec.b,spec.y,spec.num||0,spec.liv84?spec.liv84.k:''].join('|')+(near?'|h':'|l');let m=R3.carM.get(key);if(m)return m;
  const base=f0(Object.assign({},spec,{out81:0}),near);let M=carModel(Object.assign({},spec,{lod:near?'hi':'lo',crew:0}));if(spec.dmgV&&typeof dmgMesh81==='function')M=dmgMesh81(M,spec.dmgV);
  const op=new MB(),gl=new MB();mbFromMesh(op,M,{lift:0.004,step:0.0016,glass:gl,car:true});m=Object.assign({},base,{op:g3Mesh(op),gl:g3Mesh(gl)});R3.carM.set(key,m);return m;};}
function pc81Frame(c){const S=c.pc81;const want=!!(S&&c.job81&&c.job81.drvOut&&S.crew.some(q=>q.role==='drv'&&q.pose!=='stand'||q.role==='drv'&&Math.hypot(q.p[0],q.p[1])>c.pc81.hw+0.1));
  if(!c.spec3)return;if(want&&!c.spec3.out81)c.spec3=Object.assign({},c.spec3,{out81:1});else if(!want&&c.spec3.out81)c.spec3=Object.assign({},c.spec3,{out81:0});}
// кадр: сцены у ближних машин в боксах и их отрисовка
function r3dPitCrewDraw(E,bw,bh){if(!R||!R.trk||!R.trk.pit||!R3.eye)return;const e=R3.eye,L=PC81.list;L.length=0;
  for(const c of R.cars){if(c.pc81&&c.pitRail!==2){c.pc81=null;if(c.spec3&&c.spec3.out81)c.spec3=Object.assign({},c.spec3,{out81:0});}
    if(c.pitRail===2&&c.job81){const d=Math.hypot(c.x-e[0],c.z-e[2]);if(d<PC81.R)L.push([d,c]);}}
  L.sort((a,b)=>a[0]-b[0]);if(L.length>PC81.cars)L.length=PC81.cars;if(!L.length)return;
  const gl=G3.gl,P=r3dUse('lit',E,bw,bh);gl.uniform4f(P.u.u_lamp,0,0,E.lamp,0);gl.disable(gl.CULL_FACE);const Mx=PC81.M,y=R.rc.y;
  for(const [,c] of L){let S=null;try{S=pitScene81(c);}catch(err){errQuiet(err);}c.pc81=S;if(!S)continue;pc81Frame(c);
    const M=S.M,rt=S.rt,fw=S.fw,o=[M[12],M[13],M[14]],gy=c.v3.y!=null?c.v3.y:o[1];
    const W=(x,z,yy)=>[o[0]+rt[0]*x+fw[0]*z,(yy||0)+gy,o[2]+rt[2]*x+fw[2]*z];
    const dirW=(fx,fz)=>v3n([rt[0]*fx+fw[0]*fz,0,rt[2]*fx+fw[2]*fz]);
    const put=(mesh,p,f,sc)=>{if(!mesh)return;const F=dirW(f[0],f[1]),R_=[F[2],0,-F[0]];m4basis(Mx,[R_[0]*sc,0,R_[2]*sc],[0,sc,0],[F[0]*sc,0,F[2]*sc],p);gl.uniformMatrix4fv(P.u.u_model,false,Mx);g3Draw(mesh);};
    for(const q of S.crew){const mesh=crew81Mesh(y,c.color,q.role,q.pose==='stand'?'walk':q.pose,q.pose==='stand'?0:q.fr);
      if(q.pose==='stand'){const ms=crew81Mesh(y,c.color,q.role,'stand',0);put(ms,W(q.p[0],q.p[1]),q.f,1);}else put(mesh,W(q.p[0],q.p[1]),q.f,1);
      if(q.carry==='wheel'){const F=dirW(q.f[0],q.f[1]),p=W(q.p[0],q.p[1],1.0);p[0]+=F[0]*0.42;p[2]+=F[2]*0.42;
        const R_=[F[2],0,-F[0]],s=0.32;m4basis(Mx,[F[0]*0.2,0,F[2]*0.2],[0,s,0],[R_[0]*s,0,R_[2]*s],p);gl.uniformMatrix4fv(P.u.u_model,false,Mx);g3Draw(prop81('wheel'));}}
    for(const pr of S.props){const r=pr.r||0.32;
      if(pr.k==='wheel'||pr.k==='tyre'){const p=W(pr.p[0],pr.p[2],pr.p[1]),wd=r*0.6;
        if(pr.ax==='flat'){// плашмя: ось колеса — вверх
          Mx.set([0,wd,0,0, rt[0]*r,0,rt[2]*r,0, fw[0]*r,0,fw[2]*r,0, p[0],p[1]+0.02,p[2],1]);}
        else m4basis(Mx,[rt[0]*wd,0,rt[2]*wd],[0,r,0],[fw[0]*r,0,fw[2]*r],p);
        gl.uniformMatrix4fv(P.u.u_model,false,Mx);g3Draw(prop81(pr.k));continue;}
      if(pr.k==='jack'||pr.k==='hjack'){put(prop81(pr.k),W(pr.p[0],pr.p[2]),pr.ax==='f'?[0,-1]:[0,1],1);continue;}
      if(pr.k==='tower'||pr.k==='rig'||pr.k==='drum'){const p=W(pr.p[0],pr.p[2]);put(prop81(pr.k),p,[-S.sOut,0],1);
        // шланг до заправщика, пока льют
        const fq=S.crew.find(q=>q.pose==='hose');if(fq&&pr.hose){const top=[p[0],p[1]+(pr.k==='tower'?0.4:pr.k==='rig'?1.0:0.5),p[2]],F=dirW(fq.f[0],fq.f[1]),nz=W(fq.p[0],fq.p[1],0.9);nz[0]+=F[0]*0.5;nz[2]+=F[2]*0.5;
          const mid=[(top[0]+nz[0])/2,Math.min(top[1],nz[1])-0.35,(top[2]+nz[2])/2];[[top,mid],[mid,nz]].forEach(([a,b])=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,z=[d[0]/l,d[1]/l,d[2]/l],u0=Math.abs(z[1])<0.9?[0,1,0]:[1,0,0],x=v3n(v3x(u0,z)),yv=v3x(z,x),r=0.035;
            Mx.set([x[0]*r,x[1]*r,x[2]*r,0, yv[0]*r,yv[1]*r,yv[2]*r,0, d[0],d[1],d[2],0, a[0],a[1],a[2],1]);gl.uniformMatrix4fv(P.u.u_model,false,Mx);g3Draw(prop81('hose'));});}
        continue;}}}
  gl.enable(gl.CULL_FACE);}
{const f0=r3dTrainDraw;r3dTrainDraw=function(E,bw,bh){f0.apply(this,arguments);try{r3dPitCrewDraw(E,bw,bh);}catch(e){console.warn('pitcrew81',e);}};}
