/* ===== 0.81 · 3D (81.6): мотоциклы 1925–1954 — новый облик уровня образца =====
   Вид moto25: одиночка (mb0) и с коляской (mb1 плетёная, mb2 стальная ванна, mb3 двухместная); мотороллер mb4 и мопед mb7 не трогаем.
   Эпохи (общими чертами, без копий моделей и эмблем):
   1925–1932 — бак «седлом» поверх рамы, ручной рычаг переключения в прорези на баке, вилка-параллелограмм с пружиной,
               фара с ацетиленовым генератором (до 1927) или электрическая, седло на пружинах, выхлоп «рыбий хвост»;
   1933–1945 — бак-капля с панелью приборов, ножное переключение, электрика с динамо, глушитель прямоточный, багажник и кофры у армейских,
               фара со светомаскировкой и тёмно-оливковая окраска (армейский: S.army / S.mil или оливковый цвет), кожаный шлем и краги;
   1946–1954 — телескопическая вилка, задняя подвеска (свечная или маятник), глубокие крылья, хромированные панели бака, двухместное седло,
               шлем-«горшок». Мотор S.me, рама S.mf, передача S.mt, шины S.mw, сторона коляски S.sd — по деталям прежнего строителя.
   Гонщик (S.num): прижат к баку, низкий руль, короткие крылья, раструбы выхлопа, номерные таблички. Вид «За рулём» — с места ездока. */

B81_PICK.push(S=>S&&S.style==='moto'&&S.y>=1925&&S.y<1955&&S.b!=='mb4'&&S.b!=='mb7'?'moto25':'');

// Пружина-катушка (витки) вдоль оси a→b: профиль вращения со чередующимися радиусами
function m25Coil(M,a,b,rad,n,col,mat,seg){const d=b81sub(b,a),L=Math.hypot(d[0],d[1],d[2])||1,prof=[];for(let k=0;k<=n*2;k++){prof.push([rad*(k%2?1.0:0.72),L*k/(n*2)]);}
  return b81Rev(M,a,d,prof,seg||8,col,mat);}

B81_KINDS.moto25=function(X){const {M,S,K,hi,y}=X,hd=!!(typeof B81!=='undefined'&&B81.hd);
  const V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0;
  const b=S.b,side=['mb1','mb2','mb3'].includes(b),sd=S.sd<0?-1:1,race=!!S.num,e=y<1933?1:y<1946?2:3;
  const hx=(S.color||'').replace('#','').padEnd(6,'0'),cr=parseInt(hx.slice(0,2),16),cg=parseInt(hx.slice(2,4),16),cb2=parseInt(hx.slice(4,6),16);
  const olive=cr>=0x30&&cg>=cr*0.95&&cg<=cr*1.5&&cb2<cr*0.75&&cg<0x70,army=!race&&!!(S.army||S.mil||S.role==='army'||olive);
  const col=army?(olive?S.color:'#4a4f2e'):(S.color||'#243a5c'),dark=army?'#262a1b':'#141518',brass='#c9a24a',blk='#1a1816',steel='#4e4f53',
    chr=army?'#2c3020':'#cfd3d8',chm=army?'paint':'chrome',alu=army?'#6e7168':'#aeb2b8',fin=army?'#555850':'#8d9096',iron='#73767c',gold='#d2b15a',lth='#2b1d14';
  const E=S.me||(e===1?'me9':e===2?'me13':'me16'),F=S.mf||(e===3?'mf8':'mf6'),T=S.mt||(e===1?'mt4':'mt6');
  const tele=['mf7','mf8','mf9','mf11'].includes(F)||y>=1946,swing=!side&&['mf8','mf9','mf11'].includes(F),plunger=!side&&!swing&&(F==='mf7'||y>=1946);
  const r=(e===3?0.325:0.335)*vs(1,0.95,1.07),tw=(race?0.078:e===1?0.088:0.095)*vs(17,0.9,1.15),wb=(race?1.4:1.45)*vs(0,0.94,1.08),zF=wb/2,zR=-wb/2;
  const rk=(e===1?0.5:0.46)+vo(7,-0.05,0.06),Lf=0.43*vs(8,0.93,1.1),hl=0.14,sk=Math.sin(rk),ck=Math.cos(rk);
  const HB=[zF-sk*Lf,r+ck*Lf],HT=[HB[0]-sk*hl,HB[1]+ck*hl],SC=[zR+0.58,HT[1]-(e===1?0.13:0.1)],BB=[-0.02,0.26];
  const AX=t=>[HB[0]+sk*t,HB[1]-ck*t];                         // точка на оси рулевой колонки: t от низа головки вниз к оси колеса (t=Lf)
  const FW=[ck,sk];                                          // «вперёд-вверх», перпендикулярно оси вилки (z,y)
  const P=(x,q)=>[x,q[1],q[0]],sg=hi?8:4,fr=hi?0.017:0.02,sgR=hi?(hd?14:10):6;
  const T0=(p,rad,c,m,s)=>mTube(M,p,rad,s||sg,c||dark,m||'paint'),fT=(a,b2,rr,c)=>T0([a,b2],rr||fr,c),cT=(pts,rr,sub,c)=>T0(m10Curve(pts,hi?(sub||3):0),rr||fr,c);
  const rev=(c,n,prof,seg,c1,m,o)=>b81Rev(M,c,n,prof,seg||sgR,c1,m||'metal',o);
  const rod=(c,n,len,rr,c1,m,seg)=>rev(c,n,[[0.001,-len/2],[rr,-len/2],[rr,len/2],[0.001,len/2]],seg,c1,m);
  const ball=(x0,y0,z0,rr,c1,m)=>mLathe(M,[x0,y0,z0],'y',[[0.001,-rr],[rr*0.95,-rr*0.3],[rr*0.95,rr*0.3],[0.001,rr]],hi?8:5,c1,m||'metal');
  const XW={M,S,K,hi};
  // ---------- колёса: проволочные спицы; у переднего знак радиуса — «рулевой» ----------
  const wheelLo=(cx,cy,cz,rad,front)=>{M.wheels.push([cx,cy,cz,front?-rad:rad]);MTAG.w=M.wheels.length;
    mLathe(M,[cx,cy,cz],'x',[[rad-0.04,-tw*0.45],[rad,-tw*0.22],[rad,tw*0.22],[rad-0.04,tw*0.45]],10,K.tyre,'tyre',{ref:()=>[cx,cy,cz]});
    for(let k=0;k<3;k++){const a=k/3*Math.PI,d=[Math.sin(a),Math.cos(a)],q=[-d[1],d[0]],R=rad-0.045,ee=0.007;
      mFace(M,[[cx,cy+d[0]*R+q[0]*ee,cz+d[1]*R+q[1]*ee],[cx,cy-d[0]*R+q[0]*ee,cz-d[1]*R+q[1]*ee],[cx,cy-d[0]*R-q[0]*ee,cz-d[1]*R-q[1]*ee],[cx,cy+d[0]*R-q[0]*ee,cz+d[1]*R-q[1]*ee]],'#aeb2b8','metal',null,true);}
    MTAG.w=0;};
  const wheel=(cx,cy,cz,front,rad)=>{rad=rad||r;if(!hi){wheelLo(cx,cy,cz,rad,front);return;}b81Wheel(XW,cx,cy,cz,rad,tw,true,'wire',{ww:false});if(!front){const w=M.wheels[M.wheels.length-1];w[3]=Math.abs(w[3]);}};
  wheel(0,r,zF,true);wheel(0,r,zR,false);
  const rearW=M.wheels.length,tagW=f=>{MTAG.w=rearW;f();MTAG.w=0;};
  // ---------- рама: головка, верхняя труба, колыбель из двух нижних труб ----------
  const lo=0.17,zb=BB[0]-0.14,rb=[zb-0.1,lo+0.1];
  fT(P(0,HB),P(0,HT),0.027);fT(P(0,HT),P(0,SC),0.02);
  if(!hi||e===1)fT(P(0,HB),P(0,BB),0.021);
  [-1,1].forEach(s=>cT([[s*0.012,HB[1],HB[0]],[s*0.035,HB[1]-0.04,HB[0]-0.05],[s*0.07,HB[1]-0.21,HB[0]-0.14],[s*0.07,lo+0.13,HB[0]-0.2],[s*0.07,lo,HB[0]-0.3],[s*0.07,lo,zb],[s*0.05,rb[1],rb[0]]],fr,3));
  fT(P(0,SC),P(0,rb),fr);
  if(swing){const PV=[rb[0]-0.01,rb[1]+0.02];
    [-1,1].forEach(s=>{fT([s*0.05,rb[1],rb[0]],[s*0.082,PV[1],PV[0]],0.02);
      cT([[s*0.082,PV[1],PV[0]],[s*0.088,PV[1]-0.08,PV[0]-0.3],[s*0.085,r+0.03,zR+0.1],[s*0.078,r,zR]],0.017,3);fT([s*0.085,PV[1]-0.05,PV[0]-0.15],[s*0.082,r+0.01,zR],0.014);
      // два амортизатора: хромированная пружина на штоке
      const a=[s*0.105,r+0.07,zR+0.05],c2=[s*0.085,SC[1]-0.04,SC[0]+0.04];
      T0([a,c2],0.011,'#2a2b2e','metal',6);if(hi)m25Coil(M,b81add(a,b81sub(c2,a),0.18),b81add(a,b81sub(c2,a),0.85),0.028,7,chr,chm,10);
      if(hi){ball(a[0],a[1],a[2],0.016,dark,'paint');ball(c2[0],c2[1],c2[2],0.016,dark,'paint');}
      fT([s*0.04,SC[1]-0.02,SC[0]],[s*0.075,SC[1]-0.07,SC[0]-0.22],0.015);fT([s*0.075,SC[1]-0.07,SC[0]-0.22],[s*0.082,r+0.28,zR+0.02],0.014);});}
  else{[-1,1].forEach(s=>{fT([s*0.05,rb[1],rb[0]],[s*0.078,r,zR],fr*0.9);
      if(plunger){const t0=[s*0.045,SC[1]-0.02,SC[0]-0.02],t1=[s*0.075,r+0.09,zR+0.01];fT(t0,t1,0.014);
        if(hi){rod(b81add(t1,b81sub(t0,t1),0.3),b81sub(t0,t1),0.19,0.028,chr,chm,10);rev(b81add(t1,b81sub(t0,t1),0.52),b81sub(t0,t1),[[0.034,-0.01],[0.034,0.01]],10,chr,chm);}
        else fT(b81add(t1,b81sub(t0,t1),0.2),b81add(t1,b81sub(t0,t1),0.7),0.03,chr);fT([s*0.078,r,zR],t1,0.012);}
      else fT([s*0.03,SC[1]-0.02,SC[0]],[s*0.078,r+0.01,zR],fr*0.85);});}
  if(hi){const hn=b81nrm([0,HT[1]-HB[1],HT[0]-HB[0]]);rev(P(0,HB),hn,[[0.036,-0.02],[0.03,0.0],[0.03,0.03]],10,dark,'paint');rev(P(0,HT),hn,[[0.03,-0.03],[0.03,0],[0.036,0.02]],10,dark,'paint');
    const gus=(a,b2,c2)=>mFace(M,[P(0,a),P(0,b2),P(0,c2)],dark,'paint',null,true),tv=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    gus(HT,tv(HT,SC,0.22),tv(HT,HB,0.45));gus(HB,tv(HB,BB,0.2),tv(HB,HT,0.35));gus(SC,tv(SC,HT,0.2),tv(SC,rb,0.2));}
  // ---------- вилка: параллелограмм с центральной пружиной (до 1945) или телескопическая ----------
  const yokeY=HT[1]+0.012;
  if(!tele){
    [-1,1].forEach(s=>{const a=AX(-0.09),c=AX(Lf),x=s*0.075,f0=0.05;
      // передний лист-«перо» идёт от верха к оси, два звена — от головки к перу
      cT([[x,a[1]+FW[1]*f0,a[0]+FW[0]*f0],[x,AX(0.15)[1]+FW[1]*f0,AX(0.15)[0]+FW[0]*f0],[x,AX(0.32)[1]+FW[1]*0.02,AX(0.32)[0]+FW[0]*0.02],[x,r,zF]],0.014,2,dark);
      [0.0,0.08].forEach(t=>{const p0=AX(t);fT([s*0.045,p0[1],p0[0]],[x,p0[1]+FW[1]*f0,p0[0]+FW[0]*f0],0.01);if(hi)ball(x,p0[1]+FW[1]*f0,p0[0]+FW[0]*f0,0.016,dark,'paint');});});
    fT([-0.075,AX(-0.09)[1]+FW[1]*0.05,AX(-0.09)[0]+FW[0]*0.05],[0.075,AX(-0.09)[1]+FW[1]*0.05,AX(-0.09)[0]+FW[0]*0.05],0.016);
    fT([-0.075,AX(0.34)[1]+FW[1]*0.02,AX(0.34)[0]+FW[0]*0.02],[0.075,AX(0.34)[1]+FW[1]*0.02,AX(0.34)[0]+FW[0]*0.02],0.013);
    const sa=b81add([0,AX(-0.1)[1],AX(-0.1)[0]],[0,FW[1],FW[0]],0.075),sb=b81add([0,AX(0.1)[1],AX(0.1)[0]],[0,FW[1],FW[0]],0.06);
    if(hi)m25Coil(M,sa,sb,0.03,9,chr,chm,10);else fT(sa,sb,0.02,chr);
    fT([0,AX(-0.1)[1],AX(-0.1)[0]],sa,0.01);fT([0,AX(0.1)[1],AX(0.1)[0]],sb,0.01);}
  else{
    [-1,1].forEach(s=>{const x=s*0.108,t0=AX(-0.13),t1=AX(0.25),t2=AX(0.19),t3=AX(Lf);
      rev([x,t0[1],t0[0]],[0,t1[1]-t0[1],t1[0]-t0[0]],[[0.017,0],[0.017,Math.hypot(t1[0]-t0[0],t1[1]-t0[1])]],hi?10:5,chr,chm);
      // нижний ползун — алюминий, на оси бобышка; у ранних телескопов — резиновый чехол-гофра на верхней части
      rev([x,t2[1],t2[0]],[0,t3[1]-t2[1],t3[0]-t2[0]],[[0.026,0],[0.026,Math.hypot(t3[0]-t2[0],t3[1]-t2[1])-0.01],[0.012,Math.hypot(t3[0]-t2[0],t3[1]-t2[1])]],hi?10:5,alu,'metal');
      if(hi&&e<3){const g0=AX(-0.02),g1=AX(0.2),L=Math.hypot(g1[0]-g0[0],g1[1]-g0[1]),pr=[];for(let k=0;k<=10;k++)pr.push([k%2?0.027:0.023,L*k/10]);rev([x,g0[1],g0[0]],[0,g1[1]-g0[1],g1[0]-g0[0]],pr,10,'#1a1a1c','leather');}
      if(hi)rev([x+s*0.002,r,zF],[s,0,0],[[0.02,0],[0.022,0.01],[0.014,0.016]],10,chr,chm);});
    [[-0.13,0.032],[0.0,0.026]].forEach(([t,rr2],i)=>{const p0=AX(t);if(i===0||hi)mRBox(M,-0.125,p0[1]-0.02,p0[0]-0.03,0.125,p0[1]+0.02,p0[0]+0.04,0.014,i?alu:dark,i?'metal':'paint',hi?2:1);});}
  // ---------- мотор: одноцилиндровый, V-твин, «боксер», рядный твин, «четвёрка» ----------
  const ez=(HB[0]+BB[0])/2-0.02-(E==='me4'?0.06:0),ey=BB[1]+0.1,plugs=[];
  const dirA=ang=>[0,Math.cos(ang),Math.sin(ang)],axp=(ang,L)=>[0,ey+Math.cos(ang)*L,ez+Math.sin(ang)*L];
  const cylF=(c,n,L,rr,nf)=>{const prof=[];
    if(hi){prof.push([rr*1.4,0],[rr*1.4,0.014],[rr*1.0,0.016]);for(let k=0;k<nf;k++){const t=0.026+(L-0.075)*k/Math.max(1,nf-1);prof.push([rr,t],[rr*1.42,t+0.002],[rr*1.42,t+0.006],[rr,t+0.008]);}
      prof.push([rr*1.12,L-0.044],[rr*1.2,L-0.03],[rr*1.0,L-0.012],[rr*0.62,L-0.002],[0.001,L+0.003]);}
    else prof.push([rr*1.3,0],[rr*1.4,L*0.5],[rr*1.0,L],[0.001,L+0.003]);
    rev(c,n,prof,hi?10:5,fin,'metal');const tip=b81add(c,n,L+0.002);if(hi){rev(tip,n,[[0.014,0],[0.014,0.014],[0.008,0.02]],6,brass,'metal');}plugs.push(b81add(tip,n,hi?0.04:0));};
  const crankcase=(w,R,cy2)=>rev([0,cy2||ey,ez],[1,0,0],hi?[[0.001,-w],[R*0.82,-w],[R,-w*0.55],[R,w*0.55],[R*0.82,w],[0.001,w]]:[[0.001,-w],[R,-w*0.5],[R,w*0.5],[0.001,w]],hi?16:6,alu,'metal');
  let exh=[],inlet=[],ohv=false;
  if(E==='me4'){mRBox(M,-0.06,ey-0.07,ez-0.19,0.06,ey+0.05,ez+0.19,0.025,alu,'metal',hi?2:3);
    (hi?[-0.135,-0.045,0.045,0.135]:[-0.09,0.09]).forEach(dz=>cylF([0,ey+0.05,ez+dz],[0,1,0],0.16,0.03,hi?4:2));exh=[[0.07,ey+0.15,ez+0.17]];inlet=[[-0.04,ey+0.12,ez]];}
  else if(E==='me8'){rev([0,ey+0.02,ez],[0,0,1],hi?[[0.001,-0.15],[0.09,-0.14],[0.11,-0.08],[0.11,0.1],[0.09,0.14],[0.001,0.15]]:[[0.001,-0.15],[0.11,-0.1],[0.11,0.1],[0.001,0.15]],hi?14:6,alu,'metal');
    [-1,1].forEach(s=>cylF([s*0.09,ey+0.06,ez+0.04],[s,0,0],0.18,0.042,hi?5:2));exh=[[0.29,ey+0.06,ez+0.06],[-0.29,ey+0.06,ez+0.06]];inlet=[[0,ey+0.14,ez]];
    if(hi)[-1,1].forEach(s=>mRBox(M,s*0.255-0.03,ey+0.0,ez-0.03,s*0.255+0.03,ey+0.13,ez+0.11,0.01,alu,'metal',1));}   // крышки клапанов
  else if(E==='me13'){// рядный «твин» поперёк рамы: два цилиндра рядом
    crankcase(0.085,0.11);[-0.045,0.045].forEach(dx=>cylF([dx,ey+0.06,ez+0.0],[0,1,0.0],0.2,0.036,hi?6:2));
    if(hi)mRBox(M,-0.09,ey+0.255,ez-0.06,0.09,ey+0.285,ez+0.06,0.01,alu,'metal',1);exh=[[0.045,ey+0.2,ez+0.04],[-0.045,ey+0.2,ez+0.04]];inlet=[[-0.04,ey+0.16,ez-0.02]];}
  else if(['me5','me6','me10','me12','me16'].includes(E)){// V-образный «твин»
    const big=E==='me10'||E==='me12'||E==='me16'?1.18:1,va=E==='me16'?0.5:0.4;crankcase(0.065,0.115*big);[va,-va].forEach(a=>cylF(axp(a,0.07),dirA(a),0.19*big,0.04*big,hi?6:2));
    if(hi&&(E==='me12'||E==='me16'))[va,-va].forEach(a=>{const q=axp(a,0.215*big);rev(q,dirA(a),[[0.05,0],[0.052,0.012],[0.04,0.026],[0.001,0.03]],10,alu,'metal');});
    const q=axp(va,0.2*big);exh=[[0.07,q[1],q[2]+0.03],[0.07,axp(-va,0.2*big)[1],axp(-va,0.2*big)[2]-0.03]].slice(0,E==='me16'||E==='me12'?2:1);inlet=[[-0.05,ey+0.12,ez]];}
  else{const two=['me7','me11','me14'].includes(E),ohvE=E==='me9';crankcase(0.06,0.1);const a=0.14,L=ohvE?0.29:two?0.2:0.25;cylF(axp(a,0.07),dirA(a),L-0.07,two?0.042:0.04,hi?5:2);ohv=ohvE;
    if(ohvE&&hi){const q=axp(a,L);fT([0.05,ey+0.05,ez-0.04],[0.05,q[1],q[2]-0.035],0.006,chr);rev([0,q[1]-0.03,q[2]-0.005],[0,1,0.2],[[0.03,0],[0.034,0.012],[0.022,0.026],[0.001,0.03]],10,alu,'metal');}
    const q=axp(a,L*0.8);exh=[[0.07,q[1],q[2]+0.035]];inlet=[[-0.04,q[1]-0.02,q[2]]];}
  // коробка передач позади мотора; первичная цепь — под крышкой слева
  const g0=E==='me8'?ez-0.33:ez-0.27;mRBox(M,-0.058,ey-0.05,g0,0.058,ey+0.1,g0+0.15,0.02,alu,'metal',hi?2:1);
  if(hi){rev([0.06,ey+0.03,g0+0.075],[1,0,0],[[0.04,0],[0.04,0.012],[0.001,0.012]],10,iron,'metal');
    mRBox(M,-0.135,ey-0.06,g0+0.02,-0.075,ey+0.08,ez+0.07,0.04,alu,'metal',2);   // крышка первичной цепи
    rev([-0.137,ey,ez],[1,0,0],[[0.03,0],[0.03,-0.006],[0.001,-0.006]],10,iron,'metal');}
  else mRBox(M,-0.13,ey-0.06,g0+0.02,-0.075,ey+0.08,ez+0.07,0.02,alu,'metal');
  // зажигание: магнето позади цилиндра (до 1932) или динамо спереди (с 1933); провод на свечи
  const hv=[0,0,0];
  if(hi){const dy=e===1?ey+0.12:ey-0.02,dz=e===1?ez-0.17:ez+0.1;
    rev([-0.05,dy,dz],[1,0,0],[[0.001,0],[0.04,0],[0.042,0.012],[0.042,0.08],[0.036,0.1],[0.001,0.104]],12,e===1?'#2b2c30':alu,'metal');
    rev([-0.01,dy,dz],[1,0,0],[[0.046,0],[0.046,0.012]],12,brass,'metal');
    hv[0]=0.0;hv[1]=dy+0.045;hv[2]=dz;
    plugs.forEach((pl,i)=>T0(m10Curve([[hv[0]+(i?0.02:-0.02),hv[1],hv[2]],[pl[0]*0.5+hv[0]*0.5,Math.max(hv[1],pl[1])+0.05,(pl[2]+hv[2])/2],pl],4),0.0035,blk,'leather',4));}
  // карбюратор слева с поплавковой камерой, впускная труба, тросы
  const cb=[-0.1,ey-0.02,ez+0.03];
  rod([cb[0],cb[1]-0.02,cb[2]],[0,1,0],0.06,0.028,alu,'metal',hi?10:5);
  if(hi){rev([cb[0],cb[1]+0.04,cb[2]],[0,1,0],[[0.03,0],[0.026,0.012],[0.012,0.022],[0.001,0.024]],10,chr,chm);rev([cb[0],cb[1],cb[2]],[0,0,1],[[0.013,-0.07],[0.015,0],[0.013,0.07]],8,'#8a8c8f','metal');
    inlet.forEach(q2=>T0(m10Curve([[cb[0]+0.01,cb[1]+0.002,cb[2]],[cb[0]/2+q2[0]/2,cb[1]+0.045,(cb[2]+q2[2])/2],q2],3),0.014,alu,'metal',6));}
  // ---------- передача: цепь справа под кожухом, у «боксера» — карданный вал ----------
  const shaft=T==='mt5'||E==='me8';
  if(shaft){T0(m10Curve([[0.07,ey-0.03,g0+0.04],[0.075,(ey+r)/2,(g0+zR)/2],[0.08,r+0.01,zR+0.1]],hi?3:0),0.022,dark,'paint');
    tagW(()=>{rev([0.085,r,zR],[1,0,0],[[0.001,0],[0.07,0],[0.075,0.04],[0.055,0.06],[0.001,0.062]],hi?14:6,alu,'metal');});}
  else{const xr=0.08,R2=0.085;
    if(hi){tagW(()=>mLathe(M,[xr,r,zR],'x',[[0.001,-0.005],[R2,-0.005],[R2+0.004,0],[R2,0.005],[0.001,0.005]],18,'#3a3a3e','metal'));
      mLathe(M,[xr,ey-0.01,g0+0.075],'x',[[0.001,-0.005],[0.05,-0.005],[0.052,0],[0.05,0.005],[0.001,0.005]],12,'#3a3a3e','metal');
      m10Chain(M,xr,[g0+0.075,ey-0.01],0.052,[zR,r],R2+0.004,'#2a2a2e',0.0055);
      if(e>1){const gx=xr+0.02;[1,-1].forEach(s=>{const c1=[g0+0.075,ey-0.01],c2=[zR,r],R1=0.056+s*0.0,rr2=R2+0.016;fT([gx,s>0?c1[1]+0.058:c1[1]-0.056,c1[0]],[gx,s>0?c2[1]+rr2:c2[1]-rr2,c2[0]],0.006,'#2d2e31');});}}   // кожух цепи
    else m10Belt(M,xr,[g0+0.075,ey-0.01],0.052,[zR,r],R2+0.004,0.006,'#2a2a2e','metal');}
  // ---------- бак: «седло» (1925–32), капля с панелью приборов (1933–45), хромированные панели (1946–54) ----------
  const ty=z=>SC[1]+(HT[1]-SC[1])*(z-SC[0])/(HT[0]-SC[0]),z0=SC[0]+0.1+vo(9,-0.03,0.1),z1=HT[0]-(e===1?0.03:0.02)-vo(10,0,0.08);
  const wMax=(e===1?0.128:e===2?0.122:0.13)*vs(2,0.82,1.22),wf=b81Mono(e===1?[[0,0.08],[0.12,0.115],[0.5,wMax],[0.88,0.112],[1,0.07]]:e===2?[[0,0.07],[0.2,0.105],[0.45,wMax],[0.8,0.09],[1,0.045]]:[[0,0.08],[0.2,0.115],[0.5,wMax],[0.8,0.1],[1,0.055]]),
    up=b81Mono(e===1?[[0,0.045],[0.5,0.085],[1,0.06]]:[[0,0.04],[0.45,0.085],[1,0.035]]),dp=b81Mono(e===1?[[0,0.19],[0.15,0.22],[0.5,0.2],[0.9,0.16],[1,0.13]]:[[0,0.12],[0.2,0.15],[0.5,0.15],[1,0.07]]);
  const tsec=(z,a)=>{const k=(z-z0)/(z1-z0),yt=ty(z)+up(k),yb=ty(z)-dp(k);let [x,yy]=b81Ell(wf(k),(yt-yb)/2,(yt+yb)/2,2.5)(a);
    if(yy<ty(z)+0.02&&Math.abs(x)<0.05)yy=ty(z)+0.02;return [x,yy];};   // «седло»: канал над верхней трубой
  const tks=hi?[0,0.08,0.2,0.35,0.5,0.65,0.8,0.92,1]:[0,0.5,1],tz=tks.map(k=>z0+(z1-z0)*k);
  b81Pod(M,tz,tsec,col,'paint',{K:hi?22:8});
  [0,1].forEach(q=>{const z=q?z1:z0,pts=[],KK=hi?22:8;for(let k=0;k<=KK;k++){const p=tsec(z,k/KK*Math.PI*2);pts.push([p[0],p[1],z]);}mFace(M,pts,col,'paint',[0,ty(z),z+(q?-1:1)]);});
  // точка поверхности бака: z, относительная высота q (−1…1) → [точка, нормаль]
  const sp=sdn=>(z,q)=>{const k=(z-z0)/(z1-z0),yt=ty(z)+up(k),yb=ty(z)-dp(k),cy=(yt+yb)/2,qq=Math.max(-0.99,Math.min(0.99,q)),a=Math.asin(qq),pt=tsec(z,sdn>0?a:Math.PI-a);
    return [[pt[0],pt[1],z],b81nrm([sdn*Math.max(0.2,Math.abs(pt[0])),(pt[1]-cy)*0.7,0])];};
  if(hi)[-1,1].forEach(s=>{
    if(e===3){b81Patch(M,sp(s),0.02+z0,z1-0.03,-0.55,0.32,6,4,0.003,chr,chm);b81Patch(M,sp(s),z0+0.06,z1-0.09,-0.4,0.18,5,3,0.006,col,'paint');}
    else{b81Patch(M,sp(s),z0+0.03,z1-0.04,0.3,0.36,6,1,0.003,gold,'paint');b81Patch(M,sp(s),z0+0.03,z1-0.04,-0.46,-0.4,6,1,0.003,gold,'paint');}
    b81Patch(M,sp(s),z0+(z1-z0)*0.28,z0+(z1-z0)*0.62,-0.8,-0.1,3,3,0.004,'#1a1a1b','matte');});   // резиновые наколенники
  const zp=z0+(z1-z0)*(e===1?0.58:0.5),tyc=z=>ty(z)+up((z-z0)/(z1-z0));
  rev([0,tyc(zp),zp],[0,1,0],hi?[[0.036,0],[0.04,0.006],[0.03,0.015],[0.016,0.02],[0.001,0.022]]:[[0.036,0],[0.03,0.014],[0.001,0.02]],hi?12:6,chr,chm);
  if(e>=2&&hi){const zg=z0+(z1-z0)*0.84;mRBox(M,-0.05,tyc(zg)-0.004,zg-0.06,0.05,tyc(zg)+0.012,zg+0.045,0.012,chr,chm,1);   // панель приборов в баке: спидометр и амперметр
    b81Gauge(M,[0,tyc(zg)+0.013,zg-0.005],[0,1,-0.35],0.036,{rim:chr,rimM:chm,val:0.34,ticks:16});
    b81Gauge(M,[0.04,tyc(zg)+0.011,zg+0.03],[0,1,-0.25],0.014,{rim:chr,rimM:chm,val:0.5,ticks:8});}
  // ручное переключение: рычаг в прорези пластины справа на баке (до 1932)
  if(e===1){const zl=z0+(z1-z0)*0.33,xs=sp(1)(zl,-0.25)[0][0]+0.006,yl=sp(1)(zl,-0.25)[0][1];
    mRBox(M,xs,yl-0.045,zl-0.065,xs+0.007,yl+0.045,zl+0.065,0.004,chr,chm,1);
    if(hi){mRBox(M,xs+0.007,yl-0.032,zl-0.003,xs+0.0075,yl+0.032,zl+0.003,0.0008,'#0e0e0f','paint',1);[-0.04,0,0.04].forEach(dy=>mRBox(M,xs+0.007,yl+dy-0.003,zl-0.05,xs+0.0075,yl+dy+0.003,zl+0.05,0.0008,'#0e0e0f','paint',1));}
    fT([xs+0.007,yl,zl],[xs+0.04,yl+0.03,zl-0.06],0.005,chr);ball(xs+0.04,yl+0.03,zl-0.06,0.014,blk,'leather');}
  // ---------- седло ----------
  const sz=SC[0]-0.03,sy=SC[1]+(e===1?0.075:0.065)*vs(13,0.7,1.4);
  fT([0,SC[1],SC[0]],[0,sy-0.04,sz],0.013,chr);
  let seatCover=null;
  if(e<3||race){
    const za=sz-0.17,zb2=sz+0.17;
    if(!hi){mRBox(M,-0.1,sy-0.03,za,0.1,sy+0.012,sz+0.05,0.02,K.leather,'leather');mRBox(M,-0.035,sy-0.03,sz+0.05,0.035,sy+0.0,zb2,0.015,K.leather,'leather');}
    else{const zs=[0,0.2,0.45,0.7,0.88,1],wd=b81Mono([[0,0.12],[0.25,0.115],[0.5,0.09],[0.8,0.045],[1,0.03]]),zz=zs.map(k=>za+(zb2-za)*k),
        sec=(z,a)=>{const k=(z-za)/(zb2-za),yt=sy+0.012-0.012*k,yb=sy-0.03;return b81Ell(wd(k),(yt-yb)/2,(yt+yb)/2,2.8)(a);};
      b81Pod(M,zz,sec,K.leather,'leather',{K:14});
      [0,1].forEach(q=>{const z=q?zb2:za,pts=[];for(let k=0;k<=14;k++){const p=sec(z,k/14*Math.PI*2);pts.push([p[0],p[1],z]);}mFace(M,pts,K.leather,'leather',[0,sy,z+(q?-1:1)]);});
      [-1,1].forEach(s=>mTube(M,zz.map(z=>{const p=sec(z,s>0?0:Math.PI);return [p[0],p[1],z];}),0.004,4,'#2b1d14','leather'));
      b81Pleats(M,-0.07,0.07,sy+0.012,sz-0.09,sz+0.06,5,'#2b1d14');
      [-1,1].forEach(s=>{m25Coil(M,[s*0.065,sy-0.1,sz-0.11],[s*0.065,sy-0.04,sz-0.11],0.021,4,chr,chm,8);fT([s*0.065,sy-0.04,sz-0.11],[s*0.01,sy-0.05,sz-0.01],0.005,chr);});
      m25Coil(M,[0,sy-0.1,sz+0.12],[0,sy-0.04,sz+0.12],0.019,4,chr,chm,8);}}
  else{// двухместное сиденье: гладкая «подушка» от хвоста к баку, хромированный кант
    const za=SC[0]-0.38,zb2=SC[0]+0.14,wd=b81Mono([[0,0.07],[0.1,0.12],[0.5,0.14],[0.85,0.1],[1,0.04]]),top=b81Mono([[0,SC[1]+0.06],[0.2,SC[1]+0.095],[0.7,SC[1]+0.085],[1,SC[1]+0.065]]);
    const zz=(hi?[0,0.1,0.25,0.45,0.65,0.82,0.94,1]:[0,0.5,1]).map(k=>za+(zb2-za)*k),sec=(z,a)=>{const k=(z-za)/(zb2-za),yt=top(k),yb=SC[1]+0.01;return b81Ell(wd(k),(yt-yb)/2,(yt+yb)/2,2.6)(a);};
    b81Pod(M,zz,sec,K.leather,'leather',{K:hi?16:8});
    [0,1].forEach(q=>{const z=q?zb2:za,pts=[],KK=hi?16:8;for(let k=0;k<=KK;k++){const p=sec(z,k/KK*Math.PI*2);pts.push([p[0],p[1],z]);}mFace(M,pts,K.leather,'leather',[0,SC[1]+0.04,z+(q?-1:1)]);});
    if(hi){[-1,1].forEach(s=>mTube(M,zz.map(z=>{const p=sec(z,s>0?0.0:Math.PI);return [p[0],p[1]-0.002,z];}),0.0042,4,chr,chm));b81Pleats(M,-0.09,0.09,SC[1]+0.095,za+0.25,zb2-0.05,6,'#2b1d14');}}
  // ---------- руль: загнут назад, рычаги и тросы, ручка газа; приборы на фаре ----------
  const hy=HT[1]+0.045,hz=HT[0]-0.015,gw=(race?0.25:e===1?0.3:0.285)*vs(4,0.82,1.18),gz=hz-(race?0.0:e===1?0.17:e===2?0.12:0.1),gy=hy+(race?-0.075:e===1?0.015:e===2?0.04:0.05);
  fT([0,HT[1],HT[0]],[0,hy,hz],0.017);if(hi){rev([0,hy-0.016,hz],[0,1,0],[[0.022,-0.01],[0.022,0.03],[0.012,0.034]],8,e===1?chr:dark,e===1?chm:'paint');if(e>1)ball(0,hy+0.045,hz-0.02,0.013,chr,chm);}   // верхняя траверса; демпфер руля
  const barPts=race?[[-gw,gy,gz],[-gw*0.8,gy+0.02,gz+0.08],[-0.1,hy,hz],[0.1,hy,hz],[gw*0.8,gy+0.02,gz+0.08],[gw,gy,gz]]:[[-gw,gy,gz],[-gw*0.55,hy+0.005,hz-0.04],[-0.07,hy,hz],[0.07,hy,hz],[gw*0.55,hy+0.005,hz-0.04],[gw,gy,gz]];
  T0(m10Curve(barPts,hi?3:0),0.0115,e===1?chr:chr,chm);
  [-1,1].forEach(s=>{T0([[s*gw,gy,gz],[s*(gw+0.015),gy-0.005,gz-0.105]],0.0165,s>0&&e>1?chr:'#2b1d14',s>0&&e>1?chm:'leather');if(hi)ball(s*(gw+0.015),gy-0.005,gz-0.108,0.0165,'#2b1d14','leather');});
  if(hi){const hz0=gz-0.0;[-1,1].forEach(s=>{fT([s*(gw*0.7),gy+0.012,gz+0.015],[s*(gw*0.7+0.025),gy+0.0,gz-0.07],0.0055,chr);mRBox(M,s*gw*0.7-0.013,gy+0.003,gz+0.0,s*gw*0.7+0.013,gy+0.021,gz+0.02,0.004,chr,chm,1);   // рычаги сцепления и тормоза
      const cabs=s<0?[0.0,0.2]:[0.0,-0.2];T0(m10Curve([[s*(gw*0.7+0.01),gy+0.01,gz-0.05],[s*0.1,hy-0.05,hz-0.03],[s*0.06,(HB[1]+HT[1])/2,(HB[0]+HT[0])/2+0.03],s<0?[cb[0],cb[1]+0.04,cb[2]]:[0.06,r+0.35,zF-0.05]],3),0.0028,blk,'leather',4);});}
  // ---------- фара и приборы ----------
  let lamp=null;
  if(!race){const lr=(e===1?0.072:0.082)*vs(5,0.8,1.3),ly=e===1?HB[1]+0.07:HB[1]+0.1,lz=e===1?HT[0]+0.215:HB[0]+0.135;lamp=[0,ly,lz,lr];
    if(!tele){[-1,1].forEach(s=>{const p1=AX(0.05);fT([s*0.075,p1[1]+FW[1]*0.05,p1[0]+FW[0]*0.05],[s*lr*0.9,ly-0.01,lz-0.02],0.008);});}
    else{[-1,1].forEach(s=>{const p1=AX(-0.02);fT([s*0.105,p1[1],p1[0]],[s*lr*0.95,ly,lz-0.02],0.01,chr);});}
    rev([0,ly,lz-0.02],[0,0,1],hi?[[0.001,-0.07],[lr*0.97,-0.07],[lr*1.0,-0.05],[lr*1.02,0.0],[lr*1.0,0.04],[lr*1.02,0.052]]:[[lr*0.96,-0.07],[lr*1.0,0.05]],hi?(hd?24:16):7,e===1&&y<1928?brass:chr,e===1&&y<1928?'metal':chm);
    if(hi)b81Lamp(M,[0,ly,lz+0.032],[0,0,1],lr*0.96,{rim:army?chr:chr,rimM:chm});else b81Rev(M,[0,ly,lz+0.032],[0,0,1],[[lr*0.96,0.012],[0.001,0.02]],7,'#f2ecd8','lens',{l:2});
    if(army){// светомаскировка: тёмный колпак с узкой щелью и козырьком
      rev([0,ly,lz+0.05],[0,0,1],[[lr*1.0,0],[lr*0.98,0.014],[lr*0.7,0.03],[0.001,0.04]],hi?16:8,'#202316','paint');MTAG.l=2;mFace(M,[[-lr*0.5,ly-0.004,lz+0.092],[lr*0.5,ly-0.004,lz+0.092],[lr*0.5,ly+0.004,lz+0.092],[-lr*0.5,ly+0.004,lz+0.092]],'#e8dc9a','lens',[0,ly,lz],true);MTAG.l=0;
      if(hi)mRBox(M,-lr*0.9,ly+lr*0.55,lz+0.02,lr*0.9,ly+lr*0.63,lz+0.1,0.006,'#202316','paint',1);}
    if(e===1&&y<1928){// ацетиленовый генератор на нижней трубе слева
      const dtp=[-0.1,(HB[1]+r)/2+0.02,(HB[0]+zF)/2-0.02];rod(dtp,[0,1,0],0.13,0.032,brass,'metal',hi?10:5);if(hi){rod([dtp[0],dtp[1]+0.1,dtp[2]],[0,1,0],0.07,0.022,brass,'metal',10);T0(m10Curve([[dtp[0],dtp[1]+0.1,dtp[2]+0.02],[dtp[0]-0.03,dtp[1]+0.26,dtp[2]+0.07],[-0.02,ly-0.04,lz-0.06]],4),0.004,blk,'leather',4);}}
    // приборы: до 1936 на верхней траверсе, затем — панель на фаре; тумблеры и амперметр
    if(hi){const g0=[0.0,hy+0.07,hz+0.02];
      if(e<3){fT([0,hy+0.012,hz],[0,hy+0.045,hz+0.01],0.007,chr);b81Gauge(M,[0,hy+0.07,hz+0.015],[0,0.55,-0.85],0.044,{rim:chr,rimM:chm,val:0.32,ticks:16});}
      else{// гондола на траверсе: спидометр и контрольные приборы, выключатель зажигания
        const nc=[0,ly+lr*0.92,lz-0.08];mRBox(M,-0.085,hy+0.005,hz-0.01,0.085,hy+0.05,hz+0.09,0.02,chr,chm,2);
        b81Gauge(M,[-0.035,hy+0.05,hz+0.03],[0,0.8,-0.6],0.034,{rim:chr,rimM:chm,val:0.34,ticks:16});b81Gauge(M,[0.047,hy+0.05,hz+0.03],[0,0.8,-0.6],0.024,{rim:chr,rimM:chm,val:0.5,ticks:8});
        rev([0.0,hy+0.052,hz+0.075],[0,1,0],[[0.012,0],[0.012,0.006],[0.006,0.01]],8,'#121214','paint');}
      [-0.045,0.045].forEach(dx=>{if(e===1){rev([dx,ly+lr*1.0+0.0,lz+0.0],[0,1,0],[[0.008,0],[0.008,0.012],[0.001,0.016]],6,chr,chm);}});}}
  // ---------- крылья над колёсами ----------
  const fw=tw+(e===3?0.065:0.05)*vs(6,0.6,1.7),R=r+(e===3?0.04:0.05)*vs(12,0.7,1.5),skf=e===1?0.03:e===2?0.05:0.065;
  if(!race){mSweep(M,0,arcPath(r,zF,R,e===3?0.12:0.3,e===3?2.5:2.4,hi?10:4),fw,0.018,e===1?dark:col,[r,zF],{skirt:skf});
    mSweep(M,0,arcPath(r,zR,R,e===3?0.3:0.5,e===3?3.9:3.6,hi?12:5),fw,0.018,e===1?dark:col,[r,zR],{skirt:skf});
    if(hi){[[zF,0.3],[zF,1.6]].forEach(([z,a],i)=>{const q=[r+Math.sin(a)*R,z+Math.cos(a)*R];[-1,1].forEach(s=>fT([s*fw/2,q[0],q[1]],[s*(tele?0.11:0.078),i?r+0.18:r,zF-(i?0.0:0.0)],0.005,chr));});
      [[zR,3.6],[zR,2.2]].forEach(([z,a])=>{const q=[r+Math.sin(a)*R,z+Math.cos(a)*R];[-1,1].forEach(s=>fT([s*fw/2,q[0],q[1]],[s*0.082,r,zR],0.005,dark));});}}
  else{mSweep(M,0,arcPath(r,zF,R,0.5,1.6,hi?6:3),0.075,0.012,alu,[r,zF],{mat:'metal'});mSweep(M,0,arcPath(r,zR,R,1.0,1.9,hi?5:3),0.075,0.012,alu,[r,zR],{mat:'metal'});}
  // ---------- выхлоп: «рыбий хвост» (до 1932), прямоточный глушитель (1933–45), конус с хромом (1946–54), раструбы у гонщика ----------
  M.exh=[];
  exh.forEach(p0=>{const s=p0[0]<0?-1:1,ys=r-0.04,x=s*0.115,pipe=m10Curve([p0,[s*Math.max(0.09,Math.abs(p0[0])*0.85),ey-0.04,p0[2]+(E==='me8'?-0.04:0.08)],[x,ey-0.14,ez-0.1],[x+s*0.02,ys+0.03,zR+0.4]],hi?3:0);
    T0(pipe,0.0185,army?'#2a2d1c':e===1?'#5b5e64':chr,army?'paint':e===1?'metal':chm,hi?8:4);
    const zm0=zR+0.42,zm1=zR-(race?0.28:0.12)-vo(15,-0.1,0.2),xm=x+s*0.02;M.exh.push([xm,ys,zm1-0.02]);
    if(e===1&&!race){// «рыбий хвост»: труба сплющивается и расширяется веером
      const zs2=[0,0.3,0.55,0.8,1].map(k=>zm0+(zm1-zm0)*k),wf2=b81Mono([[0,0.03],[0.4,0.045],[0.7,0.07],[1,0.13]]),hf=b81Mono([[0,0.03],[0.4,0.032],[0.7,0.022],[1,0.012]]);
      b81Pod(M,hi?zs2:[zm0,zm1],(z,a)=>{const k=(zm0-z)/(zm0-zm1),w=wf2(k),h=hf(k);return b81Ell(w,h,0,2.4)(a);},'#5b5e64','metal',{K:hi?14:6,xf:p=>[p[0]+xm,p[1]+ys,p[2]]});
      if(hi)[0.0,0.12].forEach(dz=>rev([xm,ys,zm0-dz*0.5],[0,0,-1],[[0.036,0],[0.038,0.006],[0.036,0.012]],12,steel,'metal'));}
    else if(race||e===3){const zc=[zm0,zm1];rev([xm,ys,zm0],[0,0,-1],hi?[[0.025,0],[0.034,0.08],[0.04,0.2],[0.044,0.3],[0.05,Math.abs(zm1-zm0)-0.01],[0.056,Math.abs(zm1-zm0)]]:[[0.025,0],[0.05,Math.abs(zc[1]-zc[0])]],hi?14:6,army?'#2a2d1c':chr,army?'paint':chm);}
    else{rev([xm,ys,zm0],[0,0,-1],hi?[[0.001,0],[0.03,0.004],[0.042,0.03],[0.042,0.5],[0.032,0.545],[0.015,0.56],[0.001,0.562]]:[[0.042,0.0],[0.042,0.5]],hi?14:6,army?'#2a2d1c':chr,army?'paint':chm);
      if(hi)[0.08,0.2,0.34].forEach(dz=>rev([xm,ys,zm0-dz],[0,0,-1],[[0.044,-0.004],[0.044,0.004]],12,army?'#2a2d1c':steel,army?'paint':'metal'));}});
  // ---------- подножки, педаль тормоза, рычаг ножного переключения / кикстартер ----------
  const pz=race?BB[0]-0.04:BB[0]+0.11,py=race?BB[1]+0.12:BB[1]+0.03;let feet;
  [-1,1].forEach(s=>{fT([s*0.06,py,pz],[s*0.2,py,pz],0.012,chr);if(hi){mRBox(M,s>0?0.2:-0.3,py-0.014,pz-0.045,s>0?0.3:-0.2,py+0.014,pz+0.05,0.012,'#1a1a1c','leather',1);}});
  if(e>1&&hi){T0(m10Curve([[-0.1,ey-0.07,g0+0.03],[-0.15,py+0.01,g0+0.08],[-0.2,py+0.03,pz-0.13]],2),0.007,chr,chm);mRBox(M,-0.225,py+0.02,pz-0.15,-0.18,py+0.05,pz-0.1,0.01,'#1a1a1c','leather',1);}
  if(hi)T0(m10Curve([[0.1,ey-0.08,g0+0.04],[0.16,py+0.12,g0-0.04],[0.2,py+0.08,g0-0.14]],2),0.008,chr,chm);
  feet=[[-0.2,py+0.01,pz],[0.2,py+0.01,pz]];
  // ---------- багажник и кофры (армейский и туристский), хвост и номер ----------
  const by=2*r+0.075,bzc=zR-0.02;
  if(army||e===2&&!race){const hl2=0.2,hw=0.11;[-1,1].forEach(s=>{fT([s*0.05,SC[1]-0.03,SC[0]-0.02],[s*hw,by,bzc+hl2],0.007,dark);fT([s*hw,by,bzc+hl2],[s*hw,by,bzc-hl2],0.007,dark);fT([s*hw,by,bzc-hl2],[s*0.085,r+0.04,zR-0.03],0.006,dark);});
    fT([-hw,by,bzc+hl2],[hw,by,bzc+hl2],0.007,dark);fT([-hw,by,bzc-hl2],[hw,by,bzc-hl2],0.007,dark);
    if(army){const cc='#5d6040';[-1,1].forEach(s=>{mRBox(M,s>0?0.085:-0.255,r-0.12,zR-0.2,s>0?0.255:-0.085,r+0.11,zR+0.16,0.03,cc,'cloth',hi?2:1);
        if(hi){mRBox(M,s>0?0.085:-0.255,r+0.07,zR-0.2,s>0?0.255:-0.085,r+0.12,zR+0.16,0.015,shade(cc,-0.12),'cloth',1);[-0.1,0.06].forEach(dz=>mRBox(M,s>0?0.083:-0.257,r-0.115,zR+dz-0.012,s>0?0.257:-0.083,r+0.12,zR+dz+0.012,0.004,'#2b2418','leather',1));
          mRBox(M,s>0?0.17:-0.175,r-0.015,zR+0.158,s>0?0.175:-0.17,r+0.04,zR+0.168,0.002,'#c8c2a8','metal',1);}});   // кофры с клапанами и ремнями
      mRBox(M,-0.09,by+0.01,bzc-0.12,0.09,by+0.12,bzc+0.12,0.045,'#53573a','cloth',hi?2:1);   // свёрнутое одеяло/скатка
      if(hi)[-0.07,0.07].forEach(dz=>mRBox(M,-0.093,by+0.008,bzc+dz-0.01,0.093,by+0.124,bzc+dz+0.01,0.004,'#2b2418','leather',1));}}
  if(!race){const tz=zR-0.2-(army?0.0:0.04),ty2=army?by+0.04:r+0.35;if(hi)X.tailLamp(0,ty2,zR-0.27-(army?0.0:0.0));else M.lamps.push([0,ty2,zR-0.3]);
    if(hi&&army)MTAG.l=0;}
  else{fT([0,HT[1]-0.03,HT[0]+0.02],[0,HT[1]-0.03,HT[0]+0.115],0.008);X.plate([0,HT[1]-0.03,HT[0]+0.12],[0,0,1],[-1,0,0],0.24,0.19,true);X.plate([0,2*r+0.12,zR-0.1],[0,0,-1],[1,0,0],0.2,0.15,true);}
  // ---------- коляска: рама к третьему колесу, плетёная корзина или стальная ванна; армейская — с запаской ----------
  let swx=0;
  if(side){const two=b==='mb3',wick=b==='mb1',steelB=!wick,sx=sd*(two?0.78:0.72),swz=zR+0.45,rs=r*0.95,bc=wick?'#b8925a':col,yb=0.27,yt=0.64,w=two?0.34:0.26,zn=zF-0.02,zt=zR-(two?0.12:0.02),Ls=zn-zt;
    swx=sd*(two?1.2:1.06);wheel(swx,rs,swz,false,rs);const sw=swx-sd*0.08;
    const n1=[sd*0.04,BB[1]-0.02,BB[0]+0.05],n2=[sd*0.05,r+0.02,zR+0.1],n3=[sd*0.03,SC[1]-0.12,SC[0]-0.02],n4=(q=>[sd*0.045,q[1],q[0]])(m10Q(HB,BB,0.5));
    fT(n1,[sw,rs,swz],0.02);fT(n2,[sw,rs,swz],0.02);fT(n3,[sx,yb+0.2,SC[0]-0.04],0.016);fT([sw,rs,swz],[sw,yb+0.06,swz],0.02);fT(n4,[sx,yb+0.2,zn-0.35],0.016);fT([sx,yb+0.2,zn-0.35],[sx,yb+0.2,SC[0]-0.04],0.016);
    if(hi){[n1,n2,n3,n4].forEach(n=>ball(n[0],n[1],n[2],0.026,dark,'paint'));ball(sw,rs,swz,0.03,dark,'paint');}
    const zs=[],nz=hi?9:5;for(let k=0;k<=nz;k++)zs.push(zt+Ls*k/nz);
    const wf3=b81Mono([[0,0.82*w],[0.08,0.96*w],[0.45,w],[0.75,0.86*w],[0.92,0.5*w],[1,0.07*w]]),bmf=b81Mono([[0,yb+0.06],[0.15,yb+0.01],[0.6,yb],[0.85,yb+0.07],[1,yb+0.18]]),tpf=b81Mono([[0,yt-0.02],[0.4,yt],[0.8,yt-0.05],[1,yb+0.28]]);
    const nE=steelB?2.3:2.7,eE=2/nE,sec=(z,a)=>{const f=(z-zt)/Ls;return b81Ell(wf3(f),(tpf(f)-bmf(f))/2,(tpf(f)+bmf(f))/2,nE)(a);};
    const qr=0.74,ar=Math.asin(Math.pow(qr,1/eE)),KK=hi?16:8,a1=-Math.PI-ar;
    m10Hull(M,zs,sec,ar,a1,KK,bc,wick?'wood':'paint',sx);
    [[zt,-1],[zn,1]].forEach(([z,ee])=>{const pts=[];for(let k=0;k<=KK;k++){const q=sec(z,ar+(a1-ar)*k/KK);pts.push([sx+q[0],q[1],z]);}mFace(M,pts,bc,wick?'wood':'paint',[sx,(yb+yt)/2,z-ee]);});
    const zc0=zn-0.62,zc1=zt+0.08,xin=w-0.05;
    mFace(M,[[sx-xin,yb+0.075,zc0+0.2],[sx+xin,yb+0.075,zc0+0.2],[sx+xin,yb+0.075,zc1],[sx-xin,yb+0.075,zc1]],'#1a1512','leather',[sx,yb-1,(zc0+zc1)/2],true);
    if(hi){const rimPts=s2=>zs.map(z=>{const q=sec(z,s2>0?ar:Math.PI-ar);return [sx+q[0],q[1],z];}),R1=rimPts(1),R2=rimPts(-1).reverse(),rc=wick?'#7d5c32':shade(col,-0.25);
      mTube(M,R1.concat(R2),0.014,8,rc,wick?'wood':'paint');mTube(M,[R2[R2.length-1],R1[0]],0.014,8,rc,wick?'wood':'paint');}
    const cushH=0.06,seatY=yb+0.14;
    mRBox(M,sx-xin+0.02,yb+0.075,zt+0.09,sx+xin-0.02,yb+0.075+cushH,zt+0.5,0.025,K.leather,'leather',2);
    mRBox(M,sx-xin+0.02,yb+0.1,zt+0.02,sx+xin-0.02,yb+0.42,zt+0.1,0.03,K.leather,'leather',2);
    if(hi)b81Pleats(M,sx-xin+0.04,sx+xin-0.04,yb+0.075+cushH+0.001,zt+0.12,zt+0.48,5,'#251a12');
    if(wick&&hi){const lv=[-0.78,-0.5,-0.22,0.06,0.34,0.62];
      const surf=(z,q,s)=>{const f=(z-zt)/Ls,w2=wf3(f),h=(tpf(f)-bmf(f))/2,cy=(tpf(f)+bmf(f))/2,a=Math.asin(Math.sign(q)*Math.pow(Math.abs(q),1/eE)),cx=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),eE);return [sx+s*(w2*Math.abs(cx)+0.0045),cy+h*q,z];};
      lv.forEach((q,i)=>[-1,1].forEach(s=>mTube(M,zs.slice(1,-2).map(z=>surf(z,q,s)),0.0055,3,i%2?'#7d5c32':'#9c7842','wood')));}
    else if(steelB&&hi){[-1,1].forEach(s=>{const pts=zs.slice(1,-1).map(z=>{const f=(z-zt)/Ls,w2=wf3(f),h=(tpf(f)-bmf(f))/2,cy=(tpf(f)+bmf(f))/2;return [sx+s*(w2+0.003),cy+h*0.18,z];});mTube(M,pts,0.004,4,gold,'paint');});}
    if(steelB)mSweep(M,swx,arcPath(rs,swz,rs+0.05,0.35,2.6,hi?8:4),tw+0.07,0.016,col,[rs,swz],{skirt:0.04});
    if(steelB&&hi&&!army){const gz2=zc0+0.3,gy0=yt;mFace(M,[[sx-xin+0.04,gy0,gz2],[sx+xin-0.04,gy0,gz2],[sx+xin-0.04,gy0+0.17,gz2-0.04],[sx-xin+0.04,gy0+0.17,gz2-0.04]],'#a9c3d2','glass',null,true);
      mTube(M,[[sx-xin+0.04,gy0,gz2],[sx-xin+0.04,gy0+0.17,gz2-0.04],[sx+xin-0.04,gy0+0.17,gz2-0.04],[sx+xin-0.04,gy0,gz2]],0.005,4,chr,chm);}
    if(army){// запасное колесо на задней стенке коляски, брезентовый чехол и мешок
      const zs0=zt-0.03;mLathe(M,[sx,(yb+yt)/2+0.02,zs0],'z',[[0.2,-0.045],[0.255,-0.03],[0.26,0.03],[0.2,0.045]],hi?16:8,K.tyre||'#141416','tyre');
      mLathe(M,[sx,(yb+yt)/2+0.02,zs0-0.01],'z',[[0.0,-0.043],[0.2,-0.043]],hi?16:8,'#3a3d2a','paint');}
    if(X.crew){const pk=(c0,cap)=>Object.assign({},crewKit51(S,true),{top:'coat',cap,coat:c0,own:true,hat:army?'#5d6040':'#4a3322'});
      const pass=(x0,kit)=>{MTAG.l=3;mCrew3(M,x0,seatY,zt+0.3,kit,true,S,null);
        [-1,1].forEach(s=>{const hp=[x0+s*0.09,seatY+0.04,zt+0.3],F2=[x0+s*0.11,yb+0.12,zt+0.3+0.66],kn=legKnee(hp,F2,0.44,0.45);kn[0]=x0+s*0.11;
          mTube(M,[hp,kn],[0.075,0.058],hi?8:4,shade(kit.coat,-0.3),'cloth');mTube(M,[kn,F2],[0.056,0.044],hi?8:4,shade(kit.coat,-0.3),'cloth');
          mRBox(M,F2[0]-0.04,F2[1]-0.05,F2[2]-0.08,F2[0]+0.04,F2[1]+0.03,F2[2]+0.1,0.025,'#2b1d14','leather',1);});MTAG.l=0;};
      if(two){pass(sx-0.16,pk(army?'#6a6c4a':'#a89e86','helmet'));if(hi)pass(sx+0.16,pk(army?'#6a6c4a':'#8e8670','helmet'));}
      else pass(sx,pk(army?'#6a6c4a':'#a89e86','helmet'));}}
  // ---------- ездок: кожаный шлем, очки, краги; с 1946 — шлем-«горшок»; гонщик прижат к баку ----------
  if(X.crew){const base=crewKit51(S,false),pot=e===3&&!army,coatC=army?'#5b5e3f':(e===1?'#4a3321':e===2?'#3d2c1d':'#2b211b');
    const kit=Object.assign({},base,{top:army?'coat':'leather',coat:coatC,cap:pot?'bare':'helmet',hat:army?'#4f5236':'#4a3322',goggles:true,glove:army?'#4a3a22':'#4a3321',belt:'#2a1e16'});
    const ln=race?0.55:0.1,hip=[0,sy+0.04,sz-0.03],g=[0,gy-0.003,gz-0.05];
    const h0=rotYZ(g,hip,-ln),f0=M.F.length;MTAG.l=3;mCrew3(M,0,sy,sz-0.03,kit,false,S,[h0[0],h0[1],h0[2],gw+0.008]);
    if(pot){const Bd=typeof crewBuild==='function'?crewBuild(S,false,kit):{th:1,head:1},hs=Bd.head||1,cy=sy+0.02+0.7*(Bd.th||1)-0.02,cz=sz-0.06,pc=race?'#e8e4d6':'#2f3a46',sg2=hi?16:8;
      mLathe(M,[0,cy,cz],'y',[[0.128*hs,0.165*hs],[0.134*hs,0.19*hs],[0.126*hs,0.245*hs],[0.1*hs,0.305*hs],[0.05*hs,0.33*hs],[0.001,0.335*hs]],sg2,pc,'paint');
      mLathe(M,[0,cy,cz],'y',[[0.131*hs,0.168*hs],[0.137*hs,0.19*hs],[0.133*hs,0.2*hs]],sg2,'#1a1a1c','leather');
      if(hi)mGoggles(M,0,cy,cz,true,hi,hs);}
    mRotYZ(M,f0,hip,ln);
    const tr=army?'#5b5e3f':shade(coatC,-0.3),sgl=hi?(hd?14:10):4,mid=(a,b2,t)=>m10Q(a,b2,t);
    feet.forEach(ft=>{const s=ft[0]<0?-1:1,hp=[s*0.09,sy+0.05,sz],F2=[ft[0],ft[1]+0.07,ft[2]-0.02],kn=legKnee(hp,F2,0.44,0.45);kn[0]=s*Math.max(0.15,Math.abs(kn[0]));
      if(hi){mTube(M,[hp,mid(hp,kn,0.35),mid(hp,kn,0.75),kn],[0.08,0.072,0.062,0.056],sgl,tr,'cloth');mTube(M,[kn,mid(kn,F2,0.3),mid(kn,F2,0.75),F2],[0.056,0.05,0.042,0.04],sgl,tr,'cloth');
        mTube(M,[[F2[0],F2[1]+0.1,F2[2]],[F2[0],F2[1]-0.02,F2[2]]],[0.05,0.047],sgl,'#2a1c12','leather');}   // краги-ботфорты
      else{mTube(M,[hp,kn],[0.075,0.058],4,tr,'cloth');mTube(M,[kn,F2],[0.056,0.044],4,tr,'cloth');}
      mRBox(M,ft[0]-0.04,ft[1]+0.005,ft[2]-0.09,ft[0]+0.04,ft[1]+0.085,ft[2]+0.1,0.025,'#2b1d14','leather',hi?2:3);});
    MTAG.l=0;M.eye=rotYZ([0,sy+0.84,sz+0.03],hip,ln);}
  const zbk=zR-r-0.1;M.len=[zbk,zF+r+0.15];M.track=side?(b==='mb3'?1.34:1.2):0.3;M.lean=side?0:1;
  M.foot=side?(sd>0?[-0.28,swx+0.12,M.len[0],M.len[1]]:[swx-0.12,0.28,M.len[0],M.len[1]]):[-0.3,0.3,M.len[0]+0.05,M.len[1]-0.05];
  if(!M.eye)M.eye=[0,sy+0.84,sz];M.eyeDown=2;
  return {len:M.len,track:M.track,lean:side?0:1};};
