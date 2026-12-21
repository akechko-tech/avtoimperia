// 0.82 · 3D (82.28): оборудование трассы — облик по году. Геометрия цела, лежит на своей стороне и своём месте, не выходит на полотно, по силам телефону
//   node game/test/dress82look.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};ERRLOG.mute=1;
  // ровная земля и пустые списки вместо видеокарты
  groundAt=()=>0;roadY=()=>0;const signs=[];r3dLabel=()=>({u0:0,v0:0,u1:1,v1:1});r3dSignQuad=(s,a,b,c,n)=>signs.push([a,b,c,n]);let peo=[];r3dAddPeople=L=>{peo.push(...L);};TX.L={gravel:0,concrete:1,thatch:2,fabric:3,sand:4,asphalt:5};errQuiet=e=>{bad++;console.log('ОШИБКА',e&&e.stack||e);};
  const rc=RACES.find(r=>r.key==='itgp-1957'),T=buildTrack(rc,60);R3.T=T;R3.atlas={crowd:[{anim:0}],marsh:[{anim:1}]};
  const W=T.W/2,chunk=(a,b)=>{const S=[];for(let i=a;i<=b;i++)S.push({i:((i%T.n)+T.n)%T.n});const m=new MB();dr82Chunk(S,m);return m;};
  const lat=(x,z)=>{let bd=1e18,o=0;for(let i=0;i<T.n;i++){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;o=(x-p[0])*T.N[i][0]+(z-p[2])*T.N[i][1];}}return o;};
  const st=m=>m.st>>2,V=m=>{const r=[],s=st(m);for(let k=0;k<m.n;k++)r.push([m.f[k*s],m.f[k*s+1],m.f[k*s+2]]);return r;};
  // каждая полоса в каждой эпохе
  const at=60;for(const y of [1925,1938,1955,1966,1978,1984,1994])for(const k of [...Object.keys(DR82_RUN),...Object.keys(DR82_GND)])for(const sd of [1,-1]){
    signs.length=0;T.dress82={y,runs:[{k,sd,i0:at,i1:at+6,off:W+3,off2:W+9,fence:k==='wall'?2:0,ads:1}],items:[]};const m=chunk(at-2,at+10),P=V(m);
    CK(m.n>0||signs.length>0,y+' '+k+': есть геометрия');CK(P.every(p=>p.every(Number.isFinite)),y+' '+k+': числа целы');
    const o=P.filter((_,q)=>q%Math.max(1,Math.floor(P.length/60))===0).map(p=>lat(p[0],p[2]));CK(o.every(v=>v*sd>W-0.05),y+' '+k+' sd '+sd+': на своей стороне и не на полотне ('+Math.min(...o.map(v=>v*sd-W)).toFixed(2)+')');
    CK(m.ix.length/3/6<(k==='tyres'?1300:260),y+' '+k+': граней на участок 4 м — '+Math.round(m.ix.length/3/6));}
  // отбойник: рядов по году; высота
  {const H=y=>{T.dress82={y,runs:[{k:'rail',sd:1,i0:at,i1:at+3,off:W+3}],items:[]};const m=chunk(at,at+4);return m.bb[4];};CK(H(1962)<0.75&&H(1970)>0.8&&H(1984)>1.15,'отбойник растёт: '+[1962,1970,1984].map(y=>H(y).toFixed(2)));}
  // через линию старта
  if(T.closed){T.dress82={y:1984,runs:[{k:'rail',sd:-1,i0:T.n-4,i1:4,off:W+3}],items:[]};CK(chunk(T.n-6,T.n).n>0&&chunk(0,8).n>0,'полоса через линию старта');}
  // смещение по точкам
  {const off=[];for(let k=0;k<=6;k++)off.push(W+3+k);T.dress82={y:1984,runs:[{k:'rail',sd:1,i0:at,i1:at+6,off}],items:[]};const o=V(chunk(at,at+6)).map(p=>lat(p[0],p[2])-W);CK(Math.min(...o)<3.4&&Math.max(...o)>8.6,'смещение массивом: '+Math.min(...o).toFixed(1)+'…'+Math.max(...o).toFixed(1));}
  // предметы: каждая эпоха; стоят на своей стороне, лицом к дороге
  for(const y of [1925,1938,1966,1978,1994])for(const k of [...Object.keys(DR82_IT),'lights','bridge'])for(const sd of [1,-1]){for(const q in PR3)delete PR3[q];peo=[];signs.length=0;const off=sd*(W+16);T.dress82={y,runs:[],items:[{k,i:at,off:k==='lights'||k==='bridge'?0:off}]};
    const m=chunk(at-2,at+4),P=V(m);CK(m.n>0&&P.every(p=>p.every(Number.isFinite)),y+' '+k+': есть и цел');CK(m.ix.length/3<6000,y+' '+k+': треугольников '+m.ix.length/3);
    if(k==='bridge'||k==='lights'&&y>=1972){const low=P.filter(p=>Math.abs(lat(p[0],p[2]))<W).reduce((a,p)=>Math.min(a,p[1]-T.pts[at][1]),99);CK(low>4.4,y+' '+k+': над полотном не ниже 4,4 м — '+low.toFixed(1));}
    else if(k!=='lights'){CK(P.filter((_,q)=>q%7===0).every(p=>lat(p[0],p[2])*sd>W+3),y+' '+k+': не у полотна');CK(m.bb[1]>-1&&m.bb[1]<0.7,y+' '+k+': стоит на земле ('+m.bb[1].toFixed(2)+')');}
    if(k==='stand')CK(peo.length>40&&peo.length<260,y+' трибуна: зрителей '+peo.length);
    // надписи — лицом к дороге
    for(const [a,b,c,n] of signs)if(k==='podium'||k==='stand'){const o=lat(a[0],a[2]),e=lat(a[0]+n[0],a[2]+n[2]);CK(Math.abs(e)<Math.abs(o),y+' '+k+': надпись лицом к дороге');}}
  // трава: в гравии и под барьером не растёт
  T.dress82={y:1984,runs:[{k:'gravel',sd:1,i0:at,i1:at+6,off:W+1,off2:W+10},{k:'rail',sd:1,i0:at,i1:at+6,off:W+11}],items:[]};CK(dr82Bare(T,at+2,W+5)&&dr82Bare(T,at+2,W+11)&&!dr82Bare(T,at+2,-(W+5))&&!dr82Bare(T,at+2,W+13)&&!dr82Bare(T,at+9,W+5),'трава только вне гравия и барьера');
  // без T.dress82 — ничего не меняется
  delete T.dress82;const m0=new MB();dr82Chunk([{i:0},{i:1}],m0);CK(m0.n===0,'нет описания — нет оборудования');
  // марок нет: слова на щитах — только общие
  CK(Object.values(DR82_ADS).flat().concat(DR82_EN).every(w=>!/castrol|shell|dunlop|esso|marlboro|goodyear|pirelli|agip|elf|total/i.test(w)),'на щитах нет настоящих марок');
  // машина безопасности, пейс-кар, медицинская — по годам: строится, стоит на земле, с маяком, надпись у борта
  for(const k of ['pace','sc','med'])for(const y of [1912,1935,1955,1966,1974,1984,1995])for(const sd of [1,-1]){const m=new MB();let e='';try{DR82_IT.sc(m,2,null,k+'|'+y+'|'+sd);}catch(x){e=x.message;}
    CK(!e&&m.n>300&&m.n<14000,'sc '+k+' '+y+' '+sd+': строится, вершин '+m.n+' '+e);if(y>=1946)CK(m.label&&m.tx&&m.label.x>0.6&&m.label.x<1.1,'sc '+k+' '+y+': надпись '+m.tx+' у борта '+(m.label&&m.label.x.toFixed(2)));}
  console.log('dress82look: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;}`);
