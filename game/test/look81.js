// 0.81 · 3D (81.2) — проверка новых 3D-моделей. node game/test/look81.js
// У каждой модели: строится на подробном и простом уровне; колёса стоят на земле и не врезаются в кузов (стоят в арках);
// есть прозрачные стёкла (кроме мотоцикла); водитель внутри кузова; ничего не висит под днищем и не уходит под землю; есть точка взгляда «За рулём».
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log('FAIL',m);}};
const S5=[['wedge70',{style:'sport',b:'b73',y:1973}],['pontoon50',{style:'sedan',b:'b32',y:1955}],['roadster30',{style:'sport',b:'b10',y:1935,wheel:'wire'}],
  ['moto60',{style:'moto',b:'mb5',y:1965,me:'me15',mf:'mf10',mt:'mt6',mw:'mw3'}],['fighter40',{style:'air81',y:1944,cc:'us'}]];
S5.forEach(([k,S0])=>{const S=Object.assign({key:'t81'+k,color:'#9e2b25',num:0},S0);CK(body81Kind(S)===k,k+': вид по кузову и году');
  let M=null,L=null,e='';try{M=carModel(Object.assign({},S,{lod:'hi',crew:1}));L=carModel(Object.assign({},S,{lod:'lo',crew:1}));}catch(x){e=x.message;}
  CK(M&&L&&M.b81===k,k+': строится '+e);if(!M)return;
  CK(M.F.length>3000&&L.F.length<M.F.length*0.5,k+': уровни детализации '+M.F.length+' / '+L.F.length);
  // колёса: стоят на земле; кузов в объём шины не заходит
  const W=M.wheels||[];CK(W.length>=2,k+': колёса');
  W.forEach((w,i)=>{const r=Math.abs(w[3]);CK(Math.abs(w[1]-r)<0.025,k+': колесо '+(i+1)+' на земле (низ '+(w[1]-r).toFixed(3)+')');
    let hit=0;M.F.forEach(f=>{if(f.w||f.l===3)return;f.p.forEach(q=>{const dx=Math.abs(q[0]-w[0]),d=Math.hypot(q[1]-w[1],q[2]-w[2]);if(dx<0.05&&d<r*0.93&&d>r*0.55)hit++;});});
    CK(hit===0,k+': колесо '+(i+1)+' в арке — кузов не врезается в шину ('+hit+' точек)');});
  // стёкла прозрачные (материал стекла), у мотоцикла — нет
  const gl=M.F.filter(f=>f.mat===MATS.glass).length;CK(k==='moto60'||gl>20,k+': стёкла — '+gl+' граней');
  // водитель внутри кузова
  const cr=M.F.filter(f=>f.l===3);CK(cr.length>50,k+': водитель есть');
  if(cr.length){let a=[9,9,9],b=[-9,-9,-9];M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],q[i]);b[i]=Math.max(b[i],q[i]);}});});
    let c=[0,0,0],n=0;cr.forEach(f=>f.p.forEach(q=>{c[0]+=q[0];c[1]+=q[1];c[2]+=q[2];n++;}));c=c.map(v=>v/n);
    CK(c[0]>a[0]&&c[0]<b[0]&&c[2]>a[2]&&c[2]<b[2],k+': водитель в пределах кузова');
    if(k==='wedge70'||k==='pontoon50'){let t=-9,z=0;cr.forEach(f=>f.p.forEach(q=>{if(q[1]>t){t=q[1];z=q[2];}}));let roof=-9;M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{if(Math.abs(q[2]-z)<0.06&&Math.abs(q[0])<0.5)roof=Math.max(roof,q[1]);});});
      CK(t<roof-0.01,k+': голова водителя под крышей ('+t.toFixed(3)+' < '+roof.toFixed(3)+')');}}
  // ничего под землёй; под днищем между колёс — ни планок, ни брусков ниже 7 см (кроме колёс)
  let under=0,low=0;M.F.forEach(f=>{if(f.w)return;f.p.forEach(q=>{if(q[1]<-0.01)under++;});});
  if(k!=='fighter40'&&k!=='moto60'){const zs=W.map(w=>w[2]),z0=Math.min(...zs)+0.4,z1=Math.max(...zs)-0.4;M.F.forEach(f=>{if(f.w)return;if(f.p.every(q=>q[1]<0.07&&q[2]>z0&&q[2]<z1))low++;});}
  CK(under===0,k+': ничего под землёй ('+under+')');CK(low===0,k+': под днищем ничего не висит ('+low+')');
  CK(Array.isArray(M.eye)&&M.eye.length===3,k+': точка взгляда «За рулём»');
  console.log('  '+k.padEnd(11)+' граней '+M.F.length+' / '+L.F.length+', стёкол '+gl+', водитель '+cr.length);});
// вид «За рулём» в фотоальбоме — изнутри у новых кузовов
const d=CAR_VIEWS.find(v=>v.k==='d');CK(d&&d.yaw>=8,'вид «За рулём» отмечен как вид изнутри');
console.log('look81: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;
`);
