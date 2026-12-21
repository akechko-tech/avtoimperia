/* ===== 0.81 · 3D (81.6): легковые 1940–1959 («cars40») =====
   Что сюда попадает: стиль sedan и sport в 1940–1959 годах, кроме того, что уже выбирают принятые виды
   (pontoon50 — b32 1946–1965; roadster30 — b10 до 1945 года; jeep40 — армейские; closed30/open20 — до 1939).
   Классы (по кузову):  sed — седаны b4/b5/b9/b11/b23/b30…;  small — малый седан b34 (с 1946);  micro — микролитражка b31;
                        hard — хардтоп b33 (с 1949, без средней стойки);  wagon — универсал b41 (с 1949);  road — спортивный родстер b35 / b10 после 1945.
   Облик по эпохе:
     1940–1945 — продолжение тридцатых: высокий кузов, выпуклые крылья с фарами на гребне, «водопад» — узкая высокая решётка с вертикальными прутьями,
                 подножка (до 1941), прямая линейка хромовых молдингов; лобовое — из двух плоских половин;
     1946–1952 — «понтон»: крылья ушли в борт (гребни ещё заметны до 1949), широкая низкая решётка с горизонтальными брусьями, цельное лобовое;
     1953–1959 — панорамное лобовое с наклонными стойками, низкая крыша, плавники, широкая решётка-«пасть», двухцветная окраска и хромовая «стрела».
   Малые европейские машины — горбатые, с фарами на крыльях и жалюзи задней крышки; микролитражка — двухдверная, круглая, колёса почти по углам.
   Кузов ниже пояса — b81Shell, «теплица» — b81House; облик общий для класса и эпохи, без копии конкретной модели и без эмблем.
   У легенды (S.lg) — её черты из legendTraits (решётка g, фары l, плавники fi, двухцветность t2, хром c, бамперы bu, молдинг tr). */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||S.y<1940||S.y>1959)return '';const b=S.b||'';
  if(b==='b32'&&S.y>=1946&&S.y<1966)return '';                 // понтонный седан — у pontoon50
  // только свои кузова 1940–1959: у остальных (микроавтомобиль b91, кузова блока 12 и т. п.) — свои облики
  const OWN={b4:1,b5:1,b9:1,b11:1,b23:1,b30:1,b31:1,b33:1,b34:1,b41:1,b35:1,b10:1,b32:1};if(!OWN[b])return '';
  if(S.style==='sedan')return 'cars40';
  if(S.style==='sport'&&!(b==='b10'&&S.y<1946))return 'cars40';  // родстер b10 до 1946 — у roadster30
  return '';});

function c40Class(S){const b=S.b||'';if(S.style==='sport')return 'road';return b==='b31'?'micro':b==='b34'?'small':b==='b33'?'hard':b==='b41'?'wagon':'sed';}
// числа по классу и эпохе: z0/z1 — корма и нос, wb — база, r — колесо, t — полуколея, W — полуширина крыла, tw — ширина шины,
// dk — верх багажника, hd — капот у лобового, ns — капот у носа, rf — крыша, ym — линия плеча; zWb/zWt — низ и верх лобового, zRt/zRb — верх и низ заднего стекла
function c40V(cls,e,y){const A=e==='A',B=e==='B',C=e==='C';let V;
  if(cls==='sed'){V=A?{z0:-2.3,z1:2.32,wb:2.84,r:0.34,t:0.72,W:0.92,tw:0.17,dk:0.98,hd:1.0,ns:0.94,rf:1.6,ym:0.72,zWb:0.96,zWt:0.5,zRt:-0.8,zRb:-1.3,zB:[-0.12],rear:'notch',fe:0.085,gr:'fall'}
    :B?{z0:-2.4,z1:2.32,wb:2.84,r:0.34,t:0.74,W:0.92,tw:0.18,dk:0.96,hd:0.98,ns:0.9,rf:1.52,ym:0.7,zWb:0.96,zWt:0.48,zRt:-0.8,zRb:-1.3,zB:[-0.12],rear:'notch',fe:y<1949?0.035:0,gr:'wide'}
    :{z0:-2.58,z1:2.5,wb:2.96,r:0.335,t:0.75,W:0.95,tw:0.19,dk:0.99,hd:0.97,ns:0.88,rf:1.45,ym:0.68,zWb:1.14,zWt:0.5,zRt:-0.96,zRb:-1.48,zB:[-0.2],rear:'notch',fe:0,gr:'mouth',fin:y>=1956?0.12:0.06};}
  else if(cls==='hard'){V=B?{z0:-2.52,z1:2.42,wb:2.98,r:0.34,t:0.75,W:0.94,tw:0.18,dk:0.97,hd:0.97,ns:0.89,rf:1.46,ym:0.69,zWb:1.0,zWt:0.46,zRt:-1.0,zRb:-1.7,zB:[],rear:'fast',qRear:0.6,fe:0.02,gr:'wide'}
    :{z0:-2.66,z1:2.56,wb:3.06,r:0.335,t:0.76,W:0.96,tw:0.19,dk:0.99,hd:0.97,ns:0.87,rf:1.43,ym:0.67,zWb:1.16,zWt:0.5,zRt:-1.1,zRb:-1.85,zB:[],rear:'fast',qRear:0.7,fe:0,gr:'mouth',fin:y>=1956?0.12:0.06};}
  else if(cls==='wagon'){V=B?{z0:-2.5,z1:2.36,wb:2.9,r:0.34,t:0.74,W:0.92,tw:0.18,dk:1.0,hd:0.98,ns:0.9,rf:1.58,ym:0.72,zWb:0.96,zWt:0.46,zRt:-1.9,zRb:-2.26,zB:[-0.12,-1.12],rear:'fast',qRear:2.0,fe:y<1951?0.03:0,gr:'wide',wood:1}
    :{z0:-2.62,z1:2.48,wb:2.96,r:0.335,t:0.75,W:0.95,tw:0.19,dk:1.0,hd:0.97,ns:0.88,rf:1.52,ym:0.7,zWb:1.12,zWt:0.5,zRt:-2.0,zRb:-2.36,zB:[-0.2,-1.2],rear:'fast',qRear:2.0,fe:0,gr:'mouth',fin:y>=1957?0.07:0.03};}
  else if(cls==='small'){V=C?{z0:-1.98,z1:2.02,wb:2.26,r:0.29,t:0.6,W:0.74,tw:0.14,dk:0.9,hd:0.84,ns:0.7,rf:1.44,ym:0.62,zWb:0.7,zWt:0.28,zRt:-0.85,zRb:-1.65,zB:[-0.32],rear:'fast',qRear:0.5,fe:0.025,gr:'slot'}
    :{z0:-1.92,z1:1.96,wb:2.18,r:0.29,t:0.6,W:0.73,tw:0.14,dk:0.9,hd:0.82,ns:0.66,rf:1.45,ym:0.62,zWb:0.62,zWt:0.24,zRt:-0.8,zRb:-1.6,zB:[-0.32],rear:'fast',qRear:0.45,fe:0.04,gr:'slot'};}
  else if(cls==='micro'){V=A?{z0:-1.7,z1:1.78,wb:2.0,r:0.27,t:0.54,W:0.64,tw:0.12,dk:0.84,hd:0.8,ns:0.66,rf:1.44,ym:0.58,zWb:0.55,zWt:0.2,zRt:-0.78,zRb:-1.5,zB:[],rear:'fast',qRear:0.35,fe:0.045,gr:'slot'}
    :{z0:-1.74,z1:1.76,wb:2.0,r:0.27,t:0.55,W:0.65,tw:0.12,dk:0.9,hd:0.85,ns:0.66,rf:1.42,ym:0.71,zWb:0.55,zWt:0.2,zRt:-0.78,zRb:-1.52,zB:[],rear:'fast',qRear:0.35,fe:0.03,gr:'slot'};}
  V.cls=cls;V.e=e;V.zF=V.wb/2;V.zR=-V.wb/2;if(V.fin===undefined)V.fin=0;V.fy=cls==='sed'||cls==='hard'||cls==='wagon'?0.3:0.27;return V;}

// колесо: на простом уровне — лёгкое (шина и диск), как у closed30
function c40W(X,cx,r,cz,tw,st,sty,o){if(X.hi||typeof c30WheelLo!=='function')return b81Wheel(X,cx,r,cz,r,tw,st,sty,o);c30WheelLo(X.M,cx,r,cz,tw,st,(o&&o.discC)||'#cfd3d8');}
// подфарник и фара простого уровня: одно тело вращения
function c40Park(M,p,n,r,c,l){MTAG.l=l;b81Rev(M,p,n,[[r,0],[r*0.6,0.02],[0.001,0.03]],MLOD?10:6,c||'#e8b45a','lens');MTAG.l=0;}
const c40ss=b81ss,c40g=(x,m,s)=>Math.exp(-Math.pow((x-m)/s,2));
const c40lum=c=>{const n=parseInt((c||'#808080').slice(1),16);return (0.3*(n>>16)+0.59*(n>>8&255)+0.11*(n&255))/255;};
const c40hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};

B81_KINDS.cars40=function(X){const S=X.S,cls=c40Class(S),y=S.y,e=y<=1945?'A':y<=1952?'B':'C';
  if(cls==='road')return c40Road(X,e);
  // 1940–1945: продолжение 1935–1939 — строитель closed30 (отдельные крылья-«гребни», фары в крыльях, «водопад», V-лобовое, подножка);
  // год для облика берём 1939-й, а одежда водителя, колёса и легенда остаются по настоящему году
  if(y<=1945&&typeof B81_KINDS.closed30==='function'){const S2=Object.assign({},S,{y:1939}),X2=Object.assign({},X,{S:S2,y:1939});return B81_KINDS.closed30(X2);}
  // легенда: микролитражка и малый седан остаются малыми, как бы ни назвала их таблица
  const D=c40V(cls,cls==='hard'&&e==='A'?'B':cls==='wagon'&&e==='A'?'B':cls==='small'&&e==='A'?'B':e,y),LV=(S.nv?null:b81Var(S));
  if(cls==='sed'&&S.b==='b30')Object.assign(D,{rear:'fast',qRear:0.9,zRt:D.zRt-0.2,zRb:D.z0+0.5,dk:D.dk-0.04}); // обтекаемый b30 — покатая корма (фастбэк), не обычный седан
  if(LV){const sp=(i,a,b)=>LV.span(i,a,b),k=D.W/0.92;D.wb+=sp(1,-0.09,0.11)*k;D.zF=D.wb/2;D.zR=-D.zF;D.z1+=sp(2,-0.08,0.1);D.z0-=sp(3,-0.08,0.1);D.r+=sp(4,-0.008,0.01);D.W+=sp(5,-0.025,0.03);D.t+=sp(6,-0.015,0.02);D.tw+=sp(7,-0.01,0.015);
    D.rf+=sp(8,-0.045,0.04);D.hd+=sp(9,-0.03,0.035);D.ns+=sp(10,-0.04,0.04);D.ym+=sp(11,-0.02,0.02);D.dk+=sp(12,-0.03,0.04);D.zWb+=sp(13,-0.06,0.07);D.zWt+=sp(13,-0.06,0.07)+sp(14,-0.05,0.05);D.zRt+=sp(15,-0.12,0.12);D.zRb+=sp(16,-0.08,0.1);}
  return c40Sed(X,D);};

/* ---------- закрытые: седан, хардтоп, универсал, малый седан, микролитражка ---------- */
function c40Sed(X,V){const {M,S,hi,K}=X,LV=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>LV?LV.span(i,a,c):d,vp=(i,A,d)=>LV?LV.pick(i,A):d,T=(typeof legendTraits==='function'&&legendTraits(S.lg))||{},y=S.y,e=V.e,cls=V.cls,small=cls==='small'||cls==='micro',
  col=S.color||'#4d6b86',chrome='#d6dadf',lightCol=c40lum(col)>0.72,two=T.t2==='0'?0:T.t2==='1'?1:LV?(e==='A'?(LV.r(20)<0.15?1:0):LV.r(20)<(e==='C'?0.6:0.3)?1:0):(e==='C'&&y>=1954&&!small)||(y>=1950&&cls==='hard')?1:0,
  tone2=lightCol?'#3b3f48':'#ecebe4',roofC=two?tone2:col,
  {z0,z1,wb,r,t,W,tw,zF,zR,dk,hd,ns,rf,ym,zWb,zWt,zRt,zRb}=V,hasFin=T.fi==='none'?0:T.fi==='large'?0.12:T.fi==='small'?0.05:LV&&e!=='A'&&!small?(e==='C'?vs(21,0.0,0.14,0):vs(21,0,0.05,0)):V.fin;
  X.setWt(small&&y<1950?'steel':'disc');
  const yt0=b81Mono([[z0,dk-0.24],[z0+0.07,dk-0.1],[z0+0.3,dk],[zRb+0.2,dk+0.02],[zWb-0.2,hd],[z1-0.6,hd-0.03],[z1-0.12,ns],[z1,ns-0.22]]),
    dY=cls==='small'?0.12:cls==='wagon'?0.085:cls==='hard'?0.05:0, // подоконная линия выше: окна 35–40 % боковины (капот и багажник не меняются)
    yt=z=>yt0(z)+dY*c40ss(zRb-0.3,zRb+0.1,z)*(1-c40ss(zWb-0.1,zWb+0.35,z));
  const R=W/0.92,hwP=[[z0,0],[z0+0.006,0.45*W],[z0+0.04,0.7*W],[z0+0.16,0.9*W],[z0+0.8,0.97*W],[zR-0.1,W*(e==='A'?1.0:0.985)],[-0.2*R,W*(e==='A'?0.935:1.0)],[zF-0.5,W*(e==='A'?0.96:0.99)],[zF,W*(e==='A'?1.0:0.995)],[z1-0.5*R,W*(e==='A'?0.985:0.96)],[z1-0.18*R,W*0.87],[z1-0.06,W*0.67],[z1-0.015,W*0.42],[z1,0]];
  const sCut=cls==='small'?0.7:cls==='wagon'?0.67:cls==='hard'?0.66:cls==='micro'?0.74:0.62, // подоконная линия: окна ~35–40 % боковины
    ys0=small?0.27:0.3,Sh=b81Shell(M,{z0,z1,col,N:22,n:small?3.6:4.2,tuck:0.12,sL:0.42,endK0:1.5,endK1:1.4,
    peak:(z,xr)=>{let p=0;
      if(V.fe)p+=V.fe*c40ss(zF-0.75,zF-0.3,z)*(1-c40ss(z1-0.45,z1-0.12,z))*c40g(xr,0.82,0.15)+V.fe*0.8*c40ss(zR-0.9,zR-0.45,z)*(1-c40ss(zR+0.35,zR+0.8,z))*c40g(xr,0.84,0.14);
      if(hasFin)p+=hasFin*c40ss(zR-0.1,z0+0.55,z)*c40g(xr,0.86,0.1);
      return p;},
    hw:b81Mono(hwP.slice().sort((a,b)=>a[0]-b[0]).filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.004)),
    ys:b81Mono([[z0,ys0+0.2],[z0+0.12,ys0+0.06],[z0+0.6,ys0],[z1-0.6,ys0],[z1-0.12,ys0+0.06],[z1,ys0+0.14]]),
    ym:z=>ym+0.03*c40ss(z0,z0+0.8,z),yt,
    arches:hi?[[zF,r,r+0.06],[zR,r,r+0.05]]:[],cut:{z0:zRb,z1:zWb,s:sCut},extraZ:[zRt,zWt,zRb+0.2,zWb+0.04,(zRt+zWt)/2,(zRt+zWt)/2-0.18,(zRt+zWt)/2+0.18].concat(V.zB),bulk:[[zWb,'#3a3330',-1],[zRb,'#3a3330',1]],
    inner:hi?{z0:zRb+0.03,z1:zWb-0.03,c:'#6a5a4a'}:undefined,floor:{xin:W*0.6},
    cls:(z,s,sd)=>two&&e==='C'&&!small&&z<zWb-0.5&&z>z0+0.25&&s>0.16&&s<0.4?{c:tone2,m:'paint'}:null});
  const mid=(zRt+zWt)/2,yR=b81Mono([[zRb-0.02,rf-0.13],[zRt,rf-0.04],[mid,rf],[zWt,rf-0.03],[zWb+0.02,rf-0.15]]);
  const Hs=b81House(M,Sh,{s0:sCut,zRb,zRt,zWt,zWb,yR,tum:cls==='hard'?0.9:e==='C'?0.84:0.86,ru:2.6,uS:0.55,rc:e==='C'?0.12:0.18,bow:0.03,rear:V.rear,qRear:V.qRear,
    zB:V.zB,col,roof:roofC,frame:chrome,belt:chrome,beltM:'chrome',bpil:col,cpil:roofC,drip:chrome,lin:'#d8d0c0',glass:'#5e7078',frontPow:e==='C'?0.7:0.9,rearPow:V.rear==='fast'?1.3:1});
  const bk=T.w==='wire'?'wire':T.w||!hi?'disc':LV&&e==='A'&&LV.r(22)<0.4?'wire':'disc',wwL=LV?(LV.r(23)<(e==='C'?0.6:0.35)||T.c==='high'):(e==='C'||y>=1948);
  [-1,1].forEach(sd=>{c40W(X,sd*t,r,zF,tw,true,bk,{ww:wwL?1:0,discC:col});c40W(X,sd*t,r,zR,tw,false,bk,{ww:wwL?1:0,discC:col});});
  const nose=(x,y2)=>Sh.end(x,y2,true),tail=(x,y2)=>Sh.end(x,y2,false),gC=T.c==='low'?col:chrome,gM=T.c==='low'?'paint':'chrome',g=T.g||(LV&&hi?LV.pick(24,e==='A'?['fall','tall','split','fall']:e==='B'?['wide','mesh','oval','wide','split']:['mouth','wide','mesh','oval','mouth']):V.gr),gy=Sh.end(0,0.5,true)[0][1];
  /* — решётка — */
  const rb=(f,w,l,h,n)=>b81Rib(M,f,0,1,n||4,w,l,gC,gM,{h});
  if(g==='fall'||g==='tall'||g==='split'){const yb=0.42+vs(30,-0.04,0.05,0),yt2=ns+(e==='A'?0.0:-0.06)+vs(31,-0.05,0.03,0),hw=(e==='A'?0.31:0.27)+vs(32,-0.05,0.07,0);b81Patch(M,nose,-hw,hw,yb,yt2,hi?14:2,hi?6:3,0.007,'#141516','matte');
    if(hi){[-1,1].forEach(sd=>rb(q=>nose(sd*hw,yb+(yt2-yb)*q),0.024,0.008,0.014,6));[yb,yt2].forEach(yy=>rb(q=>nose(-hw+2*hw*q,yy),0.024,0.008,0.014,8));
      const nbr=vp(33,[7,9,11,13],9);for(let k=1;k<nbr;k++){const x=-hw+2*hw*k/nbr;rb(q=>nose(x,yb+0.02+(yt2-yb-0.04)*q),0.011,0.01,0.007);}
      if(g==='split')rb(q=>nose(0,yb+(yt2-yb)*q),0.03,0.012,0.016);
      [-1,1].forEach(sd=>{for(let k=0;k<6;k++){const yy=yb+0.04+k*(yt2-yb-0.08)/5;rb(q=>nose(sd*(hw+0.04+0.17*q),yy),0.012,0.007,0.005,3);}});}}
  else if(g==='slot'){b81Patch(M,nose,-0.3,0.3,ns-0.34,ns-0.2,hi?14:2,hi?4:2,0.0055,'#141516','matte');if(hi){rb(q=>nose(-0.3+0.6*q,ns-0.34),0.014,0.006,0.008,6);rb(q=>nose(-0.3+0.6*q,ns-0.2),0.014,0.006,0.008,6);}}
  else if(g==='oval'||g==='horseshoe'||g==='round'){const ov=q=>{const a=q*Math.PI*2;return nose(0.45*Math.cos(a),ns-0.28+0.11*Math.sin(a));};b81Oval(M,nose,0,ns-0.28,0.445,0.107,0.007,'#141516','matte');if(hi)b81Rib(M,ov,0,1,24,0.024,0.01,gC,gM,{h:0.012});}
  else{const wide=g==='mouth',hw=(wide?0.74:0.62)+vs(34,-0.07,0.09,0),y0=(wide?ns-0.42:ns-0.36)+vs(35,-0.04,0.03,0),y1=(wide?ns-0.18:ns-0.2)+vs(36,-0.03,0.05,0);
    b81Patch(M,nose,-hw,hw,y0,y1,hi?26:3,hi?6:2,0.007,'#141516','matte');
    if(hi){[y0,y1].forEach(yy=>rb(q=>nose(-hw+2*hw*q,yy),0.026,0.008,0.012,14));[-1,1].forEach(sd=>rb(q=>nose(sd*hw,y0+(y1-y0)*q),0.026,0.008,0.012));
      if(wide){const nm=vp(37,[8,10,12,15],12);for(let k=1;k<nm;k++){const x=-hw+2*hw*k/nm;rb(q=>nose(x,y0+0.01+(y1-y0-0.02)*q),0.01,0.009,0.005);}rb(q=>nose(-hw+2*hw*q,(y0+y1)/2),0.02,0.009,0.01,14);
        [-1,1].forEach(sd=>[0.3,0.55].forEach(x=>rb(q=>nose(sd*(x+0.04),y0-0.1+0.03*q),0.014,0.006,0.006,3)));}
      else{[0.3,0.5,0.7].forEach(k=>rb(q=>nose(-hw+2*hw*q,y0+(y1-y0)*k),0.013,0.01,0.006,14));}}}
  /* — фары, подфарники, бамперы — */
  const lampR=(small?0.075:0.095)*vs(38,0.85,1.2,1),lampY=(e==='A'?ns+0.0:e==='B'?ns-0.1:ns-0.16)+vs(39,-0.04,0.05,0)+(small?0.07:0);
  [-1,1].forEach(sd=>{const hx=(e==='C'&&!small?0.78:small?W*0.74:e==='A'?0.74:0.72)+vs(40,-0.05,0.06,0);let [p,n]=nose(sd*hx,lampY);
    if(e==='A'||(small&&y<1946)){const [pt,nt]=Sh.top(sd*hx,z1-(small?0.28:0.4));p=b81add(pt,nt,0.0);n=b81nrm([nt[0]*0.5*sd*0+sd*0.04,0.12,1]);}
    if(hi)b81Head50(M,p,b81Fwd(n),col,lampR);else c40Park(M,b81add(p,n,0.02),n,lampR,'#f2ecd8',2);
    if(hi&&e==='C'&&!small&&(T.l==='4round'||y>=1957)){const [p2,n2]=nose(sd*0.55,lampY-0.04);c40Park(M,p2,n2,0.05,'#f2ecd8',2);}
    if(hi){const [q,m]=nose(sd*(small?0.36:0.62),small?Math.max(ns-0.46,0.44):ns-0.46);c40Park(M,q,m,0.036,'#e8b45a',0);}});
  const bump=front=>{const pts=[],yy=small?0.34:0.4,hx=small?W*0.74:0.86,cu=small?0.05:0.16;for(let k=0;k<=(hi?10:3);k++){const x=-hx+2*hx*k/(hi?10:3),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,small?0.06:0.075));}
    const e0=pts[0],e1=pts[pts.length-1];pts.unshift([e0[0]+0.02,yy,e0[2]+(front?-cu:cu)]);pts.push([e1[0]-0.02,yy,e1[2]+(front?-cu:cu)]);
    const kk=vs(41,0.82,1.28,1)*(T.c==='high'?1.25:T.c==='low'?0.8:1)*(small?0.75:1)*(e==='C'&&!small?1.15:1);b81Tube(M,pts,0.045*kk,chrome,'chrome',hi?6:3);if(hi)b81Tube(M,pts.map(p=>[p[0],p[1]-0.045*kk,p[2]]),0.03*kk,chrome,'chrome',4);
    if(hi&&T.bu!=='blade'&&T.bu!=='wrap'&&(e!=='A'||front)&&!small)[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*0.4,yy,front);const c=b81add(p,n,0.1);b81Rev(M,[c[0],c[1]-0.04,c[2]],[0,1,0],[[0.035,-0.02],[0.04,0.06],[0.03,0.14],[0.012,0.17],[0,0.172]],hi?12:6,chrome,'chrome');});};
  bump(true);bump(false);
  /* — борт: молдинги, двери, ручки, подножка, зеркало — */
  const zDoorF=zWb-0.03,zDoorB=V.zB.length?V.zB[0]:zRb+0.4,doors=cls==='micro'||cls==='hard'?[zDoorF,zDoorF-(cls==='micro'?1.0:1.25)]:[zDoorF].concat(V.zB.length?V.zB:[zRb+0.35]).concat(V.zB.length>1?[]:[zRb+0.05]);
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    if(hi&&(e==='A'||(e==='B'&&V.fe>0))){// шов крыла: от арки назад и вниз к подножке, у заднего крыла — вперёд и вниз
      b81Rib(M,q=>sdz(zF-r-0.04-0.8*q,0.62-0.26*c40ss(0.35,1,q)),0,1,12,0.007,0.003,'#1c2430','matte');
      b81Rib(M,q=>sdz(zR+r+0.06+0.3*q,0.6-0.26*c40ss(0.2,1,q)),0,1,10,0.007,0.003,'#1c2430','matte');}
    if(hi){const spear=T.tr?T.tr!=='none':LV?LV.r(42)<0.7:true,sy0=vs(43,-0.05,0.04,0);
      if(e==='C'&&!small&&spear){// «стрела»: от переднего крыла по борту вниз к хвосту
        [[z1-0.45,zF+r+0.08],[zF-r-0.08,zR+r+0.07],[zR-r-0.07,z0+0.3]].forEach(([za,zb])=>b81Rib(M,q=>{const z=za+(zb-za)*q,g2=(z1-z)/(z1-z0);return sdz(z,0.66+sy0-0.1*c40ss(0.3,0.9,g2)+0.02*c40ss(0.3,0,g2));},0,1,12,0.022,0.004,chrome,'chrome',{h:0.008}));}
      else if(spear||e==='A')[[z1-0.5,zF+r+0.08],[zF-r-0.08,zR+r+0.07],[zR-r-0.07,z0+0.25]].forEach(([za,zb])=>b81Rib(M,q=>sdz(za+(zb-za)*q,(e==='A'?0.64:0.62)+sy0),0,1,10,0.02*vs(44,0.6,1.6,1),0.004,chrome,'chrome',{h:0.007}));
      doors.forEach(zz=>b81Rib(M,q=>sdz(zz,ys0+0.02+q*(Sh.sec(zz,sCut)[1]-ys0-0.04)),0,1,8,0.009,0.003,'#0a0b0e','matte'));
      [zWb-0.28].concat(cls==='micro'||cls==='hard'?[]:[V.zB.length?V.zB[0]-0.28:zRb+0.4]).forEach(zz=>{const [p,n]=sdz(zz,ym+0.1);b81Tube(M,[b81add(p,n,0.014),b81add(b81add(p,n,0.016),[0,0,-1],0.16)],0.014,chrome,'chrome',6);});
      if(e==='A'&&y<1942)b81Rib(M,q=>sdz(zR+0.35+(zF-zR-0.7)*q,0.34),0,1,6,0.12,0.0,'#1a1a1b','matte',{h:0.012});}
    const [mp]=sdz(zWb-0.1,ym+0.28),hp=[mp[0]+sd*0.08,mp[1]+0.07,mp[2]];b81Tube(M,[mp,hp],0.01,chrome,'chrome');if(hi)b81Rev(M,hp,[0,0,-1],[[0.045,-0.01],[0.05,0.01],[0,0.015]],12,chrome,'chrome');});
  if(e==='A'&&y<1942&&hi)[-1,1].forEach(sd=>{const xb=sd*(W+0.1);mRBox(M,Math.min(xb,sd*(W-0.12)),0.27,zR+0.35,Math.max(xb,sd*(W-0.12)),0.33,zF-0.35,0.02,chrome,'chrome');mRBox(M,Math.min(xb,sd*(W-0.12))+0.01*sd,0.33,zR+0.4,Math.max(xb,sd*(W-0.12))-0.01*sd,0.345,zF-0.4,0.01,'#1a1a1b','matte');});
  /* — капот, багажник, дворники, стойки — */
  if(hi)[-1,1].forEach(sd=>{b81Rib(M,q=>Sh.top(sd*0.6*W/0.92,zWb+0.08+(z1-zWb-0.2)*q),0,1,7,0.005,0.002,'#1c2430','matte');if(cls!=='wagon')b81Rib(M,q=>Sh.top(sd*0.58*W/0.92,zRb-0.05-(zRb-z0-0.25)*q),0,1,8,0.005,0.002,'#1c2430','matte');});
  if(hi&&e==='A'){b81Rib(M,q=>Sh.top(0,zWb+0.08+(z1-zWb-0.5)*q),0,1,10,0.02,0.004,chrome,'chrome',{h:0.008});}
  b81Wipers(M,Hs,zWb-0.06,'#2a2b2e');
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.55,rear:V.rear==='notch'?'notch':'fast'});
  if(S.b==='b23'&&hi){mRBox(M,-0.2,rf,-0.3,0.2,rf+0.12,0.1,0.03,'#f1e8a8','paint');}
  /* — корма: фонари, плавники, номера — */
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(hasFin>=0.09){b81Patch(M,tail,(sd>0?0.7:-0.84)*W/0.95,(sd>0?0.84:-0.7)*W/0.95,0.72,0.98,3,4,0.006,'#b3140c','lens',{l:1});M.lamps.push([sd*0.77*W/0.95,0.85,z0+0.04]);}
    else{b81Patch(M,tail,(sd>0?0.62:-0.78)*W/0.92,(sd>0?0.78:-0.62)*W/0.92,dk-0.38,dk-0.14,3,4,0.006,'#b3140c','lens',{l:1});M.lamps.push([sd*0.7*W/0.92,dk-0.26,z0+0.04]);}MTAG.l=0;
    if(hi)b81Rib(M,q=>tail((sd*0.6+sd*0.2*q)*W/0.92,dk-0.39),0,1,3,0.012,0.006,chrome,'chrome');});
  if(small&&hi){for(let k=0;k<6;k++){const z=z0+0.35+k*0.07;b81Patch(M,(zz,u)=>Sh.top(u,zz),z,z+0.03,-0.3,0.3,1,4,0.004,'#101011','matte');}}
  b81Plate(M,tail,-0.26,0.26,0.5,0.62,{num:S.num});b81Plate(M,nose,-0.26,0.26,small?0.53:0.32,small?0.6:0.4,{num:S.num});
  if(V.wood&&hi)[-1,1].forEach(sd=>[0.52,0.6].forEach(yy=>b81Rib(M,q=>Sh.side(zWb-0.2-(zWb-0.3-z0)*q,yy,sd),0,1,12,0.012,0.004,'#7a5330','wood')));
  /* — салон — */
  const fy=V.fy,hw=W*0.91,seatY=cls==='micro'?0.35:small?0.42:e==='C'?0.4:cls==='hard'?0.42:0.52,zf=zWb-0.36,xd=hw*0.48,sw=small?(cls==='micro'?0.46:0.5):0.74,sO=cls==='micro'?0.4:small?0.5:0.62,sc=['#8a7460','#7a2f2a','#4a6a5a','#6a6e76'][c40hash(S.key||col)%4],sc2=shade(sc,-0.15);
  mFace(M,[[-hw+0.02,fy,zRb],[hw-0.02,fy,zRb],[hw-0.02,fy,zWb+0.02],[-hw+0.02,fy,zWb+0.02]],'#3a3330','cloth',[0,fy-1,0]);
  X.seat(0,zf-sO,seatY,sw,small?0.4:0.45,0.5,{col:sc});if(hi&&cls!=='micro'&&zf-sO-0.45-0.2>zRb)X.seat(0,zf-1.44,seatY,sw*0.8,0.45,0.48,{col:sc});
  b81Pleats(M,-sw+0.02,sw-0.02,seatY+0.005,zf-sO-0.44,zf-sO-0.02,5,sc2);
  b81Dash50(M,X,{x:xd,zf,ytop:hd,ybot:hd-0.26,hw,col:e==='A'?shade(col,-0.1):col,trim:e==='A'?'#6a4a2c':'#5a4a3c'});
  b81Steer(M,xd,hd-0.02,zf-0.26,small?0.17:0.2,0.62,e==='A'?1945:1955);b81Column(M,{x:xd,y:hd-0.07,z:zf-0.2,era:1955,fy,zp:zf+0.18});b81Inside(M,{x:xd,fy,zDash:zf,zHead:zRt+0.3,yHead:rf-0.05,mini:1,vk:small?0.72:1});
  const zd=zf-(cls==='micro'?0.55:small?0.64:0.87);X.drvF(xd,seatY,zd,zf-0.24,hd-0.02);b81Legs(X,xd,seatY,zd,zf+0.2,fy+0.02,'#3a3a42');
  M.eye=[xd,seatY+0.9,zd+0.22];M.eyeDown=0.85;M.exh=[[-hw*0.45,0.3,z0+0.1]];return {len:[z0,z1],track:t*2};}

/* ---------- спортивный родстер 1946–1959: низкий, длинный капот, крылья — гребни над колёсами, открытая кабина, низкое стекло ---------- */
function c40Road(X,e){const {M,S,hi}=X,LV=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>LV?LV.span(i,a,c):d,vp=(i,A,d)=>LV?LV.pick(i,A):d,T=(typeof legendTraits==='function'&&legendTraits(S.lg))||{},y=S.y,col=S.color||'#8e2a24',chrome='#d6dadf',wb=2.62+vs(1,-0.1,0.12,0),zF=wb/2,zR=-zF,r=0.31+vs(2,-0.01,0.012,0),t=0.68+vs(3,-0.02,0.025,0),z0=-2.12-vs(4,-0.06,0.1,0),z1=2.28+vs(5,-0.08,0.1,0),W=0.8;
  const wireR=S.wheel==='wire'||T.w==='wire'||(LV&&!T.w&&LV.r(25)<0.5);
  X.setWt(wireR?'wire':'disc');
  const yt=b81Mono([[z0,0.66],[z0+0.1,0.82],[z0+0.45,0.9],[-0.8,0.92],[0.2,0.94],[0.8,0.95],[1.6,0.88],[z1-0.15,0.8],[z1,0.58]]);
  const Sh=b81Shell(M,{z0,z1,col,N:22,n:3.2,tuck:0.12,sL:0.34,endK0:1.5,endK1:1.4,
    peak:(z,xr)=>0.075*c40ss(zF-0.7,zF-0.25,z)*(1-c40ss(z1-0.5,z1-0.15,z))*c40g(xr,0.8,0.17)+0.06*c40g(xr,0.82,0.16)*c40ss(zR-0.8,zR-0.4,z)*(1-c40ss(zR+0.3,zR+0.75,z)),
    hw:b81Mono([[z0,0],[z0+0.006,0.4],[z0+0.04,0.62],[z0+0.2,0.76],[-1.3,0.8],[-0.2,0.8],[0.8,0.81],[1.6,0.78],[z1-0.3,0.72],[z1-0.1,0.6],[z1-0.03,0.4],[z1,0]]),
    ys:b81Mono([[z0,0.5],[z0+0.12,0.34],[-1.7,0.27],[1.7,0.27],[z1-0.12,0.32],[z1,0.4]]),ym:z=>0.69+0.02*c40ss(z0,z0+0.8,z),yt,
    arches:hi?[[zF,r,r+0.06],[zR,r,r+0.06]]:[],cut:{z0:-0.84,z1:0.28,s:0.55},extraZ:[0.3,0.6,-0.4],bulk:[[0.28,'#2a2420',-1],[-0.84,'#4a3021',1]],inner:{z0:-0.84,z1:0.28,c:'#6a4a30'},floor:{xin:0.45}});
  [-1,1].forEach(sd=>{c40W(X,sd*t,r,zF,0.16,true,wireR?'wire':'disc',{ww:1,discC:col});c40W(X,sd*t,r,zR,0.17,false,wireR?'wire':'disc',{ww:1,discC:col});});
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  // решётка: низкий овал-«рот» и бруски; фары в гребнях крыльев
  const gy0=0.38+vs(6,-0.04,0.04,0),gy1=0.58+vs(7,-0.04,0.05,0),gw=0.34+vs(8,-0.05,0.08,0);b81Oval(M,nose,0,(gy0+gy1)/2,gw+0.015,(gy1-gy0)/2,0.007,'#141516','matte');
  if(hi){const ov=q=>{const a=q*Math.PI*2;return nose((gw+0.02)*Math.cos(a),(gy0+gy1)/2+(gy1-gy0)*0.5*Math.sin(a));};b81Rib(M,ov,0,1,28,0.026,0.01,chrome,'chrome',{h:0.012});
    const nb=vp(9,[2,3,4,5],3);for(let k=-nb;k<=nb;k++)b81Rib(M,q=>nose(k*0.27*gw/nb*1.12,gy0+0.04+(gy1-gy0-0.08)*q),0,1,3,0.008,0.009,chrome,'chrome',{h:0.004});[0.45,0.55].forEach(f=>b81Rib(M,q=>nose(-0.33+0.66*q,gy0+(gy1-gy0)*f),0,1,8,0.01,0.009,chrome,'chrome'));}
  [-1,1].forEach(sd=>{const [p,n]=nose(sd*(0.58+vs(10,-0.06,0.08,0)),0.66+vs(11,-0.05,0.05,0));b81Head50(M,p,b81Fwd(n),col,0.09*vs(12,0.85,1.2,1));const [q,m]=nose(sd*0.5,0.36);b81Lamp(M,q,m,0.035,{lens:'#e8b45a',l:0});});
  // бамперы-«усы»
  [true,false].forEach(front=>{const pts=[],yy=0.34,hx=0.64+vs(13,-0.08,0.1,0);for(let k=0;k<=(hi?10:4);k++){const x=-hx+2*hx*k/(hi?10:4),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.06));}
    pts.unshift([pts[0][0]+0.02,yy,pts[0][2]+(front?-0.14:0.14)]);pts.push([pts[pts.length-1][0]-0.02,yy,pts[pts.length-1][2]+(front?-0.14:0.14)]);b81Tube(M,pts,0.036*vs(14,0.75,1.3,1),chrome,'chrome',hi?8:4);});
  // борт: хромовая «стрела», вырез дверей, жабры
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    if(hi){if(!(LV&&LV.r(15)<0.2))b81Rib(M,q=>sdz(zF-r-0.05-(wb-2*r-0.1)*q,0.5+vs(16,-0.05,0.05,0)-0.04*q),0,1,14,0.016*vs(17,0.7,1.7,1),0.004,chrome,'chrome',{h:0.006});
      [0.28,-0.84].forEach(zz=>b81Rib(M,q=>sdz(zz,0.34+q*(Sh.sec(zz,0.55)[1]-0.36)),0,1,6,0.005,0.002,'#1c2430','matte'));
      for(let k=0,nv=vp(18,[2,3,4,5,6],4);k<nv;k++)b81Patch(M,(z,yy)=>sdz(z,yy),zF+0.42+k*0.045,zF+0.46+k*0.045,0.52,0.62,1,2,0.004,'#101011','matte');}
    const [mp]=sdz(0.3,0.8),hp=[mp[0]+sd*0.05,mp[1]+0.04,mp[2]];b81Tube(M,[mp,hp],0.009,chrome,'chrome');});
  if(hi&&!(LV&&LV.r(24)<0.35))[-1,1].forEach(sd=>b81Rib(M,q=>Sh.top(sd*0.0,0.4+(z1-0.55)*q),0,1,10,0.018,0.004,chrome,'chrome',{h:0.008}));
  // стекло: низкое, наклонное, в хромовой рамке
  X.windscreen(0.3,0.56,0.93+vs(19,-0.04,0.05,0),1.2+vs(20,-0.06,0.08,0),{lean:0.22*vs(21,0.4,1.6,1),stays:1});
  {const P=[],ed=0.55;for(let k=0;k<=8;k++)P.push(Sh.pt(-0.84+1.12*k/8,ed,1));for(let k=0;k<=5;k++)P.push(Sh.pt(0.28,ed+(1-ed)*k/5,1));for(let k=4;k>=0;k--)P.push(Sh.pt(0.28,ed+(1-ed)*k/5,-1));for(let k=8;k>=0;k--)P.push(Sh.pt(-0.84+1.12*k/8,ed,-1));
    for(let k=0;k<=5;k++)P.push(Sh.pt(-0.84,ed+(1-ed)*k/5,-1));for(let k=4;k>=0;k--)P.push(Sh.pt(-0.84,ed+(1-ed)*k/5,1));b81Tube(M,P,0.02,shade(col,-0.35),'leather',hi?6:3);}
  // корма: фонари, номер, выхлоп
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.5:-0.62,sd>0?0.62:-0.5,0.58,0.72,3,3,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.56,0.65,z0+0.04]);});
  b81Plate(M,tail,-0.24,0.24,0.4,0.5,{num:S.num});b81Plate(M,nose,-0.24,0.24,0.24,0.32,{num:S.num});
  // салон: пол, два ковша, панель с круглыми приборами, руль
  const fy=0.3,sc=['#8a7460','#7a2f2a','#2e3a30','#6a6e76'][c40hash(S.key||col)%4];mFace(M,[[-0.5,fy,-0.84],[0.5,fy,-0.84],[0.5,fy,0.28],[-0.5,fy,0.28]],'#2a2420','cloth',[0,fy-1,0]);
  mRBox(M,-0.55,0.55,0.26,0.55,0.9+vs(22,-0.04,0.05,0),0.31,0.03,vp(23,[col,shade(col,-0.3),'#1c1c1e'],col),'paint');
  [-0.2,-0.1].forEach((x,i)=>{b81Rev(M,[0.27+x*1.4,0.8,0.255],[0,0,-1],[[0.05,0],[0.054,0.008],[0.046,0.012],[0,0.012]],hi?14:6,chrome,'chrome');b81Rev(M,[0.27+x*1.4,0.8,0.255],[0,0,-1],[[0.045,0.013],[0,0.013]],hi?14:6,'#efe8d8','paint');});
  [-1,1].forEach(sd=>X.seat(sd*0.27,-0.3,0.46,0.22,0.4,0.42,{bucket:1,col:sc}));
  b81Steer(M,0.27,0.84,0.12,0.18,0.6,1955);b81Column(M,{x:0.27,y:0.8,z:0.17,era:1955,fy,zp:0.34});
  X.drvF(0.27,0.46,-0.52,0.0,0.84);b81Legs(X,0.27,0.46,-0.52,0.45,0.34,'#4a4238');
  M.eye=[0.27,1.46,-0.5];M.eyeDown=0.4;M.exh=[[0.4,0.3,z0]];return {len:[z0,z1],track:t*2};}

B81_KINDS.cars40=b81Lite(B81_KINDS.cars40);
