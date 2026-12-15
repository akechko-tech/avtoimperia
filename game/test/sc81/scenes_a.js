/* сцены 1–4: Ле-Ман ночью, женевский салон, улица у дилера 1925, Додж-Сити */
(function(){const SC=window.SC81,H=SC.H;
const lcolor=(c)=>SC.lin(c);
// ---------- Ле-Ман · 1966 (ночь, трасса, боксы, трибуны) ----------
SC.scenes.fordfer=function(r){const lights=[],pools=[],cones=[];
  const GT={lg:'fd_gt40',paint:'#14171d',y:1966,spec:{nv:1}},FE={lg:'h80_ferrari_105',paint:'#c0141c',y:1966,spec:{style:'sport',mq:1}};
  const A=[{x:-2.8,z:0.6,yaw:0.8},{x:2.8,z:0.6,yaw:-0.8}];
  A.forEach(a=>{const f=[Math.sin(a.yaw),Math.cos(a.yaw)];cones.push({from:[a.x+f[0]*2.0,0.62,a.z+f[1]*2.0],dir:[f[0],0,f[1]],len:10,w0:0.7,w1:3.0,a:0.2,c:[255,238,200]});});
  return {
    cam:{eye:[0.2,1.2,10.6],tgt:[0,1.2,0],fov:34,far:800,shift:-0.1},
    L:{sun:v3n([-0.3,0.7,0.6]),sunC:[0.8,0.72,0.56],skyC:[0.07,0.09,0.17],gndC:[0.035,0.032,0.04],hzC:[0.07,0.09,0.17],zeC:[0.02,0.035,0.09],fogD:0.004,exp:1.05},
    sh:{c:[0,0,-4],S:26},
    cars:[Object.assign({car:GT,roofFix:0.88,lamps:[0.3,1,0,0]},A[0]),Object.assign({car:FE,lamps:[0.3,1,0,0]},A[1])],
    env(mb,rnd){
      H.patch(mb,-110,-130,110,40,1.6,'#25272c',0.09,MID.matte,0,rnd);
      for(let x=-108;x<108;x+=3.2)pBox(mb,x,0.003,-7.6,1.1,0.01,0.14,(Math.floor(x/3.2)%2?'#c4161c':'#e9e6df'),MID.matte);
      pBox(mb,0,0.004,9.6,110,0.01,0.1,'#cfccc2',MID.matte);pBox(mb,0,0.004,-5.4,110,0.01,0.1,'#cfccc2',MID.matte);
      for(let x=-100;x<100;x+=7)pBox(mb,x,0.004,2.2,1.6,0.01,0.09,'#cfccc2',MID.matte);
      pBox(mb,0,0,-8.9,110,0.8,0.08,'#80868e',MID.metal);for(let x=-108;x<108;x+=3)pBox(mb,x,0,-9,0.06,0.92,0.06,'#4a4f56',MID.metal);
      pBox(mb,0,0,-11.8,110,1.05,0.35,'#7d7d79',MID.wall);H.patch(mb,-110,-16,110,-12,2,'#2f3136',0.08,MID.matte,0.002,rnd);
      // боксы
      for(let i=-6;i<=6;i++){const x=i*9.3;H.bldg(mb,{x,z:-19.8,w:8.3,d:7,h:3.7,col:i%2?'#77746e':'#827a6e',roof:'flat',rcol:'#3e3b38'},rnd);
        H.glowRect(mb,x,1.75,-16.27,0,5.0,2.4,['#d9a058','#e8b46a','#cf8f48'][((i+6)%3)],0.03);pBox(mb,x,0,-16.1,2.6,0.04,0.6,'#8f8878',MID.matte);}
      // трибуна: ступени, огни зрителей, сплошная спинка и навес
      for(let k=0;k<6;k++){const z=-44-k*2.2,h=1.8+k*1.3;pBox(mb,0,0,z,90,h,1.1,k%2?'#4a4742':'#55524c',MID.wall);H.windows(mb,0,z+1.11,0,88,h-1.0,1,70,0.9,0.7,1,'#ffb070','#1a1c22',null,rnd,0.6);}
      pBox(mb,0,0,-57.5,92,14,0.4,'#202226',MID.wall);pBox(mb,0,11.6,-51,92,0.35,7,'#2c2c31',MID.roof);for(let x=-88;x<=88;x+=22)pBox(mb,x,0,-45,0.22,11.6,0.22,'#2a2b30',MID.metal);
      // диспетчерская башня справа
      H.bldg(mb,{x:34,z:-27,w:9,d:6,h:9,col:'#8a867c',rcol:'#3a3836',win:{rows:3,cols:5,ww:1.0,hh:1.3,gap:2.5,frac:0.8,fy:1.1,sides:false},lit:'#ffd890',dark:'#222831',frame:'#9a968a'},rnd);
      // мачты прожекторов
      for(const x of [-60,-33,-8,17,44,70]){H.cyl(mb,[x,0,-21],[x,16,-21],0.24,0.14,'#44474e',6);pBox(mb,x,16,-21,1.8,0.6,0.5,'#fff0d0',MID.glow);lights.push({p:[x,16.3,-20.5],r:6,a:0.7,c:[255,238,205]});
        pools.push({p:[x,0.02,-4],r:15,rz:9,a:0.05,c:[255,222,160]});}
      // колесо обозрения ярмарки
      {const cx=-58,cy=16,R=13,z=-92;for(let i=0;i<28;i++){const t=i/28*6.2832,t2=(i+1)/28*6.2832;H.cyl(mb,[cx+Math.cos(t)*R,cy+Math.sin(t)*R,z],[cx+Math.cos(t2)*R,cy+Math.sin(t2)*R,z],0.1,0.1,'#d5cfc0',4,MID.glow);}
        for(let i=0;i<14;i++){const t=i/14*6.2832;H.cyl(mb,[cx,cy,z],[cx+Math.cos(t)*R,cy+Math.sin(t)*R,z],0.05,0.05,'#8f8a80',4);pBox(mb,cx+Math.cos(t)*R,cy+Math.sin(t)*R-0.7,z,0.5,0.8,0.4,['#ff5a3a','#4ab0ff','#ffd33a','#7cf06a'][i%4],MID.glow);}
        H.cyl(mb,[cx-5,0,z],[cx,cy,z],0.2,0.2,'#555',5);H.cyl(mb,[cx+5,0,z],[cx,cy,z],0.2,0.2,'#555',5);lights.push({p:[cx,cy,z],r:60,a:0.18,c:[255,200,150]});}
      for(let i=0;i<40;i++){const x=-130+i*6.8+rnd()*3;H.tree(mb,x,-70-rnd()*30,2.6+rnd()*1.4,'night',rnd);}
      for(let i=0;i<10;i++)H.person(mb,-26+i*5.4+rnd()*2,-10.4-rnd()*0.3,rnd()*0.6-0.3,1966,'crowd','fr',i);
      for(let i=-6;i<=6;i++)pools.push({p:[i*9.3,0.02,-13.4],r:4.5,rz:2.2,a:0.12,c:[255,200,130]});
    },
    lights,pools,cones,bloom:{b:1.1,c:2.0,r:8,a:0.6},vig:0.5,
    back(X){const {c,W,hy}=X;H.sky(X,[[0,[2,4,14]],[0.55,[9,16,40]],[1,[40,50,82]]]);H.stars(X,220,hy*0.8,11);
      const g=c.createRadialGradient(W*0.72,hy,4,W*0.72,hy,W*0.5);g.addColorStop(0,'rgba(220,150,90,.4)');g.addColorStop(1,'rgba(220,150,90,0)');c.fillStyle=g;c.fillRect(0,0,W,hy+2);H.ridge(X,'#0a101c',7,1,3,6);}
  };};
// ---------- салон (Женева 1966, Турин 1974): зал с отражающим полом, подиумами, прожекторами ----------
function salonEnv(mb,rnd,o,lights,pools){
  const wall=o.wall||'#2b3447',pil=o.pil||'#3c4760',W2=44;
  pBox(mb,0,0,-19,W2,13,0.4,wall,MID.wall);                                  // задняя стена
  for(let x=-W2+3;x<=W2-3;x+=5.5){pBox(mb,x,0,-18.4,0.45,12,0.3,pil,MID.wall);}
  pBox(mb,-W2,0,-6,0.4,13,13,wall,MID.wall);pBox(mb,W2,0,-6,0.4,13,13,wall,MID.wall);
  pBox(mb,0,12.4,-8,W2,0.6,12,'#16181d',MID.matte);                           // потолок
  // большие цветные панели на стене (без надписей)
  (o.panels||[]).forEach(p=>{pBox(mb,p.x,p.y,-18.1,p.w/2,p.h,0.1,p.c,p.glow?MID.glow:MID.cloth);});
  // ферма потолка и прожекторы
  for(let x=-W2+2;x<=W2-2;x+=4){pBox(mb,x,11.3,-6,0.18,0.28,13,'#2a2c31',MID.metal);}
  for(let z=-16;z<=6;z+=4){pBox(mb,0,11.2,z,W2,0.22,0.16,'#2a2c31',MID.metal);}
  for(let x=-30;x<=30;x+=5)for(const z of [-10,-3,4]){H.cyl(mb,[x,11.2,z],[x,10.5,z],0.05,0.05,'#222',4);pBox(mb,x,10.1,z,0.3,0.4,0.3,'#fff2d8',MID.glow);}
  (o.hang||[]).forEach(h=>{H.cyl(mb,[h.x,12.4,h.z],[h.x,h.y+h.h,h.z],0.04,0.04,'#2b2b2b',4);pBox(mb,h.x,h.y,h.z,h.w/2,h.h,0.06,h.c,MID.cloth);});
  // подиумы
  (o.plat||[]).forEach(p=>{pTrunk(mb,p.x,0,p.z,p.x,0.26,p.z,p.r,p.r*0.98,o.platc||'#a8a49c',40,MID.paint);pTrunk(mb,p.x,0.26,p.z,p.x,0.27,p.z,p.r*0.97,p.r*0.97,o.top||'#c9c5bc',40,MID.paint);
    pTrunk(mb,p.x,0.05,p.z,p.x,0.12,p.z,p.r*1.02,p.r*1.02,o.ring||'#ffcf7a',40,MID.glow);});
  // стойки с канатом
  (o.rope||[]).forEach(q=>{const pts=q;for(let i=0;i<pts.length;i++){const p=pts[i];H.cyl(mb,[p[0],0,p[1]],[p[0],0.9,p[1]],0.035,0.035,'#d8d2c0',6,MID.metal);pBox(mb,p[0],0.9,p[1],0.07,0.04,0.07,'#d8d2c0',MID.metal);
    if(i<pts.length-1){const n=pts[i+1];H.cyl(mb,[p[0],0.82,p[1]],[n[0],0.82,n[1]],0.025,0.025,'#a0202a',5,MID.cloth);}}});
  (o.people||[]).forEach((p,i)=>H.person(mb,p[0],p[1],p[2],o.y,p[3]||'gent','fr',(o.seed||'s')+i));
}
function salonFloor(fb,rnd){H.patch(fb,-44,-19,44,24,2.2,'#25272d',0.12,170,0,rnd);}
const salonL=()=>({sun:v3n([-0.3,0.85,0.45]),sunC:[1.1,1.04,0.94],skyC:[0.36,0.35,0.35],gndC:[0.1,0.09,0.09],hzC:[0.1,0.09,0.1],zeC:[0.2,0.2,0.22],fogD:0.0,exp:1.0});
SC.scenes.lambofer=function(r){const lights=[],pools=[];
  const MI={lg:'lb_miura',paint:'#d9a21b',y:1966,spec:{nv:1}},FE={lg:'h80_ferrari_104',paint:'#c0141c',y:1964};
  for(const x of [-3.5,3.5])pools.push({p:[x,0.3,0.4],r:5,rz:4,a:0.22,c:[255,235,200]});
  for(let x=-30;x<=30;x+=5)for(const z of [-10,-3,4])lights.push({p:[x,10.1,z],r:z>0?2.5:1.2,a:0.6,c:[255,244,224]});
  return {cam:{eye:[0,1.35,10.8],tgt:[0,1.15,0],fov:33,far:200,shift:-0.04},L:salonL(),sh:{c:[0,0,0],S:14},floorY:0,
    cars:[{car:MI,roofFix:0.88,x:3.5,z:0.3,yaw:-0.82,y:0.27},{car:FE,x:-3.5,z:0.3,yaw:0.82,y:0.27}],
    env(mb,rnd){salonEnv(mb,rnd,{y:1966,seed:'g',wall:'#232c3d',panels:[{x:-14,y:2.5,w:9,h:7,c:'#7a1a22'},{x:0,y:2.5,w:9,h:7,c:'#c9c2ae'},{x:14,y:2.5,w:9,h:7,c:'#1b3f78'}],
      plat:[{x:-3.5,z:0.3,r:2.9},{x:3.5,z:0.3,r:2.9}],hang:[{x:-10,z:-10,y:8,h:3,w:4,c:'#b8322a'},{x:10,z:-10,y:8,h:3,w:4,c:'#2a5aa8'}],
      rope:[[[-9,5],[-9,8],[-5,8.6]],[[9,5],[9,8],[5,8.6]]],people:[[-8,-3.5,0.5],[8.5,-4,-0.6],[-1.3,-5.5,0.1,'town'],[1.5,-6,0.2],[-12,-1,0.9],[12,0,-0.8,'town']]},lights,pools);},
    floor:salonFloor,lights,pools,bloom:{b:1.15,c:1.8,r:8,a:0.45},vig:0.4,
    back(X){const {c,W,H:HH}=X;c.fillStyle='#14161c';c.fillRect(0,0,W,HH);}};};
SC.scenes.hyundai68=function(r){const lights=[],pools=[];
  const PO={kind:'people',paint:'#c48a25',y:1975};
  pools.push({p:[0,0.3,0.2],r:5.5,rz:4.2,a:0.24,c:[255,238,205]});
  for(let x=-30;x<=30;x+=5)for(const z of [-10,-3,4])lights.push({p:[x,10.1,z],r:z>0?2.5:1.2,a:0.6,c:[255,246,230]});
  return {cam:{eye:[1.8,1.25,8.2],tgt:[0.1,1.0,0],fov:33,far:200,shift:-0.03},L:salonL(),sh:{c:[0,0,0],S:14},floorY:0,
    cars:[{car:PO,x:0,z:0.2,yaw:0.62,y:0.27,lod:'hd'}],
    env(mb,rnd){salonEnv(mb,rnd,{y:1975,seed:'t',wall:'#a8a08e',pil:'#8e8672',top:'#b8c0cc',platc:'#3a4a68',ring:'#fff0c0',panels:[{x:-12,y:2,w:8,h:8,c:'#b3342b'},{x:12,y:2,w:8,h:8,c:'#2e5b9a'},{x:0,y:3,w:10,h:6,c:'#f0eadb'}],
      plat:[{x:0,z:0.2,r:3.2}],hang:[{x:-7,z:-9,y:7,h:2.6,w:3,c:'#2e5b9a'},{x:7,z:-9,y:7,h:2.6,w:3,c:'#b3342b'},{x:0,z:-12,y:7.6,h:2.6,w:3,c:'#e8c040'}],
      rope:[[[-8,4],[-8,8],[-3,9]],[[8,4],[8,8],[3,9]]],people:[[-6.5,-3,0.6,'town'],[7,-4,-0.7],[-3.5,-6,0.2,'town'],[4,-6.5,-0.1],[-10.5,0.5,1.0],[11,-1,-1.0,'town']]},lights,pools);},
    floor:salonFloor,lights,pools,bloom:{b:1.1,c:1.7,r:8,a:0.4},vig:0.35,
    back(X){const {c,W,H:HH}=X;c.fillStyle='#2a2c32';c.fillRect(0,0,W,HH);}};};
// ---------- дневной свет ----------
const dayL=(o)=>Object.assign({sun:v3n([-0.45,0.8,0.38]),sunC:[2.3,2.1,1.8],skyC:[0.5,0.57,0.7],gndC:[0.22,0.2,0.17],hzC:[0.6,0.66,0.72],zeC:[0.28,0.46,0.82],fogD:0.0022,exp:1.0},o||{});
const dayBack=(X,top,hor,clouds,seed)=>{const {c,W,hy}=X;H.sky(X,[[0,top],[1,hor]]);(clouds||[]).forEach((q,i)=>H.cloud(X,q[0],q[1],q[2],q[3],q[4]||[255,255,255],q[5]||0.5,seed+i));};
// ---------- улица у дилера · 1925 ----------
SC.scenes.chevford=function(r){const lights=[],pools=[];
  const CH={lg:'dur_490',paint:'#2b3f5e',y:1925},FO={lg:'ford_t',paint:'#16181b',y:1925};
  return {cam:{eye:[0.2,1.55,10.6],tgt:[0,1.25,0],fov:34,far:600,shift:-0.05},L:dayL(),sh:{c:[0,0,-2],S:22},
    cars:[{car:CH,x:2.9,z:0.6,yaw:-0.78},{car:FO,x:-2.9,z:0.6,yaw:0.78}],
    env(mb,rnd){
      H.patch(mb,-120,-6,120,40,0.55,'#7a7160',0.09,MID.matte,0,rnd);               // мостовая
      H.patch(mb,-120,-6,120,-3.2,1.6,'#b4ac9c',0.06,MID.stone,0.12,rnd);          // тротуар
      pBox(mb,0,0,-3.2,120,0.14,0.18,'#a39c8e',MID.stone);
      for(let x=-110;x<110;x+=3)pBox(mb,x,0.002,4.5+rnd()*0.4,1.3,0.01,0.05,'#6d6558',MID.matte);       // колеи
      // фасады: ряд лавок с витринами и тентами
      const cols=['#9a4a3a','#b8a07a','#8e5a42','#a8a290','#7a4a3a','#c2ae86'],awn=['#b8322a','#2a5a8a','#c9a23a','#3a7a4a'];
      for(let i=-6;i<=6;i++){const x=i*9.2,h=8.5+((i*7)%3+3)%3*1.8,col=cols[(i+6)%cols.length];
        H.bldg(mb,{x,z:-11,w:9.1,d:8,h,col,roof:'flat',rcol:'#4c4540',win:{rows:2,cols:3,ww:1.1,hh:1.7,gap:2.7,frac:0.0,fy:3.9,sides:false},dark:'#33414f',frame:'#e8e2d2'},rnd);
        // витрина и дверь
        pBox(mb,x-1.5,0.3,-6.93,2.2,2.6,0.05,'#27323c',MID.glass);pBox(mb,x+2.9,0.1,-6.93,0.8,2.5,0.05,'#4a2e1e',MID.wood);pBox(mb,x,0,-6.95,4.2,0.3,0.06,'#6a5a48',MID.wood);
        // навес в полоску
        for(let k=0;k<8;k++)pBox(mb,x-3.5+k*0.9+0.45,2.9,-5.9,0.45,0.04,1.15,k%2?awn[(i+6)%4]:'#efe8d6',MID.cloth,0);
        pBox(mb,x,3.0,-5.4,4.05,0.5,0.03,awn[(i+6)%4],MID.cloth);
        pBox(mb,x,5.1,-6.95,3.2,0.9,0.05,['#1f3a2a','#3a2a1f','#1f2a3a'][(i+6)%3],MID.wall);}
      // фонари, столбы, деревья на бордюре
      for(const x of [-14,-4,6,16]){H.cyl(mb,[x,0,-3.5],[x,4.2,-3.5],0.07,0.05,'#2c2e30',6);pBox(mb,x,4.2,-3.5,0.22,0.35,0.22,'#f0ead0',MID.glow);}
      for(const x of [-18,22]){H.cyl(mb,[x,0,-3.7],[x,8,-3.7],0.12,0.09,'#5a4632',6,MID.wood);pBox(mb,x,7.2,-3.7,1.2,0.1,0.1,'#5a4632',MID.wood);}
      for(const x of [-8.5,11])H.tree(mb,x,-3.6,1.1,'',rnd);
      // колонка с бензином у тротуара
      pBox(mb,7.4,0.12,-3.4,0.22,1.7,0.22,'#a8222a',MID.paint);pBox(mb,7.4,1.6,-3.4,0.28,0.55,0.28,'#e8e4d6',MID.glass);
      // люди
      [[-7.2,-4.6,0.2,'gent'],[-5.8,-4.7,-0.3,'town'],[7.6,-5,0.1,'town'],[10.4,-4.6,-0.4,'gent'],[-11.5,-4.4,0.3,'crowd'],[4.4,-4.3,-0.2,'crowd']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1925,p[3],'us','c'+i));
    },
    lights,pools,vig:0.28,
    back(X){dayBack(X,[96,148,206],[200,216,226],[[150,60,220,40,[255,255,255],0.55],[560,90,260,44,[255,255,255],0.5]],21);},
    post(X){const {c,proj}=X;[[2.9,0.6,'$510'],[-2.9,0.6,'$290']].forEach(([x,z,t])=>{const p=proj(x,2.1,z);if(!p)return;const tw=78,th=30,tx=p[0]-tw/2,ty=p[1]-th-6;
      c.save();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(tx+3,ty+3,tw,th);c.fillStyle='#f3e6b8';c.strokeStyle='#5b4a20';c.lineWidth=2;c.fillRect(tx,ty,tw,th);c.strokeRect(tx,ty,tw,th);
      c.fillStyle='#2b2210';c.font='bold 20px Georgia,serif';c.textAlign='center';c.fillText(t,p[0],ty+22);c.strokeStyle='#5b4a20';c.beginPath();c.moveTo(p[0],ty+th);c.lineTo(p[0],p[1]+6);c.stroke();c.restore();});}};};
// ---------- Додж-Сити · 1915, дощатый трек, два мотоцикла ----------
SC.scenes.indharley=function(r){const lights=[],pools=[];
  const IN={lg:'h80_hendee_154',paint:'#a1242a',y:1915},HD={lg:'h80_harley_135',paint:'#4b5056',y:1915};
  return {cam:{eye:[0,1.1,6.3],tgt:[0,0.85,0],fov:36,far:700,shift:-0.04},L:dayL({sunC:[2.5,2.2,1.8]}),sh:{c:[0,0,-2],S:16},
    cars:[{car:IN,moto:1,x:1.5,z:0.3,yaw:-0.6},{car:HD,moto:1,x:-1.5,z:0.3,yaw:0.6}],
    env(mb,rnd){
      // доски вдоль трека (к камере), зазоры тёмные
      for(let i=-40;i<40;i++){const x=i*0.3,k=0.88+rnd()*0.25;pBox(mb,x,0,-40,0.14,0.05,90,i%7===0?'#9a7448':'#8e6a40',MID.wood);}
      H.patch(mb,-12,-130,12,60,40,'#2a1a0c',0,MID.matte,-0.01,rnd);
      for(let z=-120;z<40;z+=4)for(const x of [-9,-3,3,9])pBox(mb,x+rnd()*0.4,0.052,z,0.02,0.002,1.4,'#6a4a28',MID.matte);
      // борта: белый деревянный барьер с красным верхом, за ним трибуны и толпа
      for(const sd of [-1,1]){const X0=sd*8.6;pBox(mb,X0,0,-30,0.12,1.5,90,'#e8e2d2',MID.wood);pBox(mb,X0,1.5,-30,0.2,0.12,90,'#a8322a',MID.wood);
        for(let z=-110;z<30;z+=6)pBox(mb,X0+sd*0.1,0,z,0.12,1.6,0.14,'#c9c2b0',MID.wood);
        for(let k=0;k<5;k++)pBox(mb,sd*(11+k*1.7),0,-30,0.8,1.3+k*1.2,90,k%2?'#8a6a44':'#98774c',MID.wood);}
      for(let i=0;i<48;i++){const sd=i%2?1:-1,z=-3-(i>>1)*3.1+rnd()*0.8,k=(i%4)>>1,x=sd*(10.4+k*1.7)+(rnd()-0.5)*0.4;const o=H.person;pBox(mb,x,0,z,0.01,0.01,0.01,'#000',MID.matte);}
      // зрители: люди эпохи на ступенях
      for(let i=0;i<26;i++){const sd=i%2?1:-1,row=(i>>1)%4,z=-4-Math.floor(i/2)*2.6+rnd();const y0=1.3+row*1.2-0.0;const x=sd*(10.9+row*1.7)+(rnd()-0.5)*0.4;
        try{const rn=mulberry32(hashStr('cd'+i)),look=personLook51(rn,1915,'crowd','us');const M=new Mesh();mPerson3(M,Object.assign({},look,{lod:0}),0);const sv=mb.X;mb.X=X3(sd>0?-1.57:1.57,1,[x,(1.3+row*1.2),z]);mbFromMesh(mb,M,{lift:0.003,step:0.001});mb.X=null;}catch(e){}}
      // флажки на растяжке, афиши без надписей
      for(let z=-70;z<0;z+=10){H.cyl(mb,[-8.6,5,z],[8.6,5,z],0.02,0.02,'#333',4);for(let k=0;k<10;k++)pBox(mb,-8+k*1.8,4.3,z,0.4,0.7,0.02,['#b8322a','#f0e8d0','#2a5aa8'][k%3],MID.cloth);}
      // зернохранилища вдали и степь
      for(let i=0;i<4;i++){const x=-60+i*30+rnd()*10,z=-135;pBox(mb,x,0,z,5,22,5,'#c9bfa8',MID.wall);pBox(mb,x+11,0,z,4,16,4,'#b6aa92',MID.wall);}
      H.patch(mb,-300,-420,300,-125,40,'#a49a62',0.1,MID.matte,-0.02,rnd);H.patch(mb,-300,-125,-14,60,40,'#9a9058',0.1,MID.matte,-0.02,rnd);H.patch(mb,14,-125,300,60,40,'#9a9058',0.1,MID.matte,-0.02,rnd);
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[88,142,205],[206,220,228],[[120,70,260,44,[255,255,255],0.6],[420,110,300,50,[255,255,255],0.55],[690,60,220,36,[255,255,255],0.5]],31);H.ridge(X,'#9ea786',3,0,5,8);}};};
})();
