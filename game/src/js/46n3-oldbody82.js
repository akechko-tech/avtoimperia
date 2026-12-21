/* ===== 0.82 · 3D (82.21): старые кузова в поздние годы — на новых строителях =====
   Правило «фары и фонари на месте» нашло последние кузова, которые в поздние годы рисовал прежний строитель (без задних фонарей, с деревянными
   колёсами в 1955 году): мусоровоз b22, военно-санитарный b27, грузовик b92 с 1966 года, довоенные седаны и «коуч» с 1960-го, фаэтон после 1946-го.
   Приём — как в 46m9z5-oldbody81.js: подменяем кузов на образец своего года и зовём его строителя; свои детали — сверху. */
const OB82={
  b22:{from:1925,v:'b43',style:'van',add:'refuse'},b27:{from:1925,v:'b18',style:'van',col:'#4c5238'},b92:{from:1965,v:'b8',style:'truck'},b93:{from:1959,v:'b7',style:'truck'},b94:{from:1959,v:'b8',style:'truck'},
  b4:{from:1960,v:'b70',style:'sedan'},b5:{from:1960,v:'b70',style:'sedan'},b9:{from:1960,v:'b70',style:'sedan'},b11:{from:1960,v:'b74',style:'sedan'},b30:{from:1960,v:'b70',style:'sedan'},b23:{from:1960,v:'b70',style:'sedan'},b32:{from:1966,v:'b70',style:'sedan'},
  b3:{from:1940,v:'b26',style:'tourer'},b2:{from:1940,v:'b26',style:'tourer'}};
function ob82(S){const Q=S&&typeof S.y==='number'&&!/^gp|moto|carriage/.test(S.style||'')&&OB82[S.b];return Q&&S.y>=Q.from?Q:null;}
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);if(k||!S||S.ob82)return k;const Q=ob82(S);if(!Q)return k;const k2=k0(Object.assign({},S,{b:Q.v,style:Q.style,ob82:1}));return k2&&B81_KINDS[k2]?'via82':'';};})();
B81_KINDS.via82=X=>{const {M,S,hi}=X,Q=ob82(S),S2=Object.assign({},S,{b:Q.v,style:Q.style,ob82:1},Q.col?{color:Q.col}:{}),k=body81Kind(S2);if(!k||!B81_KINDS[k])return null;
  const r=B81_KINDS[k](Object.assign({},X,{S:S2,col:S2.color||X.col}));if(!r)return r;const z0=r.len[0],z1=r.len[1];
  let top=0,hw=0;M.F.forEach(f=>{if(f.w||f.l===3)return;f.p.forEach(q=>{if(q[2]<(z0+z1)/2-0.3){if(q[1]>top)top=q[1];if(Math.abs(q[0])>hw)hw=Math.abs(q[0]);}});});
  if(Q.add==='refuse'){const c=shade(S.color||'#4a6a4a',-0.25);mRBox(M,-hw*0.86,0.62,z0-0.32,hw*0.86,1.35,z0+0.03,hi?0.08:0.03,c,'paint',2);
    if(hi){mRBox(M,-hw*0.78,1.02,z0-0.335,hw*0.78,1.28,z0-0.31,0.02,'#151618','matte',1);[-1,1].forEach(sd=>mTube(M,[[sd*hw*0.7,1.32,z0-0.2],[sd*hw*0.62,top*0.86,z0-0.02]],0.03,8,'#9a9da2','metal'));mRBox(M,-hw*0.8,0.5,z0-0.42,hw*0.8,0.54,z0-0.3,0.01,'#3a3b3e','metal',1);}
    [-1,1].forEach(sd=>{MTAG.l=1;mLathe(M,[sd*hw*0.74,0.78,z0-0.322],'z',[[0.05,0],[0.001,-0.02]],hi?12:6,'#b3140c','lens');MTAG.l=0;});}
  if(Q.add==='refuse')r.len=[z0-0.42,z1];return r;};
