/* ================= 0.81, пункт 4.11: ОДЕЖДА ПО МОДЕ ГОДА — НОВЫЕ ФОРМЫ (джинсы-клёш, рукава, шлемы, кепки, причёски) =================
   Отзыв автора (14 декабря, галерея «Одежда людей по годам»): «Изменения в моде не отразились вовсе»: после 1920-х люди выглядели одинаково.
   Таблицы моды — в 46i9-fashion81.js; здесь — только то, чего в геометрии людей не было:
   • короткие рукава (футболка, поло): рука делится на рукав цвета ткани и голое предплечье (на время вызова подменяется mTube);
   • брюки-клёш (1970-е), широкие брюки-«оксфорды» (1920-е), плечи-подушки, лацканы и широкий воротник, двубортный пиджак;
   • причёски: боб, длинные волосы, «шапка» 1960-х, пышные волосы 1980-х; капюшон толстовки; тёмные очки; бусы и пояс платья по бёдрам;
   • шапки и шлемы: бейсболка, закрытый шлем с визором, открытый шлем-«реактивка», шлем-«пудинг» 1950-х, полушлем, шляпка-таблетка и малая шляпка.
   Всё подключено обёртками (mTube, mHat, mPerson3, mCrew3) — в общих файлах ничего не правлено. Поля одежды людей:
   o.sleeve81='short', o.flare81 (радиус раструба, доля роста), o.pads81, o.lapel81 ('wide'|'narrow'), o.dbl81, o.wcol81, o.hood81, o.hair81 ('bob'|'long'|'mop'|'big'),
   o.sun81, o.beads81, o.waist81 (цвет пояса по бёдрам), o.fx81 — подпись цветов (если другой код сменил пальто или брюки, наши добавки отключаются).
   У экипажа (kit): sleeve81, sun81, hair81, hood81, pads81, collar81 — те же значения; шапки — kit.cap: bball, hFull, hOpen, hPud, hHalf (kit.badge='goggles' — очки на глазах). */
const G81={arm:null,tube0:null};
// ---------- рукава: на время вызова подменяем mTube ----------
G81.tube0=mTube;
mTube=function(M,path,rad,seg,col,mat,o){const A=G81.arm;
  if(A&&col===A.c&&Array.isArray(rad)&&rad.length===path.length&&(path.length===3||path.length===4)&&Math.abs(path[0][1]-A.y)<1e-5){
    const n=path.length,L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],k=A.k||0.55;
    if(n===3){const m=L(path[0],path[1],k);G81.tube0(M,[path[0],m],[rad[0]*1.05,rad[0]*1.07],seg,col,mat,o);return G81.tube0(M,[m,path[1],path[2]],[rad[1]*0.97,rad[1]*0.96,rad[2]],seg,A.skin,'skin',o);}
    const m=path[1];G81.tube0(M,[path[0],m],[rad[0]*1.05,rad[1]*1.08],seg,col,mat,o);return G81.tube0(M,[m,path[2],path[3]],[rad[1]*0.96,rad[2]*0.97,rad[3]],seg,A.skin,'skin',o);}
  return G81.tube0(M,path,rad,seg,col,mat,o);};
function g81Arm(on,c,skin,y,k){G81.arm=on?{c,skin,y,k}:null;}
// ---------- оболочки шлемов (замечание автора 15 декабря: «Головы гонщиков превратились в чёрт знает что») ----------
// Шлем — одна гладкая оболочка по таблице [высота над подбородком, полуширина, вынос вперёд, вынос назад] (в метрах, масштаб головы s);
// закрытый — от шеи до макушки, подбородочная часть заодно с оболочкой; открытый и «пудинг» — тот же купол, но с вырезом лица (кромка идёт от лба к ушам и затылку).
// Визор — тёмное стекло по оболочке в 1,5 мм над ней; ни козырька, ни полей, ни колец.
const H81={
  closed:[[-0.025,0.062,0.088,0.075],[0,0.082,0.118,0.095],[0.04,0.094,0.126,0.112],[0.09,0.1,0.128,0.122],[0.15,0.102,0.124,0.126],[0.2,0.097,0.112,0.12],[0.245,0.078,0.088,0.098],[0.275,0.042,0.048,0.06],[0.288,0.002,0.002,0.002]],
  open:[[0.03,0.092,0.112,0.108],[0.09,0.097,0.124,0.118],[0.15,0.099,0.12,0.122],[0.2,0.094,0.108,0.116],[0.245,0.076,0.085,0.095],[0.275,0.041,0.046,0.058],[0.286,0.002,0.002,0.002]],
  snug:[[0.05,0.076,0.108,0.084],[0.07,0.08,0.11,0.082],[0.115,0.092,0.112,0.114],[0.15,0.095,0.113,0.118],[0.18,0.093,0.108,0.115],[0.205,0.076,0.092,0.098],[0.232,0.05,0.062,0.07],[0.245,0.032,0.04,0.048],[0.253,0.002,0.002,0.002]],
  cr:(a,b,c,d,t)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t),
  sm:t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},
  at(T,h){const n=T.length;if(h<=T[0][0])return T[0].slice(1);if(h>=T[n-1][0])return T[n-1].slice(1);let i=0;while(i<n-2&&h>T[i+1][0])i++;
    const t=(h-T[i][0])/(T[i+1][0]-T[i][0]),a=T[Math.max(0,i-1)],b=T[i],c=T[i+1],d=T[Math.min(n-1,i+2)];return [1,2,3].map(k=>Math.max(0.002,H81.cr(a[k],b[k],c[k],d[k],t)));},
  pt(T,P0,s,h,a,off){const q=H81.at(T,h),c=Math.cos(a),sn=Math.sin(a),o=off||0;return [P0[0]+c*(q[0]*s+o),P0[1]+h*s,P0[2]+sn*((sn>0?q[1]:q[2])*s+o)];}
};
// kind: 'closed' | 'open' | 'pud' | 'half'; P0 — основание головы; s — масштаб; lo — простой уровень
function h81Shell(M,kind,P0,s,col,lo,o){o=o||{};const closed=kind==='closed',T=closed?H81.closed:kind==='open'?H81.open:H81.snug,seg=lo?8:20,rows=lo?(closed?2:3):(closed?12:10),mat=o.mat||'paint',R=Math.PI/2;
  const hmin=closed?()=>-0.025:a=>{const t=H81.sm((Math.sin(a)-0.05)/0.6);return kind==='open'?0.03+0.14*t:kind==='half'?0.05+0.12*t:0.07+0.095*t;};
  const htop=closed?0.288:kind==='open'?0.286:0.253,G=[];
  for(let i=0;i<=rows;i++){const u=i/rows,e=1-Math.pow(1-u,1.35),row=[];for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2,h0=hmin(a);row.push(H81.pt(T,P0,s,h0+(htop-h0)*e,a));}G.push(row);}
  mGrid(M,G,col,mat,{wrap:true,two:true,ref:()=>[P0[0],P0[1]+0.14*s,P0[2]]});
  if(!lo&&!closed){// кромка и ремешок под подбородком
    const rim=[];for(let j=0;j<=seg*2;j++){const a=j/(seg*2)*Math.PI*2;rim.push(H81.pt(T,P0,s,hmin(a),a,0.001));}
    mTube(M,rim,0.0042*s,3,shade(col,-0.4),kind==='open'?'matte':'leather');
    [-1,1].forEach(sd=>mTube(M,[[P0[0]+sd*0.093*s,P0[1]+0.06*s,P0[2]+0.0*s],[P0[0]+sd*0.074*s,P0[1]+0.0,P0[2]+0.035*s],[P0[0]+sd*0.045*s,P0[1]-0.012*s,P0[2]+0.08*s],[P0[0]+sd*0.012*s,P0[1]-0.014*s,P0[2]+0.092*s]],0.0035*s,3,'#2b1d12','leather'));}
  if(closed){// визор: тёмное стекло по оболочке, на 1,5 мм над ней
    const nc=lo?4:12,nr=lo?1:3,span=0.88,V=[];
    for(let i=0;i<=nr;i++){const row=[];for(let j=0;j<=nc;j++){const k=j/nc*2-1,a=R-k*span,w=k*k;row.push(H81.pt(T,P0,s,0.09+0.025*w+(0.11-0.05*w)*i/nr,a,lo?0.007:0.0015));}V.push(row);}
    mGrid(M,V,o.visor||'#141b20','metal',{two:true,ref:()=>[P0[0],P0[1]+0.14*s,P0[2]]});
    if(!lo){const E=[];for(let j=0;j<=nc;j++){const k=j/nc*2-1;E.push(H81.pt(T,P0,s,0.09+0.025*k*k,R-k*span,0.0018));}for(let j=nc;j>=0;j--){const k=j/nc*2-1;E.push(H81.pt(T,P0,s,0.2-0.025*k*k,R-k*span,0.0018));}E.push(E[0]);
      mTube(M,E,0.0022*s,3,'#0d1012','matte');
      [-1,1].forEach(sd=>{const q=H81.at(T,0.15);mLathe(M,[P0[0]+sd*(q[0]*s+0.0015),P0[1]+0.15*s,P0[2]+0.012*s],'x',[[0.011*s,0],[0.011*s,sd*0.004],[0,sd*0.005]],8,shade(col,-0.45),'metal');});}}
}
// ---------- головные уборы и шлемы ----------
{const h0=mHat;mHat=function(M,o,hy,s,late){const h=o.hat;
  if(h!=='bball'&&h!=='hFull'&&h!=='hOpen'&&h!=='hPud'&&h!=='hHalf'&&h!=='pillbox'&&h!=='smallhat')return h0.apply(this,arguments);
  const cx=o.hx||0,cz=o.hz||0,P=(x,y,z)=>[cx+x*s,hy+y*s,cz+z*s],hc=o.hatc||'#c8102e',lo=MLOD===0,seg=lo?8:16,C=[cx,hy,cz],R=(r,t)=>[r*s,t*s],band=o.band||shade(hc,-0.35);
  const lathe=(prof,col,mat,o2)=>mLathe(M,C,'y',prof.map(q=>R(q[0],q[1])),seg,col,mat||'paint',o2);
  if(h==='bball'){// бейсболка: купол, шов, пуговка и изогнутый козырёк; цвет — по команде или любой, без надписей
    lathe([[0.097,0.165],[0.104,0.2],[0.094,0.246],[0.052,0.275],[0,0.284]],hc,'cloth');
    if(!lo){lathe([[0.0985,0.17],[0.105,0.2]],shade(hc,-0.2),'cloth');mLathe(M,P(0,0.284,0),'y',[R(0.012,0),R(0,0.008)],6,shade(hc,-0.2),'cloth');}
    mGrid(M,[[P(-0.08,0.185,0.07),P(-0.04,0.19,0.088),P(0,0.192,0.094),P(0.04,0.19,0.088),P(0.08,0.185,0.07)],[P(-0.095,0.168,0.125),P(-0.05,0.172,0.17),P(0,0.172,0.185),P(0.05,0.172,0.17),P(0.095,0.168,0.125)],[P(-0.1,0.158,0.15),P(-0.055,0.162,0.2),P(0,0.162,0.218),P(0.055,0.162,0.2),P(0.1,0.158,0.15)]],shade(hc,-0.12),'cloth',{ref:()=>P(0,0.4,0.1),two:true});return;}
  if(h==='hFull'){h81Shell(M,'closed',C,s,hc,lo,{visor:o.visor||'#141b20'});return;}
  if(h==='hOpen'||h==='hHalf'||h==='hPud'){const half=h==='hHalf',pud=h==='hPud';
    h81Shell(M,h==='hOpen'?'open':half?'half':'pud',C,s,hc,lo,{mat:pud||half?'leather':'paint'});
    if(o.badge==='goggles'&&!lo)mGoggles(M,cx,hy,cz,false,true,s);return;}
  if(h==='pillbox'){lathe([[0.1,0.185],[0.106,0.2],[0.104,0.255],[0.06,0.265],[0,0.266]],hc,'cloth');return;}
  if(h==='smallhat'){mLathe(M,P(0.03,0,0.035),'y',[R(0.14,0.205),R(0.145,0.213),R(0.095,0.236),R(0.085,0.265),R(0.03,0.28),R(0,0.282)],lo?8:14,hc,'cloth');if(!lo)mLathe(M,P(0.03,0,0.035),'y',[R(0.0865,0.238),R(0.0865,0.255)],10,band,'cloth');}
};}
// шлем мотоциклиста (46m9-moto80.js): та же оболочка; центр старого эллипсоида стоял на 0,19 выше основания головы
m80Helmet=function(M,cx,cy,cz,hs,col,full,hi,visor){h81Shell(M,full?'closed':'open',[cx,cy-0.19*hs,cz],hs,col,!hi,{visor:visor||'#141b20'});};
// шлем гонщика формулы (46m8-sport60.js, 46m9-sport80.js): кожаный колпак из mCrew3 под ним больше не рисуем — шлем строит f60Helmet
G81.skipHelm=0;
{const p0=f60Pilot;f60Pilot=function(X,S){G81.skipHelm=1;G81.pilotY=S&&S.y||0;try{return p0.apply(this,arguments);}finally{G81.skipHelm=0;}};}
f60Helmet=function(M,hi,x,b,hz,o){const s=o.s||1,k=(o.kind==='jet'&&G81.pilotY>=1972)?'full':o.kind;MTAG.l=3;   // с 1972 года шлем закрытый и в простом уровне тоже
 
  h81Shell(M,k==='full'?'closed':k==='jet'?'open':'pud',[x,b,hz],s,o.col,!hi,{mat:k==='pot'?'leather':'paint',visor:'#141b20'});
  if(hi&&k==='pot')mGoggles(M,x,b,hz,false,hi,s);MTAG.l=0;};
// кожаный шлем (до 1950-х и у механиков): плотный колпак по голове, без полей и «ушей»-коробок; полотняный (cloth) остаётся прежним
{const m0=mHelmet;mHelmet=function(M,cx,cy,cz,col,hi,s,mat){if(G81.skipHelm)return;if(mat==='cloth')return m0.apply(this,arguments);
  h81Shell(M,'pud',[cx,cy,cz],s||1,col,!hi,{mat:'leather'});};}
// ---------- причёски ----------
// профили: [радиус, высота от основания головы]; клин спереди остаётся открытым (лицо); под шляпой — только низ
function g81Hair(M,kind,cx,hy,cz,s,col,hat,lo){if(!kind)return;const seg=lo?6:16,wedge={bob:0.85,long:1.0,big:0.62,mop:0.4}[kind]||0.8,R=(r,t)=>[r*s,t*s];
  let P={bob:[[0.101,0.08],[0.106,0.13],[0.102,0.19],[0.075,0.235],[0.001,0.252]],long:[[0.085,-0.22],[0.108,-0.13],[0.113,-0.02],[0.108,0.08],[0.103,0.15],[0.096,0.2],[0.064,0.232],[0.001,0.242]],
    big:[[0.108,0.02],[0.136,0.1],[0.146,0.18],[0.128,0.255],[0.078,0.3],[0.001,0.312]],mop:[[0.103,0.12],[0.106,0.16],[0.099,0.2],[0.07,0.232],[0.001,0.241]]}[kind];if(!P)return;
  if(hat)P=P.filter(q=>q[1]<=0.17).map(q=>[q[0]*0.96,q[1]]);if(lo){if(hat)return;P=P.filter((q,i)=>i%2===0||i===P.length-1);}if(P.length<2)return;
  mLathe(M,[cx,hy,cz],'y',P.map(q=>R(q[0],q[1])),seg,col,'cloth',{a0:Math.PI/2+wedge,a1:Math.PI/2-wedge+Math.PI*2,two:true,ref:()=>[cx,hy+0.1*s,cz]});
  if(kind==='mop'&&!lo)mGrid(M,[[[cx-0.082*s,hy+0.2*s,cz+0.07*s],[cx,hy+0.215*s,cz+0.098*s],[cx+0.082*s,hy+0.2*s,cz+0.07*s]],[[cx-0.088*s,hy+0.172*s,cz+0.078*s],[cx,hy+0.178*s,cz+0.104*s],[cx+0.088*s,hy+0.172*s,cz+0.078*s]]],col,'cloth',{ref:()=>[cx,hy+0.1*s,cz],two:true});}
// тёмные очки: два тёмных стекла и дужки
function g81Sun(M,cx,hy,cz,s,col){const P=(x,y,z)=>[cx+x*s,hy+y*s,cz+z*s];col=col||'#16181c';
  [-1,1].forEach(sd=>{mLathe(M,P(sd*0.031,0.146,0.1),'z',[[0.021*s,0],[0.021*s,0.005*s],[0,0.007*s]],10,col,'paint');mLathe(M,P(sd*0.031,0.146,0.0985),'z',[[0.0225*s,0],[0.0225*s,0.003*s]],10,'#0c0d10','paint');
    mTube(M,[P(sd*0.052,0.15,0.094),P(sd*0.078,0.15,0.02)],0.0025*s,3,'#0c0d10','metal');});
  mTube(M,[P(-0.012,0.152,0.104),P(0,0.155,0.107),P(0.012,0.152,0.104)],0.0025*s,3,'#0c0d10','metal');}
// брюки-клёш и широкие брюки: колено → пол, раструб (радиусы — доля роста)
function g81Flare(M,o,Y,X,col,r1,r2,lo){[-1,1].forEach(sd=>{const a=o.walk===undefined?0:Math.sin(o.walk*Math.PI*2+(sd>0?0:Math.PI))*0.42,ca=Math.cos(a),sa=Math.sin(a),hip=[0,Y(0.93),0];
    const R=p=>{if(!a)return p;const dy=p[1]-hip[1],dz=p[2]-hip[2];return [p[0],hip[1]+dy*ca+dz*sa,hip[2]-dy*sa+dz*ca];};
    const K=R([sd*X(0.095),Y(0.5),0.01]),M2=R([sd*X(0.093),Y(0.26),0.01]),A=R([sd*X(0.09),Y(0.02),Y(0.03)]);
    G81.tube0(M,[K,M2,A],[Y(0.066),Y(r1),Y(r2)],lo?6:12,col,'cloth');});}
// ---------- люди (зрители, рабочие, дети) ----------
{const p0=mPerson3;mPerson3=function(M,o,frame){const f=o.fx81;let fxOk=!!f&&o.coat===f.coat&&o.trousers===f.trousers&&o.top!=='robe'&&!o.kimono;
  if(!o.fx81&&!o.hair81&&!o.sleeve81&&!o.sun81)return p0.apply(this,arguments);
  const t=o.type,woman=t==='woman',child=t==='child',girl=child&&!!o.girl,skirted=woman||girl,top=o.top||(o.frock?'frock':'jacket'),lo=o.lod===0;
  const bh=o.bh||1,bw=o.bw||1,bd=1+(bw-1)*0.5,s=(child?0.68:woman?0.94:1)*bh,Y=v=>v*s,X=v=>v*s*bw,Z=v=>v*s*bd,belly=(o.belly||0)*(child?0:1);
  const bl=h=>{const k=h<0.92?0.3:h<1.06?1:h<1.24?0.85:h<1.3?0.3:0;return belly*k;},fz=h=>Z(0.126)+bl(h);
  const coat=o.coat||'#3a3a42',armC=skirted?((o.wtop==='wcoat')?(o.coat||'#f1ece0'):(o.sleeve||o.coat||'#f1ece0')):(top==='vest'||top==='overall')?(o.shirt||'#e8e4d8'):coat;
  const shY=Y(skirted?1.32:1.4),sk=o.skin||'#d4a47c';
  if(o.sleeve81&&fxOk&&!o.kimono&&!lo)g81Arm(true,armC,sk,shY,0.6);
  const dressTmp=!!o.dress81&&!o.kimono&&skirted&&fxOk;if(dressTmp)o.kimono=1;   // прямое платье 1920–60-х рисуется той же формой, что и кимоно (узкий силуэт)
  const m0=MLOD;let r;try{r=p0.call(this,M,o,frame);}finally{g81Arm(false);if(dressTmp)o.kimono=0;}MLOD=m0;
  if(!fxOk&&!o.hair81&&!o.sun81)return r;
  const mm=MLOD;MLOD=lo?0:1;
  try{// ноги: клёш или широкие брюки (ниже пояса — до поворота корпуса)
    if(fxOk&&!skirted&&o.flare81&&o.legs!=='shorts'&&!lo)g81Flare(M,o,Y,X,o.trousers||shade(coat,-0.15),o.flare81[0],o.flare81[1],lo);   // у дальнего плана клёш не рисуем: на спрайте его не видно
    const i0=M.F.length,hy=Y(skirted?1.46:1.52),hs=s*(child?1.25:1),hatOn=!!o.hat&&o.hat!=='kerchief'&&o.hat!=='bow',jk=!skirted&&(top==='jacket'||top==='frock'||top==='leather')&&t!=='gend';
    if(fxOk&&!lo){
      if(o.pads81)[-1,1].forEach(sd=>mRBox(M,sd*X(0.15)+(sd<0?-X(0.12):0),Y(1.36),-Z(0.1),sd*X(0.15)+(sd>0?X(0.12):0),Y(1.43),Z(0.1),0.03,skirted?(o.coat||'#f1ece0'):coat,'cloth'));
      if(jk&&o.lapel81){const wd=o.lapel81==='wide'?0.135:0.095,lc=shade(coat,o.top==='leather'?0.12:0.1);[-1,1].forEach(sd=>mGrid(M,[[[sd*0.045,Y(1.455),Y(0.08)],[sd*wd,Y(1.43),Y(0.07)]],[[sd*0.012,Y(1.08),fz(1.08)+0.004],[sd*(wd*0.62),Y(1.14),fz(1.14)+0.004]]].map(rw=>rw.map(q=>[q[0]*s*bw/s,q[1],q[2]])),lc,'cloth',{ref:()=>[0,Y(1.3),0],two:true}));}
      if(jk&&o.dbl81)[-1,1].forEach(sd=>{for(let k=0;k<3;k++)mLathe(M,[sd*X(0.065),Y(1.0+k*0.085),fz(1.0+k*0.085)+0.003],'z',[[Y(0.011),0],[0,Y(0.005)]],6,shade(coat,-0.45),'metal');});
      if(!skirted&&o.wcol81){const wc=o.shirt||'#f2efe6';[-1,1].forEach(sd=>mGrid(M,[[[sd*X(0.025),Y(1.46),Y(0.075)],[sd*X(0.085),Y(1.44),Y(0.068)]],[[sd*X(0.03),Y(1.3),fz(1.3)-0.004],[sd*X(0.15),Y(1.285),fz(1.285)-0.012]]],wc,'cloth',{ref:()=>[0,Y(1.3),0],two:true}));}
      if(o.stand81)mLathe(M,[0,Y(skirted?1.36:1.425),-Y(0.008)],'y',[[Y(0.058),0],[Y(0.056),Y(0.055)]],10,o.stand81,'cloth');   // стоячий воротничок
      if(o.hood81){mLathe(M,[0,Y(skirted?1.34:1.4),-Z(0.1)],'z',[[0.001,-Y(0.1)],[Y(0.085),-Y(0.09)],[Y(0.115),-Y(0.04)],[Y(0.1),Y(0.02)]],10,o.hood81,'cloth');}
      if(o.beads81)mTube(M,[[-X(0.06),Y(1.38),Z(0.078)],[-X(0.045),Y(1.27),Z(0.112)],[-X(0.02),Y(1.13),Z(0.123)],[0,Y(1.04),Z(0.124)+bl(1.04)],[X(0.02),Y(1.13),Z(0.123)],[X(0.045),Y(1.27),Z(0.112)],[X(0.06),Y(1.38),Z(0.078)]],Y(0.0085),4,o.beads81,'cloth');
      if(o.waist81&&skirted){const w=[];for(let k=0;k<=12;k++){const a=k/12*Math.PI*2;w.push([Math.cos(a)*X(0.178),Y(0.8),Math.sin(a)*X(0.178)]);}mTube(M,w,Y(0.016),4,o.waist81,'cloth');}
    }
    if(o.hair81&&(t!=='man'||!o.hat||o.hair81==='long')){g81Hair(M,o.hair81,0,hy,Y(0.005),hs,o.hair||'#3b2a1e',hatOn,lo);}
    if(o.sun81&&!lo)g81Sun(M,0,hy,Y(0.005),hs);
    if(o.stoop&&M.F.length>i0)mRotYZ(M,i0,[0,Y(0.95),0],o.stoop);
  }finally{MLOD=mm;}
  return r;};}
// ---------- экипаж ----------
{const c0=mCrew3;mCrew3=function(M,x,seatY,z,kit,mech,S,hand){
  if(!kit||(!kit.sleeve81&&!kit.sun81&&!kit.hair81&&!kit.hood81&&!kit.pads81&&!kit.collar81&&!(kit.f81&&kit.cap==='bare'&&S.style!=='moto')))return c0.apply(this,arguments);
  const hi=MLOD===1,B=typeof crewBuild==='function'?crewBuild(S,mech,kit):{bw:1,th:1,belly:0,head:1},th=B.th,y0=seatY+0.02,H=v=>y0+v*th,L=crewLook(S,mech),top=kit.top||'coat',coat=mech&&!kit.own?shade(kit.coat,-0.12):kit.coat,armC=top==='shirt'?(kit.shirt||'#d8d2c2'):coat,hs=B.head||1,hy=H(0.7)-0.02,hz=z-0.03;
  if(kit.sleeve81)g81Arm(true,armC,L.skin,y0+0.55*th+0.02,0.5);
  try{c0.apply(this,arguments);}finally{g81Arm(false);}
  const bw=B.bw,mm=MLOD;
  if(kit.f81&&kit.cap==='bare'&&S.style!=='moto'&&!kit.hair81)mLathe(M,[x,hy,hz],'y',[[0.085*hs,0.16*hs],[0.087*hs,0.2*hs],[0.058*hs,0.226*hs],[0,0.234*hs]],hi?14:7,L.hair,'cloth');   // без шапки — короткая стрижка, а не голая макушка
  if(kit.collar81)mLathe(M,[x,H(0.61),z-0.05],'y',[[0.06,0],[0.058,0.05*th]],10,kit.collar81,'cloth');
  if(kit.pads81&&hi)[-1,1].forEach(sd=>mRBox(M,x+sd*0.14*bw-(sd<0?0.1:0),H(0.56),z-0.12,x+sd*0.14*bw+(sd>0?0.1:0),H(0.62),z+0.02,0.02,coat,'cloth'));
  if(kit.hood81)mLathe(M,[x,H(0.6),z-0.13],'z',[[0.001,-0.1],[0.08,-0.09],[0.11,-0.04],[0.1,0.02]],10,kit.hood81,'cloth');
  if(kit.hair81)g81Hair(M,kit.hair81,x,hy,hz,hs,L.hair,(kit.cap&&kit.cap!=='bare'&&kit.cap!=='none')&&kit.cap!=='kerchief',!hi);
  if(kit.sun81&&hi)g81Sun(M,x,hy,hz,hs);
  MLOD=mm;};}
