/* ===== 0.81 · сценарии (81.41 п. 3–4): сцена на карточке легендарного сценария =====
   Не портрет, а момент истории: две машины эпохи друг против друга (у пары) или машина своего дня — моделями самой игры
   (renderModel по паспорту легенды, без эмблем и без копии фирменного дизайна), мотоциклы — рисунком игры (motoSVG), фон — место
   и год в одном стиле афиши. Сцену, снятую сессией «0.81 · 3D» (SCENE81_IMG[id] — data:/файл), карточка берёт вместо этой.
   Рисуется по одной после открытия меню (scene81Fill), в памяти — до перезапуска. */
const SC81_CACHE={};
let SCENE81_IMG={};
function scene81Fill(){if(typeof document==='undefined'||!document.querySelectorAll)return;
  const L=[...document.querySelectorAll('img[data-sc81]')].filter(im=>!im.getAttribute('src'));let i=0;
  const next=()=>{const im=L[i++];if(!im)return;const id=im.dataset.sc81;
    scene81Make(id).then(u=>{if(u){SC81_CACHE[id]=u;document.querySelectorAll(`img[data-sc81="${id}"]`).forEach(x=>{if(!x.getAttribute('src'))x.src=u;});}setTimeout(next,10);})
      .catch(e=>{errQuiet(e);setTimeout(next,10);});};
  next();}
function sc81Design(car){let d=null,name='';const all=Object.values(LEGENDS).flat().filter(Boolean);
  if(car.lg){const L=all.find(x=>x.id===car.lg);if(L){d=L.d;name=L.name;}}
  if(!d&&car.kind&&car.kind!=='moto'){const r=typeof rivalCar==='function'?rivalCar(RIVAL_CAR[car.kind]?car.kind:'people',car.y):null;if(r){d=r[2];name=r[1];}}
  return d?Object.assign({id:-1,name,status:'prod',price:0,made:0,vol:20,launched:0},d,{paint:car.paint||'#23427a'}):null;}
function sc81Car(id,car,i,ppm){const md=sc81Design(car);if(!md)return null;
  const sp=modelSpec(md,0,car.y,{country:'us'}),M=carModel(Object.assign({},sp,{key:`sc81|${id}|${i}|${sp.key}`,crew:false}));
  return renderModel(M,car.flip?0.62:2.52,0.2,ppm).img;}
function sc81Moto(car){return new Promise(res=>{const md=sc81Design(Object.assign({},car,{kind:null}));if(!md){res(null);return;}
  let svg='';try{svg=motoSVG(md,{});}catch(e){errQuiet(e);}if(!svg){res(null);return;}
  if(!/xmlns=/.test(svg))svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');if(!/\swidth=/.test(svg.slice(0,200)))svg=svg.replace('<svg ','<svg width="660" height="300" ');
  const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});}
// фон по месту: ночь на трассе, салон, улица, дощатый трек, завод, ворота, руины, снег ралли, море
function sc81Bg(c,W,H,bg){const g=(y0,y1,st)=>{const q=c.createLinearGradient(0,y0,0,y1);st.forEach(([k,col])=>q.addColorStop(k,col));return q;};
  const hz=H*0.58;
  const sky={night:[[0,'#06080f'],[1,'#1c2742']],salon:[[0,'#2a2622'],[1,'#4a4136']],street:[[0,'#b9c4c9'],[1,'#e4dcc6']],board:[[0,'#a9b9c6'],[1,'#e8dfc8']],
    factory:[[0,'#8d9197'],[1,'#c9c3b4']],gate:[[0,'#9fb1bf'],[1,'#ddd6c3']],ruins:[[0,'#6e6c66'],[1,'#a39d8e']],snow:[[0,'#9fb3c9'],[1,'#e9eef2']],sea:[[0,'#7fa3c2'],[1,'#d8e3e6']]}[bg]||[[0,'#555'],[1,'#999']];
  c.fillStyle=g(0,hz,sky);c.fillRect(0,0,W,hz);
  if(bg==='night'){for(let i=0;i<70;i++){c.fillStyle=`rgba(255,255,240,${0.2+0.6*((i*37)%10)/10})`;c.fillRect((i*137)%W,(i*71)%(hz*0.8),1.5,1.5);}
    for(let i=0;i<9;i++){const x=W*(0.06+i*0.115);c.fillStyle='#10141d';c.fillRect(x,hz-H*0.16,W*0.07,H*0.16);c.fillStyle='rgba(255,214,140,.85)';c.fillRect(x+4,hz-H*0.13,W*0.07-8,H*0.035);}
    const lg=c.createRadialGradient(W*0.5,hz,10,W*0.5,hz,W*0.6);lg.addColorStop(0,'rgba(255,220,160,.35)');lg.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=lg;c.fillRect(0,0,W,H);}
  if(bg==='salon'){for(let i=0;i<6;i++){const x=W*(0.1+i*0.16),q=c.createLinearGradient(x,0,x,hz);q.addColorStop(0,'rgba(255,248,220,.5)');q.addColorStop(1,'rgba(255,248,220,0)');c.fillStyle=q;c.beginPath();c.moveTo(x-6,0);c.lineTo(x+6,0);c.lineTo(x+60,hz);c.lineTo(x-60,hz);c.fill();}
    c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<14;i++)c.fillRect(i*W/14,hz-H*0.08,W/14-6,H*0.08);}
  if(bg==='street'||bg==='gate'||bg==='factory'||bg==='ruins'){const col={street:'#8c7b66',gate:'#7a6f62',factory:'#6d6a66',ruins:'#5b5852'}[bg];
    for(let i=0;i<7;i++){const w=W*0.16,h=H*(0.18+((i*53)%7)/30);c.fillStyle=shade(col,((i*29)%5-2)*0.06);c.fillRect(i*W/6.5,hz-h,w,h);
      c.fillStyle=bg==='ruins'?'rgba(30,30,30,.5)':'rgba(240,230,200,.55)';for(let j=0;j<3;j++)c.fillRect(i*W/6.5+10+j*w/3.4,hz-h+14,w/6,h/4);}
    if(bg==='factory'){c.fillStyle='#4e4b48';c.fillRect(W*0.8,hz-H*0.42,W*0.03,H*0.42);c.fillRect(W*0.7,hz-H*0.36,W*0.025,H*0.36);}
    if(bg==='gate'){c.fillStyle='#3a3530';c.fillRect(W*0.34,hz-H*0.3,W*0.03,H*0.3);c.fillRect(W*0.63,hz-H*0.3,W*0.03,H*0.3);c.fillRect(W*0.34,hz-H*0.3,W*0.32,H*0.03);}}
  if(bg==='board'){c.fillStyle='#e9e2cf';c.fillRect(0,hz-H*0.12,W,H*0.12);c.fillStyle='#3b3226';for(let i=0;i<40;i++)c.fillRect(i*W/40,hz-H*0.12,W/80,H*0.12);}
  if(bg==='snow'){c.fillStyle='#6f7f6a';for(let i=0;i<12;i++){c.beginPath();const x=i*W/11;c.moveTo(x,hz);c.lineTo(x+W/22,hz-H*(0.12+((i*31)%5)/40));c.lineTo(x+W/11,hz);c.fill();}
    c.fillStyle='#fff';for(let i=0;i<12;i++){c.beginPath();const x=i*W/11,h=H*(0.12+((i*31)%5)/40);c.moveTo(x+W/22-W/60,hz-h*0.75);c.lineTo(x+W/22,hz-h);c.lineTo(x+W/22+W/60,hz-h*0.75);c.fill();}}
  if(bg==='sea'){c.fillStyle='#ebe6d6';c.beginPath();c.moveTo(W*0.62,hz);c.lineTo(W*0.7,hz-H*0.12);c.lineTo(W,hz-H*0.14);c.lineTo(W,hz);c.fill();}
  // земля
  const gr={night:[[0,'#2a2d33'],[1,'#121317']],salon:[[0,'#7a6b58'],[1,'#3a3127']],street:[[0,'#8e8778'],[1,'#5d574c']],board:[[0,'#8a6a42'],[1,'#5b4329']],factory:[[0,'#77746e'],[1,'#4a4845']],
    gate:[[0,'#8b8473'],[1,'#5b5548']],ruins:[[0,'#7b766a'],[1,'#4c4840']],snow:[[0,'#f2f4f6'],[1,'#c9d1d9']],sea:[[0,'#5d84a6'],[1,'#2f5878']]}[bg]||[[0,'#777'],[1,'#333']];
  c.fillStyle=g(hz,H,gr);c.fillRect(0,hz,W,H-hz);
  if(bg==='board'){c.strokeStyle='rgba(30,20,10,.35)';c.lineWidth=1;for(let i=0;i<30;i++){c.beginPath();c.moveTo(0,hz+i*(H-hz)/30);c.lineTo(W,hz+i*(H-hz)/30);c.stroke();}}
  if(bg==='night'){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.setLineDash([26,22]);c.beginPath();c.moveTo(0,H*0.86);c.lineTo(W,H*0.86);c.stroke();c.setLineDash([]);}}
function sc81Plane(c,W,H){c.save();c.translate(W*0.42,H*0.34);c.rotate(-0.06);c.fillStyle='#3b3328';
  c.fillRect(-120,-4,240,8);c.fillRect(-60,-3,150,6);c.fillRect(70,-14,8,28);c.beginPath();c.moveTo(-150,-2);c.lineTo(-195,-9);c.lineTo(-195,9);c.lineTo(-150,2);c.fill();
  c.fillStyle='#e9dfc4';c.globalAlpha=0.9;c.beginPath();c.ellipse(0,0,140,18,0,0,7);c.fill();c.globalAlpha=1;c.fillStyle='#3b3328';c.fillRect(-10,2,4,22);c.fillRect(18,2,4,22);
  c.beginPath();c.arc(-8,26,6,0,7);c.arc(20,26,6,0,7);c.fill();c.restore();}
function scene81Make(id){return new Promise(res=>{const S=SCENE81[id];if(!S||typeof document==='undefined'){res(null);return;}
  const W=800,H=400,cv=mkCanvas(W,H),c=cv.getContext&&cv.getContext('2d');if(!c){res(null);return;}
  sc81Bg(c,W,H,S.bg);
  const shadow=(x,w)=>{const q=c.createRadialGradient(x,H*0.86,4,x,H*0.86,w*0.55);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(x-w,H*0.76,w*2,H*0.2);};
  const put=(im,k,n,car)=>{if(!im)return;const two=n>1,maxW=two?W*0.5:W*0.62,maxH=H*0.5,s=Math.min(maxW/im.width,maxH/im.height),w=im.width*s,h=im.height*s;
    const cx=two?(k===0?W*0.3:W*0.7):W*0.5,x=cx-w/2,y=H*0.9-h;shadow(cx,w);c.drawImage(im,x,y,w,h);
    if(car&&car.tag){c.fillStyle='#f3e6b8';c.strokeStyle='#5b4a20';c.lineWidth=2;const tw=86,tx=cx-tw/2,ty=y-36;c.fillRect(tx,ty,tw,28);c.strokeRect(tx,ty,tw,28);c.fillStyle='#2b2210';c.font='bold 18px Georgia,serif';c.textAlign='center';c.fillText(car.tag,cx,ty+20);c.textAlign='left';}};
  const done=()=>{c.fillStyle='rgba(0,0,0,.0)';try{res(cv.toDataURL('image/jpeg',0.86));}catch(e){errQuiet(e);res(null);}};
  if(S.air){sc81Plane(c,W,H);done();return;}
  if(S.moto){Promise.all(S.cars.map(sc81Moto)).then(L=>{L.forEach((im,k)=>{if(!im)return;let w=im.width||300,h=im.height||180;
      const two=L.length>1,s=Math.min((two?W*0.42:W*0.55)/w,H*0.5/h),cx=two?(k===0?W*0.29:W*0.71):W*0.5;shadow(cx,w*s);
      c.save();if(S.cars[k].flip){c.translate(cx*2,0);c.scale(-1,1);}c.drawImage(im,cx-w*s/2,H*0.9-h*s,w*s,h*s);c.restore();});done();});return;}
  try{S.cars.forEach((car,k)=>{let im=null;try{im=sc81Car(id,car,k,70);}catch(e){errQuiet(e);}put(im,k,S.cars.length,car);});}catch(e){errQuiet(e);}
  done();});}
