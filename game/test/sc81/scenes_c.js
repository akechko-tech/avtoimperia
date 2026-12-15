/* сцены 9–15: Монте-Карло, конвейер ВАЗ, Джамшедпур, Чанчунь, остров Мэн, Ла-Манш */
(function(){const SC=window.SC81,H=SC.H;
const dayL=(o)=>Object.assign({sun:v3n([-0.45,0.8,0.38]),sunC:[1.95,1.8,1.55],skyC:[0.5,0.57,0.7],gndC:[0.22,0.2,0.17],hzC:[0.6,0.66,0.72],zeC:[0.28,0.46,0.82],fogD:0.0022,exp:1.0},o||{});
const dayBack=(X,top,hor,clouds,seed)=>{H.sky(X,[[0,top],[1,hor]]);(clouds||[]).forEach((q,i)=>H.cloud(X,q[0],q[1],q[2],q[3],q[4]||[255,255,255],q[5]||0.5,seed+i));};
// ---------- Монте-Карло · 1964, снежный участок ----------
SC.scenes.mini59=function(r){const lights=[],pools=[],cones=[];
  const MI={lg:'au_mini59',paint:'#b3262b',y:1964};
  const a=-0.55,f=[Math.sin(a),Math.cos(a)];cones.push({from:[0.9+f[0]*1.7,0.55,0.4+f[1]*1.7],dir:[f[0],0,f[1]],len:8,w0:0.5,w1:2.2,a:0.28,c:[255,244,215]});
  return {cam:{eye:[2.4,1.25,7.6],tgt:[0,1.0,0],fov:38,far:900,shift:-0.04},L:dayL({sun:v3n([-0.4,0.5,0.6]),sunC:[1.4,1.42,1.5],skyC:[0.6,0.68,0.82],gndC:[0.42,0.45,0.5],hzC:[0.7,0.76,0.86],zeC:[0.4,0.55,0.8],fogD:0.0014}),sh:{c:[0,0,-2],S:22},
    cars:[{car:MI,x:0.9,z:0.4,yaw:a,lamps:[0,1,0,0],tilt:0.02}],
    env(mb,rnd){
      H.patch(mb,-300,-600,300,40,2.5,'#d3dce6',0.04,MID.matte,-0.02,rnd);                 // снег
      H.patch(mb,-5.5,-300,5.5,40,0.8,'#a8aeb4',0.08,MID.matte,0.004,rnd);                  // укатанная дорога
      for(const x of [-1.9,-0.75,0.4,1.55])pBox(mb,x,0.008,-100,0.13,0.004,150,'#767b80',MID.matte);      // колеи
      for(const x of [-4.9,4.9])pBox(mb,x,0.008,-100,0.06,0.004,150,'#e8eef4',MID.matte);
      // сугробы вдоль дороги и ели
      for(let i=0;i<70;i++){const sd=i%2?1:-1,z=36-i*3.6+rnd()*2,x=sd*(6.2+rnd()*1.4),s=0.8+rnd()*1.2;pBlob(mb,x,s*0.3,z,s*2,s*0.75,s*1.6,'#e6edf4',rnd,0,MID.matte,0);}
      for(let i=0;i<46;i++){const sd=i%2?1:-1,z=30-i*5.2+rnd()*3,x=sd*(9+rnd()*14);H.pine(mb,x,z,1.0+rnd()*0.7,true,rnd);}
      for(let i=0;i<40;i++){const sd=i%2?1:-1,z=-20-i*8+rnd()*4,x=sd*(14+rnd()*50);H.pine(mb,x,z,1.8+rnd()*1.2,true,rnd);}
      // шесты с красно-белой лентой и зрители в тёплой одежде у снежного вала
      for(let z=-4;z>-60;z-=6){pBox(mb,-6.4,0,z,0.04,1.6,0.04,'#7a5a3a',MID.wood);pBox(mb,-6.4,1.2,z,0.03,0.25,0.18,z%12?'#c63a30':'#f2f2f2',MID.cloth);}
      [[-8.4,-3.5,0.9,'crowd'],[-9.2,-5,1.1,'town'],[-8.9,-7.5,0.8,'crowd'],[8.2,-6,-0.9,'crowd'],[9.1,-8.2,-1.1,'town']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1964,p[3],'fr','m'+i));
      // горы: серый скальный низ, снежные вершины
      for(let i=0;i<9;i++){const x=-420+i*105+rnd()*40,z=-480-rnd()*120,h=170+rnd()*140;pCone(mb,x,-10,z,h*0.95,h,'#4c5664',7,0,MID.stone,0);pCone(mb,x,h*0.48,z,h*0.5,h*0.56,'#e8eef6',7,0,MID.matte,0);}
    },
    lights,pools,cones,vig:0.3,
    back(X){const {c,W,hy}=X;dayBack(X,[132,158,198],[218,228,238],[[120,60,260,40,[245,248,252],0.7],[520,90,320,50,[245,248,252],0.7]],81);},
    post(X){const {c,W,H:HH}=X;const r=mulberry32(5);c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<150;i++){const x=r()*W,y=r()*HH,s=0.7+r()*1.6;c.globalAlpha=0.35+r()*0.5;c.beginPath();c.arc(x,y,s,0,7);c.fill();}c.globalAlpha=1;}};};
// ---------- Тольятти · 1970, цех сборки: конвейер ----------
SC.scenes.vaz66=function(r){const lights=[],pools=[];
  const VZ={kind:'people',paint:'#c9c2a4',y:1970,cc:'ru'};
  return {cam:{eye:[0.6,1.6,10.6],tgt:[0,1.9,-2],fov:42,far:300,shift:-0.03},L:{sun:v3n([-0.12,0.95,0.25]),sunC:[1.55,1.5,1.4],skyC:[0.42,0.44,0.46],gndC:[0.2,0.2,0.2],hzC:[0.32,0.34,0.36],zeC:[0.3,0.33,0.38],fogD:0.004,exp:1.0},sh:{c:[0,0,-8],S:30},
    cars:[{car:VZ,x:3.0,z:1.2,yaw:-0.5,lod:'hd'},{car:Object.assign({},VZ,{paint:'#6e8a78'}),x:-6.2,z:-7,yaw:0.0,lod:'lo'},{car:Object.assign({},VZ,{paint:'#a63a2e'}),x:-6.2,z:-15,yaw:0.0,lod:'lo'},{car:Object.assign({},VZ,{paint:'#d8d4c4'}),x:-6.2,z:-23,yaw:0.0,lod:'lo'},{car:Object.assign({},VZ,{paint:'#3d5f8a'}),x:-6.2,z:-31,yaw:0.0,lod:'lo'}],
    env(mb,rnd){
      H.patch(mb,-26,-70,26,30,2.4,'#8a8b8c',0.06,MID.matte,0,rnd);                       // бетонный пол
      for(const x of [-12.5,0,12.5])pBox(mb,x,0.004,-20,0.12,0.01,50,'#e0b82a',MID.matte);
      // конвейер: ленточная платформа с боковыми рельсами
      pBox(mb,-6.2,0,-20,1.5,0.2,45,'#35383c',MID.metal);pBox(mb,-6.2,0.2,-20,1.3,0.03,45,'#2a2c30',MID.metal);for(const sd of [-1,1])pBox(mb,-6.2+sd*1.55,0,-20,0.1,0.5,45,'#c8a828',MID.paint);
      // стены, ферма, фонари-окна в крыше
      pBox(mb,-26,0,-20,0.4,13,50,'#b8b4a8',MID.wall);pBox(mb,26,0,-20,0.4,13,50,'#b8b4a8',MID.wall);
      for(const sd of [-1,1])for(let z=-60;z<10;z+=5)SC.H.windows(mb,sd*25.55,z,sd>0?-Math.PI/2:Math.PI/2,2.0,6.5,1,1,3.6,4.2,1,'#d8e4f0','#2a323a',null,rnd,1);
      pBox(mb,0,12.3,-20,26,0.6,50,'#8a8c90',MID.roof);
      for(let z=-60;z<8;z+=6){pBox(mb,0,11.2,z,26,0.28,0.2,'#4a4d52',MID.metal);for(const x of [-18,-9,0,9,18])H.cyl(mb,[x,11.2,z],[x,12.3,z],0.05,0.05,'#4a4d52',4);}
      for(let x=-22;x<=22;x+=4)pBox(mb,x,11.2,-20,0.18,0.24,50,'#4a4d52',MID.metal);
      for(let z=-60;z<8;z+=6)for(const x of [-10,0,10]){pBox(mb,x,9.2,z,1.4,0.15,0.4,'#fff2d8',MID.glow);lights.push({p:[x,9.15,z],r:1.4,a:0.4,c:[255,244,225]});}
      for(const sd of [-1,1])for(let z=-52;z<8;z+=8)pBox(mb,sd*14.5,0,z,0.45,11,0.45,'#6a6e74',MID.metal);
      // световые люки (яркие полосы под крышей)
      for(let z=-58;z<6;z+=12)pBox(mb,0,12.0,z,8,0.04,2.2,'#ecf4ff',MID.glow);
      // дальние ворота с дневным светом
      pBox(mb,0,0,-69,26,13,0.4,'#a8a49a',MID.wall);pBox(mb,0,0,-68.7,9,8,0.1,'#dce8f4',MID.glow);
      // вдоль линии: стеллажи, тележки с деталями, подвесные стойки, рабочие
      for(let z=-4;z>-36;z-=7){pBox(mb,-9.8,0,z,0.8,1.3,1.2,'#6a7480',MID.metal);pBox(mb,-9.8,1.3,z,0.85,0.35,1.25,'#c6603a',MID.paint);pBox(mb,-3,0,z-3,0.5,0.9,0.4,'#8a7a46',MID.wood);}
      for(let z=-6;z>-40;z-=8){H.cyl(mb,[-3.2,10.5,z],[-3.2,3.2,z],0.04,0.04,'#2a2c30',4);pBox(mb,-3.2,2.9,z,0.3,0.3,0.3,'#c8a828',MID.paint);}
      [[-4.2,-1.8,-0.4,'worker'],[-8.2,-2.9,0.5,'worker'],[-8.1,-10.8,0.8,'worker'],[-4.4,-9.1,-0.7,'worker'],[0.3,-6,0.1,'worker'],[-8.4,-19,0.7,'worker'],[-4.3,-25,-0.5,'worker'],[6.6,-8,-0.2,'gent'],[8.2,-8.4,0.3,'worker']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1970,p[3],'ru','z'+i));
      // красное знамя без надписей над линией
      pBox(mb,0,7.2,-62,6,1.2,0.05,'#b3262b',MID.cloth);
    },
    lights,pools,bloom:{b:1.2,c:1.8,r:6,a:0.28},vig:0.35,
    back(X){const {c,W,H:HH}=X;c.fillStyle='#454850';c.fillRect(0,0,W,HH);}};};
// ---------- Джамшедпур · 1954 ----------
SC.scenes.tata54=function(r){const lights=[],pools=[];
  const TR={kind:'truck',paint:'#3c5a7a',y:1955,cc:'in'};
  const palm=(mb,x,z,s,rnd)=>{let px=x,py=0;for(let i=0;i<6;i++){const nx=x+Math.sin((i+1)*0.22)*0.9*s*0.4,ny=(i+1)*1.5*s;pTrunk(mb,px,py,z,nx,ny,z,0.28*s,0.25*s,'#7a6650',7,MID.bark);px=nx;py=ny;}
    for(let k=0;k<9;k++){const a=k/9*6.283,dx=Math.cos(a),dz=Math.sin(a);H.cyl(mb,[px,py,z],[px+dx*2.8*s,py-0.7*s,z+dz*2.8*s],0.07*s,0.02*s,'#4a6a2c',4,MID.leaf);for(let j=1;j<=5;j++){const t=j/6;pBox(mb,px+dx*2.8*s*t,py-0.7*s*t-0.02,z+dz*2.8*s*t,0.55*s*(1-t*0.6),0.02,0.14*s,'#5a7e34',MID.leaf,-a+1.57);}}};
  return {cam:{eye:[3.0,1.6,10.8],tgt:[-0.3,1.5,0],fov:38,far:600,shift:-0.03},L:dayL({sunC:[2.3,2.1,1.7],skyC:[0.55,0.58,0.64],hzC:[0.82,0.78,0.68],zeC:[0.3,0.48,0.8],fogD:0.0028}),sh:{c:[0,0,-3],S:26},
    cars:[{car:TR,x:0.6,z:0.8,yaw:-0.7}],
    env(mb,rnd){
      H.patch(mb,-120,-12,120,40,0.6,'#b19a74',0.12,MID.matte,0,rnd);H.patch(mb,-120,-12,120,-4.5,0.8,'#a89270',0.1,MID.matte,0.004,rnd);
      for(let i=0;i<9;i++)pBox(mb,-40+i*9+rnd()*3,0.005,2+rnd()*5,2.2,0.01,0.2,'#8a7650',MID.matte);
      // двухэтажные дома с верандами и черепичными крышами
      const cols=['#e8dcc0','#d9b98c','#cfd6c8','#e2c9a0','#c8a888'];
      for(let i=-5;i<=5;i++){const x=i*10,h=5+((i*5)%3+3)%3*1.6,col=cols[(i+5)%5];
        H.bldg(mb,{x,z:-14,w:9.6,d:7,h,col,roof:'gable',rcol:['#a8452e','#8e3a28'][(i+5)%2],rh:2.2,win:{rows:1,cols:3,ww:1.0,hh:1.6,gap:3,frac:0,fy:h>6?3.4:2.0,sides:false},dark:'#33414a',frame:'#fff8e8'},rnd);
        for(let k=0;k<4;k++)pBox(mb,x-3.4+k*2.27,0,-10.2,0.2,3.2,0.2,'#f0e8d0',MID.stone);pBox(mb,x,3.2,-10.2,4.0,0.3,0.4,'#e8dcc0',MID.wall);pBox(mb,x,0.1,-9.3,4.1,0.12,1.2,'#a89a82',MID.stone);
        pBox(mb,x-1.2,0.1,-10.8,0.9,2.3,0.05,'#5a3a24',MID.wood);pBox(mb,x+1.6,0.9,-10.8,1.3,1.3,0.05,'#27323c',MID.glass);
        if(i%2===0)pBox(mb,x,3.7,-9.9,2.3,0.8,0.06,['#2a6a4a','#a8322a','#2a4a8a'][(i+5)%3],MID.wall);}
      for(const x of [-18,-5.5,9,23])palm(mb,x,-6.5,0.72,rnd);H.tree(mb,-30,-9,2.0,'',rnd);H.tree(mb,36,-9,2.0,'',rnd);
      for(const x of [-24,-8,14,30]){H.cyl(mb,[x,0,-5.5],[x,8,-5.5],0.12,0.09,'#6a5a44',6,MID.wood);pBox(mb,x,7.3,-5.5,1.2,0.1,0.1,'#5a4a36',MID.wood);}
      // телега, мешки, лотки с зонтами
      {const cx=9.5,cz=-4.5;pBox(mb,cx,0.9,cz,1.6,0.12,0.8,'#7a5a34',MID.wood);pBox(mb,cx,1.0,cz+0.8,1.6,0.4,0.05,'#7a5a34',MID.wood);pBox(mb,cx,1.0,cz-0.8,1.6,0.4,0.05,'#7a5a34',MID.wood);
        for(const sd of [-1,1]){pTrunk(mb,cx-0.3,0.78,cz+sd*0.95,cx-0.3,0.83,cz+sd*0.95,0.78,0.78,'#6a4a2a',16,MID.wood);}H.cyl(mb,[cx-0.3,0.78,cz-0.95],[cx-0.3,0.78,cz+0.95],0.05,0.05,'#4a3a22',5);}
      for(let i=0;i<3;i++){pTrunk(mb,-12+i*0.9,0,-6,-12+i*0.9,2.2,-6,0.03,0.03,'#6a5a44',4);pCone(mb,-12+i*0.9,2.1,-6,1.3,0.4,['#c9a23a','#b8322a','#2a6a8a'][i],10,0,MID.cloth,0);}
      [[-6.5,-4.4,0.2,'ly'],[-5.4,-4.6,-0.3,'ly'],[6.4,-3.9,-0.1,'ly'],[7.5,-3.7,0.4,'town'],[-11,-4.2,0.1,'ly'],[12.5,-4.6,-0.3,'ly']].forEach((p,i)=>H.person(mb,p[0],p[1],p[2],1954,p[3]==='ly'?'crowd':p[3],'ly','j'+i));
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[118,164,206],[226,216,190],[[160,60,240,40,[255,252,244],0.5],[590,90,300,46,[255,252,244],0.5]],91);}};};
// ---------- Чанчунь · 1956, ворота цеха ----------
SC.scenes.rao56=function(r){const lights=[],pools=[];
  const JF={lg:'faw_ca10',paint:'#4f5f45',y:1956,cc:'cn'};
  const flag=(mb,x,z,h)=>{H.cyl(mb,[x,0,z],[x,h,z],0.06,0.04,'#d8d6cc',6);pBox(mb,x+0.95,h-1.5,z,0.95,0.62,0.02,'#c4231c',MID.cloth);};
  return {cam:{eye:[2.4,1.7,11.4],tgt:[-0.2,2.1,-0.5],fov:42,far:600,shift:-0.02},L:dayL({sunC:[1.9,1.8,1.6],hzC:[0.66,0.72,0.78]}),sh:{c:[0,0,-4],S:26},
    cars:[{car:JF,x:0.8,z:1.4,yaw:-0.62}],
    env(mb,rnd){
      H.patch(mb,-120,-30,120,40,0.7,'#8e8c86',0.09,MID.matte,0,rnd);H.patch(mb,-7,-30,7,30,0.7,'#75726c',0.08,MID.matte,0.004,rnd);
      // главный корпус: цех с большим проёмом, боковые крылья
      H.bldg(mb,{x:-19,z:-18,w:26,d:12,h:12,col:'#b9a98a',roof:'flat',rcol:'#55504a',win:{rows:3,cols:8,ww:1.2,hh:2.2,gap:3.3,frac:0,fy:1.8,sides:false},dark:'#2c3844',frame:'#8a7e68'},rnd);
      H.bldg(mb,{x:19,z:-18,w:26,d:12,h:12,col:'#b9a98a',roof:'flat',rcol:'#55504a',win:{rows:3,cols:8,ww:1.2,hh:2.2,gap:3.3,frac:0,fy:1.8,sides:false},dark:'#2c3844',frame:'#8a7e68'},rnd);
      pBox(mb,0,0,-18,6.2,15,6,'#c4b494',MID.wall);pBox(mb,0,15,-18,7,1.0,6.8,'#8a7e68',MID.stone);                                    // центральный пилон
      pBox(mb,0,0,-12.2,4.4,7.0,0.2,'#2a2622',MID.wall);pBox(mb,0,7.0,-12.3,5.0,0.6,0.35,'#8a7e68',MID.stone);                           // проём
      pBox(mb,0,0,-12.1,3.9,6.4,0.05,'#f0d8a0',MID.glow);
      for(let i=0;i<3;i++)pBox(mb,0,11+i*1.1,-12.2,2.4-i*0.4,0.5,0.1,'#8a7e68',MID.stone);
      pBox(mb,0,17.6,-18,0.25,2.4,0.25,'#6a6258',MID.stone);
      // красные флаги вдоль фасада
      for(let x=-30;x<=30;x+=7.5)if(Math.abs(x)>7)flag(mb,x,-10.8,8.4+((x*3|0)%2)*0.8);
      for(const x of [-6.4,6.4])flag(mb,x,-11,10.5);
      // гирлянда красного полотна над проёмом
      for(let i=0;i<7;i++)pBox(mb,-3.6+i*1.2,6.3-Math.sin(i/6*3.14)*0.5+0.4,-12.0,0.55,0.55,0.03,'#c4231c',MID.cloth,0);
      for(let i=0;i<20;i++)H.tree(mb,-80+i*9+rnd()*3,-34-rnd()*5,2.0+rnd()*0.5,'',rnd);
      // зрители: рабочие в синем, толпа приветствует
      for(let i=0;i<18;i++){const sd=i%2?1:-1,x=sd*(5.2+Math.floor(i/2)*1.1+rnd()*0.5),z=-2.5-rnd()*3.5;H.person(mb,x,z,sd*-0.5+rnd()*0.3,1956,i%5===0?'town':'worker','cn','q'+i);}
      for(const x of [-8,8])H.person(mb,x*0.55,-1.0,0.0,1956,'gent','cn','g'+x);
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[112,156,206],[214,222,228],[[130,60,260,44,[255,255,255],0.55],[600,90,300,50,[255,255,255],0.5]],101);H.ridge(X,'#9ba8a0',3,0,23,8);}};};
// ---------- остров Мэн · 1961, Турист Трофи ----------
SC.scenes.honda58=function(r){const lights=[],pools=[];
  const HO={lg:'h80_honda_170',paint:'#c22a2a',y:1961,spec:{b:'mb0',y:1954,num:7,lg:''}};
  return {cam:{eye:[2.6,0.95,6.6],tgt:[0,0.85,0],fov:38,far:900,shift:-0.03},L:dayL({sun:v3n([-0.4,0.6,0.55]),sunC:[1.9,1.85,1.7],skyC:[0.5,0.58,0.68],gndC:[0.2,0.24,0.18],hzC:[0.7,0.74,0.78],zeC:[0.34,0.5,0.76],fogD:0.0025}),sh:{c:[0,0,-2],S:18},
    cars:[{car:HO,moto:1,x:0.4,z:0.4,yaw:-0.62,tilt:-0.14}],
    env(mb,rnd){
      H.patch(mb,-300,-500,300,40,2.5,'#6c7a46',0.1,MID.matte,-0.02,rnd);
      H.patch(mb,-4.2,-400,4.2,40,0.9,'#4c4f52',0.08,MID.matte,0.0,rnd);for(const sd of [-1,1])pBox(mb,sd*3.9,0.005,-100,0.07,0.005,160,'#e0ddd2',MID.matte);for(let z=30;z>-120;z-=6)pBox(mb,0,0.006,z,0.07,0.004,1.5,'#d8d4c4',MID.matte);
      // каменные ограды: грубая кладка из глыб, дальше — вереск и холмы
      for(const sd of [-1,1]){const X0=sd*5.2;for(let z=34;z>-110;z-=0.9){const h=1.1+rnd()*0.35;pBox(mb,X0+(rnd()-0.5)*0.15,0,z,0.34,h,0.48,['#7a766c','#88847a','#6c685f','#928e82'][(z*3|0)&3&3],MID.stone,(rnd()-0.5)*0.2);}
        pBox(mb,X0+sd*3.2,0,-40,3.2,0.35,200,'#5a6c38',MID.matte);}
      for(const sd of [-1,1]){H.patch(mb,sd*6,-400,sd*90,40,3,'#62783c',0.18,MID.matte,-0.01,rnd);}
      for(let i=0;i<60;i++){const sd=i%2?1:-1,z=-6-(i>>1)*5.5-rnd()*4,x=sd*(14+rnd()*34),R=4+rnd()*8;pBlob(mb,x,-R*0.25,z,R*1.5,R*0.7,R*1.2,['#5d7a3a','#6e6a44','#7a5f50','#5a7040','#80704a','#6a5c60'][i%6],rnd,1,MID.matte,0);}
      for(let i=0;i<14;i++){const sd=i%2?1:-1,z=-120-(i>>1)*26,x=sd*(60+rnd()*50),R=40+rnd()*30;pBlob(mb,x,-R*0.3,z,R*1.4,R*0.8,R*1.2,['#6e6a44','#5f5a4a','#76604e'][i%3],rnd,1,MID.matte,0);}
      // кусты дрока, вереск, овцы-пятна, столбы, тюки с сеном и зрители у ограды
      for(let i=0;i<90;i++){const sd=i%2?1:-1,x=sd*(8+rnd()*40),z=30-rnd()*130,s=0.5+rnd()*0.8;pBlob(mb,x,2.4*Math.min(1,Math.abs(x)/30)+s*0.4+(Math.abs(x)>12?1.0:0)*0,z,s*1.4,s*0.7,s*1.2,['#8a7a2a','#7a4a6a','#4a6a2a','#6a5a3a'][i%4],rnd,0,MID.leaf,0);}
      for(let i=0;i<5;i++)pBox(mb,-5.2-1.2,0.9,-6-i*2,0.45,0.4,0.45,'#c8aa4a',MID.matte,0.1*i);
      for(const [x,z,a,k] of [[-6.2,-3,0.9,'crowd'],[-6.8,-4.8,1.0,'town'],[-6.5,-7,0.8,'crowd'],[6.3,-5.5,-0.9,'crowd'],[7.0,-8.5,-1.0,'town']])H.person(mb,x,z,a,1961,k,'uk','h'+x+z);
      for(const [x,z] of [[-7,-5.6],[6.8,-6.8]])pBox(mb,x,0,z,0.3,0.1,0.3,'#8a8a7a',MID.stone);
      // вдали — гряда Снайфелла
      for(let i=0;i<7;i++){const x=-300+i*100+rnd()*40,z=-420-rnd()*60,h=70+rnd()*70;pCone(mb,x,-5,z,h*1.7,h,'#6e7258',9,0,MID.matte,0);}
    },
    lights,pools,vig:0.3,
    back(X){dayBack(X,[122,150,190],[205,214,222],[[120,60,320,48,[250,250,252],0.75],[540,70,360,52,[250,250,252],0.7],[740,100,260,40,[240,242,246],0.6]],111);}};};
// ---------- Ла-Манш · 1909 ----------
function airMesh(md,y,cc){return function(op,gm){
  window.AIR81_PARTS={};air3dFreeAll();const m=air3dMesh(md,y,cc||''),P=window.AIR81_PARTS;
  const copy=(dst,gl,src,t,mx,s)=>{if(!src)return;s=s||1;const f=new Float32Array(src.ab),b=new Int8Array(src.ab),u=new Uint8Array(src.ab);
    for(let k=0;k<src.ix.length;k+=3){const ids=[src.ix[k],src.ix[k+1],src.ix[k+2]];if(mx)ids.reverse();const m0=u[ids[0]*src.st+19],tg=m0===MID.glass?gl:dst;
      for(const i of ids){const o=i*src.st,fo=o>>2;const px=(mx?-1:1)*f[fo]*s+t[0],py=f[fo+1]*s+t[1],pz=f[fo+2]*s+t[2];tg.e=[u[o+20],u[o+21],u[o+22],u[o+23]];
        tg.v(px,py,pz,(mx?-1:1)*b[o+12],b[o+13],b[o+14],[u[o+16],u[o+17],u[o+18]],u[o+19]);tg.ix.push(tg.n-1);}}};
  copy(op,gm,P.op,[0,0,0]);copy(op,gm,P.pil,[0,0,0]);
  if(P.ail&&m.ailH)for(const mx of [false,true])copy(op,gm,P.ail,[0,m.ailH[1],m.ailH[2]],mx);
  if(P.elev&&m.elevH)copy(op,gm,P.elev,m.elevH);if(P.rud&&m.rudH)copy(op,gm,P.rud,m.rudH);
  if(P.whl&&m.wheels)m.wheels.forEach(w=>copy(op,gm,P.whl,[w.x,w.y,w.z],false,w.s));
  if(P.pr&&m.props)m.props.forEach(p=>copy(op,gm,P.pr,[p.x,p.y,p.z]));
  op.e=[0,0,0,0];gm.e=[0,0,0,0];return {wheels:[],F:[]};};}
SC.scenes.bleriot09=function(r){const lights=[],pools=[];
  const BL={f:'fm',m:'m1',e:'a5',c:'c1',g:'g2',p:'p2',a:'w0',k:'k1',w:'mid'};
  return {cam:{eye:[8.6,22.6,13.5],tgt:[0,23.6,0],fov:38,far:4000,shift:-0.06},L:dayL({sun:v3n([-0.5,0.7,0.45]),sunC:[2.1,2.0,1.8],skyC:[0.5,0.6,0.78],gndC:[0.28,0.4,0.5],hzC:[0.78,0.84,0.9],zeC:[0.3,0.5,0.85],fogD:0.0006}),sh:{c:[0,6,0],S:40},
    cars:[{mesh:airMesh(BL,1909,'fr'),x:0,y:23.2,z:0,yaw:-0.42,tilt:0.04,s:1}],
    env(mb,rnd){
      // море: вблизи — ячейки с волнами, дальше — большая плоскость; белые скалы Дувра вдали; пароход, лодки
      const W=3000;mb.poly([[-W,-0.2,-W],[W,-0.2,-W],[W,-0.2,W],[-W,-0.2,W]],[0,1,0],hex2rgb('#3f84a8'),MID.paint);
      H.patch(mb,-260,-400,260,160,6,'#3a7ea4',0.1,MID.paint,0,rnd);
      for(let i=0;i<260;i++){const x=-250+rnd()*500,z=-380+rnd()*520;pBox(mb,x,0.02,z,2+rnd()*7,0.01,0.12+rnd()*0.2,'#bfe0ee',MID.matte,0.1*rnd());}
      for(let i=0;i<9;i++){const x=-1100+i*120+rnd()*60,z=-900-rnd()*100,h=70+((i*17)%5)*9;pBox(mb,x,-2,z,80+rnd()*40,h,70,'#e6e4da',MID.stone,0.04*i);pBox(mb,x,h-6,z+34,80,9,36,'#6f8a4a',MID.matte,0.04*i);}
      {const x=-170,z=-330;pBox(mb,x,0,z,20,6,4.5,'#2a2a30',MID.metal,0.2);pBox(mb,x,6,z,13,4,3.8,'#e8e4d6',MID.wall,0.2);pTrunk(mb,x-2,10,z+1,x-2,17,z+1,1.4,1.2,'#c84a2a',10,MID.paint);pTrunk(mb,x+8,10,z,x+8,15,z,1.1,1.0,'#c84a2a',10,MID.paint);}
      for(let i=0;i<3;i++){const x=-60+i*55,z=-190-i*60;pBox(mb,x,0,z,5,1.3,1.5,'#4a3a2a',MID.wood,0.3);H.cyl(mb,[x,1,z],[x,9,z],0.12,0.1,'#5a4632',5);pBox(mb,x+1.5,2.5,z,2.5,5.5,0.05,'#d8cfb8',MID.cloth,0.3);}
    },
    lights,pools,vig:0.28,
    back(X){const {c,W,hy}=X;dayBack(X,[78,134,206],[214,226,236],[[140,60,300,50,[255,255,255],0.7],[560,95,360,56,[255,255,255],0.7],[360,160,260,40,[255,255,255],0.45],[740,40,200,34,[255,255,255],0.5]],121);}};};
})();
