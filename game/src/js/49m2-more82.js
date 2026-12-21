/* ================= 0.82 · 82.28: ОБОРУДОВАНИЕ ТРАССЫ — ПОДРОБНОСТИ =================
   Линию барьеров, гравий, поребрики, трибуны, посты и щиты собирает dressRuns82 (41z4-dress82.js, «живой заезд»). Здесь к ним по году
   добавляется остальное: помост стартёра или светофор, табло, подиум, башня дирекции, медпункт, вертолётная площадка, мост с рекламой,
   вышки телекамер, краны, знаки 300 — 200 — 100, ограда перед трибунами, сетка на стойках 1973–1983 годов. Предмет встаёт только на
   свободное место: за барьером, не на соседней ветке, не в боксах, не в воде; где барьера нет — он твёрдый. */
{const f0=dressRuns82;dressRuns82=function(T){const r=f0.apply(this,arguments);try{dressMore82(T);}catch(e){errQuiet(e);}return r;};}
function dressMore82(T){const D=T.dress82;if(!D||!D.L||!D.R||!D.runs)return;const n=T.n,W=T.W/2,y=T.rc.y,kd=D.kind,st=T.step,runs=D.runs,ix=i=>((i%n)+n)%n,rnd=mulberry32(hashStr('gear|'+T.rc.key));
  const items=D.items=D.items.filter(q=>q.k==='stand'||q.k==='post'&&!(T.pit&&q.off*T.pit.sd>0&&Math.max(T.pitX?T.pitX[q.i]:0,T.pitFlat?T.pitFlat[q.i]:0)>0));for(const q of items)if(q.k==='post'){q.d=1.2;q.l=2;}
  const nSt=items.filter(q=>q.k==='stand').length,full=Math.max(0.14,0.42*Math.min(1,55/Math.max(1,nSt)));   // на овале трибун больше сотни — зрителей в каждой меньше (предел сцены — 9 000 человек)
  const spans=(ok,same)=>{let s0=-1;for(let i=0;i<n;i++)if(!ok(i)||!ok(ix(i-1))||!same(ix(i-1),i)){s0=i;break;}const out=[];if(s0<0){if(ok(0))out.push([0,n-1]);return out;}   // весь круг одной полосой
    let a=-1;for(let q=0;q<=n;q++){const i=ix(s0+q),o=q<n&&ok(i);if(a>=0&&(!o||!same(ix(i-1),i))){if(q-1>a)out.push([ix(s0+a),ix(s0+q-1)]);a=-1;}if(o&&a<0)a=q;}return out;};
  const arr=(i0,i1,f)=>{const L=[],m=ix(i1-i0);for(let k=0;k<=m;k++)L.push(f(ix(i0+k)));return L;};
  // ---------- предметы ----------
  const SL=typeof branchLims==='function'?branchLims(T):null,Qof=sd=>sd>0?D.L:D.R,bar=(i,sd)=>{const q=Qof(sd);return q.o[i]>0?q.o[i]+(/^tyres/.test(q.b[i])?1.9:0.5):0;},pit=T.pit?T.pit.sd:1;
  const near=(i,x,z,r)=>{for(const l of T.lm||[])if(Math.hypot(x-l.x,z-l.z)<(l.r||0)+r)return true;return !!(T.real&&T.real.wm&&typeof realWet==='function'&&realWet(T,x,z)>0.15);};
  // свободно ли место: a — от края до середины предмета, d — полглубины, l — полдлины
  const free=(i,sd,a,d,l)=>{const m=Math.ceil(l/st);for(let k=-m;k<=m;k++){const j=ix(i+k);if(T.bridge&&T.bridge[j]||T.tunAt&&T.tunAt[j]||T.town&&T.town[j])return false;if(SL&&SL[j*2+(sd>0?0:1)]<Math.min(14,a+d))return false;const c=T.K[j]*sd;if(c>0&&a+d+W>0.8/c)return false;
      if(T.pit&&sd===T.pit.sd&&Math.max(T.pitX?T.pitX[j]:0,T.pitFlat?T.pitFlat[j]:0)>0)return false;if(a-d<bar(j,sd)+0.2)return false;for(const it of T.spr[j]||[])if(it.off!==undefined&&it.off*sd>0&&/^(stand|pits|billboard)$/.test(it.t)&&Math.abs(Math.abs(it.off)-W-a)<d+4)return false;}
    const p=T.pts[i],nn=T.N[i],x=p[0]+nn[0]*sd*(W+a),z=p[2]+nn[1]*sd*(W+a);if(near(i,x,z,Math.max(d,l)))return false;
    if(typeof nearTrack==='function'&&T.cgrid)for(const u of [-1,0,1]){const t=T.T[i],e=W+a+d;if(nearTrack(T,p[0]+nn[0]*sd*e+t[0]*u*l,p[2]+nn[1]*sd*e+t[1]*u*l,W+2,i))return false;}
    return !items.some(q=>{const s=ix(q.i-i);return Math.min(s,n-s)*st<l+(q.l||2)&&q.off*sd>0&&Math.abs(Math.abs(q.off)-W-a)<d+(q.d||2);});};
  // убрали предмет — убираем и его твёрдое тело (иначе удар о невидимое дерево)
  const solidOff=(i,sd,a0,a1,l,only)=>{if(!T.segCol)return;const m=Math.ceil(l/st)+1;for(let k=-m;k<=m;k++){const j=ix(i+k),p=T.pts[j],nn=T.N[j],tt=T.T[j];for(const o of T.segCol[j]||[]){if(o.x>9e6||o.median||o.kind==='stand'||o.kind==='pits'||o.g82||only&&!only.test(o.kind||''))continue;
        const al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1];if(Math.abs(al)>st*0.51)continue;const e=((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])*sd-W;if(e>a0&&e<a1){o.x=1e7;o.z=1e7;}}}};
  const clearAt=(i,sd,a,d,l)=>{const m=Math.ceil(l/st)+1;for(let k=-m;k<=m;k++){const j=ix(i+k),L=T.spr[j];if(!L||!L.length)continue;T.spr[j]=L.filter(it=>it.b82||it.off===undefined||it.wx!==undefined||it.off*sd<=0||it.k==='R'||/^(banner|stand|pits|sea|rlm)$/.test(it.t)||Math.abs(Math.abs(it.off)-W-a)>d+1.4);}solidOff(i,sd,a-d-1.4,a+d+1.4,l);};
  const put=(k,i,sd,gap,d,l,o)=>{i=ix(i);const a=(bar(i,sd)||(k==='post'?2.6:kd==='road'?3:5.5))+(gap&&gap.g!==undefined?gap.g:gap)+d;if(!free(i,sd,a,d,l))return false;clearAt(i,sd,a,d,l);items.push(Object.assign({k,i,off:sd*(W+a),d,l},o||{}));
    // перед предметом нет барьера — он твёрдый сам
    if(!bar(i,sd)&&typeof addCollider==='function'){const p=T.pts[i],nn=T.N[i],o2=sd*(W+a),tt=T.T[i],r=Math.min(d,1.6);for(const u of l>d*1.7?[-1,0,1]:[0]){const x=p[0]+nn[0]*o2+tt[0]*u*(l-r)*0.9,z=p[2]+nn[1]*o2+tt[1]*u*(l-r)*0.9;addCollider(T,x,z,r,k==='post'||k==='marker'?'post':'wall',i,{x,z,r,kind:k==='post'?'post':'wall',g82:1});}}
    return true;};
  const tryPut=(k,i,sd,...r)=>{for(const q of [0,3,-3,7,-7,12,-12,18,26,-20,36])if(put(k,i+q,sd,...r))return true;return false;};
  // трибуны своего года глубже прежних: деревья за ними, попавшие внутрь, убраны
  {const S=DR82_ST[dr82StandV(y)],dd=S.rows*S.st/2;for(let i=0;i<n;i++)for(const it of (T.spr[i]||[]).slice())if(it.t==='stand'&&it.off!==undefined&&it.wx===undefined)clearAt(i,it.off>0?1:-1,Math.abs(it.off)-W+Math.max(0,dd-3.2),dd+1.5,9);}
  // между трассой и боксами с пит-лейном — ни каменных стен, ни заборов деревенской дороги
  if(T.pit)for(let i=0;i<n;i++){const e=Math.max(T.pitX?T.pitX[i]:0,T.pitFlat?T.pitFlat[i]:0);if(!(e>0))continue;const L=T.spr[i];if(L)T.spr[i]=L.filter(it=>!(it.off!==undefined&&it.wx===undefined&&it.off*pit>0&&/^(wall|fence|fence_ru|hedge|vine|gstone|cart)$/.test(it.t)&&Math.abs(it.off)-W<e+2));solidOff(i,pit,-1,e+2,0,/^(wall|fence|fence_ru|hedge|vine|gstone|cart)$/);}
  // дорожное кольцо с боксами: против боксов — открытое место, а не аллея у самой кромки
  if(kd==='road'&&T.pit&&y>=1930)for(let k=-28;k<=34;k++){const i=ix((T.finishIdx||0)+k),L=T.spr[i];if(L)T.spr[i]=L.filter(it=>!(it.k==='s'&&it.off!==undefined&&it.wx===undefined&&it.off*pit<0&&/^(plane|oak|elm|poplar|cypress|olive|pine|fir|birch|palm|bush|hedge|fence|wall|pole)$/.test(it.t)&&Math.abs(it.off)-W<16));solidOff(i,-pit,-1,16,0,/^(tree|plane|oak|elm|poplar|cypress|olive|pine|fir|birch|palm|bush|hedge|fence|wall|pole)$/);}
  const side2=(k,i,...r)=>tryPut(k,i,-pit,...r)||tryPut(k,i,pit,...r);
  const F=T.finishIdx||0,auto=kd==='auto',oval=kd==='oval',opp=-pit,NS=auto?[0,3,5,8,10][D.era]||0:0,after=F+Math.ceil(NS/2)*5+4,before=F-Math.ceil(NS/2)*5-6;
  // старт: помост с флагом или светофор над дорогой
  if(kd!=='road'||y>=1972||T.pit){const i=ix(F+(y>=1972?7:2));if(!(T.bridge&&T.bridge[i]||T.tunAt&&T.tunAt[i]))items.push({k:'lights',i,off:y>=1972?0:opp*(W+Math.max(2.2,bar(i,opp)+0.9)),gap:Math.max(1.6,bar(i,1),bar(i,-1))+0.4,d:1,l:2});}
  if(auto||oval||kd==='road'&&T.pit&&y>=1946){
    if(y>=1930)side2('score',after,1.5,0.6,3);
    if(y>=1950)side2('podium',after+5,2,1.8,3.2);
    if(y>=1955)side2('tower',after+10,5,3.2,3.6);
    if(y>=1960)side2('med',before,3,2.4,5.5);
    if(y>=1980)side2('heli',before-8,{g:9},7,8);}
  if((auto||oval)&&y>=1952&&n>220){// мост с рекламой — на прямой, в трети круга
    for(let q=0;q<n*0.3;q+=4){const i=ix(F+Math.round(n*0.33)+q);if(Math.abs(T.K[i])<1/700&&!(T.bridge&&T.bridge[i])&&!(T.tunAt&&T.tunAt[i])&&!(T.town&&T.town[i])&&(!SL||SL[i*2]>=14&&SL[i*2+1]>=14)){items.push({k:'bridge',i,off:0,v:Math.floor(rnd()*4),d:1,l:2,gap:Math.max(1.6,bar(i,1),bar(i,-1))+0.5});break;}}}
  // повороты: по скорости
  const A=[];for(let i=0;i<n;i++)if(D.V&&D.V[i]<=D.V[ix(i-1)]&&D.V[i]<D.V[ix(i+1)]&&D.V[i]<62&&Math.abs(T.K[i])>1/400)A.push(i);A.sort((a,b)=>D.V[a]-D.V[b]);
  if(auto){let tv=0,cr=0;for(const i of A){const sd=T.K[i]>0?-1:1;if(y>=1960&&tv<(y<1972?3:y<1990?6:9)&&tryPut('tv',i-5,sd,2,1.3,1.4))tv++;if(y>=1985&&cr<(y<1990?2:4)&&tryPut('crane',i+6,sd,2.5,1.5,2.6))cr++;}
    // знаки 300, 200, 100 перед сильным торможением
    if(y>=1958)for(const i of A.slice(0,8)){let k=0;while(k<90&&D.V[ix(i-k-1)]>=D.V[ix(i-k)])k++;const dv=D.V[ix(i-k)]-D.V[i];if(dv<22)continue;const sd=T.K[i]>0?-1:1;for(const m of [100,200,300]){const j=ix(i-Math.round(m/st)-4),a=Math.max(1.1,Math.min(1.7,(Qof(sd).o[j]||9)-0.9));if(m/st>k+30||T.bridge&&T.bridge[j]||T.pit&&sd===T.pit.sd&&T.pitFlat&&T.pitFlat[j]>0)continue;items.push({k:'marker',i:j,off:sd*(W+a),txt:String(m),d:0.2,l:0.5});}}}
  // ограда для зрителей — перед трибунами автодрома (у овала сетка стоит на стене)
  if(auto){const f=y<1946?{k:'rope'}:y<1972?{k:'picket'}:{k:'fence',h:2.2};for(const sd of [1,-1]){const o=new Float32Array(n);for(let i=0;i<n;i++)for(const it of T.spr[i]||[])if(it.t==='stand'&&it.off!==undefined&&it.wx===undefined&&it.off*sd>0){const a=Math.abs(it.off)-W-3.9;for(let k=-3;k<=3;k++){const j=ix(i+k);if(a>bar(j,sd)+0.35&&(!o[j]||a<o[j]))o[j]=a;}}
      for(const [i0,i1] of spans(i=>o[i]>0,()=>true))runs.push(Object.assign({sd,i0,i1,off:arr(i0,i1,i=>W+o[i])},f));}}
  // овал до 1950-х — дощатая ограда; сетка-«кетч-фенсинг» перед шинами на гравии; в городе — сетка над отбойником, поребрик — краской у тротуара
  for(const r of runs.slice()){if(kd==='oval'&&r.k==='picket')r.k='planks';if(r.k==='tyres'&&kd==='auto'&&y>=1973&&y<1984&&(r.sd>0?D.L:D.R).gr[r.i0]>0)runs.push({k:'catch',sd:r.sd,i0:r.i0,i1:r.i1,off:r.off.map(o=>Math.max(W+1.2,o-0.7)),h:1.4});
    if(kd==='city'&&r.k==='rail'&&y>=1976&&!r.fence)r.fence=2;if(r.k==='curb'&&T.town&&(T.town[r.i0]||T.town[r.i1])){r.off=W-0.56;r.w=0.5;r.h=0.02;}}
  // трибуны своего года глубже прежних: передний ряд — там же, где был
  {const S=DR82_ST[dr82StandV(y)],dd=S.rows*S.st/2;for(const q of items)if(q.k==='stand'){q.off+=Math.sign(q.off)*Math.max(0,dd-3.2);q.d=dd;q.l=8;q.full=full;}}
}
