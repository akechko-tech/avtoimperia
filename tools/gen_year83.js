// 0.83, ТЗ 83.5: схемы своего года — из участков готовых карт игры (дороги OpenStreetMap) и дуг между ними. node tools/gen_year83.js [ключ]
// Круг собирается из кусков: ['map',a,b] — точки карты a…b (по кругу); [x,z,R] — вершина с радиусом (метры, от первой точки основной карты);
// {R} между кусками — продолжить оба до пересечения и скруглить. Проверка — длина круга против паспорта года (поле len).
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');global.window={};const TX={};
const load=id=>{const s=fs.readFileSync(R0+'/docs/terrain/'+id+'.js','utf8');TX[id]=s.split('\n')[0];(0,eval)(s);return window.REAL_TRACKS[id];};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1]),nrm=v=>{const l=len(v)||1;return [v[0]/l,v[1]/l];};
const isect=(p,u,q,w)=>{const d=u[0]*w[1]-u[1]*w[0];if(Math.abs(d)<.02)return null;const e=sub(q,p),t=(e[0]*w[1]-e[1]*w[0])/d;return [p[0]+u[0]*t,p[1]+u[1]*t];};
// ломаная с радиусами → точки через ~4 м
function round(V){const n=V.length,o=[];for(let i=0;i<n;i++){const P=V[i];if(!P[2]){o.push([P[0],P[1]]);continue;}const A=V[(i-1+n)%n],B=V[(i+1)%n],u=nrm(sub(P,A)),w=nrm(sub(B,P)),c=Math.max(-1,Math.min(1,u[0]*w[0]+u[1]*w[1])),th=Math.acos(c);if(th<.02){o.push([P[0],P[1]]);continue;}
    let R=P[2],t=R*Math.tan(th/2);const lim=Math.min(len(sub(P,A))*(A[2]?.5:.98),len(sub(B,P))*(B[2]?.5:.98));if(t>lim){R*=lim/t;t=lim;}const s=Math.sign(u[0]*w[1]-u[1]*w[0]),a=[P[0]-u[0]*t,P[1]-u[1]*t],C=[a[0]-u[1]*s*R,a[1]+u[0]*s*R],k=Math.max(2,Math.ceil(R*th/4));
    for(let j=0;j<=k;j++){const q=s*th*j/k,x=a[0]-C[0],z=a[1]-C[1];o.push([C[0]+x*Math.cos(q)-z*Math.sin(q),C[1]+x*Math.sin(q)+z*Math.cos(q)]);}}return o;}
function resample(P,st){const Q=P.concat([P[0]]),c=[0];for(let i=1;i<Q.length;i++)c.push(c[i-1]+len(sub(Q[i],Q[i-1])));const L=c[c.length-1],n=Math.round(L/st),o=[];let j=0;for(let i=0;i<n;i++){const s=L*i/n;while(c[j+1]<s)j++;const q=(s-c[j])/Math.max(1e-9,c[j+1]-c[j]);o.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*q,Q[j][1]+(Q[j+1][1]-Q[j][1])*q]);}return o;}
const M={},xz=(id,base)=>{const k=id+'<'+base;if(M[k])return M[k];const D=window.REAL_TRACKS&&window.REAL_TRACKS[id]||load(id),B=window.REAL_TRACKS[base]||load(base),kx=111195*Math.cos(B.ll0[0]*Math.PI/180);return M[k]=D.pts.map(p=>[p[0]/10+(D.ll0[1]-B.ll0[1])*kx,p[1]/10+(D.ll0[0]-B.ll0[0])*111195]);};
function ring(base,parts){const V=[],P=parts.map(p=>{if(!Array.isArray(p)||typeof p[0]!=='string')return p;const Q=xz(p[0],base),n=Q.length,o=[];for(let i=p[1];i<=(p[2]>=p[1]?p[2]:p[2]+n);i++)o.push(Q[i%n]);return {S:o};});
  const dir=(S,end)=>{const m=S.length,k=Math.min(5,m-1);return end?nrm(sub(S[m-1],S[m-1-k])):nrm(sub(S[k],S[0]));};
  for(let i=0;i<P.length;i++){const p=P[i];if(p.S)p.S.forEach(q=>V.push([q[0],q[1],0]));else if(Array.isArray(p))V.push(p);else{const a=P[i-1].S,b=P[(i+1)%P.length].S,q=isect(a[a.length-1],dir(a,1),b[0],dir(b,0));if(q)V.push([q[0],q[1],p.R]);else console.log('  нет пересечения у куска',i);}}
  return round(V);}
function grid(D){const G=D.near,b=Buffer.from(G.h,'base64'),A=new Float32Array(G.nx*G.nz);let o=0;for(let j=0;j<G.nz;j++){let v=b.readInt16LE(o);o+=2;A[j*G.nx]=v;for(let k=1;k<G.nx;k++){v+=b.readInt8(o++);A[j*G.nx+k]=v;}}const g=G.k||1;
  return (x,z)=>{const fx=Math.max(0,Math.min(G.nx-1.001,(x-G.x0)/G.S)),fz=Math.max(0,Math.min(G.nz-1.001,(z-G.z0)/G.S)),k=Math.floor(fx),j=Math.floor(fz),u=fx-k,v=fz-j,q=j*G.nx+k;return ((A[q]*(1-u)+A[q+1]*u)*(1-v)+(A[q+G.nx]*(1-u)+A[q+G.nx+1]*u)*v)*g;};}
const ABOUT='по дорогам OpenStreetMap (© участники OSM, ODbL); участки, которых сегодня нет, — оценка по схемам — 0.83, 83.5';
function make(c){const D=window.REAL_TRACKS&&window.REAL_TRACKS[c.base]||load(c.base),P=ring(c.base,c.parts);let Q=resample(P,8);const n=Q.length;for(let r=0;r<2;r++)Q=Q.map((p,i)=>{const a=Q[(i-1+n)%n],b=Q[(i+1)%n];return [(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4];});
  if(c.start){let b=0,bd=1e18;Q.forEach((p,i)=>{const d=len(sub(p,c.start));if(d<bd){bd=d;b=i;}});Q=Q.slice(b).concat(Q.slice(0,b));}
  let L=0;Q.forEach((p,i)=>{L+=len(sub(Q[(i+1)%n],p));});const h=grid(D);let y=Q.map(p=>h(p[0],p[1]));for(let r=0;r<40;r++)y=y.map((v,i)=>(y[(i-1+n)%n]+2*v+y[(i+1)%n])/4);
  if(c.flat){const m=y.reduce((a,v)=>a+v,0)/n;y=y.map(v=>m+(v-m)*c.flat);}
  const O=xz(c.base,c.base),nrst=(p)=>{let b=0,bd=1e18;for(let k=0;k<O.length;k++){const e=(O[k][0]-p[0])**2+(O[k][1]-p[1])**2;if(e<bd){bd=e;b=k;}}return b;};
  const ty=new Uint8Array(O.length);(D.seg||[]).forEach(s=>{for(let k=s[1];k<=s[2];k++)ty[k]=s[0];});const S=[];Q.forEach((p,i)=>{const t=c.wood&&c.wood(p)?c.woodT:ty[nrst(p)],q=S[S.length-1];if(q&&q[0]===t)q[2]=i;else S.push([t,i,i]);});
  const pts=Q.map((p,i)=>[Math.round(p[0]*10),Math.round(p[1]*10),Math.round((y[i]-y[0])*10)]),kx=111195*Math.cos(D.ll0[0]*Math.PI/180),ll=p=>[+(D.ll0[0]+p[1]/111195).toFixed(5),+(D.ll0[1]+p[0]/kx).toFixed(5)];
  const lm=(D.lm||[]).map(o=>{let b=0,bd=1e18;for(let k=0;k<n;k++){const e=(Q[k][0]-o.x)**2+(Q[k][1]-o.z)**2;if(e<bd){bd=e;b=k;}}return Object.assign({},o,{i:b,d:Math.round(Math.sqrt(bd))});});
  let turn=0,rm=1e9;for(let i=0;i<n;i++){const a=Q[(i-3+n)%n],b=Q[i],d=Q[(i+3)%n],u=nrm(sub(b,a)),w=nrm(sub(d,b)),t=Math.atan2(u[0]*w[1]-u[1]*w[0],u[0]*w[0]+u[1]*w[1]);if(Math.abs(t)>1e-4)rm=Math.min(rm,24/Math.abs(t));turn+=t/3;}
  const F=Object.assign({},D,{id:c.id,name:c.name,year:c.year,about:c.name+' — '+ABOUT,closed:true,pts,seg:S,y0:+y[0].toFixed(1),lm,notes:[],bridges:[],map:Object.assign({},D.map,{route:Q.filter((p,i)=>i%6===0).map(ll)}),era:Object.assign({},D.era,{year:c.year})});F.ll0=D.ll0;
  fs.writeFileSync(R0+'/docs/terrain/'+c.id+'.js',TX[c.base]+'\nwindow.REAL_TRACKS=window.REAL_TRACKS||{};window.REAL_TRACKS['+JSON.stringify(c.id)+']='+JSON.stringify(F)+';\n');
  console.log(c.id.padEnd(18),(L/1000).toFixed(3),'км, паспорт',c.len,((L/1000/c.len-1)*100).toFixed(1)+'%','полный поворот',(turn/Math.PI*180).toFixed(0)+'°','наименьший радиус',rm.toFixed(0)+' м','перепад',(Math.max(...y)-Math.min(...y)).toFixed(0));}
// точка по рисунку карты: px на поле 1100 точек с отступом 50 (tools/…/plot)
const pic=(ids,S)=>{const A=ids.flatMap(i=>xz(i,ids[0])),x0=Math.min(...A.map(q=>q[0])),x1=Math.max(...A.map(q=>q[0])),z0=Math.min(...A.map(q=>q[1])),z1=Math.max(...A.map(q=>q[1])),k=1100/Math.max(x1-x0,z1-z0);return (x,y,R)=>[(x-50)/k+x0,z1-(y-50)/k,R||0];};
const LIST=[];
{const m='m81c_silverstone',v=pic([m,'m81s_silverstone_circuit']);
 const south=[[m,700,79],v(678,385,220),v(752,652,58),v(646,684,150),[m,172,240],v(370,1186,96),[m,292,312],v(36,812,76),[m,382,402],v(270,582,300)];
 LIST.push({id:'m83y_silver49',base:m,name:'Сильверстоун 1949–1974',year:1949,len:4.71,parts:south.concat([v(128,92,165)])},
  {id:'m83y_silver75',base:m,name:'Сильверстоун 1975–1986: шикана «Вудкот»',year:1975,len:4.719,parts:south.concat([v(140,150,45),v(200,132,26),v(206,84,38)])},
  {id:'m83y_silver87',base:m,name:'Сильверстоун 1987–1990',year:1987,len:4.778,parts:south.slice(1).concat([v(204,306,30),v(116,262,26),[m,664,79]])},
  {id:'m83y_silver91',base:m,name:'Сильверстоун 1991–1993',year:1991,len:5.226,parts:[[m,0,402],v(270,582,300),v(228,404,240),v(362,214,70),[m,606,729]]},
  {id:'m83y_silverC',base:m,name:'Сильверстоун, малый круг',year:1960,len:2.62,parts:[[m,0,79],v(706,596,30),v(610,462,40),[m,536,598],v(122,20+72,42),[m,706,729]]});}
{const m='m81v_riverside',v=pic([m]);LIST.push({id:'m83y_river',base:m,name:'Риверсайд, короткий круг',year:1963,len:4.2,parts:[[m,0,268],v(470,376,60),v(542,350,42),[m,440,650]]});}
{const m='m81s_laguna_seca';LIST.push({id:'m83y_laguna57',base:m,name:'Лагуна-Сека 1957–1987',year:1957,len:3.058,parts:[[m,0,132],{R:170},[m,292,443]]});}
{const m='m81c_brands',v=pic([m]);LIST.push({id:'m83y_brandsI',base:m,name:'Брэндс-Хэтч, малый круг',year:1960,len:1.94,parts:[[m,0,144],v(272,432,40),v(250,520,40),v(52,492,70),[m,424,482]]});}
// точка за концом участка: продолжить i→j на d метров; chic — змейка на прямой p→q вокруг доли t
const ext=(id,base,i,j,d,R)=>{const Q=xz(id,base),u=nrm(sub(Q[j],Q[i]));return [Q[j][0]+u[0]*d,Q[j][1]+u[1]*d,R||0];};
const chic=(p,q,t,w,side,R)=>{const u=nrm(sub(q,p)),n=[-u[1]*side,u[0]*side],c=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],at=(s,o)=>[c[0]+u[0]*s+n[0]*o,c[1]+u[1]*s+n[1]*o,R||22];return [at(-52,0),at(-18,w),at(18,w),at(52,0)];};
{const m='m81c_hockenheim',mk=(a,b,ost)=>{const p0=ext(m,m,60,92,0),V1=ext(m,m,60,92,a,260),V2=ext(m,m,410,384,b,ost?150:210),q0=ext(m,m,410,384,0),o=chic(p0,V1,.62,16,-1,24);
   return [[m,384,92]].concat(o,[V1],ost?chic(V1,V2,.62,16,-1,24):[],[V2],chic(V2,q0,.52,16,-1,24));};
 const fit=(L,ost)=>{let lo=200,hi=2400;for(let i=0;i<40;i++){const b=(lo+hi)/2,P=resample(ring(m,mk(b*.62,b,ost)),8);if(P.length*8<L*1000)lo=b;else hi=b;}return mk(lo*.62,lo,ost);};
 LIST.push({id:'m83y_hocken70',base:m,name:'Хоккенхайм 1970–1981: лесные прямые, две шиканы',year:1970,len:6.789,parts:fit(6.789,0),wood:p=>len(p)>900,woodT:1,flat:.3},{id:'m83y_hocken82',base:m,name:'Хоккенхайм 1982–1999: шикана «Осткурве»',year:1982,len:6.797,parts:fit(6.797,1),wood:p=>len(p)>900,woodT:1,flat:.3});}
{const m='m83r_sud',mk=d=>{const p=ext(m,m,905,935,d,46),q=ext(m,m,790,765,d*.9,46);return [[m,765,935],p,q];};let lo=0,hi=900;for(let i=0;i<40;i++){const d=(lo+hi)/2,P=resample(ring(m,mk(d)),8);if(P.length*8<2292)lo=d;else hi=d;}
 LIST.push({id:'m83y_beton',base:m,name:'Нюрбургринг, «бетонное кольцо» у боксов',year:1970,len:2.292,parts:mk(lo)});}
// линия старта — как у основной карты (SF81, метры), у «бетонного кольца» — на прямой боксов; имена поворотов — печать для TURN83
{const at=(b,m)=>{const Q=xz(b,b),n=Q.length;return Q[((Math.round(m/8)%n)+n)%n];};
 for(const c of LIST)c.start=c.id==='m83y_beton'?xz(c.base,c.base)[900]:at(c.base,c.base==='m81c_silverstone'?-72:c.base==='m81c_hockenheim'?-56:0);}
if(process.env.NAMES){const m='m81c_silverstone',v=pic([m,'m81s_silverstone_circuit']),B=window.REAL_TRACKS[m],kx=111195*Math.cos(B.ll0[0]*Math.PI/180);
 console.log(JSON.stringify([[604,58,'Копс'],[676,390,'Мэгготс'],[735,640,'Бекетс'],[640,690,'Чэпл'],[350,1140,'Стоу'],[62,820,'Клаб'],[250,585,'Эбби'],[165,150,'Вудкот']].map(q=>{const p=v(q[0],q[1]);return [+(B.ll0[0]+p[1]/111195).toFixed(4),+(B.ll0[1]+p[0]/kx).toFixed(4),q[2]];})));}
if(require.main===module){const k=process.argv[2];LIST.filter(c=>!k||c.id.includes(k)).forEach(make);}
module.exports={LIST,make,pic,xz,load};
