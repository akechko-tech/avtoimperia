/* сцены 5–8: Пикетт-авеню 1908, ворота в Гётеборге 1927, руины Вольфсбурга 1945, двор в Коромо 1950 */
(function(){const SC=window.SC81,H=SC.H;
const dayL=(o)=>Object.assign({sun:v3n([-0.45,0.8,0.38]),sunC:[1.95,1.8,1.55],skyC:[0.5,0.57,0.7],gndC:[0.22,0.2,0.17],hzC:[0.6,0.66,0.72],zeC:[0.28,0.46,0.82],fogD:0.0022,exp:1.0},o||{});
const dayBack=(X,top,hor,clouds,seed)=>{H.sky(X,[[0,top],[1,hor]]);(clouds||[]).forEach((q,i)=>H.cloud(X,q[0],q[1],q[2],q[3],q[4]||[255,255,255],q[5]||0.5,seed+i));};
const brickWin=(mb,rnd,o)=>H.bldg(mb,o,rnd);
// труба заводская
const chimney=(mb,x,z,h,col)=>{pTrunk(mb,x,0,z,x,h,z,1.5,0.95,col||'#7a3e2e',14,MID.wall);pTrunk(mb,x,h,z,x,h+0.6,z,1.15,1.15,'#3a2a24',14,MID.wall);};
// ---------- Пикетт-авеню · 1908 ----------
SC.scenes.ford08=function(r){const lights=[],pools=[];
  const T={lg:'ford_t',paint:'#16181b',y:1908};
  return {cam:{eye:[3.6,1.7,12.4],tgt:[-0.8,2.6,0],fov:40,far:600,shift:-0.02},L:dayL({sunC:[2.0,1.85,1.6]}),sh:{c:[0,0,-3],S:24},
    cars:[{car:T,x:0.8,z:0.8,yaw:-0.72}],
    env(mb,rnd){
      H.patch(mb,-120,-5,120,40,0.5,'#85765d',0.12,MID.matte,0,rnd);H.patch(mb,-120,-12,120,-5,0.8,'#9a8e78',0.08,MID.matte,0.003,rnd);
      for(let i=0;i<6;i++){pBox(mb,-30+i*14+rnd()*3,0.004,3+rnd()*4,2.2,0.01,0.12,'#5e5242',MID.matte);}
      // главный корпус
      H.bldg(mb,{x:-2,z:-24,w:46,d:13,h:12,col:'#7e4a38',roof:'flat',rcol:'#4a4038',win:{rows:3,cols:13,ww:1.5,hh:2.5,gap:3.6,frac:0,fy:1.3,sides:false},dark:'#26323c',frame:'#d9d0b8'},rnd);
      H.bldg(mb,{x:-37,z:-22,w:22,d:11,h:8.5,col:'#93502f',roof:'gable',rcol:'#403a36',win:{rows:2,cols:7,ww:1.3,hh:2.2,gap:3.7,frac:0,fy:1.3,sides:false},dark:'#26323c',frame:'#d9d0b8'},rnd);
      H.bldg(mb,{x:34,z:-21,w:20,d:9,h:7,col:'#9c5a3a',roof:'flat',rcol:'#403a36',win:{rows:2,cols:6,ww:1.3,hh:2.0,gap:3.2,frac:0,fy:1.2,sides:false},dark:'#26323c',frame:'#d9d0b8'},rnd);
      // арка въезда и двери погрузки
      pBox(mb,-2,0,-17.4,2.6,5.0,0.15,'#1b1713',MID.wood);pBox(mb,-2,5.0,-17.45,3.2,0.5,0.25,'#d9d0b8',MID.stone);pBox(mb,-5.3,0,-17.4,0.5,5.4,0.3,'#d9d0b8',MID.stone);pBox(mb,1.3,0,-17.4,0.5,5.4,0.3,'#d9d0b8',MID.stone);
      chimney(mb,-14,-32,34);chimney(mb,18,-34,28,'#7a3a2c');
      // дощатый забор, бочки, ящики, подводы
      for(let x=-30;x<=30;x+=0.45)pBox(mb,x,0,-6.2,0.1,1.5+((x*7|0)%3)*0.06,0.03,'#8a7658',MID.wood);pBox(mb,0,0.35,-6.3,31,0.1,0.05,'#6a5a44',MID.wood);
      [[-9,-4.6],[-8.4,-4.3],[12,-4.4],[-15,-4.5]].forEach(([x,z],i)=>{pTrunk(mb,x,0,z,x,0.95,z,0.38,0.38,'#5d4630',10,MID.wood);pTrunk(mb,x,0.25,z,x,0.3,z,0.4,0.4,'#2a2a2a',10,MID.metal);pTrunk(mb,x,0.7,z,x,0.75,z,0.4,0.4,'#2a2a2a',10,MID.metal);});
      for(let i=0;i<5;i++)pBox(mb,-18+(i%3)*1.0,Math.floor(i/3)*0.7,-4.6,0.5,0.7,0.5,'#a8854e',MID.wood,0.1*i);
      for(const x of [-20,12,26]){H.cyl(mb,[x,0,-4.8],[x,8.5,-4.8],0.12,0.09,'#5a4632',6,MID.wood);pBox(mb,x,7.8,-4.8,1.3,0.1,0.1,'#5a4632',MID.wood);}
      H.tree(mb,7,-8,1.3,'',rnd);H.tree(mb,-26,-8,1.2,'autumn',rnd);
      [[-5.2,-3.6,0.2,'worker'],[-4.2,-3.7,-0.3,'worker'],[6.5,-3.8,-0.1,'worker'],[8.4,-3.5,0.4,'gent'],[-9.2,-3.4,0.3,'worker'],[11.4,-3.7,-0.3,'town']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1908,p[3],'us','f'+i));
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[104,152,208],[206,218,226],[[130,70,240,44,[255,255,255],0.5],[600,100,280,50,[255,255,255],0.55]],41);},
    post(X){const {c,proj}=X;[[-14,30,-24],[18,26,-26]].forEach(([x,h,z],i)=>{const p=proj(x,h+1,z);if(!p)return;const s=60;for(let k=0;k<6;k++)H.cloud(X,p[0]+k*(i?9:-9)*1.0+20,p[1]-k*14,s*(1+k*0.15),22+k*4,[92,92,96],0.22-k*0.02,77+k+i*9);});}};};
// ---------- Гётеборг · 1927, ворота завода ----------
SC.scenes.volvo27=function(r){const lights=[],pools=[];
  const OV={lg:'vo_ov4',paint:'#2a3a52',y:1927};
  const flag=(mb,x,z)=>{H.cyl(mb,[x,0,z],[x,9,z],0.07,0.05,'#d8d8d0',6);pBox(mb,x+0.9,6.9,z,0.9,1.2,0.02,'#2a5a9a',MID.cloth);pBox(mb,x+0.9,7.35,z+0.02,0.9,0.3,0.02,'#f0c230',MID.cloth);pBox(mb,x+0.5,6.9,z+0.02,0.15,1.2,0.02,'#f0c230',MID.cloth);};
  return {cam:{eye:[1.4,1.55,9.6],tgt:[0,1.85,-1.5],fov:38,far:600,shift:-0.02},L:dayL({sun:v3n([-0.35,0.75,0.5]),sunC:[1.7,1.65,1.55],skyC:[0.55,0.6,0.68],hzC:[0.72,0.76,0.8],zeC:[0.45,0.55,0.7],fogD:0.003}),sh:{c:[0,0,-2],S:24},
    cars:[{car:OV,x:-0.4,z:0.2,yaw:0.62}],
    env(mb,rnd){
      H.patch(mb,-120,-20,120,40,0.6,'#6d6a64',0.1,MID.matte,0,rnd);H.patch(mb,-8,-5,8,8,0.5,'#7a766e',0.12,MID.stone,0.004,rnd);
      // кирпичная стена и пилоны ворот
      for(const sd of [-1,1]){pBox(mb,sd*24.5,0,-5,18.5,2.6,0.45,'#8a4a36',MID.wall);pBox(mb,sd*24.5,2.6,-5,18.7,0.18,0.6,'#b8b0a0',MID.stone);
        pBox(mb,sd*6.3,0,-5,1.0,6.2,1.0,'#8f4d38',MID.wall);pBox(mb,sd*6.3,6.2,-5,1.25,0.35,1.25,'#c8c0ae',MID.stone);pBox(mb,sd*6.3,0,-5,1.2,0.6,1.2,'#b8b0a0',MID.stone);
        // створки ворот отворены к пилонам: решётка
        for(let k=0;k<9;k++){const x=sd*(6.0+k*0.0);}
        for(let k=0;k<10;k++)pBox(mb,sd*(7.4+k*0.42),0.2,-4.4+k*0.0,0.03,3.1,0.03,'#1d1f22',MID.metal,0);pBox(mb,sd*9.6,0.2,-4.4,2.2,0.07,0.04,'#1d1f22',MID.metal);pBox(mb,sd*9.6,3.2,-4.4,2.2,0.07,0.04,'#1d1f22',MID.metal);}
      // арка-перемычка с фонарём
      pBox(mb,0,6.2,-5,7.6,0.9,0.55,'#8f4d38',MID.wall);pBox(mb,0,7.1,-5,7.7,0.22,0.7,'#c8c0ae',MID.stone);pBox(mb,0,7.4,-5,0.9,0.5,0.4,'#c8c0ae',MID.stone);
      flag(mb,-11,-6);flag(mb,13,-6);
      // завод за воротами: корпуса, труба, пила
      H.bldg(mb,{x:-14,z:-28,w:36,d:16,h:10,col:'#76483a',roof:'saw',rcol:'#46413c',win:{rows:2,cols:10,ww:1.4,hh:2.3,gap:4.0,frac:0,fy:1.3,sides:false},dark:'#2a3640',frame:'#c8c0ae'},rnd);
      H.bldg(mb,{x:22,z:-30,w:26,d:14,h:15,col:'#80544a',roof:'flat',rcol:'#46413c',win:{rows:4,cols:8,ww:1.3,hh:2.1,gap:3.5,frac:0,fy:1.3,sides:false},dark:'#2a3640',frame:'#c8c0ae'},rnd);
      chimney(mb,2,-34,34,'#7a3e2e');
      for(const x of [-34,-26,30,38])H.tree(mb,x,-9,1.3,'',rnd);
      [[3.4,-6.5,3.1,'town'],[-7.5,-3.4,0.4,'worker'],[-8.5,-3.5,-0.3,'worker'],[8.2,-3.6,-0.2,'worker'],[9.4,-3.4,0.3,'gent']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1927,p[3],'us','v'+i));
      // рельс под воротами и штабеля брёвен
      for(let i=0;i<6;i++)pTrunk(mb,-14+i*0.1,0.3+(i>2?0.4:0),-9+(i%3)*0.0,-14+i*0.1+4.5,0.3+(i>2?0.4:0),-9,0.3,0.3,'#6a5238',8,MID.wood);
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[150,164,180],[222,226,228],[[160,40,300,50,[238,240,244],0.8],[520,70,340,56,[236,238,242],0.8],[760,40,260,40,[238,240,244],0.7]],51);H.ridge(X,'#aab3b2',5,0,8,8);}};};
// ---------- Вольфсбург · 1945, руины цеха ----------
SC.scenes.vw45=function(r){const lights=[],pools=[];
  const BE={kind:'people',paint:'#5b6447',y:1946};
  const ruinWall=(mb,rnd,x,z,len,h,a,col)=>{const n=Math.round(len/1.3);for(let i=0;i<n;i++){const lx=(i-(n-1)/2)*1.3,p=H.loc(x,z,a,lx,0);const hh=h*(0.35+0.65*Math.pow(rnd(),0.7)),win=(i%3===1);
    if(win&&hh>3.4){pBox(mb,p[0],0,p[1],0.65,1.3,0.35,col,MID.wall,a);pBox(mb,p[0],3.2,p[1],0.65,hh-3.2,0.35,col,MID.wall,a);}else pBox(mb,p[0],0,p[1],0.65,hh,0.35,col,MID.wall,a);
    if(rnd()<0.5)pBox(mb,p[0]+0.1,hh,p[1],0.3,0.15+rnd()*0.3,0.3,'#6a584c',MID.wall,a+rnd());}};
  return {cam:{eye:[2.2,1.5,9.4],tgt:[0,1.5,-0.5],fov:38,far:600,shift:-0.03},L:dayL({sun:v3n([-0.3,0.6,0.5]),sunC:[1.0,0.96,0.88],skyC:[0.5,0.52,0.54],gndC:[0.18,0.17,0.16],hzC:[0.55,0.55,0.55],zeC:[0.4,0.44,0.5],fogD:0.004}),sh:{c:[0,0,-3],S:24},
    cars:[{car:BE,x:0.4,z:0.6,yaw:-0.62}],
    env(mb,rnd){
      H.patch(mb,-120,-60,120,40,0.7,'#6a6358',0.2,MID.matte,0,rnd);H.patch(mb,-4,-4,5,12,0.45,'#5a5348',0.15,MID.matte,0.004,rnd);
      ruinWall(mb,rnd,-14,-12,26,9,0.0,'#6c5448');ruinWall(mb,rnd,17,-15,24,11,0.12,'#745a4c');ruinWall(mb,rnd,-30,-22,18,8,-0.2,'#5e4c42');ruinWall(mb,rnd,-2,-24,30,12,0.04,'#68503f');ruinWall(mb,rnd,-24,-2,10,6,1.4,'#6a5448');
      // обрушенная кровля: искорёженные балки и листы
      for(let i=0;i<9;i++){const x=-24+rnd()*48,z=-16-rnd()*7,y=3+rnd()*6;H.cyl(mb,[x,y,z],[x+(rnd()-0.5)*9,y-2-rnd()*3,z+(rnd()-0.5)*4],0.2,0.18,'#4c3e36',5,MID.metal);}
      for(let i=0;i<7;i++){const x=-20+rnd()*40,z=-10-rnd()*8;pBox(mb,x,0.4+rnd()*2.5,z,1.6+rnd()*2,0.05,1.3+rnd(),'#5c554e',MID.metal,rnd()*3);}
      // горы кирпича и щебня
      for(let i=0;i<16;i++){const x=-30+rnd()*60,z=-12+rnd()*12-(i%3===0?3:0);if(Math.abs(x)<6&&z>-6)continue;H.pile(mb,x,z,1.8+rnd()*2.2,0.9+rnd()*1.4,['#6d5848','#5f5248','#78685a','#4a4440','#8a6a58'],rnd);}
      for(let i=0;i<60;i++){const x=-8+rnd()*16,z=-1+rnd()*8;pBox(mb,x,0.02,z,0.1+rnd()*0.15,0.1+rnd()*0.1,0.08+rnd()*0.1,'#7a5a48',MID.stone,rnd()*3);}
      // уцелевшая труба и сухое дерево, бочки, хижина из листов
      pTrunk(mb,34,0,-26,34.8,28,-26,2.0,1.2,'#6c4a3c',12,MID.wall);
      pTrunk(mb,-9,0,-5.5,-9.3,3.6,-5.5,0.2,0.1,'#3a3028',6);H.cyl(mb,[-9.2,3.0,-5.5],[-7.9,4.3,-5.5],0.06,0.03,'#3a3028',4);H.cyl(mb,[-9.2,2.5,-5.5],[-10.4,3.8,-5.5],0.05,0.03,'#3a3028',4);
      for(const [x,z] of [[9,-5],[10.2,-5.6],[-12,-4]])pTrunk(mb,x,0,z,x,0.95,z,0.36,0.36,'#52504a',10,MID.metal);
      pBox(mb,12,0,-3.4,2.2,1.8,1.4,'#6a6a62',MID.metal,-0.2);pBox(mb,12,1.8,-3.4,2.4,0.1,1.5,'#5a5a52',MID.metal,-0.2);
      [[-6.6,-3.6,0.4,'worker'],[-5.6,-3.8,-0.2,'worker'],[7.3,-4.4,-0.4,'town'],[-3.2,-6.2,0.1,'worker']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1946,p[3],'de','w'+i));
    },
    lights,pools,vig:0.4,
    back(X){const {c,W,hy}=X;dayBack(X,[118,122,126],[184,184,180],[[100,50,360,60,[210,210,208],0.9],[500,80,420,70,[200,200,198],0.9],[720,40,260,44,[215,215,212],0.8]],61);
      for(let i=0;i<5;i++)H.cloud(X,300+i*80,hy-70-i*18,120,30,[70,66,62],0.26,200+i);H.ridge(X,'#8e8c86',4,0,13,8);}};};
// ---------- Коромо · 1950, двор завода ----------
SC.scenes.toyota49=function(r){const lights=[],pools=[];
  const TR={kind:'truck',paint:'#4c5a3c',y:1950,cc:'jp'};
  return {cam:{eye:[3.2,1.6,10.6],tgt:[-0.4,1.4,0],fov:38,far:600,shift:-0.03},L:dayL({sunC:[2.2,2.05,1.8],hzC:[0.66,0.7,0.74]}),sh:{c:[0,0,-3],S:26},
    cars:[{car:TR,x:0.9,z:0.6,yaw:-0.68},{car:Object.assign({},TR,{paint:'#5a6648'}),x:-9,z:-9,yaw:0.45,lod:'lo'},{car:Object.assign({},TR,{paint:'#43503a'}),x:12,z:-12,yaw:-0.3,lod:'lo'}],
    env(mb,rnd){
      H.patch(mb,-120,-40,120,40,0.7,'#8c8a82',0.1,MID.matte,0,rnd);H.patch(mb,-6,-6,8,10,0.6,'#7d7b73',0.12,MID.matte,0.004,rnd);
      // длинный цех с пилообразной крышей и корпус конторы
      H.bldg(mb,{x:-4,z:-27,w:54,d:18,h:8,col:'#b8b0a0',roof:'saw',rcol:'#4a4846',rh:2.6,win:{rows:1,cols:14,ww:2.0,hh:2.4,gap:3,frac:0,fy:2.6,sides:false},dark:'#3a4650',frame:'#8e8a7e'},rnd);
      H.bldg(mb,{x:-38,z:-20,w:16,d:10,h:11,col:'#c9c2b0',roof:'flat',rcol:'#55524e',win:{rows:3,cols:5,ww:1.3,hh:1.8,gap:3.2,frac:0,fy:1.5,sides:false},dark:'#3a4650',frame:'#a8a290'},rnd);
      for(let i=0;i<3;i++){pBox(mb,-18+i*10,0,-17.9,2.8,4.6,0.2,'#51463c',MID.wood);}
      chimney(mb,28,-30,24,'#8a8478');
      // столбы с проводами, бочки, ящики, рамы
      for(const x of [-26,-8,10,28]){H.cyl(mb,[x,0,-8],[x,9.5,-8],0.15,0.1,'#6a5a44',6,MID.wood);pBox(mb,x,8.8,-8,1.5,0.1,0.1,'#5a4a36',MID.wood);}
      for(let i=0;i<3;i++)H.cyl(mb,[-26,9.2-i*0.4,-8],[28,9.2-i*0.4,-8],0.02,0.02,'#222',3);
      for(let i=0;i<14;i++){const x=-24+rnd()*20,z=-12+rnd()*5;pTrunk(mb,x,0,z,x,0.9,z,0.35,0.35,['#5a6a8a','#8a4a3a','#5a5a52'][i%3],9,MID.metal);}
      for(let i=0;i<8;i++)pBox(mb,14+(i%4)*1.5,Math.floor(i/4)*0.8,-6+(i>>2)*1,0.6,0.8,0.5,'#a28352',MID.wood,0.1*i);
      for(let i=0;i<30;i++)H.tree(mb,-110+i*8+rnd()*3,-60-rnd()*10,2.2+rnd()*0.8,'',rnd);
      [[-4.4,-3.5,0.3,'worker'],[-3.3,-3.6,-0.3,'worker'],[6.5,-3.8,-0.2,'worker'],[8.2,-3.5,0.5,'worker'],[-9,-5.4,0.2,'worker'],[11,-5.8,-0.6,'gent']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1950,p[3],'jp','t'+i));
    },
    lights,pools,vig:0.3,
    back(X){const {c,W,hy}=X;dayBack(X,[110,158,212],[208,220,228],[[100,60,240,40,[255,255,255],0.5],[560,90,300,46,[255,255,255],0.55]],71);H.ridge(X,'#6d8272',16,2,17,8);H.ridge(X,'#8da08e',8,0,18,7);}};};
})();
