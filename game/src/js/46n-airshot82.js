/* ================= 0.82 · авиация (82.20, попутно): СНИМОК САМОЛЁТА — С ТОЙ ЖЕ МОДЕЛИ, ЧТО В ПОЛЁТЕ =================
   ТЗ: «Картинка в газете (силуэт с неубирающимся шасси, без крыла сбоку) не похожа на модель в полёте (низкоплан) — брать вид той же модели».
   Рисунок 0.37 (airArtSVG) сделан для аэропланов 1910–1920-х: у машин с середины тридцатых он показывал не то. Теперь у схем 1930-х и позже —
   снимок трёхмерной модели (air3dMesh) в три четверти спереди: геометрия берётся до видеокарты (перехват g3Mesh), рисуется своим z-буфером —
   работает и без WebGL, и пока идёт гонка. Нет холста (проверки в node) — прежний рисунок. */
const AIRSHOT82={on:null,cache:new Map(),fr:{fl:1,fa:1,ff:1,fh:1,fj:1,fsw:1,fjl:1,fhe:1,fwb:1,fsst:1,f4g:1}};
{const f0=g3Mesh;g3Mesh=function(mb){if(AIRSHOT82.on)return mb&&mb.n?{mb82:mb}:null;return f0.apply(this,arguments);};}
function airShotGeo82(md,y,c){const key=air3dKey(md,y,c),prev=AIR3D_CACHE.get(key);AIR3D_CACHE.delete(key);AIRSHOT82.on=1;let M=null;try{M=air3dMesh(md,y,c);}finally{AIRSHOT82.on=null;AIR3D_CACHE.delete(key);if(prev)AIR3D_CACHE.set(key,prev);}
  const L=[],put=(m,f)=>{if(m&&m.mb82)L.push([m.mb82,f]);};put(M.op,null);put(M.pil,null);
  if(M.elev)put(M.elev,p=>[p[0]+M.elevH[0],p[1]+M.elevH[1],p[2]+M.elevH[2]]);if(M.rud&&M.rudH)put(M.rud,p=>[p[0]+M.rudH[0],p[1]+M.rudH[1],p[2]+M.rudH[2]]);
  if(M.ail)for(const s of [1,-1])put(M.ail,p=>{const x=p[0];return [s*x,p[1]+M.ailH[1]+0,p[2]+M.ailH[2]];});
  if(md.f!=='fhe')(M.wheels||[]).forEach(w=>put(M.whl,p=>[p[0]*w.s+w.x,p[1]*w.s+w.y,p[2]*w.s+w.z]));
  (M.props||[]).forEach((q,i)=>{if(q.x===undefined)return;const a=0.5+i*0.7,ca=Math.cos(a),sa=Math.sin(a);put(M.pr,p=>[p[0]*ca-p[1]*sa+q.x,p[0]*sa+p[1]*ca+q.y,p[2]+q.z]);});
  const g=M.gear,th=g.gp||0;return {L,th,ground:Math.max(g.gearY*Math.cos(th)-g.wheelZ*Math.sin(th),0.3)};}
function airShotCv82(md,y,c,o){o=o||{};if(typeof document==='undefined'||typeof mkCanvas!=='function')return null;const S=airShotGeo82(md,y,c),W=(o.w||640)*2,yaw=o.yaw===undefined?0.72:o.yaw,pit=o.pit===undefined?0.17:o.pit/* 0.89: щит достижения — камера ниже, в полёте без тени */,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),ct=Math.cos(S.th),st=Math.sin(S.th);
  // оси камеры: x — вправо, y — вверх, d — к зрителю; самолёт стоит на своих колёсах (у хвостового колеса — нос вверх)
  const pose=p=>[p[0],p[1]*ct+p[2]*st+S.ground,p[2]*ct-p[1]*st],cam=p=>[p[0]*cy-p[2]*sy,p[1]*cp-(p[0]*sy+p[2]*cy)*sp,(p[0]*sy+p[2]*cy)*cp+p[1]*sp];
  const sun=v3n([-0.35,0.9,0.42]),V=[],T=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const [mb,f] of S.L){const b=V.length;for(let i=0;i<mb.n;i++){const k=i*mb.st,fo=k>>2;let p=[mb.f[fo],mb.f[fo+1],mb.f[fo+2]];if(f)p=f(p);const w=pose(p),q=cam(w),sh=cam([w[0]-sun[0]/sun[1]*w[1],0,w[2]-sun[2]/sun[1]*w[1]]);
      for(const z of o.noShadow?[q]:[q,sh]){if(z[0]<x0)x0=z[0];if(z[0]>x1)x1=z[0];if(z[1]<y0)y0=z[1];if(z[1]>y1)y1=z[1];}V.push({w,q,sh,c:[mb.u[k+16],mb.u[k+17],mb.u[k+18]],m:mb.u[k+19]});}
    for(let i=0;i<mb.ix.length;i+=3)T.push(b+mb.ix[i],b+mb.ix[i+1],b+mb.ix[i+2]);}
  const pad=(x1-x0)*0.03,k=W/(x1-x0+2*pad),H=Math.min(Math.round((y1-y0+2*pad)*k),W),px=new Uint8ClampedArray(W*H*4),zb=new Float32Array(W*H).fill(-1e9),X=v=>(v-x0+pad)*k,Y=v=>H-(v-y0+pad)*k,view=v3n([sy*cp,sp,cy*cp]),hv=v3n([sun[0]+view[0],sun[1]+view[1],sun[2]+view[2]]);
  const fill=(a,b,c2,fn)=>{const ax=X(a[0]),ay=Y(a[1]),bx=X(b[0]),by=Y(b[1]),qx=X(c2[0]),qy=Y(c2[1]),D=(bx-ax)*(qy-ay)-(qx-ax)*(by-ay);if(Math.abs(D)<1e-6)return;const lx=Math.max(0,Math.floor(Math.min(ax,bx,qx))),hx=Math.min(W-1,Math.ceil(Math.max(ax,bx,qx))),ly=Math.max(0,Math.floor(Math.min(ay,by,qy))),hy=Math.min(H-1,Math.ceil(Math.max(ay,by,qy)));
    for(let yy=ly;yy<=hy;yy++)for(let xx=lx;xx<=hx;xx++){const u=((xx+0.5-ax)*(qy-ay)-(qx-ax)*(yy+0.5-ay))/D,v=((bx-ax)*(yy+0.5-ay)-(xx+0.5-ax)*(by-ay))/D;if(u<-0.001||v<-0.001||u+v>1.001)continue;fn(yy*W+xx,a[2]+(b[2]-a[2])*u+(c2[2]-a[2])*v);}};
  // тень на бетоне
  if(!o.noShadow)for(let i=0;i<T.length;i+=3)fill(V[T[i]].sh,V[T[i+1]].sh,V[T[i+2]].sh,n=>{const o4=n*4;px[o4]=24;px[o4+1]=26;px[o4+2]=30;px[o4+3]=92;});
  for(let i=0;i<T.length;i+=3){const A=V[T[i]],B=V[T[i+1]],C=V[T[i+2]];let n=v3n(v3x([B.w[0]-A.w[0],B.w[1]-A.w[1],B.w[2]-A.w[2]],[C.w[0]-A.w[0],C.w[1]-A.w[1],C.w[2]-A.w[2]]));if(!isFinite(n[0]))continue;if(d3(n,view)<0)n=[-n[0],-n[1],-n[2]];
    const m=A.m,gl=m===MID.glass,mt=m===MID.metal,df=Math.max(0,d3(n,sun)),sk=0.5+0.5*n[1],spc=Math.pow(Math.max(0,d3(n,hv)),gl?40:mt?14:22)*(gl?0.9:mt?0.3:m===MID.wood||m===MID.tyre?0.03:0.12),lit=0.42*sk+0.2+0.6*df;const col=A.c.map((v,j)=>Math.min(255,(gl?v*0.6+[40,60,78][j]:v)*lit+255*spc));
    fill(A.q,B.q,C.q,(q,z)=>{if(z<=zb[q])return;zb[q]=z;const o4=q*4;px[o4]=col[0];px[o4+1]=col[1];px[o4+2]=col[2];px[o4+3]=255;});}
  const big=mkCanvas(W,H),g=big.getContext('2d');g.putImageData(new ImageData(px,W,H),0,0);const cv=mkCanvas(W/2,Math.round(H/2)),c2=cv.getContext('2d');c2.imageSmoothingEnabled=true;c2.imageSmoothingQuality='high';c2.drawImage(big,0,0,cv.width,cv.height);return cv;}
function airShot82(md,y,c,o){const key=air3dKey(md,y,c)+'|'+(o&&o.w||640);if(AIRSHOT82.cache.has(key))return AIRSHOT82.cache.get(key);let u=null;try{const cv=airShotCv82(md,y,c,o);u=cv?cv.toDataURL('image/webp',0.9):null;if(u&&!/^data:image\/(webp|png)/.test(u))u=null;}catch(e){errQuiet(e);u=null;}
  if(AIRSHOT82.cache.size>24)AIRSHOT82.cache.delete(AIRSHOT82.cache.keys().next().value);AIRSHOT82.cache.set(key,u);return u;}
/* карточка показывается сразу, снимок дорисовывается следом (как портреты машин, 49b-studio.js): на телефоне это до полусекунды */
AIRSHOT82.q=[];
function airShotPump82(){AIRSHOT82.t=0;const q=AIRSHOT82.q.shift();const L=q?document.querySelectorAll('img[data-as82="'+q.id+'"]'):[];if(L.length){/* карточку уже закрыли — не считаем */const u=airShot82(q.md,q.y,q.c);L.forEach(im=>{if(u)im.src=u;else im.outerHTML=q.svg();});}if(AIRSHOT82.q.length)AIRSHOT82.t=setTimeout(airShotPump82,16);}
{const f0=airArtSVG;airArtSVG=function(md,o){const old=()=>f0.apply(this,arguments);try{if(md&&AIRSHOT82.fr[md.f]&&typeof ImageData!=='undefined'){const y=(o&&o.y)||(G?tNow(G):1960),c=(o&&o.c)||'',key=air3dKey(md,y,c)+'|640',hit=AIRSHOT82.cache.get(key),nm=esc(md.name||'');
  if(hit===null)return old();if(hit)return `<img class="airart airshot82" src="${hit}" alt="${nm}">`;const id=hashStr(key).toString(36);if(!AIRSHOT82.q.some(q=>q.id===id))AIRSHOT82.q.push({id,md:{...md},y,c,svg:old});
  if(!AIRSHOT82.t)AIRSHOT82.t=setTimeout(airShotPump82,20);return `<img class="airart airshot82" data-as82="${id}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='300'/%3E" alt="${nm}">`;}}catch(e){errQuiet(e);}return old();};}
