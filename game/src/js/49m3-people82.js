/* ================= 0.82 · живой заезд, 82.28 п. 6: ЛЮДИ У ТРАССЫ И ГОРОДСКАЯ ТРАССА =================
   Башню, подиум, медпункт, краны, знаки и вышки автодрома ставит 49m2-more82.js (сессия «3D»). Здесь — то, чего там нет:
     — зрители не только на трибунах: у поворотов — за канатом или штакетником (до 1971 года), позже — за сеткой подальше от барьера;
     — фотографы — за барьером у поворотов;
     — городская трасса: медпункт, краны (в Монако — у каждого узкого места) и вышки телекамер;
     — маршалы: с 1960 года — белые комбинезоны, с 1972-го — оранжевые. Одежда зрителей после 1960 года — года гонки (49-race3d.js, атлас людей).
   Числа — оценка по фотохронике, на приёмку автору. */
const EV82_R={stand:8.5,pits:8,billboard:4.5,crowd:1.5,photo:1,marsh:1.5},EV82_IR={stand:8.6,heli:7.5,med:5.2,podium:3.4,tower:3.6,crane:3,tv:1.8,score:3.6,post:2.4,board:4.2,marker:0.6,sc:2.8};
// свободно ли место (i, off) в радиусе r: другая ветка трассы, боксы, предмет, трибуна, дом, вода, мост
const EV82_SOFT=/^(plane|oak|elm|poplar|cypress|olive|pine|fir|birch|palm|bush|rock|hay|fence|fence_ru|wall|hedge|vine|pole|km|sign|gstone|lamp|cart|verst|well|stog|cactus|agave|ftree|tree)$/;   // деревья, заборы, столбы — под предметом их убирают
// точки трассы в клетках 64 м: у круга длиной 80 км перебор всех точек на каждое место шёл секундами
const EV82_HOUSE={test:t=>EV82_SOFT.test(t)||typeof HOUSE82!=='undefined'&&HOUSE82.test(t)&&!/church|minaret|campanile|torii/.test(t)};   // и дома деревни у старта дорожного круга: на их месте были трибуны и боксы
function ev82Near(T,x,z){let G=T.ev82g;if(!G){G=T.ev82g=new Map();T.pts.forEach((p,i)=>{const k=Math.floor(p[0]/64)*65536+Math.floor(p[2]/64);const c=G.get(k);if(c)c.push(i);else G.set(k,[i]);});}
  const a=Math.floor(x/64),b=Math.floor(z/64),R=[];for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const c=G.get((a+u)*65536+b+v);if(c)for(const i of c)R.push(i);}return R;}
function ev82Free(T,i,off,r,soft){const SF=soft===2?EV82_HOUSE:EV82_SOFT;const n=T.n,W=T.W,st=T.step,p=T.pts[i],nn=T.N[i],x=p[0]+nn[0]*off,z=p[2]+nn[1]*off,xz=(j,o)=>[T.pts[j][0]+T.N[j][0]*o,T.pts[j][2]+T.N[j][1]*o],sq=(a,m)=>(a[0]-x)**2+(a[1]-z)**2<m*m;
  if(T.tunAt&&T.tunAt[i]||T.bridge&&T.bridge[i])return false;const bar=T.bar[i];if(bar&&(bar.sea||bar.par))return false;
  for(const j of ev82Near(T,x,z)){const d=(T.pts[j][0]-x)**2+(T.pts[j][2]-z)**2,m=W/2+r+0.6;if(d<m*m)return false;
    const X=T.pit&&T.pit.sd?Math.max(T.pitX?T.pitX[j]:0,T.pitFlat?T.pitFlat[j]:0):0;if(X>0&&d<(W/2+X+r+12)**2){const nj=T.N[j],e=(x-T.pts[j][0])*nj[0]+(z-T.pts[j][2])*nj[1],al=(x-T.pts[j][0])*T.T[j][0]+(z-T.pts[j][2])*T.T[j][1];if(e*T.pit.sd>0&&Math.abs(al)<st+r&&Math.abs(e)<W/2+X+r+1)return false;}
    if(d>3600)continue;for(const it of T.spr[j]){if(soft&&SF.test(it.t))continue;const s=it.k==='s'&&!/82$/.test(it.t)&&SOLID[it.t],q=EV82_R[it.t]||(s?(s.box?Math.max(s.box[0],s.box[1]):s.r):0);if(!q)continue;const w=it.wx!==undefined?[it.wx,it.wz]:it.off!==undefined?xz(j,it.off):null;if(w&&sq(w,q+r))return false;}
    for(const o of (T.segCol&&T.segCol[j])||[])if(o.x<9e6&&o.kind!=='post'&&!(soft&&SF.test(o.kind||''))&&sq([o.x,o.z],r+(o.r||1)))return false;}
  for(const it of T.dress82.items||[])if(it.k!=='lights'&&it.k!=='bridge'&&sq(xz(it.i,it.off),(EV82_IR[it.k]||2)+r))return false;
  for(const R of T.dress82.runs||[]){if(R.k!=='boards'||R.sd!==Math.sign(off))continue;const L=((R.i1-R.i0)%n+n)%n,j=((i-R.i0)%n+n)%n;if(j<=L+r/st&&Math.abs((typeof R.off==='number'?R.off:R.off[Math.min(R.off.length-1,j)])-Math.abs(off))<r+0.5)return false;}
  if((T.lm||[]).some(q=>Math.hypot(x-q.x,z-q.z)<(q.r||0)+r))return false;return !(T.real&&T.real.wm&&realWet(T,x,z)>0.15);}
// убрать деревья, заборы и столбы вместе с их твёрдыми телами в радиусе r
function ev82Clear(T,i,off,r,soft){const SF=soft===2?EV82_HOUSE:EV82_SOFT;const p=T.pts[i],nn=T.N[i],x=p[0]+nn[0]*off,z=p[2]+nn[1]*off;for(const j of ev82Near(T,x,z)){const q=T.pts[j],m=T.N[j];
    T.spr[j]=T.spr[j].filter(it=>{if(it.b82||!SF.test(it.t))return true;const X=it.wx!==undefined?it.wx:q[0]+m[0]*it.off,Z=it.wz!==undefined?it.wz:q[2]+m[1]*it.off;return (X-x)**2+(Z-z)**2>(r+1)**2;});
    for(const o of (T.segCol&&T.segCol[j])||[])if(o.x<9e6&&!o.median&&SF.test(o.kind||'')&&(o.x-x)**2+(o.z-z)**2<(r+1)**2){o.x=1e7;o.z=1e7;}}}
// у старта — трибуны при любой эпохе: где места напротив боксов нет (рядом другая ветка), дальше за ней; у дорожного круга одним проездом — вдоль старта
function ev82Start(T,kd,er){if(kd==='oval'||!T._add||T.rc.y<1906)return;const n=T.n,ix=j=>((j%n)+n)%n,f=T.closed?T.finishIdx:T.startIdx+6,ps=T.pit?T.pit.sd:1,W=T.W;let have=0;for(let k=-22;k<=26;k++)for(const it of T.spr[ix(f+k)])if(it.t==='stand')have++;
  const need=kd==='city'?2:[3,4,5,8,9][er]-(T.closed?0:1);let c=have;
  for(const sd of T.pit?[-ps]:[1,-1])for(let q=0;q<9&&c<need;q++){const j=ix(f+(q%2?1:-1)*((q+1)>>1)*5);if(!T.closed&&(f+(q%2?1:-1)*((q+1)>>1)*5<2))continue;if(T.town&&T.town[j]&&kd!=='road')continue;
      for(let a=ev82O(T,j,sd)+5.2;a<W/2+32;a+=4)if(ev82Free(T,j,sd*a,8.4,kd==='road'?2:1)){ev82Clear(T,j,sd*a,kd==='road'?12:9.5,kd==='road'?2:1);if(T._add(j,'stand',sd*a,0,'s',0)){const L=T.spr[j];L[L.length-1].b82=1;c++;break;}}}}
{const f0=dressAdd82;dressAdd82=function(T,kd,er){const r=f0.apply(this,arguments);try{ev82Pits(T);ev82Start(T,kd,er);}catch(e){errQuiet(e);}return r;};}
// на площадке боксов — ни деревьев, ни заборов
function ev82Pits(T){if(!T.pit)return;const sd=T.pit.sd,n=T.n,W=T.W;for(let i=0;i<n;i++){const X=Math.max(T.pitX?T.pitX[i]:0,T.pitFlat?T.pitFlat[i]:0);if(!(X>0))continue;const lim=W/2+X+9;T.spr[i]=T.spr[i].filter(it=>it.b82||it.off===undefined||it.wx!==undefined||it.off*sd<0||Math.abs(it.off)>lim||!EV82_SOFT.test(it.t));
    const p=T.pts[i],nn=T.N[i],tt=T.T[i];for(const o of (T.segCol&&T.segCol[i])||[])if(o.x<9e6&&!o.median&&EV82_SOFT.test(o.kind||'')){const al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1],e=((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])*sd;if(Math.abs(al)<T.step*0.51&&e>0&&e<lim){o.x=1e7;o.z=1e7;}}}}
// медленные повороты: вершина, сторона снаружи; не ближе 160 м друг к другу
function ev82Turns(T){const V=T.dress82.V,n=T.n,ix=j=>((j%n)+n)%n,A=[],R=[];for(let i=0;i<n;i++)if(V[i]<=V[ix(i-1)]&&V[i]<V[ix(i+1)]&&V[i]<62&&Math.abs(T.K[i])>1/500)A.push({i,v:V[i],sd:T.K[i]>0?-1:1});A.sort((a,b)=>a.v-b.v);
  for(const a of A)if(!R.some(b=>Math.min(ix(a.i-b.i),ix(b.i-a.i))*T.step<160))R.push(a);return R;}
const ev82O=(T,i,sd)=>{const Q=sd>0?T.dress82.L:T.dress82.R;return T.W/2+Math.max(Q.o[i]+(/^tyres/.test(Q.b[i])?1.9:0),1.2);};
function dressPeople82(T){const D=T.dress82,kd=D&&D.kind,er=D&&D.era;if(!D||!D.items||!T._add||kd==='oval')return;const n=T.n,y=T.rc.y,st=T.step,ix=j=>((j%n)+n)%n,A=ev82Turns(T),rnd=mulberry32(hashStr('ev|'+T.rc.key));
  const put=(i,t,off,v)=>{const q=T._add(ix(i),t,off,v,'p',0);if(q){const L=T.spr[ix(i)];L[L.length-1].b82=1;}return q;};
  // городская трасса: краны, медпункт, вышки (на автодроме они уже стоят)
  if(kd==='city'&&y>=1955){const P=(k,i,sd,a,o)=>{for(const s of [0,3,-3,6,-6,10,-10])for(const g of a){const j=ix(i+s),off=sd*(ev82O(T,j,sd)+g);if(ev82Free(T,j,off,EV82_IR[k])){D.items.push(Object.assign({k,i:j,off,d:EV82_IR[k]*0.6,l:EV82_IR[k]},o||{}));return true;}}return false;};
    let c=0,t=0;for(const a of A){if(y>=1978&&c<4&&P('crane',a.i+4,a.sd,[2.8,4.5]))c++;else if(y>=1965&&t<3&&P('tv',a.i-3,a.sd,[2.4,4]))t++;}
    if(y>=1967)for(const sd of [1,-1])if(P('med',T.finishIdx-20,sd,[4.5,7,10]))break;}
  // дорожный круг без боксов: у старта — помост стартёра или светофор, табло, медпункт
  if(!T.pit&&y>=1906){const f=T.startIdx||0;if(!D.items.some(q=>q.k==='lights'))D.items.push({k:'lights',i:ix(f+3),off:y>=1972?0:T.W/2+2.4,d:1,l:2});for(const [k,y0,at] of [['score',1930,-4],['tower',1955,16],['med',1960,24]])if(y>=y0)done:for(const sd of [-1,1])for(const s of [0,4,-4,9,14])for(const a of [3.5,7,11]){const j=ix(Math.max(1,f+at+s)),off=sd*(ev82O(T,j,sd)+a+(EV82_IR[k]-2));if(ev82Free(T,j,off,EV82_IR[k],1)){ev82Clear(T,j,off,EV82_IR[k]);D.items.push({k,i:j,off,d:EV82_IR[k]*0.7,l:EV82_IR[k]});break done;}}}
  // зрители: до 1971 года — у самой обочины, позже — за сеткой
  const back=kd==='city'?(er<3?0.8:1.4):er<2?1.2:er===2?2.6:3.4,half=Math.round((kd==='city'?20:34)/st),N=kd==='city'?9:kd==='road'?6:8;let c=0;
  for(const a of A){if(c>=N)break;const at=ix(a.i+3);let bad=0,m=0;for(let k=-half;k<=half;k+=2){const j=ix(at+k);m++;if(!ev82Free(T,j,a.sd*(ev82O(T,j,a.sd)+back+1.4),1))bad++;}if(bad>m*(kd==='city'?0.7:0.4))continue;c++;
    const off=[];for(let k=-half;k<=half;k++)off.push(ev82O(T,ix(at+k),a.sd)+back);D.runs.push({k:er<2?(er&&c%2?'rope':er?'picket':'rope'):er===2?'picket':'fence',h:er>=4?2.6:2,sd:a.sd,i0:ix(at-half),i1:ix(at+half),off});
    for(let k=-half+1;k<half;k++){const j=ix(at+k),o=ev82O(T,j,a.sd)+back+0.9;if(rnd()<0.85&&ev82Free(T,j,a.sd*(o+0.6),0.4))put(j,'crowd',a.sd*(o+rnd()*1.6),Math.floor(rnd()*4));}}
  c=0;for(const a of A){if(c>=5)break;const j=ix(a.i-2);if(ev82Free(T,j,a.sd*(ev82O(T,j,a.sd)+1),0.5)){put(j,'photo',a.sd*(ev82O(T,j,a.sd)+0.9),0);c++;}}}
/* машина безопасности, пейс-кар и медицинская машина — у выезда из боксов (облик — 49m4-safety82.js, «3D»).
   Годы: пейс-кар на овалах — с 1911 года (Индианаполис), на кольцах США — с 1960-х; машина безопасности Гран-при — постоянно с 1993-го (до того — изредка, не ставим),
   в гонках на выносливость — с 1981-го; медицинская машина за пелотоном — с 1978-го. Без боксов — нет. */
function dressCars82(T){const D=T.dress82,rc=T.rc,y=rc.y;if(!D||!D.items||!T.pit)return;const n=T.n,st=T.step,ix=j=>((j%n)+n)%n,ps=T.pit.sd,us=(T.cfg&&T.cfg.host)==='us'||rc.c==='us',oval=D.kind==='oval',V=[];
  if(oval?y>=1911:us&&y>=1960)V.push('pace');else if(y>=(rc.t==='endurance'?1981:1993))V.push('sc');if(y>=1978&&!oval)V.push('med');if(!V.length)return;
  let e=T.finishIdx,g=0;for(let k=1;k<n/3&&g<6;k++){const j=ix(T.finishIdx+k);if(Math.max(T.pitX?T.pitX[j]:0,T.pitFlat?T.pitFlat[j]:0)>0){e=j;g=0;}else g++;}
  let from=2;for(const v of V)for(let k=from,ok=0;k<40&&!ok;k++)for(const sd of [ps,-ps])for(const a of [1.9,3.2,5]){if(ok)continue;const j=ix(e+k),off=sd*(ev82O(T,j,sd)+a);if(!ev82Free(T,j,off,2.3,1))continue;ev82Clear(T,j,off,2.6);D.items.push({k:'sc',i:j,off,v,d:1.1,l:2.5});from=k+Math.ceil(6/st);ok=1;
      if(!(sd>0?D.L:D.R).o[j]&&typeof addCollider==='function'){const p=T.pts[j],m=T.N[j],t=T.T[j];for(const u of [-1.2,1.2]){const x=p[0]+m[0]*off+t[0]*u,z=p[2]+m[1]*off+t[1]*u;addCollider(T,x,z,1,'wall',j,{x,z,r:1,kind:'wall',g82:1});}}/* барьера перед ней нет — твёрдая сама */}}
{const f0=dressRuns82;dressRuns82=function(T){const D=f0.apply(this,arguments);try{dressCars82(T);dressPeople82(T);}catch(e){errQuiet(e);}return D;};}
// маршалы своего года
{const f0=personLook51;personLook51=function(rnd,y,kind,c){const o=f0.apply(this,arguments);if(kind==='marsh'&&o&&y>=1960){const ora=y>=1972;o.coat=ora?'#d9641e':'#ece8dc';o.trousers=ora&&y<1985?'#ece8dc':o.coat;o.hat=y>=1980?'bball':ora?'':'cap';o.hatc=ora?'#d9641e':'#ece8dc';o.armband=ora?'#f0c330':'#b8322a';}return o;};}
