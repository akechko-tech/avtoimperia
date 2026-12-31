/* ================= 0.88 (88.4, 88.2): РАСКРАСКА СЛОЯМИ — единая модель для команды, соперников, шлемов и самолётов =================
   Раскраска — цвет кузова и список слоёв. Слои рисуются в одну картинку (борта, верх, нос и корма), а видеокарта проецирует её на
   крашеные грани кузова: стёкла, колёса, хром и номерные круги остаются как есть. Проба трёх кузовов (1906, 1955, 1985) — game/test/liv88probe.py.
   Слой: t — вид; s — сторона: S — оба борта (зеркально), R — правый, L — левый, T — верх (капот), N — нос, B — корма; x — 0…1 вдоль стороны
   (0 — корма, 1 — нос), y — 0…1 по высоте (на верху — поперёк); w — ширина полосы, h — высота знака или букв (доля высоты стороны),
   a — наклон в градусах, c — цвет, k — цвет обводки, v — текст, знак или ключ снимка, o — плотность. */
const LIV88_T={line:'Полоса',band:'Пояс',diag:'Косая полоса',chk:'Клетка',shp:'Фигура',txt:'Буквы и цифры',mark:'Мой знак',img:'Своя картинка'};
const LIV88_S={S:'Оба борта',R:'Правый борт',L:'Левый борт',T:'Капот и верх',N:'Нос',B:'Корма'};
const LIV88_SHP={circle:'Круг',ring:'Кольцо',star:'Звезда',bolt:'Молния',arrow:'Стрела',shield:'Щит',wing:'Крыло',flame:'Пламя',diam:'Ромб',tri:'Угол'};
const LIV88_MAX=12;   // слоёв на сторону
const liv88Hash=o=>{let h=5381;const t=typeof o==='string'?o:JSON.stringify(o);for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36);};
const liv88On=(L,s)=>(L.s||'S')===s||(L.s||'S')==='S'&&(s==='R'||s==='L');
// какие грани красит раскраска: краска кузова (и её оттенки), кроме колёс, ламп и белых кругов с номером
function liv88Faces(M,S){const b=hex2rgb(S.color||'#333333'),ac=S.acc?hex2rgb(S.acc):null,pt=MATS.paint,near=(c,q)=>Math.abs(c[0]-q[0])+Math.abs(c[1]-q[1])+Math.abs(c[2]-q[2])<26;
  const isB=c=>{for(let t=-.55;t<=.36;t+=.05){const f=t<0?0:255,a=Math.abs(t);if(near(c,b.map(v=>(f-v)*a+v)))return true;}return false;};
  const memo=new Map(),B=[9,-9,9,-9,9,-9];let n=0;for(const f of M.F){f.lv=0;if(f.mat!==pt||f.w||f.l||f.point||!f.n||f.deco&&f.deco.some(d=>d.text))continue;const k=f.col[0]<<16|f.col[1]<<8|f.col[2];let v=memo.get(k);if(v===undefined){v=isB(f.col)||!!(ac&&near(f.col,ac));memo.set(k,v);}
    if(!v||f.deco&&f.col[0]>225&&f.col[1]>225&&f.col[2]>215&&!near(f.col,b))continue;f.lv=1;n++;for(const p of f.p)for(let i=0;i<3;i++){if(p[i]<B[i*2])B[i*2]=p[i];if(p[i]>B[i*2+1])B[i*2+1]=p[i];}}
  return n?{x:Math.max(-B[0],B[1],.1),y0:B[2],y1:B[3],z0:B[4],z1:B[5],n}:null;}
/* ---------- рисование слоёв в картинку ---------- */
function liv88Shape(g,k,r){g.beginPath();const P=a=>a.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]*r,q[1]*r));
  if(k==='circle')g.arc(0,0,r,0,7);else if(k==='ring'){g.arc(0,0,r,0,6.2832);g.arc(0,0,r*.68,0,6.2832,true);}
  else if(k==='star'){const a=[];for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,R=i%2?.42:1.05;a.push([Math.cos(q)*R,Math.sin(q)*R]);}P(a);}
  else if(k==='bolt')P([[-.1,-1],[.62,-1],[.18,-.2],[.7,-.2],[-.45,1.05],[-.06,.12],[-.62,.12]]);
  else if(k==='arrow')P([[-1.3,-.32],[.3,-.32],[.3,-.8],[1.4,0],[.3,.8],[.3,.32],[-1.3,.32],[-.95,0]]);
  else if(k==='shield'){g.moveTo(-.8*r,-.9*r);g.lineTo(.8*r,-.9*r);g.lineTo(.8*r,.05*r);g.quadraticCurveTo(.7*r,.7*r,0,1.05*r);g.quadraticCurveTo(-.7*r,.7*r,-.8*r,.05*r);}
  else if(k==='wing'){g.moveTo(1.5*r,.4*r);g.quadraticCurveTo(.4*r,-1.1*r,-1.5*r,-.8*r);g.lineTo(-1.1*r,-.35*r);g.lineTo(-1.25*r,-.3*r);g.lineTo(-.7*r,.1*r);g.lineTo(-.85*r,.15*r);g.quadraticCurveTo(.2*r,.6*r,1.5*r,.4*r);}
  else if(k==='flame'){g.moveTo(1.4*r,.8*r);g.quadraticCurveTo(.4*r,-.2*r,-1.5*r,-.7*r);g.quadraticCurveTo(-.4*r,-.1*r,-.5*r,0);g.quadraticCurveTo(-1*r,0,-1.7*r,-.1*r);g.quadraticCurveTo(-.5*r,.4*r,-.6*r,.5*r);g.quadraticCurveTo(-1*r,.5*r,-1.3*r,.5*r);g.quadraticCurveTo(-.3*r,1.1*r,1.4*r,.8*r);}
  else if(k==='diam')P([[0,-1],[.75,0],[0,1],[-.75,0]]);else if(k==='oval'){g.ellipse(0,0,r*1.35,r*.85,0,0,7);}else if(k==='pennon')P([[-1.2,-.8],[1.5,0],[-1.2,.8]]);else P([[-1.2,1],[1.2,1],[-1.2,-1]]);
  g.closePath();}
const LIV88_FONT='"Arial Narrow",Arial,sans-serif';
// g — холст в метрах: X вдоль стороны (по ходу чтения), Y вниз; len, hgt — размеры; dir: −1 — левый борт (нос слева)
function liv88Art(g,L,len,hgt,dir){const h=(L.h||.3)*hgt,x=(dir<0?1-L.x:L.x)*len,y=(1-L.y)*hgt;g.save();g.translate(x,y);g.rotate((L.a||0)*Math.PI/180*(L.t==='shp'?dir:1));g.fillStyle=L.c||'#ffffff';
  if(L.t==='txt'){const t=String(L.v||'').slice(0,24);g.font=`800 100px ${LIV88_FONT}`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width/100*h*1.32,k=Math.min(1,len*.94/Math.max(w,.01))*h*1.32/100;g.scale(k,k);if(L.k){g.lineWidth=16;g.lineJoin='round';g.strokeStyle=L.k;g.strokeText(t,0,4);}g.fillText(t,0,4);}
  else if(L.t==='shp'){if(dir<0)g.scale(-1,1);liv88Shape(g,L.v,h/2);if(L.k){g.lineWidth=h*.1;g.strokeStyle=L.k;g.stroke();}g.fill('evenodd');}
  else if(L.t==='mark'&&L.m){mark88Draw(g,L.m,h/2);}
  else if(L.t==='img'||L.t==='mark'){const im=typeof img88Now==='function'?img88Now(L.v):null;if(im&&im.width){const q=im.width/im.height;g.imageSmoothingQuality='high';g.drawImage(im,-h*q/2,-h/2,h*q,h);}else{g.globalAlpha=.4;liv88Shape(g,'ring',h/2);g.fill('evenodd');}}
  g.restore();}
// один слой на одной стороне; W×D — размеры стороны в метрах, X — вдоль чтения
function liv88Layer(g,L,s,len,hg,dir){const c=L.c||'#ffffff',w=L.w||.1,R=(x,y,ww,h,cc)=>{g.fillStyle=cc||c;g.fillRect(x,y,ww,h);},X=u=>(dir<0?1-u:u)*len;
  if(L.t==='line')R(0,(1-L.y-w/2)*hg,len,w*hg);
  else if(L.t==='band'){const a=X(L.x-w/2),b=X(L.x+w/2);R(Math.min(a,b),0,Math.abs(b-a),hg);}
  else if(L.t==='chk'){const q=w*hg/2,y=(1-L.y)*hg-q;for(let i=0;i*q<len;i++)for(let j=0;j<2;j++)R(i*q,y+j*q,q*1.02,q*1.02,(i+j)%2?(L.k||'#15171c'):c);}
  else if(L.t==='diag'){const k=Math.tan((L.a===undefined?28:L.a)*Math.PI/180)*hg*dir,xx=X(L.x),q=w*len/2;g.fillStyle=c;g.beginPath();g.moveTo(xx-q+k/2,0);g.lineTo(xx+q+k/2,0);g.lineTo(xx+q-k/2,hg);g.lineTo(xx-q-k/2,hg);g.fill();}
  else liv88Art(g,L,len,hg,dir);}
// четыре ряда: правый борт, левый борт, верх (нос справа), нос и корма (пополам). all — слой «вокруг кузова» (пояс и полоса идут через нос и корму)
function liv88Raster(layers,B,W){const H=W/4,cv=mkCanvas(W,W),g=cv.getContext('2d'),len=B.z1-B.z0,hg=B.y1-B.y0,wd=B.x*2,cnt={};g.clearRect(0,0,W,W);
  const row=(r,x0,wpx,sx,sy,fn)=>{g.save();g.beginPath();g.rect(x0,r*H,wpx,H);g.clip();g.translate(x0,r*H);g.scale(wpx/sx,H/sy);fn();g.restore();},Rc=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  (layers||[]).forEach(L=>{if(!L||L.off)return;const s=L.s||'S',n=cnt[s]=(cnt[s]||0)+1;if(n>LIV88_MAX)return;g.globalAlpha=L.o===undefined?1:L.o;const w=L.w||.1,c=L.c||'#ffffff';
    if(liv88On(L,'R')||s==='A')row(0,0,W,len,hg,()=>liv88Layer(g,L,'R',len,hg,1));if(liv88On(L,'L')||s==='A')row(1,0,W,len,hg,()=>liv88Layer(g,L,'L',len,hg,-1));
    if(s==='T'||s==='A'&&L.t!=='line')row(2,0,W,len,wd,()=>liv88Layer(g,s==='T'?Object.assign({},L,{y:1-L.y}):L,'T',len,wd,1));
    // продольная полоса верха и пояс вокруг кузова продолжаются на носу и корме
    const nose=()=>{if(s==='N')liv88Layer(g,L,'N',wd,hg,1);else if(s==='T'&&L.t==='line'&&!L.cut)Rc((1-L.y-w/2)*wd,0,w*wd,hg,c);else if(s==='A'&&L.t==='line')Rc(0,(1-L.y-w/2)*hg,wd,w*hg,c);else if(s==='A'&&L.t==='band'&&L.x+w/2>=.985)Rc(0,0,wd,hg,c);};
    const tail=()=>{if(s==='B')liv88Layer(g,L,'B',wd,hg,1);else if(s==='T'&&L.t==='line'&&!L.cut)Rc((L.y-w/2)*wd,0,w*wd,hg,c);else if(s==='A'&&L.t==='line')Rc(0,(1-L.y-w/2)*hg,wd,w*hg,c);else if(s==='A'&&L.t==='band'&&L.x-w/2<=.015)Rc(0,0,wd,hg,c);};
    row(3,0,W/2,wd,hg,nose);row(3,W/2,W/2,wd,hg,tail);g.globalAlpha=1;});return cv;}
/* ---------- на видеокарту ---------- */
G3UNIT.u_liv=9;
const LIVTX88={max:40,made:0,ms:0};
function liv88Tex(Q){const gl=G3.gl;if(!gl)return null;const C=G3.cache.liv88=G3.cache.liv88||new Map();let t=C.get(Q.k);if(t){C.delete(Q.k);C.set(Q.k,t);return t;}
  const t0=performance.now(),W=Q.big?1024:512,cv=liv88Raster(Q.L,Q.B,W);gl.activeTexture(gl.TEXTURE9);t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAX_LOD,4]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));if(G3.an)gl.texParameterf(gl.TEXTURE_2D,G3.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,G3.anMax));
  gl.activeTexture(gl.TEXTURE0);C.set(Q.k,t);if(C.size>LIVTX88.max){const k0=C.keys().next().value;gl.deleteTexture(C.get(k0));C.delete(k0);}LIVTX88.made++;LIVTX88.ms+=performance.now()-t0;return t;}
function liv88Bind(P,Q){const u=P.u;if(!u.u_livX)return;const gl=G3.gl;const t=Q&&liv88Tex(Q);if(!t){gl.uniform4f(u.u_livX,0,0,0,0);return;}const B=Q.B;
  gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(u.u_livX,1,.5/B.x,0,0);gl.uniform4f(u.u_livB,B.z0,1/(B.z1-B.z0),B.y1,1/(B.y1-B.y0));}
// где на борту (или сверху) краска видна, а не закрыта колесом, трубой, номером: сетка клеток, 1 — видно
function liv88Seen(M,B,top){const C=top?72:96,R=24,z=new Float32Array(C*R).fill(-1e9),v=new Uint8Array(C*R),lz=B.z1-B.z0,q=p=>top?[(p[2]-B.z0)/lz*C,(B.x-p[0])/(2*B.x)*R,p[1]]:[(p[2]-B.z0)/lz*C,(B.y1-p[1])/(B.y1-B.y0)*R,p[0]];
  for(const f of M.F){if(f.point||!f.n)continue;if(top?f.n[1]<-.2&&!f.two:f.n[0]<-.2&&!f.two)continue;const P=f.p.map(q),ok=f.lv&&(top?f.n[1]>.62:f.n[0]>.3&&f.n[1]<=.62)?1:0;for(let i=1;i<P.length-1;i++){const a=P[0],b=P[i],c=P[i+1],D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-7)continue;const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),x1=Math.min(C-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),y1=Math.min(R-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/D,w=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/D;if(u<-.001||w<-.001||u+w>1.001)continue;const h=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*w,k=y*C+x;if(h>z[k]+.004||h>z[k]-.004&&ok){z[k]=Math.max(h,z[k]);v[k]=ok;}}}}
  return {v,C,R,z};}
// слои с au — «найди место сам»: крупнее и там, где видно целиком; уже занятое место второй раз не берём
function liv88Place(M,B,L){if(!L.some(l=>l.au))return L;const G2={},W=l=>{if(l.t!=='txt')return 1.05;let w=2.4;try{const g=(LIV88_MC||(LIV88_MC=mkCanvas(8,8))).getContext('2d');g.font=`800 100px ${LIV88_FONT}`;w=g.measureText(String(l.v||'')).width/100*1.32;}catch(e){errQuiet(e);}return Math.max(.6,w);};
  const one=l=>{if(!l.au)return l;const top=l.s==='T',S=G2[top?1:0]||(G2[top?1:0]=liv88Seen(M,B,top)),len=B.z1-B.z0,hg=top?B.x*2:B.y1-B.y0,asp=W(l);let best=null;
    for(const [need,dz] of [[.97,.13],[.9,.2],[.8,9]]){for(const h of [.56,.48,.42,.36,.3,.25,.21,.17,.14]){const ch=h*S.R,cw=h*hg*asp/len*S.C;if(cw>S.C*.9)continue;for(let y=ch/2+.3;y<=S.R-ch/2-.3;y+=1)for(let x=cw/2+1;x<=S.C-cw/2-1;x+=1.5){let n=0,k=0,mn=9,mx=-9;for(let i=0;i<=6;i++)for(let j=0;j<=3;j++){const xx=Math.floor(x-cw/2+cw*i/6*.999),yy=Math.floor(y-ch/2+ch*j/3*.999);k++;const q=yy*S.C+xx;if(S.v[q]){n++;if(S.z[q]<mn)mn=S.z[q];if(S.z[q]>mx)mx=S.z[q];}}if(n/k<need||mx-mn>(top?dz*1.6:dz))continue;const c=(n/k)+(l.x!==undefined?-Math.abs(x/S.C-l.x)*.6:0)+(top?-Math.abs(y/S.R-.5)*.8:0);if(!best||c>best.c)best={c,h,x:x/S.C,y:y/S.R,cw,ch,px:x,py:y};}if(best)break;}if(best)break;}
    if(!best)return l.t==='txt'?Object.assign({},l,{h:.16}):Object.assign({},l,{h:Math.min(l.h||.3,.22)});for(let y=Math.floor(best.py-best.ch/2);y<best.py+best.ch/2;y++)for(let x=Math.floor(best.px-best.cw/2-1);x<best.px+best.cw/2+1;x++)if(y>=0&&y<S.R&&x>=0&&x<S.C)S.v[y*S.C+x]=0;
    return Object.assign({},l,{x:best.x,y:top?best.y:1-best.y,h:best.h*(l.t==='txt'?1:.98)});},out=new Array(L.length);
  // имя длиннее — ему место первым, знаку — из того, что осталось
  L.forEach((l,i)=>{if(l.t==='txt')out[i]=one(l);});L.forEach((l,i)=>{if(l.t!=='txt')out[i]=one(l);});return out;}
let LIV88_MC=null;
// модель машины: отметить грани и приложить раскраску
function liv88Attach(M,S,layers,big){if(!M||!M.F||!layers||!layers.length)return M;const B=liv88Faces(M,S);if(!B)return M;const r=v=>Math.round(v*50)/50;['x','y0','y1','z0','z1'].forEach(k=>B[k]=r(B[k]));
  try{layers=liv88Place(M,B,layers);}catch(e){errQuiet(e);}M.liv88={L:layers,B,big:big?1:0,k:liv88Hash(layers)+'|'+[B.x,B.y0,B.y1,B.z0,B.z1,big?1:0].join(',')};return M;}
{const f0=r3dCarUniforms;r3dCarUniforms=function(P,c,st,m){f0.apply(this,arguments);liv88Bind(P,m&&m.liv88);};}
{const f0=stuCarU;stuCarU=function(gl,P,wc,pivot,o){f0.apply(this,arguments);liv88Bind(P,o&&o.liv88);};}
{const f0=plgCarU;plgCarU=function(P,c,m){const r=f0.apply(this,arguments);liv88Bind(P,m&&m.liv88);return r;};}
// облик машины с раскраской: md.liv88 = {c1, L, big}
{const f0=modelSpec;modelSpec=function(md){const S=f0.apply(this,arguments),Q=md&&md.liv88;if(Q&&S){if(Q.c1)S.color=Q.c1;if(Q.L&&Q.L.length){S.liv88=Q.L;S.liv88b=Q.big?1:0;}const k=liv88Hash([Q.c1||'',Q.L||[]]);S.liv84=Object.assign({c1:S.color,c2:'',txt:''},S.liv84||{},{k:'8'+k+(Q.big?'b':'')});S.key+='|8'+k;}return S;};}
{const f0=carModel;carModel=function(S){const M=f0.apply(this,arguments);if(S&&S.liv88&&M&&M.F&&!S._lg)try{liv88Attach(M,S,S.liv88,S.liv88b);}catch(e){errQuiet(e);}return M;};}
