/* 0.82 · живой заезд, 82.28: оборудование трассы в 2D-рисовке — барьеры спрайтами по 12 м. В 3D их рисует 49m-dress82.js (сессия «3D») по T.dress82.runs/items */
/* ---------- 2D-рисовка: те же барьеры — спрайтами по 12 м; в 3D эти предметы не рисуются (там ленты) ---------- */
Object.assign(SCENERY,{
  rail82:{w:12,h:1.3,draw:(c,r,v)=>{gShadow(c,6,0.25,0.2,0.25);const N=v||1,H=N===1?[0.4]:N===2?[0.2,0.6]:[0.12,0.48,0.84];for(let x=-6;x<=6;x+=2){c.fillStyle='#6c6f72';c.fillRect(x-0.05,-(H[H.length-1]+0.36),0.1,H[H.length-1]+0.36);}
    H.forEach(h=>{c.fillStyle=vgrad(c,-(h+0.31),-h,[[0,'#d6dadd'],[0.45,'#8d9296'],[0.55,'#c4c8cc'],[1,'#7b8084']]);c.fillRect(-6,-(h+0.31),12,0.31);});}},
  tyre82:{w:12,h:1.3,draw:(c,r,v)=>{gShadow(c,6,0.3,0.2,0.3);for(let x=-6;x<6;x+=0.62)for(let k=0;k<4;k++){c.fillStyle=['#232324','#2b2b2d','#1d1d1e'][Math.floor(r()*3)];c.beginPath();c.ellipse(x+0.31,-0.13-k*0.26,0.31,0.13,0,0,7);c.fill();}
    if(v)for(let x=-6;x<6;x+=1.5){c.fillStyle=(Math.round(x/1.5)&1)?'#c0372c':'#eceae2';c.fillRect(x,-0.8,1.5,0.36);}}},
  straw82:{w:12,h:0.9,draw:(c,r)=>{gShadow(c,6,0.25,0.2,0.25);for(let x=-6;x<6;x+=1.2){const f=(r()-0.5)*0.2;rrect(c,x+0.03,-0.66,1.14,0.66,0.08,shade('#cfae62',f));c.strokeStyle='rgba(110,80,30,.5)';c.lineWidth=0.03;for(let k=0;k<4;k++){c.beginPath();c.moveTo(x+0.1,-0.12-k*0.14);c.lineTo(x+1.1,-0.1-k*0.14);c.stroke();}}}},
  conc82:{w:12,h:3.9,draw:(c,r,v)=>{gShadow(c,6,0.3,0.2,0.3);c.fillStyle=vgrad(c,-1,0,[[0,'#dcd9d0'],[0.15,'#c4c1b8'],[1,'#8f8c84']]);c.fillRect(-6,-1,12,1);for(let x=-6;x<=6;x+=4){c.fillStyle='rgba(60,58,54,.4)';c.fillRect(x-0.02,-1,0.04,1);}
    if(v){c.strokeStyle='rgba(90,94,98,.8)';c.lineWidth=0.05;for(let x=-6;x<=6;x+=3){c.beginPath();c.moveTo(x,-1);c.lineTo(x,-3.7);c.stroke();}c.lineWidth=0.02;for(let y=1.4;y<3.7;y+=0.45){c.beginPath();c.moveTo(-6,-y);c.lineTo(6,-y);c.stroke();}}}},
  wood82:{w:12,h:1.3,draw:(c,r)=>{gShadow(c,6,0.25,0.2,0.25);for(let x=-6;x<=6;x+=2){c.fillStyle='#7a664e';c.fillRect(x-0.06,-1.15,0.12,1.15);}[0.2,0.52,0.84].forEach(h=>{c.fillStyle=shade('#d8d2c2',(r()-0.5)*0.1);c.fillRect(-6,-(h+0.24),12,0.24);});}}});
const DR2D82={rail1:['rail82',1],rail2:['rail82',2],rail3:['rail82',3],tyres:['tyre82',0],tyresb:['tyre82',1],straw:['straw82',0],conc:['conc82',0],concn:['conc82',1],wood:['wood82',0]};
{const f0=dress82;dress82=function(T){const r=f0.apply(this,arguments),D=T.dress82;if(D)for(const Q of [D.L,D.R])for(let i=0;i<T.n;i+=3)if(Q.o[i]&&DR2D82[Q.b[i]])T.spr[i].push({t:DR2D82[Q.b[i]][0],v:DR2D82[Q.b[i]][1],off:Q.sd*(T.W/2+Q.o[i]+0.1),k:'s',b82:1});return r;};}
// в 3D спрайтовые барьеры, прежние трибуны и щиты оборудования не рисуются: там — полосы и предметы 49m-dress82.js
{const f0=r3dItem;r3dItem=function(it){if(it.b82&&(it.t==='stand'||it.t==='billboard'||it.t==='marsh'||/82$/.test(it.t)))return;return f0.apply(this,arguments);};}
