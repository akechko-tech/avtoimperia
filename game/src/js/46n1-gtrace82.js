/* ===== 0.82 · 3D (82.33): среднемоторная гоночная машина на выносливость 1963–1968 =====
   Слово автора 20 декабря: «Совсем не похоже на GT40» — машина сценария рисовалась родстером 1948 года. Вид gtr64:
     закрытое купе высотой около метра (мотор за спиной, кабина-«капля» сдвинута вперёд, круглые гребни крыльев, прозрачные колпаки
     над фарами, заборники мотора за дверью, обрубленная корма с сеткой) или открытый «спайдер» (низкое стекло, дуга с обтекателем).
   Облик — общий для вида и эпохи; фирменного дизайна конкретной машины и чужих эмблем нет. Параметры облика — GTR82[ключ];
   ключ берётся из S.lg (паспорт облика: легенда или машина сценария, 46n3-scenlook82.js). */
const GTR82={
  // l — длина, wb — база, hw — полуширина, roof — крыша; nose — высота кромки носа; crest — гребни крыльев; tail/deck — корма и крышка мотора;
  // sc — заборники: 'low' (за дверью), 'both' (ещё и на плече), 'nac' (утопленные); lamp — 'one' | 'two' под колпаком; stripe — полосы вдоль кузова
  def:{wb:2.41,hw:0.89,roof:1.03,z1:2.03,z0:-2.0,nose:0.37,crest:0.07,cowl:0.71,deck:0.79,tail:0.72,rF:0.305,rR:0.33,twF:0.19,twR:0.26,tF:0.7,tR:0.7,zWb:0.66,zWt:0.05,zRt:-0.4,zRb:-1.12,tum:0.68,sc:'low',lamp:'one',wn:'wire'},
  fd_gt40:{stripe:2,sc:'both',lamp:'two'},
  sc_gt40_64:{stripe:2,sc:'both',lamp:'two',wn:'wire'},
  sc_gt40_66:{stripe:2,sc:'both',lamp:'two',wn:'alloy',twF:0.22,twR:0.31,deck:0.83,tail:0.75,hood:1,z1:2.08},
  sc_gt40_67:{stripe:2,sc:'nac',lamp:'one',wn:'alloy',twF:0.23,twR:0.32,z1:2.18,z0:-2.16,nose:0.33,roof:0.98,deck:0.8,tail:0.78,hood:1},
  sc_275p:{open:1,lx:0.65,tF:0.66,tR:0.68,wb:2.4,hw:0.84,z1:2.08,z0:-2.06,nose:0.42,crest:0.06,cowl:0.76,deck:0.82,tail:0.72,sc:'low',lamp:'one',zWb:0.58,wn:'wire',lip:1},
  sc_330p2:{open:1,lx:0.66,tF:0.68,wb:2.4,hw:0.86,z1:2.1,z0:-2.06,nose:0.38,crest:0.08,cowl:0.74,deck:0.83,tail:0.74,sc:'both',lamp:'two',zWb:0.58,wn:'wire',lip:1},
  sc_330p3:{wb:2.4,hw:0.89,roof:0.95,z1:2.1,z0:-2.07,nose:0.33,crest:0.12,cowl:0.68,deck:0.76,tail:0.74,sc:'nac',lamp:'two',wn:'alloy',twF:0.23,twR:0.3,zWb:0.76,zWt:0.1,zRt:-0.36,zRb:-1.3,tum:0.62},
  sc_330p4:{wb:2.4,hw:0.9,roof:0.96,z1:2.1,z0:-2.09,nose:0.32,crest:0.13,cowl:0.68,deck:0.77,tail:0.76,sc:'nac',lamp:'two',wn:'alloy',twF:0.24,twR:0.32,zWb:0.76,zWt:0.1,zRt:-0.36,zRb:-1.3,tum:0.62,hood:1}};
function gtr82P(S){return Object.assign({},GTR82.def,GTR82[S&&S.lg]||{});}

B81_KINDS.gtr64=X=>{const {M,S,hi,y}=X,C=gtr82P(S),col=S.color||'#1d3f8f',blk='#141517',alu='#b9bec5',open=!!C.open,
  {wb,hw,roof,z1,z0,rF,rR,twF,twR,tF,tR,zWb,cowl,deck,tail,nose,crest}=C,zF=wb/2+0.02,zR=-wb/2+0.02,wn=C.wn,
  zWt=open?zWb-0.3:C.zWt,zRt=open?zWb-0.34:C.zRt,zRb=open?-0.62:C.zRb,sx=0.3,strC=S.strC||(/^#(e|f|d)/i.test(col)?'#1f3f8f':'#eceae2');
  X.setWt(wn);
  const yt=s60Mono([[z0,tail-0.06],[z0+0.07,tail],[z0+0.45,(tail+deck)/2+0.015],[zR,deck],[zRb+0.05,deck-0.005],[(zRb+zWb)/2,cowl+0.05],[zWb-0.25,cowl+0.012],[zWb,cowl],[zF-0.32,cowl-0.03],[zF,cowl-0.085],[zF+0.3,cowl-0.17],[z1-0.32,nose+0.13],[z1-0.12,nose+0.055],[z1,nose]]);
  const hwf=b81Mono([[z0,0],[z0+0.004,hw*0.6],[z0+0.03,hw*0.9],[z0+0.16,hw*0.965],[zR,hw],[-0.45,hw*0.965],[0.2,hw*0.95],[zF-0.35,hw*0.965],[zF,hw*0.98],[zF+0.34,hw*0.955],[z1-0.26,hw*0.82],[z1-0.12,hw*0.66],[z1-0.035,hw*0.46],[z1-0.006,hw*0.2],[z1,0]]),
    ysf=b81Lin([[z0,0.36],[z0+0.12,0.27],[z0+0.45,0.17],[z1-0.5,0.15],[z1-0.15,0.17],[z1,0.24]]);
  const yR=b81Mono([[zRb-0.08,deck+0.05],[zRt-0.18,roof-0.045],[zRt,roof-0.012],[(zRt+zWt)/2,roof],[zWt+0.02,roof-0.008],[zWb+0.06,roof-0.1]]);
  if(!hi){const lo=s80Lo(X,{wn:'disc',z0,z1,zWb,zRb:open?zWb-0.42:zRb,hw:hwf,ys:ysf,yt:z=>yt(z)+crest*0.6*(b81ss(zF-0.6,zF-0.2,z)*(1-b81ss(zF+0.3,zF+0.6,z))+b81ss(zR-0.6,zR-0.2,z)*(1-b81ss(zR+0.4,zR+0.7,z))),wheels:[[-tF,rF,zF,rF,twF,true],[tF,rF,zF,rF,twF,true],[-tR,rR,zR,rR,twR,false],[tR,rR,zR,rR,twR,false]],arch:[[zF,rF,rF*1.95],[zR,rR,rR*1.95]],
      cab:{zWb,zWt,zRt,zRb:open?zWb-0.42:zRb,roof:open?'#4a5e68':col,tum:open?0.72:0.8,yR:open?(()=>cowl+0.17):yR},lamps:[[-0.6,0.5,z1-0.34,0.09],[0.6,0.5,z1-0.34,0.09]],tail:[0.6,0.56],
      drv:{x:sx,y:0.16,z:-0.16,hz:0.32,hy:0.6,sx,sy:0.62,sz:0.3,sr:0.17,st:0.5,rec:[0.8,0.28]},eye:[sx,0.86,-0.12],len:[z0,z1],track:Math.max(tF,tR)*2});return lo;}
  const bmp=(z,a,b,c,d)=>b81ss(a,b,z)*(1-b81ss(c,d,z));
  const Sh=b81Shell(M,{z0,z1,col,n:2.9,tuck:0.12,sL:0.36,N:40,endK0:1.1,endK1:1.2,
    peak:(z,xr)=>(crest*bmp(z,zF-0.62,zF-0.1,zF+0.18,zF+0.72)+crest*0.95*bmp(z,zR-0.75,zR-0.2,zR+0.2,zR+0.7))*Math.exp(-Math.pow((xr-0.8)/0.19,2)),
    hw:hwf,ys:ysf,ym:z=>Math.max(yt(z)-0.2,0.24)+0.165*(bmp(z,zF-0.5,zF-0.28,zF+0.26,zF+0.5)+bmp(z,zR-0.55,zR-0.3,zR+0.3,zR+0.5)),yt,arches:[[zF,rF,rF+0.035],[zR,rR,rR+0.035]],
    cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,zWb-0.14,-0.3],bulk:[[zWb,'#111112',-1],[open?-0.62:-0.7,'#111112',1]],inner:{z0:open?-0.62:-0.72,z1:zWb-0.04,c:'#232427',m:'matte'},floor:{xin:0.52}});
  let Hs=null;
  if(!open){Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:C.tum,ru:2.7,uS:0.6,rc:0.27,bow:0.035,frontPow:0.86,rearPow:0.9,rear:'small',rgl:0.3,qRear:0.2,col,roof:col,frame:col,belt:blk,beltM:'matte',drip:col,lin:'#232427',glass:'#34444c'});
    b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.6,rear:'small'},{col:'#0e0e0f',mat:'paint',r:0.005});}
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tF,rF,zF,rF,twF,true,wn);b81Wheel(X,sd*tR,rR,zR,rR,twR,false,wn);});
  [[zF,rF,rF+0.035],[zR,rR,rR+0.035]].forEach(a=>b81ArchLip(M,Sh,a,col,0.014,{out:0.012}));
  const end=(f)=>(x,yy)=>Sh.end(x,yy,f),nF=end(true),tF2=end(false),top=(u,v)=>Sh.top(u,v);
  // нос: низкая щель радиатора, выход горячего воздуха на капоте, губа, буксирная петля
  const gb=0.215,gt=Math.min(nose-0.02,0.325),gw=hw*0.44;
  b81Patch(M,nF,-gw,gw,gb,gt,14,3,0.01,'#0d0e0f','matte');b81Rib(M,t=>{const a=t*Math.PI*2,p=2/4;const cs=Math.cos(a),sn=Math.sin(a);return nF(gw*1.02*Math.sign(cs)*Math.pow(Math.abs(cs),p),(gb+gt)/2+(gt-gb)*0.54*Math.sign(sn)*Math.pow(Math.abs(sn),p));},0,1,40,0.016,0.012,shade(col,-0.2),'paint',{h:0.006});
  for(let k=1;k<4;k++)b81Rib(M,t=>nF(-gw*0.94+gw*1.88*t,gb+(gt-gb)*k/4),0,1,10,0.004,0.013,'#3b3d41','metal',{h:0.002});
  const hv0=zF-0.36,hv1=zF-0.08;b81Patch(M,top,-0.3,0.3,hv0,hv1,8,3,0.004,'#0c0c0d','matte');b81Rib(M,t=>top(-0.32+0.64*t,hv1+0.012),0,1,8,0.03,0.006,col,'paint',{h:0.018});b81Rib(M,t=>top(0,hv0+(hv1-hv0)*t),0,1,4,0.02,0.007,col,'paint',{h:0.006});
  // фары: под прозрачным колпаком в передней кромке крыла, парой
  [-1,1].forEach(sd=>{const lx=hw*(C.lx||0.72),ly=nose+(nose<0.35?0.105:0.12),[p,n]=nF(sd*lx,ly),w=hw*0.13,h=0.064,f=(u,v)=>nF(sd*lx+u,ly+v);
    b81Patch(M,f,-w,w,-h,h,8,6,0.002,'#17181a','matte');
    if(C.lamp==='two'){const [a,na]=nF(sd*(lx+0.055),ly+0.012),[b,nb]=nF(sd*(lx-0.07),ly-0.008);const fw=q=>b81nrm([q[0]*0.25,q[1]*0.25,1]);b81Lamp(M,b81add(a,na,-0.004),fw(na),0.052);b81Lamp(M,b81add(b,nb,-0.004),fw(nb),0.05);}
    else b81Lamp(M,b81add(p,n,-0.004),b81nrm([n[0]*0.3,n[1]*0.3,1]),0.066);
    const G2=(u,v)=>{const [q,m]=f(u,v),e=Math.max(0,1-Math.pow(Math.abs(u/w),2.4))*Math.max(0,1-Math.pow(Math.abs(v/h),2.4));return [b81add(q,m,0.004+0.05*Math.sqrt(e)),m];};
    b81Patch(M,G2,-w,w,-h,h,8,6,0,'#c9d8de','glass',{two:true});
    b81Rib(M,t=>{const a=t*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a);return f(w*Math.sign(cs)*Math.pow(Math.abs(cs),0.62),h*Math.sign(sn)*Math.pow(Math.abs(sn),0.62));},0,1,28,0.01,0.004,shade(col,-0.12),'paint',{h:0.004});
    // указатель и дополнительная фара у щели радиатора
    const [q,m]=nF(sd*(gw+0.11),(gb+gt)/2+0.005);b81Lamp(M,q,m,0.036,{l:0,lens:C.stripe?'#e9d9a0':'#e9a63a'});});
  // полосы вдоль кузова (раскраска команды): капот, крыша, крышка мотора
  if(C.stripe&&!S.noStripe){const w=0.13,dx=0.11,hA=zF-0.4,seg=(a,b,n)=>[-1,1].forEach(sd=>b81Rib(M,t=>{const z=a+(b-a)*t;return top(sd*dx,z);},0,1,n,w,0.012,strC,'paint'));
    seg(z1-0.17,hv1+0.04,10);seg(hv0-0.01,zWb+0.01,4);seg(zRb-0.02,z0+0.1,12);
    if(Hs)[-1,1].forEach(sd=>b81Rib(M,t=>{const z=zWt-0.05+(zRt+0.02-zWt+0.05)*t,[p,n]=Hs.at(z,0.9,sd);return [[sd*dx,yR(z)-0.002,z],[0,1,0]];},0,1,6,w,0.004,strC,'paint'));}
  // номера: нос, двери
  {[-1,1].forEach(sd=>{const [p,nn]=Sh.side(-0.05,0.47,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],0.34,0.34,true);});const [p,nn]=Sh.top(-0.34,z1-0.62);X.plate([p[0]+nn[0]*0.02,p[1]+nn[1]*0.02,p[2]+nn[2]*0.02],nn,[-1,0,0],0.27,0.27,true);}
  // боковина: дверь, порог, заборники, заливные горловины, зеркала
  [-1,1].forEach(sd=>{const s=(z,yy)=>Sh.side(z,yy,sd),bt=z=>Sh.sec(z,0.52)[1]-0.004,zd=-0.5;
    [zWb-0.05,zd].forEach(zz=>b81Rib(M,t=>s(zz,0.27+t*(bt(zz)-0.27)),0,1,10,0.006,0.002,blk,'matte'));b81Rib(M,t=>s(zd+(zWb-0.05-zd)*t,0.27),0,1,10,0.006,0.002,blk,'matte');
    if(Hs)[zWt+0.02,zd+0.02].forEach(zz=>b81Rib(M,t=>Hs.at(zz,0.6+0.3*t,sd),0,1,5,0.006,0.003,blk,'matte'));
    b81Patch(M,s,zd+0.07,zd+0.17,0.63,0.652,3,1,0.005,alu,'metal');
    b81Rib(M,t=>s(zR+rR+0.12+(zF-zR-rR-rF-0.24)*t,0.2),0,1,12,0.05,0.003,blk,'matte');
    const scoop=(za,zb,ya,yb)=>{b81Patch(M,(u,v)=>s(u,ya+(yb-ya)*(0.5+(v-0.5)*(0.35+0.65*Math.min(1,(zb-u)/(zb-za)*1.0+0.0)))),za,zb,0,1,8,4,0.003,'#0c0c0d','matte');
      b81Rib(M,t=>{const [p,n]=s(za-0.012,ya+(yb-ya)*t);return [b81add(p,n,0.018),n];},0,1,6,0.03,0.0,col,'paint',{h:0.012});};
    if(C.sc!=='nac')scoop(-0.8,-0.56,0.34,0.56);else scoop(-0.8,-0.54,0.42,0.54);
    if(C.sc==='both'){const f=(u,v)=>Sh.top(sd*(hw*0.72+0.075*(v-0.5)*2),u);b81Patch(M,f,zRb+0.16,zRb+0.42,0,1,5,3,0.005,'#0c0c0d','matte');b81Rib(M,t=>{const [p,n]=f(zRb+0.15,t);return [b81add(p,n,0.02),n];},0,1,5,0.05,0,col,'paint',{h:0.016});}
    {const [p,n]=Sh.top(sd*hw*0.74,zWb-0.02+0.16);b81Rev(M,p,n,[[0.05,-0.004],[0.052,0.012],[0.04,0.02],[0.001,0.022]],14,'#c4c8cc','metal');}
    const [mp]=s(zWb-0.1,cowl-0.09),hp=[sd*(hwf(zWb)-0.06),cowl+0.06,zWb+0.02];b81Tube(M,[[hp[0],cowl-0.05,hp[2]],hp],0.009,blk,'paint');mRBox(M,hp[0]-0.045,hp[1]-0.012,hp[2]-0.02,hp[0]+0.045,hp[1]+0.05,hp[2]+0.045,0.018,col,'paint');void mp;});
  // крышка мотора: шов, жалюзи, у Mk II-подобных — два короба воздуха; у открытых — дуга с обтекателем за головой
  b81Rib(M,t=>top(-0.72+1.44*t,zRb+0.02),0,1,12,0.006,0.002,blk,'matte');
  const l0=open?zR+0.18:zR+0.1;for(let q=0;q<6;q++)b81Rib(M,t=>top(-0.3+0.6*t,l0-q*0.075),0,1,8,0.03,0.004,blk,'matte',{h:0.004});
  if(C.hood)[-1,1].forEach(sd=>{const zs=[],n=6;for(let k=0;k<=n;k++){const z=zRb+0.05-0.5*k/n;zs.push([z,Sh.topY(sd*0.42,z)+0.09*(1-Math.pow(k/n,1.6))]);}
    mTube(M,zs.map(([z,yy])=>[sd*0.42,yy-0.045,z]),zs.map((_,k)=>0.075*(1-0.5*k/n)),12,col,'paint');b81Rev(M,[sd*0.42,zs[0][1]-0.045,zs[0][0]+0.004],[0,0,1],[[0.064,0.002],[0.001,-0.02]],14,'#0c0c0d','matte');});
  if(open){const xb=sx,zh=-0.68,yh=Sh.topY(xb,zh);[-1,1].forEach(sd=>b81Tube(M,[[xb+sd*0.2,yh-0.06,zh],[xb+sd*0.17,yh+0.19,zh-0.01],[xb+sd*0.07,yh+0.25,zh-0.01],[xb,yh+0.255,zh-0.01]],0.02,alu,'metal',10));
    b81Pod(M,[0,-0.1,-0.24,-0.42,-0.6].map(d=>zh-0.03+d),(z,a)=>{const t=Math.min(1,(zh-0.03-z)/0.6),w=0.17*(1-0.5*t),h=0.27*(1-t*t)+0.015,yb=Sh.topY(xb,z)-0.03,sn=Math.sin(a);return [xb+w*Math.cos(a),yb+(sn>0?h*Math.pow(sn,0.8):0.05*sn)];},col,'paint');mFace(M,Array.from({length:10},(_,k)=>{const a=k/9*Math.PI;return [xb+0.17*Math.cos(a),Sh.topY(xb,zh-0.03)-0.03+0.285*Math.pow(Math.sin(a),0.8),zh-0.029];}),'#18191b','matte',[xb,0.8,zh-1]);
    // низкое гнутое стекло: по дуге от борта до борта
    const W=(u,v)=>{const a=(u-0.5)*2,ax=a*hw*0.8,z=zWb+0.02-0.26*Math.pow(Math.abs(a),2.2)-0.14*v,yy=Sh.topY(ax,z)-0.012+0.2*v*(1-0.25*Math.pow(Math.abs(a),4));return [[ax*(1-0.06*v),yy,z],b81nrm([a*0.7,0.55,1])];};
    b81Patch(M,W,0,1,0,1,16,4,0,'#5d6f78','glass',{two:true});b81Rib(M,t=>W(t,1),0,1,16,0.012,0.002,blk,'paint',{h:0.004});b81Rib(M,t=>W(t,0.04),0,1,16,0.016,0.004,blk,'matte');
    b81Tube(M,[W(0.5,0)[0],b81add(W(0.5,1)[0],[0,1,0],0.05)],0.007,blk,'paint');mRBox(M,-0.09,W(0.5,1)[0][1]+0.03,W(0.5,1)[0][2]-0.02,0.09,W(0.5,1)[0][1]+0.075,W(0.5,1)[0][2]+0.005,0.012,blk,'paint');}
  else{const a=Hs.at(zWb-0.03,0.97,-1),b=Hs.at(zWb-0.33,0.8,-1);b81Tube(M,[b81add(a[0],a[1],0.014),b81add(b[0],b[1],0.014)],0.007,blk,'paint',5);}
  // корма: обрубленная, сетка, круглые фонари парами, патрубки, губа
  const ty0=0.36,ty1=tail-0.1;b81Patch(M,tF2,-hw*0.78,hw*0.78,ty0,ty1,12,4,0.003,'#101113','matte');for(let k=1;k<5;k++)b81Rib(M,t=>tF2(-hw*0.76+hw*1.52*t,ty0+(ty1-ty0)*k/5),0,1,10,0.004,0.005,'#34363a','metal',{h:0.002});
  [-1,1].forEach(sd=>{[0.64,0.79].forEach((k,q)=>{MTAG.l=1;const [p,n]=tF2(sd*hw*k,(ty0+ty1)/2+0.05);b81Rev(M,b81add(p,n,0.006),n,[[0.046,-0.004],[0.048,0.012],[0.038,0.02],[0.001,0.022]],14,q?'#c98a1c':'#b3140c','lens');MTAG.l=0;});M.lamps.push([sd*hw*0.7,(ty0+ty1)/2+0.05,z0-0.02]);
    b81Rev(M,[sd*0.1,0.43,z0+0.1],[0,0.06,-1],[[0.04,0],[0.043,0.2],[0.034,0.205],[0.0,0.14]],14,'#c8ccd0','chrome');});
  if(C.lip||C.hood||C.stripe){const zl=z0+0.05;b81Rib(M,t=>{const x=-hw*0.8+hw*1.6*t,[p]=top(x,zl+0.02);return [[p[0],p[1]+0.008,p[2]],[0,0.45,-0.9]];},0,1,14,0.045,0.004,col,'paint',{h:0.006});}
  b81Plate(M,tF2,-0.2,0.2,0.29,0.35,{num:0});
  // салон: пол, два ковша, приборы в ряд, малый руль, каркас; гонщик полулёжа
  const fy=0.17,dd=zWb-0.36;mFace(M,[[-0.55,fy,-0.7],[0.55,fy,-0.7],[0.55,fy,zWb+0.1],[-0.55,fy,zWb+0.1]],'#1a1a1b','matte',[0,fy-1,0]);
  mRBox(M,-0.6,0.5,dd,0.6,cowl-0.06,dd+0.14,0.04,'#1b1c1e','matte');[[-0.13,0.045],[0,0.055],[0.13,0.045],[-0.24,0.026],[0.24,0.026]].forEach(([dx,r],i)=>b81Gauge(M,[sx+dx,cowl-0.135,dd-0.004],[0,0.1,-1],r,{val:0.2+i*0.14,ticks:i<3?9:0,face:'#101012'}));
  for(let k=0;k<5;k++)b81Tube(M,[[sx-0.62+k*0.05,cowl-0.17,dd-0.002],[sx-0.62+k*0.05,cowl-0.16,dd-0.03]],0.006,'#c9ccd0','chrome',5);
  const sc='#23262b';[-1,1].forEach(sd=>s80Bucket(M,sd*sx,fy,-0.02,0.2,0.52,sc,'#3a3d42'));
  if(!open)[-1,1].forEach(sd=>b81Tube(M,[[sd*0.5,0.2,-0.62],[sd*0.44,roof-0.07,-0.42],[sd*0.42,roof-0.05,-0.1]],0.013,'#7f8389','metal',6));
  b81Steer(M,sx,0.62,dd-0.06,0.165,0.42,1973);b81Column(M,{x:sx,y:0.6,z:dd,era:1962,fy,zp:dd+0.34});
  // рычаг коробки — на правом пороге, трубчатый
  b81Tube(M,[[-0.02,0.3,0.0],[-0.02,0.5,0.06]],0.009,'#b9bec5','chrome',6);mSphere(M,-0.02,0.515,0.062,0.022,'#141414','leather');
  b81Sit(X,sx,fy-0.01,-0.2,dd-0.05,0.62,open?0.86:0.74,0.28,{zF:dd+0.26,yF:fy,c:'#2a2e36',o:{kneeMax:cowl-0.13}});
  M.eye=[sx,open?0.94:0.86,-0.16];M.eyeDown=0.34;M.exh=[[0.1,0.43,z0]];return {len:[z0,z1],track:Math.max(tF,tR)*2};};

(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.lg&&GTR82[S.lg]&&typeof S.y==='number'&&S.y>=1960)return 'gtr64';return k0(S);};})();
