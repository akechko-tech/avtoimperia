/* ================= 0.85 · ДАЛЬНЯЯ ЛИСТВА ЛЕГЧЕ (83.38 п. 5) =================
   Было: дерево у дороги рисуется всеми карточками листвы и в пяти метрах, и в пятистах — в лесу «Тарги» 240 тысяч треугольников на кадр.
   Стало: карточки каждого куска перемешаны, и чем дальше кусок, тем меньшая их часть рисуется — по одной карточке, без скачка: до 70 м — все,
   к 260 м — половина («Экономно» — от 45 м, до трети). Готовые картинки деревьев вместо этого дали бы видимый щелчок при смене и ещё одну фактуру в памяти. */
const LEAF85={a:[70,260,.5],lo:[45,190,.34],hd:[110,360,.6]};
function leafK85(d){const q=R3&&R3.lowQ?LEAF85.lo:gfxQ()==='cine'?LEAF85.hd:LEAF85.a;return d<=q[0]?1:d>=q[1]?q[2]:1-(1-q[2])*(d-q[0])/(q[1]-q[0]);}
{const f0=g3Mesh;g3Mesh=function(mb){if(mb&&mb.uvOn&&mb.leaf85!==0&&mb.ix.length>600&&mb.ix.length%6===0&&R3&&R3.on!==undefined){const ix=mb.ix,n=ix.length/6;let q=true;for(let i=0;i<Math.min(n,40)&&q;i++)q=ix[i*6]===ix[i*6+3];
      if(q){const r=mulberry32(n*7919+mb.n);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));if(i!==j)for(let k=0;k<6;k++){const t=ix[i*6+k];ix[i*6+k]=ix[j*6+k];ix[j*6+k]=t;}}const m=f0.apply(this,arguments);if(m)m.quad85=n;return m;}}return f0.apply(this,arguments);};}
function g3DrawLeaf85(m,d){if(!m)return;const k=m.quad85?leafK85(d):1;if(k>=1){g3Draw(m);return;}const c0=m.cnt,t0=m.tri,n=Math.max(1,Math.round(m.quad85*k));m.cnt=n*6;m.tri=n*2;try{g3Draw(m);}finally{m.cnt=c0;m.tri=t0;}}
