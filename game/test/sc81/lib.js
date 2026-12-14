/* сцены карточек: фон (небо, дальний план) рисуется на холсте под кадром — подпись горизонта берётся из камеры */
(function(){const SC=window.SC81,H=SC.H;
// небо: градиент от зенита к горизонту (цвета — уже после тон-маппинга, #rrggbb или [r,g,b]), с ниже горизонта — цвет тумана
H.sky=function(X,stops,below){const {c,W,H:HH,hy}=X,g=c.createLinearGradient(0,0,0,hy);stops.forEach(([k,col])=>g.addColorStop(k,Array.isArray(col)?`rgb(${col[0]},${col[1]},${col[2]})`:col));c.fillStyle=g;c.fillRect(0,0,W,Math.ceil(hy)+1);
  const b=below||stops[stops.length-1][1];c.fillStyle=Array.isArray(b)?`rgb(${b[0]},${b[1]},${b[2]})`:b;c.fillRect(0,Math.floor(hy),W,HH-hy);};
H.stars=function(X,n,hmax,seed){const {c,W,hy,rnd}=X;const r=mulberry32(seed||5);for(let i=0;i<n;i++){const x=r()*W,y=r()*(hmax||hy*0.9),a=0.2+0.7*r()*r();c.fillStyle=`rgba(255,250,235,${a})`;const s=r()<0.1?2:1;c.fillRect(x,y,s,s);}};
H.cloud=function(X,x,y,w,h,col,a,seed){const {c}=X,r=mulberry32(seed||3);for(let i=0;i<14;i++){const cx=x+(r()-0.5)*w,cy=y+(r()-0.5)*h*0.6,rr=(0.25+r()*0.35)*h*1.6,g=c.createRadialGradient(cx,cy,0,cx,cy,rr);g.addColorStop(0,`rgba(${col[0]},${col[1]},${col[2]},${a})`);g.addColorStop(1,`rgba(${col[0]},${col[1]},${col[2]},0)`);c.fillStyle=g;c.beginPath();c.arc(cx,cy,rr,0,7);c.fill();}};
// гряда дальних холмов/силуэтов: от горизонта вверх
H.ridge=function(X,col,amp,base,seed,step,sharp){const {c,W,hy}=X,r=mulberry32(seed||9);c.fillStyle=col;c.beginPath();c.moveTo(0,hy+2);let y=0,v=r()*6;
  for(let x=0;x<=W+step;x+=step){v+=(r()-0.5)*(sharp||1.2);const yy=hy-base-amp*(0.5+0.5*Math.sin(x*0.011+v)+0.4*Math.sin(x*0.027+v*2));c.lineTo(x,yy);}c.lineTo(W,hy+2);c.closePath();c.fill();};
})();
