/* ================= 0.80, блок 12 (ТЗ 8.46, п. 1 и 5): ОБЛИК И ФОТО ЛЕГЕНДЫ — ПО ЕЁ ПАСПОРТУ =================
   Было: своей 3D-модели не было ни у одной из 143 легенд — легенда рисовалась общей формой своего кузова (18 легенд на «фаэтоне»
   были одной и той же машиной); на фото — заглавная картинка статьи о всей линейке (у «Краун» — Crown S170 1999 года).
   Теперь у легенды — паспорт облика (данные — 46l2-legend-looks-data.js, собирает tools/gen_looks80.py из исследований
   research/0.80/looks/*.jsonl, у каждого числа — адрес источника):
     - размеры: длина, ширина, высота, база — модель общей формы кузова растягивается под них (колёса и экипаж — без искажения);
     - снимок: файл Commons с машиной того же поколения, год на снимке — год модели ±2 (ключ фото — «L80 <id>»).
   Модель игрока, начатая с легенды, рисуется по паспорту, пока у неё тот же кузов. Вид в 3D — и на карточке легенды. */
function legendLook(id){return (typeof LEGEND_LOOK80!=='undefined'&&id&&LEGEND_LOOK80[id])||null;}
// какой паспорт у модели: легенда и тот же кузов, что у исторической машины
function legendLookOf(md,p){try{if(!md||!md.legend)return '';const L=LEGEND_BY[md.legend];if(!L||!L.d)return '';/* 81.49: легенда и без паспортных размеров — свой облик, размеры прежние */return (p||parts(md)).b.id===L.d.b?md.legend:'';}catch(e){errQuiet(e);return '';}}
// растянуть готовую модель под размеры паспорта: кузов — по осям; колёса и люди — целиком, без искажения
function legendShape(M,S){const P=legendLook(S.lg);if(!P||!M||!M.F.length)return M;
  let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{for(let i=0;i<3;i++){if(q[i]<a[i])a[i]=q[i];if(q[i]>b[i])b[i]=q[i];}});});
  // 0.82: паспортная ширина — без зеркал: меряем кузов ниже пояса (с зеркалами борт и колея ужимались на 5–12 %)
  let wa=1e9,wb0=-1e9;M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{if(q[1]<b[1]*0.6){if(q[0]<wa)wa=q[0];if(q[0]>wb0)wb0=q[0];}});});if(!(wb0>wa)){wa=a[0];wb0=b[0];}
  const cl=(v,d)=>v&&d>0?Math.max(0.72,Math.min(1.38,v/1000/d)):1,sx=cl(P.wid,wb0-wa),sy=cl(P.hgt,b[1]),sz=cl(P.len,b[2]-a[2]),cz=(a[2]+b[2])/2;
  // база: колёса ставим по паспорту, если она есть, иначе — растяжением
  const wbNow=(()=>{const W=M.wheels||[];if(W.length<2)return 0;const zs=W.map(w=>w[2]);return Math.max(...zs)-Math.min(...zs);})(),swb=P.wb&&wbNow>0?Math.max(0.72,Math.min(1.38,P.wb/1000/wbNow)):sz;
  const szz=P.len?sz:swb;/* только база — длина растёт вместе с ней */
  // 0.82: колёса встают по паспортной базе — и арки вместе с ними: зона каждой арки едет целиком, тянутся свесы и середина (раньше крыло наезжало на колесо)
  const mz=(()=>{const lin=z=>cz+(z-cz)*szz,W=(M.wheels||[]).map(w=>w[2]);if(W.length<3)return lin;const zr=Math.min(...W),zf=Math.max(...W),h=Math.min(0.42,(zf-zr)/2-0.05,b[2]-zf-0.04,zr-a[2]-0.04);if(!(h>0.15)||Math.abs(swb/szz-1)<0.004)return lin;
    const tr=cz+(zr-cz)*swb,tf=cz+(zf-cz)*swb,K=[[a[2],lin(a[2])],[zr-h,tr-h*sy],[zr+h,tr+h*sy],[zf-h,tf-h*sy],[zf+h,tf+h*sy],[b[2],lin(b[2])]];for(let i=1;i<K.length;i++)if(K[i][1]<=K[i-1][1]+0.01)return lin;
    return z=>{if(z<=K[0][0]||z>=K[5][0])return lin(z);let i=1;while(z>K[i][0])i++;const p=K[i-1],q=K[i];return p[1]+(q[1]-p[1])*(z-p[0])/(q[0]-p[0]);};})();
  const T=q=>[q[0]*sx,q[1]*sy,mz(q[2])],nT=n=>{const v=[n[0]/sx,n[1]/sy,n[2]/szz],l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  // группы, которые переносим целиком: каждое колесо и экипаж
  const grp={};M.F.forEach(f=>{const k=f.w?'w'+f.w:f.l===3?'c':'';if(!k)return;const g=grp[k]||(grp[k]={n:0,c:[0,0,0]});f.p.forEach(q=>{g.c[0]+=q[0];g.c[1]+=q[1];g.c[2]+=q[2];g.n++;});});
  for(const k in grp){const g=grp[k];g.c=g.c.map(v=>v/g.n);const w=k[0]==='w'?M.wheels[+k.slice(1)-1]:null;
    g.to=w?[w[0]*sx,w[1]*sy,cz+(w[2]-cz)*swb]:[g.c[0]*sx,g.c[1]*sy,mz(g.c[2])];if(w)g.c=[w[0],w[1],w[2]];g.k=sy;}
  M.F.forEach(f=>{const k=f.w?'w'+f.w:f.l===3?'c':'';if(k){const g=grp[k];f.p=f.p.map(q=>[g.to[0]+(q[0]-g.c[0])*g.k,g.to[1]+(q[1]-g.c[1])*g.k,g.to[2]+(q[2]-g.c[2])*g.k]);}
    else{f.p=f.p.map(T);f.n=nT(f.n);}
    if(f.deco)f.deco.forEach(d=>{if(d.a)d.a=k?d.a:T(d.a);if(d.b)d.b=k?d.b:T(d.b);});});
  if(M.wheels)M.wheels=M.wheels.map(w=>[w[0]*sx,w[1]*sy,cz+(w[2]-cz)*swb,w[3]*sy]);
  if(M.lamps)M.lamps=M.lamps.map(T);if(M.exh)M.exh=M.exh.map(T);if(M.eye)M.eye=grp.c?[M.eye[0]-grp.c.c[0]+grp.c.to[0],M.eye[1]-grp.c.c[1]+grp.c.to[1],M.eye[2]-grp.c.c[2]+grp.c.to[2]]:T(M.eye);
  if(M.len)M.len=[cz+(M.len[0]-cz)*szz,cz+(M.len[1]-cz)*szz];if(M.track)M.track*=sx;M.lg=S.lg;return M;}
// 0.82: голова водителя — под крышей: у легенды крыша ниже (паспорт или разброс черт), и шляпа торчала над ней
function crewFit82(M){if(!M||!M.F||!M.F.some(f=>f.l===3))return M;let top=0,cx=0,cz=0,rf=0;M.F.forEach(f=>{if(f.l===3)f.p.forEach(q=>{if(q[1]>top){top=q[1];cx=q[0];cz=q[2];}});});
  M.F.forEach(f=>{if(f.l===3||f.w||f.p.length<3)return;let x0=9,x1=-9,z0=9,z1=-9,y=0;f.p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[2]);z1=Math.max(z1,q[2]);y+=q[1]/f.p.length;});if(cx>=x0&&cx<=x1&&cz>=z0&&cz<=z1&&y>rf)rf=y;});
  const d=rf>top-0.3?Math.min(0.14,top-rf+0.035):0;if(!(d>0))return M;const dn=q=>[q[0],q[1]-d,q[2]];
  M.F.forEach(f=>{if(f.l!==3)return;f.p=f.p.map(dn);if(f.deco)f.deco.forEach(e=>{if(e.a)e.a=dn(e.a);if(e.b)e.b=dn(e.b);if(e.poly)e.poly=e.poly.map(dn);});});if(M.eye)M.eye=dn(M.eye);return M;}
{const f0=legendShape;legendShape=function(M,S){return crewFit82(f0.apply(this,arguments));};}
// фото легенды: снимок того же поколения по паспорту, иначе — прежнее (статья)
function legendImg(L){if(!L)return null;const P=legendLook(L.id);return (P&&P.ph&&IMG['L80 '+L.id])||null;}
function legendPhotoTitles(){if(typeof LEGEND_LOOK80==='undefined')return [];return Object.keys(LEGEND_LOOK80).filter(id=>LEGEND_LOOK80[id].ph).map(id=>'L80 '+id);}
// вид в 3D на карточке легенды: рисунок модели в ¾ спереди
function legendLook3d(L,s){try{if(typeof renderModel!=='function'||typeof document==='undefined'||!document.createElement('canvas').getContext)return '';
  const md=legendModel(s,L),sp=modelSpec(Object.assign({},md,{paint:legendPaint(L,s.y)||md.paint||'#23427a'}),0,s.y,{country:s.country}),M=carModel(Object.assign({},sp,{key:'leg3d|'+sp.key,crew:false}));
  const im=renderModel(M,2.55,0.32,60).img;if(!im||!im.toDataURL)return '';
  return `<figure class="photo leg3d" style="margin-top:8px;background:#d9d3c2"><img src="${im.toDataURL('image/png')}" alt="${esc(L.name)} — трёхмерная модель" style="width:100%;height:auto"><figcaption class="small muted">3D по паспорту облика${legendLook(L.id)&&legendLook(L.id).len?'':' (размеры — общие для кузова)'}</figcaption></figure>`;}catch(e){errQuiet(e);return '';}}
