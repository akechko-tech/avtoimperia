/* ================= 0.84: РАСКРАСКА КОМАНДЫ — цвет, полоса и надпись на борту 3D-машины ================= */
// Чужих логотипов нет: любое имя — обычным шрифтом. До 1968 года в Гран-при — национальный цвет и без надписей, как требовали правила.
function liv84(s,y){const T=tm84(s);if(!T)return null;const on=txtOn84(s,y),txt=on?(T.txt||(T.spon&&T.spon.big&&T.spon.y===s.y?T.spon.n:'')||T.n):'';const c=tmCol84(s,{y:y||s.y}),nat=c!==T.col;return {c1:c,c2:nat?'':T.col2,txt:String(txt).slice(0,18),k:[c,nat?'':T.col2,txt].join('~')};}
{const f0=tmMd84;tmMd84=function(rc,s){const o=f0.apply(this,arguments),L=liv84(s,rc.y);if(L)o.md=Object.assign({},o.md,{paint:L.c1,liv84:L});return o;};}
{const f0=raceField;raceField=function(){const L=f0.apply(this,arguments);if(Array.isArray(L))L.forEach(e=>{if(e&&e.tm84)e.spec=1;});return L;};}
{const f0=racerRaceMd;racerRaceMd=function(s,rc){const r=f0.apply(this,arguments),T=tm84(s);if(T&&RRS&&RRS.works===T.n){const L=liv84(s,rc.y);return Object.assign({},r,{paint:L.c1,liv84:L});}return r;};}
{const f0=modelSpec;modelSpec=function(md){const S=f0.apply(this,arguments);if(md&&md.liv84&&S){S.liv84=md.liv84;S.color=md.liv84.c1;if(md.liv84.c2)S.acc=md.liv84.c2;S.key+='|L'+md.liv84.k;}return S;};}
const TX84=new Map();
// строка → прямоугольники (в долях высоты букв)
function txtRuns84(t){if(TX84.has(t))return TX84.get(t);let R=null;try{const H=30,cv=document.createElement('canvas'),g=cv.getContext('2d');g.font='800 26px "Arial Narrow",Arial,sans-serif';const W=Math.ceil(g.measureText(t).width)+4;cv.width=W;cv.height=H;g.font='800 26px "Arial Narrow",Arial,sans-serif';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(t,2,H/2+1);const D=g.getImageData(0,0,W,H).data,q=[],st=2;
    for(let y=0;y<H;y+=st){let a=-1;for(let x=0;x<=W;x++){const on=x<W&&D[(y*W+x)*4+3]>110;if(on&&a<0)a=x;if(!on&&a>=0){if(x-a>1)q.push([a/H,y/H,x/H,(y+st)/H]);a=-1;}}}R={q,w:W/H};}catch(e){R=null;}if(TX84.size>30)TX84.clear();TX84.set(t,R);return R;}
function liveryAdd84(M,S){const L=S.liv84,pt=MATS.paint,up=[],sd=[];M.F.forEach(f=>{if(f.mat!==pt)return;const n=f.n;if(!n)return;for(let i=1;i<f.p.length-1;i++){const t=[f.p[0],f.p[i],f.p[i+1]];if(n[1]>.55)up.push(t);if(Math.abs(n[0])>.45)sd.push(t);}});
  const hit=(T,a,b,h,u,v,pickMax)=>{let best=null;for(const t of T){const A=t[0],B=t[1],C=t[2],d=(B[b]-C[b])*(A[a]-C[a])+(C[a]-B[a])*(A[b]-C[b]);if(Math.abs(d)<1e-9)continue;const l1=((B[b]-C[b])*(u-C[a])+(C[a]-B[a])*(v-C[b]))/d,l2=((C[b]-A[b])*(u-C[a])+(A[a]-C[a])*(v-C[b]))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const q=l1*A[h]+l2*B[h]+l3*C[h];if(best===null||(pickMax?q>best:q<best))best=q;}return best;};
  const z0=(M.len||[-2,2])[0],z1=(M.len||[-2,2])[1];
  // полоса вдоль машины
  if(L.c2&&up.length){const N=26,w=.1,P=[];for(let i=0;i<=N;i++){const z=z0+.08+(z1-z0-.16)*i/N,a=hit(up,0,2,1,-w,z,true),b=hit(up,0,2,1,w,z,true),c=hit(up,0,2,1,0,z,true);P.push(a!=null&&b!=null&&c!=null&&Math.abs(a-c)<.06&&Math.abs(b-c)<.06?[z,a,c,b]:null);}
    for(let i=0;i<N;i++){const p=P[i],q=P[i+1];if(!p||!q||Math.abs(p[2]-q[2])>.09)continue;const e=.007;[[-w,1,0,2],[0,2,w,3]].forEach(([x0,k0,x1,k1])=>mFace(M,[[x0,p[k0]+e,p[0]],[x1,p[k1]+e,p[0]],[x1,q[k1]+e,q[0]],[x0,q[k0]+e,q[0]]],L.c2,'paint',[0,p[2]-1,p[0]]));}}
  if(!L.txt||!sd.length)return M;const R=txtRuns84(L.txt);if(!R||!R.q.length)return M;
  // место для надписи — где борт ровный: пробуем высоты и положения
  let best=null;for(const h of [.2,.15,.11]){const len=R.w*h;if(len>(z1-z0)*.62)continue;for(let y=.28;y<=.86;y+=.045)for(let z=z0+.35+len/2;z<=z1-.35-len/2;z+=.12){let n=0,sum=0,mn=9,mx=-9;for(let i=0;i<=6;i++)for(const dy of [-h/2,0,h/2]){const x=hit(sd,1,2,0,y+dy,z-len/2+len*i/6,true);if(x!=null&&x>.12){n++;sum+=x;mn=Math.min(mn,x);mx=Math.max(mx,x);}}const v=n/21-(mx-mn)*1.6+h*1.5-Math.abs(z)*.03;if(n>=19&&(!best||v>best.v))best={v,h,len,y,z};}if(best)break;}
  if(!best)return M;const lum=c=>{const q=hex2rgb(c);return q[0]*.3+q[1]*.59+q[2]*.11;},a=lum(L.c1),col=L.c2&&Math.abs(lum(L.c2)-a)>70?L.c2:a>120?'#15171c':'#f4f1e8';
  for(const sg of [1,-1])R.q.forEach(q=>{const Y=v=>best.y+best.h*(.5-v),Z=u=>best.z-sg*(u*best.h-best.len/2),c=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]].map(([u,v])=>{const x=hit(sd,1,2,0,Y(v),Z(u),true);return x==null?null:[sg*(x+.008),Y(v),Z(u)];});if(c.every(Boolean))mFace(M,c,col,'paint',[0,best.y,best.z]);});return M;}
{const f0=carModel;carModel=function(S){const M=f0.apply(this,arguments);try{if(S&&S.liv84&&S.lod!=='lo'&&M&&M.F)liveryAdd84(M,S);}catch(e){errQuiet(e);}return M;};}
