/* ================= 0.82 · живой заезд, 82.28 п. 6: ЛЮДИ У ТРАССЫ И ГОРОДСКАЯ ТРАССА =================
   Башню, подиум, медпункт, краны, знаки и вышки автодрома ставит 49m2-more82.js (сессия «3D»). Здесь — то, чего там нет:
     — зрители не только на трибунах: у поворотов — за канатом или штакетником (до 1971 года), позже — за сеткой подальше от барьера;
     — фотографы — за барьером у поворотов;
     — городская трасса: медпункт, краны (в Монако — у каждого узкого места) и вышки телекамер;
     — маршалы: с 1960 года — белые комбинезоны, с 1972-го — оранжевые. Одежда зрителей после 1960 года — года гонки (49-race3d.js, атлас людей).
   Числа — оценка по фотохронике, на приёмку автору. */
const EV82_R={stand:8.5,pits:8,billboard:4.5,crowd:1.5,photo:1,marsh:1.5},EV82_IR={stand:8.6,heli:7.5,med:5.2,podium:3.4,tower:3.6,crane:3,tv:1.8,score:3.6,post:2.4,board:4.2,marker:0.6,sc:2.8};
// свободно ли место (i, off) в радиусе r: другая ветка трассы, боксы, предмет, трибуна, дом, вода, мост
function ev82Free(T,i,off,r){const n=T.n,W=T.W,st=T.step,p=T.pts[i],nn=T.N[i],x=p[0]+nn[0]*off,z=p[2]+nn[1]*off,xz=(j,o)=>[T.pts[j][0]+T.N[j][0]*o,T.pts[j][2]+T.N[j][1]*o],sq=(a,m)=>(a[0]-x)**2+(a[1]-z)**2<m*m;
  if(T.tunAt&&T.tunAt[i]||T.bridge&&T.bridge[i])return false;const bar=T.bar[i];if(bar&&(bar.sea||bar.par))return false;
  for(let j=0;j<n;j++){const d=(T.pts[j][0]-x)**2+(T.pts[j][2]-z)**2,m=W/2+r+0.6;if(d<m*m)return false;
    const X=T.pit&&T.pit.sd?Math.max(T.pitX?T.pitX[j]:0,T.pitFlat?T.pitFlat[j]:0):0;if(X>0&&d<(W/2+X+r+12)**2){const nj=T.N[j],e=(x-T.pts[j][0])*nj[0]+(z-T.pts[j][2])*nj[1],al=(x-T.pts[j][0])*T.T[j][0]+(z-T.pts[j][2])*T.T[j][1];if(e*T.pit.sd>0&&Math.abs(al)<st+r&&Math.abs(e)<W/2+X+r+1)return false;}
    if(d>3600)continue;for(const it of T.spr[j]){const s=it.k==='s'&&!/82$/.test(it.t)&&SOLID[it.t],q=EV82_R[it.t]||(s?(s.box?Math.max(s.box[0],s.box[1]):s.r):0);if(!q)continue;const w=it.wx!==undefined?[it.wx,it.wz]:it.off!==undefined?xz(j,it.off):null;if(w&&sq(w,q+r))return false;}
    for(const o of (T.segCol&&T.segCol[j])||[])if(o.x<9e6&&o.kind!=='post'&&sq([o.x,o.z],r+(o.r||1)))return false;}
  for(const it of T.dress82.items||[])if(it.k!=='lights'&&it.k!=='bridge'&&sq(xz(it.i,it.off),(EV82_IR[it.k]||2)+r))return false;
  for(const R of T.dress82.runs||[]){if(R.k!=='boards'||R.sd!==Math.sign(off))continue;const L=((R.i1-R.i0)%n+n)%n,j=((i-R.i0)%n+n)%n;if(j<=L+r/st&&Math.abs((typeof R.off==='number'?R.off:R.off[Math.min(R.off.length-1,j)])-Math.abs(off))<r+0.5)return false;}
  if((T.lm||[]).some(q=>Math.hypot(x-q.x,z-q.z)<(q.r||0)+r))return false;return !(T.real&&T.real.wm&&realWet(T,x,z)>0.15);}
// медленные повороты: вершина, сторона снаружи; не ближе 160 м друг к другу
function ev82Turns(T){const V=T.dress82.V,n=T.n,ix=j=>((j%n)+n)%n,A=[],R=[];for(let i=0;i<n;i++)if(V[i]<=V[ix(i-1)]&&V[i]<V[ix(i+1)]&&V[i]<62&&Math.abs(T.K[i])>1/500)A.push({i,v:V[i],sd:T.K[i]>0?-1:1});A.sort((a,b)=>a.v-b.v);
  for(const a of A)if(!R.some(b=>Math.min(ix(a.i-b.i),ix(b.i-a.i))*T.step<160))R.push(a);return R;}
const ev82O=(T,i,sd)=>{const Q=sd>0?T.dress82.L:T.dress82.R;return T.W/2+Math.max(Q.o[i]+(/^tyres/.test(Q.b[i])?1.9:0),1.2);};
function dressPeople82(T){const D=T.dress82,kd=D&&D.kind,er=D&&D.era;if(!D||!D.items||!T._add||kd==='oval'||er<1)return;const n=T.n,y=T.rc.y,st=T.step,ix=j=>((j%n)+n)%n,A=ev82Turns(T),rnd=mulberry32(hashStr('ev|'+T.rc.key));
  const put=(i,t,off,v)=>{const q=T._add(ix(i),t,off,v,'p',0);if(q){const L=T.spr[ix(i)];L[L.length-1].b82=1;}return q;};
  // городская трасса: краны, медпункт, вышки (на автодроме они уже стоят)
  if(kd==='city'&&y>=1955){const P=(k,i,sd,a,o)=>{for(const s of [0,3,-3,6,-6,10,-10])for(const g of a){const j=ix(i+s),off=sd*(ev82O(T,j,sd)+g);if(ev82Free(T,j,off,EV82_IR[k])){D.items.push(Object.assign({k,i:j,off,d:EV82_IR[k]*0.6,l:EV82_IR[k]},o||{}));return true;}}return false;};
    let c=0,t=0;for(const a of A){if(y>=1978&&c<4&&P('crane',a.i+4,a.sd,[2.8,4.5]))c++;else if(y>=1965&&t<3&&P('tv',a.i-3,a.sd,[2.4,4]))t++;}
    if(y>=1967)for(const sd of [1,-1])if(P('med',T.finishIdx-20,sd,[4.5,7,10]))break;}
  // зрители: до 1971 года — у самой обочины, позже — за сеткой
  const back=er===1?1.2:er===2?2.6:3.4,half=Math.round((kd==='city'?16:34)/st),N=kd==='city'?6:kd==='road'?6:8;let c=0;
  for(const a of A){if(c>=N)break;const at=ix(a.i+3);let bad=0,m=0;for(let k=-half;k<=half;k+=2){const j=ix(at+k);m++;if(!ev82Free(T,j,a.sd*(ev82O(T,j,a.sd)+back+1.4),1))bad++;}if(bad>m*0.4)continue;c++;
    const off=[];for(let k=-half;k<=half;k++)off.push(ev82O(T,ix(at+k),a.sd)+back);D.runs.push({k:er===1?(c%2?'rope':'picket'):er===2?'picket':'fence',h:er>=4?2.6:2,sd:a.sd,i0:ix(at-half),i1:ix(at+half),off});
    for(let k=-half+1;k<half;k++){const j=ix(at+k),o=ev82O(T,j,a.sd)+back+0.9;if(rnd()<0.85&&ev82Free(T,j,a.sd*(o+0.6),0.4))put(j,'crowd',a.sd*(o+rnd()*1.6),Math.floor(rnd()*4));}}
  c=0;for(const a of A){if(c>=5)break;const j=ix(a.i-2);if(ev82Free(T,j,a.sd*(ev82O(T,j,a.sd)+1),0.5)){put(j,'photo',a.sd*(ev82O(T,j,a.sd)+0.9),0);c++;}}}
{const f0=dressRuns82;dressRuns82=function(T){const D=f0.apply(this,arguments);try{dressPeople82(T);}catch(e){errQuiet(e);}return D;};}
// маршалы своего года
{const f0=personLook51;personLook51=function(rnd,y,kind,c){const o=f0.apply(this,arguments);if(kind==='marsh'&&o&&y>=1960){const ora=y>=1972;o.coat=ora?'#d9641e':'#ece8dc';o.trousers=ora&&y<1985?'#ece8dc':o.coat;o.hat=y>=1980?'bball':ora?'':'cap';o.hatc=ora?'#d9641e':'#ece8dc';o.armband=ora?'#f0c330':'#b8322a';}return o;};}
