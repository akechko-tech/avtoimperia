/* ===== 0.81 · 3D (81.6), партия 5: мотоциклы 1976–2000, мотороллер и мопед всех лет — облик уровня образца moto60 =====
   Виды (выбор по S.b и году; прежний строитель — motoModel3 / 46j3-moto80.js — остаётся для колясок mb1–mb3):
     moto80 — одиночка mb0/mb5/mb6 с 1976 года. Класс по кузову и мотору:
        road    (mb0)   дорожный 1970–80-х: бак-«кирпич», двойные дисковые тормоза спереди, литые колёса (с 1980; раньше спицы),
                        «четвёрка» с рёбрами, четыре глушителя (до 1982) или «4 в 1» с одним глушителем, малый козырёк по желанию;
        sport   (mb6)   спортивный 1980–90-х: обтекатель с козырьком и двумя фарами, нижняя панель, горбатый хвост, низкие «рули»,
                        перевёрнутая вилка с 1990-го, монтаж «4 в 1» под сиденье или сбоку; гонщик в кожаном комбинезоне, шлем закрытый;
        tour    (mb5)   туристический: большой обтекатель и стекло, боковые кофры и багажник, широкое двойное сиденье, спинка;
        cruiser (mb0 с V-образным мотором или легенда Harley/Indian): чоппер-круизер: длинная вилка, бак-«капля», низкое седло,
                        высокий руль, ноги вперёд, спицы, глубокие крылья, две хромовые трубы.
     scoot80 — мотороллер mb4: 1946–59 «капля» с боковыми крышками; 1960–79 штампованный кузов с прямоугольной фарой на руле;
               с 1980 пластиковый кожух, обтекатель руля, большие колёса (10 дюймов).
     moped80 — мопед mb7: до 1957 велосипед с моторчиком (Solex над колесом или Quickly у каретки); 1958–75 и далее «ступенька» из листа
               (Cub) с белым щитком и багажником; с 1976 (кроме Японии и Китая) — лёгкий «Мопед» с баком и педалями, литые колёса.
   Ездок — в одежде года: у дорожных куртка и шлем-«реактивка» (до 1984) или закрытый шлем, у спортивных комбинезон, у круизера жилет и бандана.
   Разброс легенд — b81Var (по S.lg; ключ — статья или id): у каждой не меньше шести видимых черт (рулевая колонка, бак, колёса, выпуск,
   обтекатель, седло, руль, фара, крылья, окраска). Без эмблем и копий конкретных моделей. */

B81_PICK.push(S=>{if(!S||S.style!=='moto'||typeof S.y!=='number')return '';
  if(S.b==='mb4')return 'scoot80';if(S.b==='mb7')return 'moped80';
  if(S.y>=1976&&(S.b==='mb0'||S.b==='mb5'||S.b==='mb6'||!S.b))return 'moto80';return '';});

// класс мотоцикла по кузову, мотору и легенде
function m80Cls(S,V){if(S.b==='mb6')return 'sport';if(S.b==='mb5')return 'tour';
  const key=V?V.key:(S.lg||'');if(/harley|hendee|indian|davidson/i.test(key)||['me12','me16','me5','me6','me10'].includes(S.me))return 'cruiser';
  return 'road';}
function m80Cyl(S,cls){let e=null;try{e=S.me&&typeof byId==='function'?byId(ENGINES,S.me):null;}catch(x){}
  const n=e&&e.cyl?e.cyl:(cls==='cruiser'?2:cls==='tour'?2:4);return n;}

// колесо: подробное — b81Wheel (X.WH); простое — шина и три перемычки (гонка вдали)
function m80Wheel(X,cx,cy,cz,r,tw,front){const {M,K,hi}=X;if(hi){X.WH(cx,cy,cz,r,tw/1.1,false,front);return;}
  M.wheels.push([cx,cy,cz,front?-r:r]);MTAG.w=M.wheels.length;
  mLathe(M,[cx,cy,cz],'x',[[r-0.04,-tw*0.45],[r,-tw*0.22],[r,tw*0.22],[r-0.04,tw*0.45]],10,K.tyre,'tyre',{ref:()=>[cx,cy,cz]});
  for(let k=0;k<3;k++){const a=k/3*Math.PI,d=[Math.sin(a),Math.cos(a)],q=[-d[1],d[0]],R=r-0.045,ee=0.007;
    mFace(M,[[cx,cy+d[0]*R+q[0]*ee,cz+d[1]*R+q[1]*ee],[cx,cy-d[0]*R+q[0]*ee,cz-d[1]*R+q[1]*ee],[cx,cy-d[0]*R-q[0]*ee,cz-d[1]*R-q[1]*ee],[cx,cy+d[0]*R-q[0]*ee,cz+d[1]*R-q[1]*ee]],'#aeb2b8','metal',null,true);}
  MTAG.w=0;}

// закрытый шлем или реактивка: эллипсоид с окном-козырьком (у реактивки лицо открыто)
function m80Helmet(M,cx,cy,cz,hs,col,full,hi,visor){const ax=0.138*hs,ay=0.155*hs,az=0.168*hs,c=[cx,cy,cz],nt=hi?12:4,np=hi?20:6,G=[];
  for(let i=0;i<=nt;i++){const t=i/nt*Math.PI,row=[];for(let j=0;j<=np;j++){const p=j/np*Math.PI*2;let x=Math.sin(t)*Math.cos(p)*ax,y=Math.cos(t)*ay,z=Math.sin(t)*Math.sin(p)*az;
      if(full&&y<-0.02*hs&&z>0){const k=Math.min(1,(-y-0.02*hs)/(0.12*hs));z+=0.03*hs*k;y-=0.012*hs*k;}   // подбородочная часть
      row.push([c[0]+x,c[1]+y,c[2]+z]);}G.push(row);}
  b81Grid(M,G,(i,j,q)=>{const dz=q[2]-cz,dy=q[1]-cy;const win=dz>0.07*hs&&dy>-0.04*hs&&dy<0.06*hs&&Math.abs(q[0]-cx)<0.1*hs;
    if(!full&&((dz>0.0&&dy<0.075*hs)||dy<-0.1*hs))return null;
    if(win){return {c:visor||'#1c242b',m:'glass',two:true};}
    return {c:col,m:'paint'};},()=>c);
}

B81_KINDS.moto80=function(X){const {M,S,K,hi,y}=X,hd=!!(typeof B81!=='undefined'&&B81.hd);
  const V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0,vp=(i,arr,def)=>V?V.pick(i,arr):def;
  const cls=m80Cls(S,V),sport=cls==='sport',tour=cls==='tour',cr=cls==='cruiser',road=cls==='road',race=!!S.num;
  const cyl=m80Cyl(S,cls),col=S.color||'#20304a',chrome='#cfd3d8',alu=vp(21,['#b7bbc0','#2a2b2e','#8f959c'],'#b7bbc0'),blk='#141416',dk='#1a1b1d',lth='#2b211b',cast=sport||(y>=1980&&!cr)||(cr&&y>=1993);
  const eAlu=cyl===4?(y>=1984&&!tour?vp(22,['#2a2b2e','#b7bbc0'],'#2a2b2e'):'#b7bbc0'):(cr?'#b7bbc0':alu);
  // размеры класса; легенды разбросом
  const r=(sport?0.31:cr?0.345:0.335)*vs(1,0.95,1.06),rR=(sport?0.32:cr?0.325:0.34)*vs(23,0.96,1.05),wb=(sport?1.4:cr?1.64:tour?1.55:1.46)*vs(0,0.95,1.06),zF=wb/2,zR=-wb/2;
  const twF=(sport?0.11:cr?0.085:0.1)*vs(17,0.9,1.12),twR=(sport?0.17:cr?0.15:tour?0.15:0.14)*vs(24,0.9,1.12);
  const rk=(sport?0.4:cr?(V&&V.r(9)>0.6||(!V&&y>=1976&&false)?0.64:0.56):tour?0.47:0.46)+vo(7,-0.03,0.05),Lf=(sport?0.45:cr?0.6:tour?0.5:0.47)*vs(8,0.95,1.08),hl=0.14,sk=Math.sin(rk),ck=Math.cos(rk);
  const HB=[zF-sk*Lf,r+ck*Lf],HT=[HB[0]-sk*hl,HB[1]+ck*hl],sy=(sport?0.815:cr?0.68:0.8)+vo(13,-0.025,0.03);
  X.setWt(!hi?'disc':cast?'alloy':'wire');
  // колёса и протектор
  m80Wheel(X,0,r,zF,r,twF,true);m80Wheel(X,0,rR,zR,rR,twR,false);M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:i?twR:twF,wi:i+1}));
  const P=(x,q)=>[x,q[1],q[0]],tb=(a,b,rr,c,m)=>X.tube([a,b],rr||0.016,c||blk,m||'paint');
  const SGp=hi?10:5;
  // ---------- рама: рулевая, верхняя балка, колыбель (у спортивной — две алюминиевые балки), маятник ----------
  const PV=[zR+0.5*(sport?0.95:1),(sport?0.4:0.36)],SN=[zR+0.2,sy-0.07],fc=sport&&y>=1984?'#a9aeb4':blk,fcm=sport&&y>=1984?'metal':'paint';
  X.tube([P(0,HB),P(0,HT)],0.032,blk,'paint');
  if(sport){[-1,1].forEach(sd=>{X.tube([[sd*0.06,HT[1]-0.03,HT[0]-0.02],[sd*0.1,HT[1]-0.1,HT[0]-0.25],[sd*0.1,PV[1]+0.28,PV[0]+0.1],[sd*0.1,PV[1],PV[0]]],0.027,fc,fcm);
      X.tube([[sd*0.08,PV[1]+0.18,PV[0]+0.05],[sd*0.06,SN[1],SN[0]+0.05],[sd*0.06,SN[1]+0.02,zR+0.05]],0.016,blk,'paint');});}
  else{X.tube([P(0,HT),P(0,SN)],cr?0.022:0.02,blk,'paint');
    [-1,1].forEach(sd=>{X.tube([[sd*0.02,HB[1],HB[0]],[sd*0.07,0.5,HB[0]-0.14],[sd*0.1,0.2,HB[0]-0.34],[sd*0.1,0.2,PV[0]+0.05],[sd*0.085,PV[1],PV[0]]],0.017,blk,'paint');
      X.tube([[sd*0.085,PV[1],PV[0]],[sd*0.075,SN[1]-0.01,SN[0]],[sd*0.09,SN[1]+0.01,zR+0.08]],0.016,blk,'paint');});}
  // маятник: две рычага и поперечина; хромированная цепь не нужна, хром — только амортизаторы
  const swW=sport?0.1:0.095;[-1,1].forEach(sd=>{if(sport&&hi){mRBox(M,sd*swW-0.022,PV[1]-0.045,zR,sd*swW+0.022,PV[1]+0.045,PV[0],0.012,fc,fcm,2);mRBox(M,sd*swW-0.02,rR-0.04,zR-0.01,sd*swW+0.02,rR+0.04,zR+0.18,0.01,fc,fcm,2);}
    else{X.tube([[sd*swW,PV[1]-0.01,PV[0]],[sd*swW,rR+0.01,zR+0.22],[sd*swW,rR,zR]],sport?0.026:0.019,blk,'paint');}});
  X.tube([[-swW,PV[1]-0.01,PV[0]-0.06],[swW,PV[1]-0.01,PV[0]-0.06]],0.016,blk,'paint');
  // амортизаторы: двойные с пружиной (дорожный, туристический, круизер) или моно под сиденьем (спортивный)
  const spr=(a,b,rd,c)=>{if(!hi)return;const d=b81sub(b,a),L=Math.hypot(d[0],d[1],d[2]);b81Rev(M,a,d,[[0.012,0],[0.016,0.04*L],[rd,0.1*L]].concat(Array.from({length:hi?8:3},(_,k)=>[k%2?rd*0.9:rd,L*(0.2+k*0.08)])).concat([[0.016,0.88*L],[0.012,L]]),hi?8:5,c,'metal');};
  if(sport)X.tube([[0,PV[1]+0.02,PV[0]-0.03],[0,sy-0.1,zR+0.3]],0.026,'#d3b130','paint');
  else [-1,1].forEach(sd=>{const a=[sd*(cr?0.14:0.2),rR+(cr?0.06:0.1),zR+(cr?0.18:0.24)],b=[sd*(cr?0.11:0.14),sy-(cr?0.0:0.06)+(cr?-0.02:0.02),zR+(cr?0.1:0.2)];X.tube([a,b],0.013,chrome,'chrome');spr(a,b,cr?0.03:0.034,chrome);});
  // вилка: стойки (хром у классики, золото у перевёрнутой с 1990-го), нижние ноги, траверсы, гофры
  const inv=sport&&y>=1990||(road&&y>=1992&&vo(25,0,1)>0.5),ax=[-sk,ck];
  const fkP=t=>[HB[0]+(zF-HB[0])*t,HB[1]+(r-HB[1])*t];
  [-1,1].forEach(sd=>{const top=[HT[0]-sk*0.04,HT[1]+ck*0.04],mid=fkP(0.52),bot=[zF,r];
    X.tube([[sd*0.088,top[1],top[0]],[sd*0.088,mid[1],mid[0]]],inv?0.027:0.02,inv?'#d3b130':chrome,inv?'metal':'chrome');
    X.tube([[sd*0.088,mid[1],mid[0]],[sd*0.088,bot[1]+0.03,bot[0]]],inv?0.02:0.027,inv?'#caced2':alu,'metal');
    if(!inv&&hi){const g0=fkP(0.2),g1=fkP(0.48);for(let k=0;k<4;k++){const t=k/3,p=[g0[0]+(g1[0]-g0[0])*t,g0[1]+(g1[1]-g0[1])*t];b81Rev(M,[sd*0.088,p[1],p[0]],[0,ck,-sk],[[0.022,-0.008],[0.03,0],[0.022,0.008]],8,blk,'matte');}}
    if(hi)b81Rev(M,[sd*0.088,r,zF],[1,0,0],[[0.034,-0.016],[0.034,0.016]],10,alu,'metal');});
  [[0.06,0.0],[0.36,0.0]].forEach(([t,_],i)=>{const q=i?fkP(0.25):[HT[0]-sk*0.02,HT[1]+ck*0.03];mRBox(M,-0.11,q[1]-0.02,q[0]-0.035,0.11,q[1]+0.02,q[0]+0.035,0.012,i?alu:chrome,i?'metal':'chrome');});
  // тормоза: два диска спереди с суппортами (с 1970-х), диск сзади; диски у колеса — снаружи шины
  if(hi)[-1,1].forEach(sd=>{const dx=sd*0.045;b81Rev(M,[dx,r,zF],[1,0,0],[[r*0.5,-0.003],[r*0.5,0.003]].map(a=>[a[0],a[1]]),hi?24:10,'#9ea3a8','metal');
    b81Rev(M,[dx,r,zF],[1,0,0],[[r*0.5,0],[r*0.28,0]],hi?24:10,'#8e9398','metal');
    const ca=[sd*0.066,r+r*0.38,zF-0.03];mRBox(M,ca[0]-0.018,ca[1]-0.045,ca[2]-0.04,ca[0]+0.018,ca[1]+0.045,ca[2]+0.04,0.014,sport?'#c8a028':'#2a2b2e',sport?'metal':'paint',2);});
  if(hi){b81Rev(M,[0.05,rR,zR],[1,0,0],[[rR*0.46,0],[rR*0.46,0.006]],24,'#8e9398','metal');mRBox(M,0.04,rR+0.1,zR+0.1,0.07,rR+0.15,zR+0.15,0.01,'#2a2b2e','paint',2);}
  // ---------- бак, седло, хвост ----------
  const tz0=zR+(cr?0.64:0.6),tz1=HT[0]-(cr?0.0:0.03),tLen=tz1-tz0,tzs=[0,0.06,0.2,0.4,0.6,0.8,0.94,1].map(u=>tz0+tLen*u);
  const tT=sport?[0.10,0.16,0.19,0.19,0.17,0.14,0.11,0.09]:cr?[0.17,0.22,0.255,0.25,0.22,0.17,0.1,0.06]:[0.12,0.17,0.2,0.2,0.18,0.155,0.12,0.1],
    tB=cr?[0.05,0.04,0.02,0.0,0.0,0.0,0.01,0.03]:[-0.03,-0.03,-0.03,-0.03,-0.03,-0.02,-0.01,0.0],
    tW=(cr?[0.08,0.14,0.18,0.185,0.17,0.13,0.07,0.04]:sport?[0.09,0.16,0.19,0.19,0.17,0.13,0.09,0.06]:[0.09,0.16,0.18,0.185,0.17,0.14,0.1,0.07]).map(v=>v*vs(2,0.88,1.18));
  const tTop=b81Mono(tzs.map((z,i)=>[z,sy+tT[i]+vo(26,-0.02,0.03)])),tBot=b81Mono(tzs.map((z,i)=>[z,sy+tB[i]])),tWd=b81Mono(tzs.map((z,i)=>[z,tW[i]]));
  const tsec=(z,a)=>{const w=tWd(z),h=(tTop(z)-tBot(z))/2;return b81Ell(w,h,(tTop(z)+tBot(z))/2,cr?2.2:2.6)(a);};
  const stripe=V?V.r(27)>0.55:false,tc2=V?vp(28,['#e8e4d8','#c9a24a','#1a1a1c','#b3140c'],'#e8e4d8'):'#e8e4d8';
  const zsT=tzs.concat(hi?[0.1,0.3,0.5,0.7,0.88].map(u=>tz0+tLen*u):[]).sort((a,b)=>a-b);
  b81Pod(M,hi?zsT:[tzs[0],tzs[2],tzs[4],tzs[6],tzs[7]],tsec,col,'paint',{K:hi?24:7,cls:stripe?(i,j,c)=>{const dx=Math.abs(c[0]);return {c:dx<0.025?tc2:col,m:'paint'};}:undefined});
  // колено-накладки, пробка бака, ленты
  if(hi)[-1,1].forEach(sd=>{const sp=(z,yv)=>{const w=tWd(z),h=(tTop(z)-tBot(z))/2,cy=(tTop(z)+tBot(z))/2,q=Math.max(-0.95,Math.min(0.95,(yv-cy)/h)),a=Math.asin(q),pt=tsec(z,sd>0?a:Math.PI-a);return [[pt[0],pt[1],z],b81nrm([pt[0]-0,(pt[1]-cy)*0.5,0])];};
    b81Patch(M,sp,tz0+tLen*0.22,tz0+tLen*0.6,sy-0.04,sy+0.07,2,2,0.004,'#1c1c1e','matte');});
  if(!sport&&hi)b81Rev(M,[0,tTop(tz0+tLen*0.42)+0.002,tz0+tLen*0.42],[0,1,0],[[0.04,0],[0.04,0.012],[0.03,0.02],[0.001,0.022]],hi?14:6,chrome,'chrome');
  // седло: водительское и пассажирское, ступенька; спортивный — «горб» хвоста
  const sz0=zR+0.02,sz1=tz0+0.06,sWd=vs(16,0.85,1.2),sTop=b81Mono(sport?[[sz0,sy+0.12],[sz0+0.18,sy+0.115],[sz0+0.3,sy+0.04],[sz0+0.6,sy-0.005],[sz1,sy+0.0]]:cr?[[sz0,sy+0.05],[sz0+0.2,sy+0.045],[sz0+0.38,sy-0.01],[sz0+0.55,sy-0.03],[sz1,sy-0.005]]:[[sz0,sy+0.045],[sz0+0.25,sy+0.04],[sz0+0.4,sy+0.01],[sz0+0.58,sy-0.005],[sz1,sy+0.0]]),
    sWx=b81Mono(sport?[[sz0,0.045],[sz0+0.1,0.1],[sz0+0.35,0.14],[sz1,0.12]]:[[sz0,tour?0.1:0.09],[sz0+0.1,0.13],[sz0+0.4,0.155],[sz1,0.13]]);
  const szs=[sz0,sz0+0.03,sz0+0.12,sz0+0.3,sz0+0.45,sz0+0.6,sz1].filter(z=>z<=sz1).concat(hi?[sz0+0.2,sz0+0.37,sz0+0.52]:[]).sort((a,b)=>a-b);
  b81Pod(M,hi?szs:[sz0,sz0+0.12,sz0+0.4,sz1],(z,a)=>{const w=sWx(z)*sWd,top=sTop(z),h=sport?0.07:0.055;const [x,yv]=b81Ell(w,h,top-h,3)(a);return [x,Math.max(yv,top-h*1.5)];},sport?col:'#18181a',sport?'paint':'leather',{K:hi?18:6});
  if(sport){// хвостовая накладка над пассажирским местом: сиденье пассажира под крышкой
    b81Pod(M,[sz0-0.04,sz0,sz0+0.2,sz0+0.34],(z,a)=>{const k=Math.min(1,Math.max(0,(z-(sz0-0.04))/0.06)),w=(0.04+0.1*k)*sWd,top=sTop(z)+0.005;return b81Ell(w,0.05,top-0.045,2.6)(a);},col,'paint',{K:hi?18:8});}
  else b81Rib(M,t=>{const z=sz0+(sz1-sz0)*t;return [[0,sTop(z)+0.004,z],[0,1,0]];},0,1,hi?8:4,0.012,0.001,'#2c2c2e','matte');
  // боковые крышки, ящик под сиденьем, задние указатели
  [-1,1].forEach(sd=>{if(!sport)mRBox(M,sd>0?0.06:-0.15,sy-0.2,zR+0.12,sd>0?0.15:-0.06,sy-0.04,zR+0.5,0.025,col,'paint',hi?3:2);});
  // ---------- крылья: переднее — хромированное или в цвет, заднее — короткое, с фонарём и номером ----------
  const fAr=vs(12,0.92,1.12),fwS=vs(6,0.8,1.25);
  {const fa=[],N=hi?14:4,len=sport?0.9:cr?1.1:1.0,a0=sport?-0.1:cr?-0.5:-0.35;for(let k=0;k<=N;k++){const a=a0+k/N*(Math.PI*(sport?0.55:cr?0.72:0.62))*(len);fa.push([r+Math.sin(a+0.2)*(r+0.045)*fAr,zF+Math.cos(a+0.2)*(r+0.045)*fAr]);}
    mSweep(M,0,fa.reverse(),(cr?0.15:sport?0.13:0.12)*fwS,cr?0.04:0.03,cr||road&&y<1984?chrome:col,[r,zF],{mat:cr||road&&y<1984?'chrome':'paint'});
    if(sport)[-1,1].forEach(sd=>X.tube([[sd*0.07,r+0.2,zF+0.2],[sd*0.088,r+0.04,zF+0.0]],0.008,blk,'paint'));
    else [-1,1].forEach(sd=>X.tube([[sd*0.065,r,zF],[sd*0.088,r+0.27,zF+0.17]],0.007,chrome,'chrome'));}
  {const ra=[],N=hi?12:4,rs=sport?0.4:cr?0.7:0.5;for(let k=0;k<=N;k++){const a=Math.PI*0.2+k/N*Math.PI*rs;ra.push([rR+Math.sin(a)*(rR+0.05),zR+Math.cos(a)*(rR+0.05)]);}
    mSweep(M,0,ra,(cr?0.2:0.16)*fwS,0.03,cr?chrome:col,[rR,zR],{mat:cr?'chrome':'paint'});}
  // задний фонарь, номерной знак и указатели поворота
  const tl=sport?[0,sy+0.04,zR-0.2]:[0,rR+0.4,zR-rR-0.08];
  MTAG.l=1;b81Rev(M,[0,tl[1],tl[2]-0.015],[0,0.05,-1],hi?[[0.04,-0.03],[0.05,0],[0.035,0.02],[0,0.026]]:[[0.05,0],[0.001,0.026]],hi?12:6,'#b3140c','lens');MTAG.l=0;M.lamps.push([0,tl[1],tl[2]-0.04]);
  if(hi||race)b81Plate(M,(x,yv)=>[[x,yv,zR-rR-0.02],[0,0.15,-1]],-0.1,0.1,rR+0.22,rR+0.34,race?{num:S.num}:undefined);else mRBox(M,-0.1,rR+0.22,zR-rR-0.03,0.1,rR+0.34,zR-rR-0.02,0.004,'#ecebe4','paint');
  const amb='#e0901a';if(hi)[[-1,1],[1,1]].forEach(([sd])=>{MTAG.l=1;b81Rev(M,[sd*0.14,tl[1]-0.05,tl[2]+0.0],[sd*0.3,0,-1],[[0.02,-0.008],[0.025,0],[0.018,0.02],[0,0.024]],6,amb,'lens');MTAG.l=0;X.tube([[sd*0.1,tl[1]-0.03,tl[2]+0.06],[sd*0.14,tl[1]-0.05,tl[2]]],0.005,blk,'paint');});
  // ---------- мотор и выпуск ----------
  const ez=(HB[0]+PV[0])/2-(cr?0.02:0.04),ey=0.4;
  const fins=(a,b,r0,r1,n,c,m,seg)=>{const d=b81sub(b,a),L=Math.hypot(d[0],d[1],d[2]),pr=[[r0,0]];for(let k=0;k<n;k++){const t=(0.1+0.88*k/n)*L;pr.push([r0,t],[r1,t+0.002*L],[r1,t+0.45*L/n],[r0,t+0.46*L/n]);}pr.push([r1*0.92,L]);return b81Rev(M,a,d,pr,seg,c,m);};
  const caseC=sport?'#2a2b2e':eAlu;
  b81Pod(M,hi?[ez-0.26,ez-0.22,ez-0.1,ez+0.1,ez+0.2,ez+0.24]:[ez-0.26,ez-0.1,ez+0.1,ez+0.24],(z,a)=>b81Ell(0.12*(cyl>=4?1.2:1),0.1,ey-0.07,3)(a),caseC,'metal',{K:hi?18:6});
  if(cyl>=4){const xs=[-0.105,-0.035,0.035,0.105],tl2=0.32;xs.forEach(x=>{if(hi)fins(b81add([x,ey+0.03,ez+0.02],[0,1,0],0),[x,ey+0.03+tl2*0.96,ez+0.02+tl2*0.28],0.036,0.048,6,eAlu,'metal',10);
      else b81Rev(M,[x,ey+0.03,ez+0.02],[0,0.96,0.28],[[0.04,0],[0.04,tl2]],5,eAlu,'metal');});
    mRBox(M,-0.14,ey+0.33,ez+0.07,0.14,ey+0.38,ez+0.2,0.02,y>=1984&&!tour?'#26272a':eAlu,'metal',hi?3:2);   // крышка клапанов
    if(hi)xs.forEach(x=>mRBox(M,x-0.024,ey+0.32,ez+0.05,x+0.024,ey+0.34,ez+0.22,0.008,eAlu,'metal',2));}
  else if(cr){// V-твин: два цилиндра в плоскости рамы — вперёд и назад от вертикали
    [[-0.42,0.0,-0.0],[0.42,0.0,0.0]].forEach(([an])=>{const dz=Math.sin(an),dy=Math.cos(an),b=[0,ey+0.03,ez+0.0+(an<0?0.0:0.0)];
      fins([0,ey+0.03,ez+0.03*Math.sign(an)],[0,ey+0.03+0.3*dy,ez+0.03*Math.sign(an)+0.3*dz],0.07,0.092,hi?7:1,eAlu,'metal',hi?14:6);
      const q=[0,ey+0.03+0.31*dy,ez+0.03*Math.sign(an)+0.31*dz];if(hi)b81Rev(M,q,[0,dy,dz],[[0.08,0],[0.082,0.03],[0.06,0.055],[0.001,0.06]],14,'#2a2b2e','metal');});}
  else{// двойной «твин» рядный / оппозитный / одиночка — цилиндры вертикально вперёд
    const xs=cyl===2?(tour?[-0.22,0.22]:[-0.05,0.05]):[0];xs.forEach(x=>{const dz=tour?0:0.3,dy=tour?0:0.95;
      if(tour)fins([x*0.5,ey,ez],[x,ey,ez],0.065,0.09,hi?6:1,eAlu,'metal',hi?14:6);else fins([x,ey+0.03,ez+0.02],[x,ey+0.03+0.3*dy,ez+0.02+0.3*dz],0.052,0.07,hi?6:1,eAlu,'metal',hi?12:6);});}
  // картер/сцепление: круглые крышки
  b81Rev(M,[0.125*(cyl>=4?1.15:1),ey-0.04,ez-0.08],[1,0,0],[[0.08,0],[0.085,0.012],[0.07,0.02],[0.001,0.022]],hi?18:8,'#c9cdd2','chrome');
  if(hi)b81Rev(M,[-0.125*(cyl>=4?1.15:1),ey-0.03,ez+0.0],[-1,0,0],[[0.06,0],[0.064,0.01],[0.05,0.018],[0.001,0.02]],16,'#a9aeb4','metal');
  // цепь слева на заднюю звёздочку, звёздочка ведущая у картера
  const spx=-0.09;tb([spx,ey-0.07,ez-0.16],[spx,rR+0.05,zR+0.0],0.007,'#2a2b2e','metal');tb([spx,ey-0.14,ez-0.16],[spx,rR-0.05,zR],0.007,'#2a2b2e','metal');
  if(hi)b81Rev(M,[spx,rR,zR],[1,0,0],[[rR*0.4,0],[rR*0.4,0.008]],18,'#9a9fa5','metal');
  // выпуск
  const four=cyl>=4&&(V?(V.r(30)>0.5?y<1988:y<1982):y<1982);M.exh=[];
  const mfl=vs(15,0.8,1.3),mfr=vs(14,0.85,1.2);
  const muff=(x,yv,z,ln,rd,c,tilt)=>{b81Rev(M,[x,yv,z],[0,tilt||0.04,-1],hi?[[0.018,0],[rd,0.05],[rd*1.02,0.1*ln],[rd*1.02,ln*0.92],[rd*0.8,ln],[0.001,ln]]:[[0.018,0],[rd,0.12*ln],[rd,ln*0.94],[0.001,ln]],hi?14:5,c||chrome,c?'metal':'chrome');M.exh.push([x,yv,z-ln-0.02]);};
  if(cyl>=4&&four){// четыре трубы в два «глушителя» с каждой стороны (два сверху, два снизу — «четыре глушителя»)
    [-1,1].forEach(sd=>{(hi?[0.11,0.2]:[0.15]).forEach((yy,i)=>{const x=sd*(0.14+i*0.02),y0=0.2+yy;X.tube([[sd*(0.035+i*0.07),ey+0.17,ez+0.28],[sd*0.1*(1+i),ey-0.02,ez+0.34],[sd*(0.18+0.03*i),ey-0.16-i*0.01,ez+0.2],[sd*(0.2+0.02*i),y0,zR+0.6],[x*1.3+sd*0.07,y0,zR+0.28]].slice(0,5),0.016,chrome,'chrome');
        muff(sd*(0.19+0.02*i)*1.25,y0+0.0,zR+0.52,0.5*mfl,0.042*mfr,chrome,0.03*(i?1:0.4));});});}
  else if(cyl>=4){// «4 в 1»: четыре коллектора в общий, под мотором, и один глушитель справа (у спортивного — банка под сиденьем)
    const ys=ey-0.2;[-1.5,-0.5,0.5,1.5].forEach(k=>{X.tube([[k*0.07,ey+0.17,ez+0.24],[k*0.055,ey-0.0,ez+0.28],[k*0.02,ys,ez+0.2],[0.02,ys+0.0,ez-0.1]],0.0145,chrome,'chrome');});
    X.tube([[0.0,ys,ez-0.12],[0.02,ys,ez-0.28]],0.03,chrome,'chrome');
    if(sport&&y>=1990){X.tube([[0.02,ys,ez-0.28],[0.1,ys+0.1,PV[0]-0.1],[0.14,PV[1]+0.2,zR+0.25]],0.03,chrome,'chrome');muff(0.14,PV[1]+0.2,zR+0.25,0.34*mfl,0.056*mfr,'#3a3d42',0.5);}
    else{X.tube([[0.02,ys,ez-0.28],[0.18,ys+0.04,zR+0.5]],0.03,chrome,'chrome');muff(0.19,ys+0.06,zR+0.5,0.55*mfl,0.056*mfr,sport?'#3a3d42':undefined,0.03);}}
  else if(cr){// две хромовые трубы с одной стороны, прямые «драг»-трубы (или «рыбий хвост»)
    [-1,1].forEach(sd=>{const hi2=sd>0?0.0:0.06;X.tube([[sd*0.05,ey+0.12,ez+0.2],[sd*0.14,ey-0.05,ez+0.3],[sd*0.21,0.26+hi2,ez+0.0],[sd*0.2,0.27+hi2,zR+0.6],[sd*0.22,0.3+hi2,zR+0.2]],0.019,chrome,'chrome');
      muff(sd*0.215,0.32+hi2+0.02,zR+0.58,0.46*mfl,0.046*mfr,undefined,0.1);});}
  else{// малый твин/боксёр: две трубы и два глушителя по бокам
    [-1,1].forEach(sd=>{X.tube([[sd*0.06,ey+0.12,ez+0.2],[sd*0.1,ey-0.03,ez+0.32],[sd*0.17,0.28,ez+0.1],[sd*0.2,0.3,zR+0.5]],0.019,chrome,'chrome');muff(sd*0.205,0.32,zR+0.45,0.5*mfl,0.048*mfr,undefined,0.05);});}
  // подножки и рычаг переключения, педаль тормоза, боковая подставка
  const pegZ=cr?HB[0]-0.12:sport?zR+0.55:ez-0.06,pegY=cr?0.27:sport?0.46:0.3;[-1,1].forEach(sd=>{tb([sd*0.1,pegY,pegZ+0.02],[sd*0.26,pegY,pegZ],0.011,blk);tb([sd*0.19,pegY,pegZ],[sd*0.28,pegY,pegZ],0.018,blk,'leather');
    if(sport&&hi)tb([sd*0.2,pegY+0.02,pegZ-0.03],[sd*0.2,pegY+0.11,zR+0.45],0.008,'#2a2b2e','metal');});
  if(hi){tb([-0.16,pegY+0.02,pegZ+0.12],[-0.24,pegY+0.02,pegZ+0.17],0.008,chrome,'chrome');tb([0.18,pegY+0.04,pegZ-0.08],[0.22,pegY+0.02,pegZ-0.16],0.01,chrome,'chrome');}
  // ---------- руль: класс определяет форму; рычаги, переключатели, зеркала, приборы ----------
  const bW=vs(4,0.88,1.15),bH=vo(18,-0.03,0.07),bc=[HT[0]-sk*0.045,HT[1]+ck*0.07];
  let bar,gp;   // gp — (z, y, x) конца ручки, для рук
  if(sport){bar=[[0.095,-0.12,0.0],[0.2,-0.14,0.03],[0.27,-0.15,-0.0]];gp=[0.265,bc[1]-0.15,bc[0]-0.0];
    [-1,1].forEach(sd=>X.tube(bar.map(q=>[sd*q[0]*bW,bc[1]+q[1]+bH,bc[0]+q[2]]),0.0125,chrome,'chrome'));}
  else{const B=cr?(V&&V.r(10)>0.7?[[0.4,0.56,-0.12],[0.38,0.4,-0.18],[0.28,0.17,-0.12],[0.1,0.1,-0.04]]:[[0.46,0.24,-0.28],[0.4,0.19,-0.2],[0.26,0.1,-0.1],[0.1,0.07,-0.03]]):tour?[[0.43,0.2,-0.24],[0.36,0.19,-0.16],[0.2,0.11,-0.07],[0.08,0.08,-0.02]]:[[0.42,0.15,-0.16],[0.34,0.14,-0.12],[0.16,0.1,-0.04],[0.06,0.08,-0.01]];
    const m=B.map(q=>[q[0]*bW,q[1]+bH,q[2]]);X.tube(m.map(q=>[-q[0],bc[1]+q[1],bc[0]+q[2]]).concat(m.slice().reverse().map(q=>[q[0],bc[1]+q[1],bc[0]+q[2]])),0.0125,cr||road&&y<1984?chrome:blk,cr||road&&y<1984?'chrome':'paint');
    gp=[B[0][0]*bW,bc[1]+B[0][1]+bH,bc[0]+B[0][2]];gp=[gp[0],gp[1],gp[2]];}
  const gX=sport?gp[0]*bW:gp[0],gY=gp[1],gZ=gp[2];
  [-1,1].forEach(sd=>{const e=sport?[sd*0.27*bW,bc[1]-0.15+bH,bc[0]]:[sd*gX,gY,gZ],d=sport?[0,0,-0.1]:[0,-0.005,-0.1];
    X.tube([[e[0]-sd*0.1,e[1],e[2]+0.01],e],0.022,blk,'leather');if(hi)mLathe(M,[e[0]+sd*0.003,e[1],e[2]],'x',[[0.024,0],[0.02,sd*0.012],[0,sd*0.014]],8,blk,'leather');
    if(hi)X.tube([[e[0]-sd*0.12,e[1]+0.005,e[2]+0.03],[e[0]-sd*0.06,e[1]+0.03,e[2]+0.1],[e[0]-sd*0.02,e[1]+0.01,e[2]+0.08]],0.0065,chrome,'chrome');
    if(hi)mRBox(M,e[0]-sd*0.17-0.025,e[1]-0.02,e[2]-0.03,e[0]-sd*0.17+0.025,e[1]+0.02,e[2]+0.03,0.01,'#1a1a1c','paint',2);   // блок переключателей
    // зеркала на стойках (у обтекателя — на нём)
    if(!sport&&!tour&&hi){X.tube([[e[0]-sd*0.13,e[1]+0.01,e[2]+0.02],[e[0]-sd*0.17,e[1]+0.2,e[2]-0.02]],0.005,chrome,'chrome');b81Rev(M,[e[0]-sd*0.17,e[1]+0.21,e[2]-0.025],[0,0.15,-1],[[0.045,-0.01],[0.05,0.0],[0,0.012]],hi?12:6,chrome,'chrome');}});
  // ---------- фара: круглая на кронштейнах (дорожный, круизер) или в обтекателе ----------
  const lS=vs(5,0.85,1.2);let eyeTop=bc[1]+0.14;
  if(!sport&&!tour){const hc=[0,HT[1]-0.02,HT[0]+0.1];
    const sq=y>=1984&&road&&V?V.r(29)>0.6:false;
    b81Rev(M,hc,[0,0,1],hi?[[0.001,-0.13],[0.07*lS,-0.12],[0.1*lS,-0.06],[0.108*lS,0.0],[0.1*lS,0.02]]:[[0.001,-0.13],[0.1*lS,-0.05],[0.108*lS,0.02]],hi?18:6,cr||road&&y<1990?chrome:blk,cr||road&&y<1990?'chrome':'paint');
    if(hi)b81Lamp(M,[0,hc[1],hc[2]+0.012],[0,0,1],0.092*lS,{rim:cr?chrome:'#d3d7dc',l:2});else{MTAG.l=2;b81Rev(M,[0,hc[1],hc[2]+0.02],[0,0,1],[[0.092*lS,0],[0.001,0.012]],6,'#eef0ea','lens');MTAG.l=0;}
    [-1,1].forEach(sd=>{X.tube([[sd*0.08,HT[1]-0.1,HT[0]+0.02],[sd*0.12,hc[1],hc[2]-0.03]],0.01,chrome,'chrome');X.tube([[sd*0.12,hc[1],hc[2]-0.03],[sd*0.13,hc[1]-0.01,hc[2]-0.1]],0.01,blk,'paint');
      if(hi){MTAG.l=2;b81Rev(M,[sd*0.14,hc[1]-0.07,hc[2]-0.02],[sd*0.3,0,1],[[0.02,-0.008],[0.026,0],[0.018,0.02],[0,0.024]],6,amb,'lens');MTAG.l=0;X.tube([[sd*0.09,hc[1]-0.06,hc[2]-0.05],[sd*0.14,hc[1]-0.07,hc[2]-0.02]],0.005,blk,'paint');}});
    // приборы: спидометр и тахометр на траверсе (круизер — один на баке)
    if(!hi){}else if(cr){mLathe(M,[0,tTop(tz0+tLen*0.78)+0.004,tz0+tLen*0.78],'y',[[0.05,0],[0.052,0.008],[0.045,0.02],[0.001,0.022]],hi?14:6,chrome,'chrome');b81Gauge(M,[0,tTop(tz0+tLen*0.78)+0.024,tz0+tLen*0.78],[0,1,0.1],0.04,{val:0.3,ticks:14});}
    else if(hi)[-0.062,0.062].forEach((x,i)=>{const g=[x,HT[1]+0.1,HT[0]-0.07];b81Rev(M,g,[0,0.55,0.84],[[0.001,-0.045],[0.046,-0.04],[0.052,0.0],[0.046,0.005]],hi?14:6,'#1a1a1c','paint');b81Gauge(M,[g[0],g[1],g[2]],[0,0.55,0.84],0.042,{val:i?0.5:0.3,ticks:16});});
    if(road&&(V?V.r(20)>0.45:false))b81Grid(M,[[[-0.2,HT[1]+0.05,HT[0]+0.2],[0.2,HT[1]+0.05,HT[0]+0.2]],[[-0.18,HT[1]+0.22,HT[0]+0.1],[0.18,HT[1]+0.22,HT[0]+0.1]],[[-0.15,HT[1]+0.32,HT[0]+0.0],[0.15,HT[1]+0.32,HT[0]+0.0]]],()=>({c:'#7a8a92',m:'glass',two:true}),()=>[0,HT[1],HT[0]-1]);}
  // ---------- обтекатель (спортивный и туристический): тело по сечениям, стекло, фары, зеркала, приборы ----------
  if(sport||tour){const zN=zF+(sport?0.12:0.04)*vs(11,0.9,1.15),zB=sport?tz0+0.05:tz0+0.15,fw=(sport?0.2:0.29)*vs(19,0.9,1.12),ft=sport?HT[1]+0.1:HT[1]+0.24*vs(31,0.9,1.2),fb0=sport?r*2+0.07:r*2+0.1,fbB=sport?0.26:0.5;
    const mono2=P=>b81Mono(P.slice().sort((a,b)=>a[0]-b[0])),fz=[zN,zN-0.04,zN-0.14,zN-0.3,zN-0.5,zN-0.7,zB+0.1,zB],fwf=mono2([[zN,0.05],[zN-0.04,0.1],[zN-0.14,fw*0.72],[zN-0.3,fw*0.93],[zN-0.5,fw],[zN-0.7,fw*0.97],[zB+0.1,fw*0.86],[zB,fw*0.6]]),
      ftf=mono2([[zN,ft-0.1],[zN-0.04,ft-0.06],[zN-0.14,ft-0.01],[zN-0.3,ft],[zN-0.5,ft-0.04],[zN-0.7,ft-0.12],[zB+0.1,ft-0.2],[zB,ft-0.28]]),
      fbf=mono2([[zN,fb0+0.05],[zN-0.04,fb0+0.02],[zN-0.14,fb0],[zN-0.3,fb0-0.02],[zN-0.5,fb0-(fb0-fbB)*0.35],[zN-0.7,fbB+0.05],[zB+0.1,fbB-0.0],[zB,fbB+0.0]]);
    const fsec=(z,a)=>{const w=fwf(z),t=ftf(z),b=fbf(z),h=(t-b)/2,c=Math.cos(a),s=Math.sin(a);return [w*Math.sign(c)*Math.pow(Math.abs(c),2/(s>0?2.5:2.2)),(t+b)/2+h*Math.sign(s)*Math.pow(Math.abs(s),2/(s>0?2.2:2.6))];};
    const fzz=(hi?fz.concat([zN-0.09,zN-0.22,zN-0.4,zN-0.6,zB+0.2]):[zN,zN-0.14,zN-0.35,zN-0.6,zB+0.1,zB]).sort((a,b)=>b-a);
    const lowC=V?vp(39,['#1a1b1d',shade(col,-0.55),'#e8e4d8','#6a6e74'],'#1a1b1d'):(sport&&y>=1988?'#1a1b1d':shade(col,-0.42));
    b81Pod(M,fzz,fsec,col,'paint',{K:hi?24:8,cls:(i,j,c)=>({c:c[1]<ftf(c[2])-(sport?0.13:0.2)&&c[2]<zN-0.3?lowC:col,m:'paint'})});
    // фары: две в нос (спорт) или одна (туристический)
    const fl=(x,yv,zz,rr)=>{const n=b81nrm([x*0.6,0.05,1]);if(hi)b81Lamp(M,[x,yv,zz],n,rr,{rim:blk,rimM:'paint',l:2});else{MTAG.l=2;b81Rev(M,b81add([x,yv,zz],n,0.02),n,[[rr,0],[0.001,0.012]],6,'#eef0ea','lens');MTAG.l=0;}};
    const nz=zN-0.065;if(sport)[-1,1].forEach(sd=>fl(sd*0.085*vs(33,0.9,1.15),ftf(nz)-0.075,nz+0.012,0.066*lS));else fl(0,ftf(nz)-0.1,nz+0.02,0.1*lS);
    // стекло-козырёк и зеркала на обтекателе
    const wz=zN-(sport?0.2:0.18),wh=(sport?0.26:0.4)*vs(34,0.9,1.2),wy=ftf(wz),sr=(k,z,wd)=>[[-wd,wy-0.01+wh*k,z],[wd,wy-0.01+wh*k,z]];
    b81Grid(M,[sr(0,wz,fw*0.8),sr(0.3,wz-0.07,fw*0.74),sr(0.65,wz-0.16,fw*0.62),sr(1,wz-(sport?0.3:0.34),fw*0.5)],()=>({c:'#7a8a92',m:'glass',two:true}),()=>[0,wy,wz-1]);
    if(hi)[-1,1].forEach(sd=>{b81Rev(M,[sd*(fw+0.05),ftf(zN-0.5)+0.06,zN-0.56],[sd*0.1,0.12,-1],[[0.05,-0.012],[0.056,0.0],[0.001,0.016]],hi?12:6,col,'paint');X.tube([[sd*(fw-0.01),ftf(zN-0.5)+0.01,zN-0.5],[sd*(fw+0.05),ftf(zN-0.5)+0.06,zN-0.55]],0.012,col,'paint');
      MTAG.l=2;b81Rev(M,[sd*(fw*0.7),ftf(zN-0.18)-0.07,zN-0.17],[sd*0.2,0,1],[[0.018,-0.008],[0.024,0],[0.016,0.016],[0,0.02]],6,amb,'lens');MTAG.l=0;});
    // приборы внутри обтекателя
    if(hi)[-0.07,0.07].forEach((x,i)=>{const g=[x,ftf(zN-0.5)+0.05,zN-0.62];b81Rev(M,g,[0,0.5,0.86],[[0.001,-0.04],[0.05,-0.035],[0.056,0.0],[0.05,0.004]],hi?14:6,'#1a1a1c','paint');b81Gauge(M,[g[0],g[1],g[2]],[0,0.5,0.86],0.046,{val:i?0.55:0.3,ticks:16});});
    // швы и вентиляционные щели
    if(hi)[-1,1].forEach(sd=>{b81Patch(M,(z,yv)=>{const w=fwf(z),t=ftf(z),b=fbf(z),a=Math.asin(Math.max(-0.9,Math.min(0.9,(yv-(t+b)/2)/((t-b)/2)))),p=fsec(z,sd>0?a:Math.PI-a);return [[p[0],p[1],z],b81nrm([sd,0,0])];},zN-0.44,zN-0.28,ftf(zN-0.36)-0.12,ftf(zN-0.36)-0.07,3,2,0.003,'#101012','matte');});
    eyeTop=ftf(zN-0.5);M.fairingTop=ft;}
  // ---------- кофры и багажник (туристический): боковые чемоданы и верхний кофр ----------
  if(tour){const bz0=zR-0.12,bz1=zR+0.52,cw=0.2*vs(35,0.9,1.15);[-1,1].forEach(sd=>{const L=[0,1].map(t=>0);const secs=[{z:bz1,p:rsec(0.1,0.09,0.4,0.78,0.04,0.05,hi?3:1,'o')},{z:bz1-0.1,p:rsec(0.155,0.15,0.36,0.8,0.05,0.06,hi?3:1,'o')},{z:(bz0+bz1)/2,p:rsec(0.17,0.165,0.36,0.82,0.05,0.06,hi?3:1,'o')},{z:bz0+0.08,p:rsec(0.16,0.15,0.38,0.8,0.05,0.06,hi?3:1,'o')},{z:bz0,p:rsec(0.1,0.09,0.44,0.76,0.05,0.06,hi?3:1,'o')}];
      if(!hi){mRBox(M,sd*0.24-0.16,0.36,bz0,sd*0.24+0.16,0.8,bz1,0.05,col,'paint');return;}
      secs.forEach(s=>{s.dx=sd*(0.2+0.04);});mLoft2(M,secs,col,'paint',{wrap:true});mCap(M,secs[0],col,'paint',1);mCap(M,secs[secs.length-1],col,'paint',-1);
      if(hi)mRBox(M,sd*0.24-0.178*1,0.56,bz0+0.1,sd*0.24-0.17*1+0.002,0.6,bz1-0.12,0.004,'#1a1a1c','matte',2);});
    if(hi)X.tube([[-0.12,sy+0.02,zR+0.18],[-0.12,sy+0.22,zR-0.12],[0.12,sy+0.22,zR-0.12],[0.12,sy+0.02,zR+0.18]],0.011,chrome,'chrome');   // багажная дуга
    const tc=[{z:zR+0.12,p:rsec(0.2,0.19,sy+0.1,sy+0.4,0.05,0.07,hi?3:1,'o')},{z:zR-0.15,p:rsec(0.22,0.2,sy+0.09,sy+0.42,0.06,0.07,hi?3:1,'o')},{z:zR-0.28,p:rsec(0.18,0.17,sy+0.1,sy+0.38,0.05,0.06,hi?3:1,'o')}];
    if(!hi)mRBox(M,-0.2,sy+0.09,zR-0.28,0.2,sy+0.42,zR+0.12,0.05,col,'paint');else{mLoft2(M,tc,col,'paint',{wrap:true});mCap(M,tc[0],col,'paint',1);mCap(M,tc[2],col,'paint',-1);}
    // спинка пассажира у кофра: широкая подушка
    if(hi)mRBox(M,-0.12,sy+0.03,zR+0.18,0.12,sy+0.2,zR+0.24,0.03,'#18181a','leather',3);}
  // круизер: спинка-«сисибар» и сумка-«ящик»
  if(cr){X.tube([[-0.14,sy+0.02,zR+0.12],[-0.15,sy+0.3,zR+0.0],[-0.12,sy+0.4,zR-0.02],[0.12,sy+0.4,zR-0.02],[0.15,sy+0.3,zR+0.0],[0.14,sy+0.02,zR+0.12]],0.01,chrome,'chrome');
    if(hi&&V&&V.r(36)>0.5)[-1,1].forEach(sd=>mRBox(M,sd*0.21-0.05,0.36,zR-0.1,sd*0.21+0.05,0.62,zR+0.4,0.04,'#18181a','leather',3));}
  // ---------- ездок ----------
  if(X.crew){const base=crewKit51(S,false),leatherC=sport?(V?vp(37,['#1a1a1c','#2a3a8a','#c8102e','#d8d4c8'],'#1a1a1c'):shade(col,-0.2)):'#2b211b';
    const helmC=sport?(V?vp(38,['#e8e4d8','#c8102e','#2a3a8a','#1a1a1c'],'#e8e4d8'):'#e8e4d8'):cr?'#1a1a1c':vp(38,['#e8e4d8','#c8102e','#2a3a8a','#c9a24a'],'#2f3a46');
    const full=sport||tour||y>=1988,kit=Object.assign({},base,{top:'leather',coat:sport?leatherC:cr?'#2b211b':tour?'#3a3d42':'#3a2c20',cap:'bare',hat:helmC,goggles:false,glove:'#1a1a1a',belt:'#141414'});
    const ln=sport?0.5:cr?-0.14:tour?0.06:0.18,sz=sport?zR+0.45:cr?zR+0.4:zR+0.4,hip=[0,sy+0.04,sz-0.03];
    const hy=sport?gp[1]+0.0:gY,hz=sport?bc[0]:gZ,gxx=sport?0.27*bW:gX,g=[0,hy-0.003,hz-0.05],h0=rotYZ(g,hip,-ln),f0=M.F.length;
    MTAG.l=3;mCrew3(M,0,sy,sz-0.03,kit,false,S,[h0[0],h0[1],h0[2],gxx+0.008]);
    {const Bd=typeof crewBuild==='function'?crewBuild(S,false,kit):{th:1,head:1},hs=Bd.head||1,cy=sy+0.02+0.7*(Bd.th||1)-0.02+0.19,cz=sz-0.06+0.01;m80Helmet(M,0,cy,cz,hs,helmC,full,hi,sport?'#1c242b':'#25323a');
      if(!full&&hi)mLathe(M,[0,cy-0.01,cz+0.14],'z',[[0.0,0.0],[0.07,0.0],[0.06,0.04]],10,'#3a3d42','glass',{a0:0,a1:Math.PI});}
    mRotYZ(M,f0,hip,ln);
    // ноги: джинсы (кожа у спортивного), сапоги
    const tr=sport?leatherC:cr?'#2b3a52':shade(kit.coat,-0.15),fz=pegZ,fy=pegY;
    [-1,1].forEach(sd=>{const hp=[sd*0.1,sy+0.05,sz],F2=[sd*0.25,fy+0.07,fz-0.02],kn=legKnee(hp,F2,0.44,0.45);kn[0]=sd*Math.max(0.17,Math.abs(kn[0]));
      const mid=(a,b2,t)=>[a[0]+(b2[0]-a[0])*t,a[1]+(b2[1]-a[1])*t,a[2]+(b2[2]-a[2])*t],sg=hi?(hd?14:10):4;
      mTube(M,[hp,mid(hp,kn,0.35),mid(hp,kn,0.75),kn],[0.08,0.072,0.062,0.056],sg,tr,sport?'leather':'cloth');mTube(M,[kn,mid(kn,F2,0.3),mid(kn,F2,0.75),F2],[0.056,0.05,0.042,0.04],sg,tr,sport?'leather':'cloth');
      mTube(M,[[F2[0],F2[1]+0.1,F2[2]],[F2[0],F2[1]-0.02,F2[2]]],[0.05,0.047],sg,'#1e1611','leather');mRBox(M,F2[0]-0.042,F2[1]-0.055,F2[2]-0.08,F2[0]+0.042,F2[1]+0.01,F2[2]+0.12,0.03,'#1e1611','leather',hi?3:2);});
    MTAG.l=0;M.eye=rotYZ([0,sy+0.84,sz+0.03],hip,ln);M.eyeDown=sport?1.6:1.3;}
  else{M.eye=[0,sy+0.84,zR+0.4];M.eyeDown=1.4;}
  M.foot=[-0.3,0.3,zR-rR-0.05,zF+r+0.12];
  return {len:[zR-rR-0.1,zF+r+0.12],track:0.3,lean:1};};

/* ================= мотороллер и мопед всех лет ================= */
// ездок на мотороллере и мопеде: в одежде года, ноги на полу или педалях; шлем-реактивка с 1970-х
function m80Rider(X,sy,sz,hand,feet,o){const {M,S,hi,y}=X,hd=!!(typeof B81!=='undefined'&&B81.hd);if(!X.crew)return;o=o||{};const base=crewKit51(S,false),helm=o.helm===undefined?y>=1972:o.helm;
  const hc=o.hat||'#e8e4d8',kit=helm?Object.assign({},base,{cap:'bare',hat:hc,goggles:false}):base,tr=o.legs||shade(kit.coat,-0.3);MTAG.l=3;mCrew3(M,0,sy,sz,kit,false,S,hand);
  if(helm){const Bd=typeof crewBuild==='function'?crewBuild(S,false,kit):{th:1,head:1},hs=Bd.head||1;m80Helmet(M,0,sy+0.02+0.7*(Bd.th||1)-0.02+0.19,sz-0.05,hs,hc,y>=1990,hi,'#25323a');}
  const sg=hi?(hd?12:8):4,mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  feet.forEach(ft=>{const s=ft[0]<0?-1:1,hp=[s*0.09,sy+0.05,sz+0.02],F2=[ft[0],ft[1]+0.07,ft[2]-0.02],kn=legKnee(hp,F2,0.44,0.45);kn[0]=s*Math.max(0.14,Math.abs(kn[0]));
    if(hi){mTube(M,[hp,mid(hp,kn,0.4),mid(hp,kn,0.8),kn],[0.078,0.07,0.06,0.055],sg,tr,'cloth');mTube(M,[kn,mid(kn,F2,0.4),mid(kn,F2,0.8),F2],[0.055,0.048,0.042,0.04],sg,tr,'cloth');}
    else{X.tube([hp,kn],[0.075,0.058],tr,'cloth');X.tube([kn,F2],[0.056,0.044],tr,'cloth');}
    mRBox(M,ft[0]-0.04,ft[1]+0.005,ft[2]-0.09,ft[0]+0.04,ft[1]+0.085,ft[2]+0.1,0.025,'#2b1d14','leather',hi?3:2);});
  MTAG.l=0;M.eye=[0,sy+0.84,sz+0.03];}

// стенка-щиток для ног: полотно от пола вверх, выпуклое вперёд (ряды — по высоте, столбцы — поперёк)
function m80Shield(M,y0,y1,z0,z1,w0,w1,bulge,col,mat,n){const G=[];for(let i=0;i<=n;i++){const t=i/n,yy=y0+(y1-y0)*t,zc=z0+(z1-z0)*t,w=w0+(w1-w0)*t,row=[];for(let j=-4;j<=4;j++){const u=j/4;row.push([w*u,yy,zc+bulge*(1-u*u)*Math.sin(Math.PI*(0.25+0.5*t))]);}G.push(row);}
  return b81Grid(M,G,()=>({c:col,m:mat||'paint',two:true}),()=>[0,y0,z0-1]);}

B81_KINDS.scoot80=function(X){const {M,S,K,hi,y}=X,V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0,vp=(i,arr,def)=>V?V.pick(i,arr):def;
  const era=y<1960?0:y<1980?1:2,col=S.color||'#2a5a8c',col2=V?vp(41,[shade(col,-0.35),'#e8e4d8','#1a1a1c',col],col):col,dark=K&&K.dark||'#1a1b1d',chrome='#cfd3d8',blk='#141416',n=hi?3:1,tube=X.tube;
  const r=([0.2,0.21,0.215][era]*(y>=1990?1.06:1))*vs(1,0.94,1.1),wb=[1.16,1.24,1.3][era]*vs(0,0.95,1.06),zF=wb/2,zR=-wb/2,tw=([0.085,0.09,0.1][era])*vs(17,0.9,1.15),fy=[0.19,0.2,0.22][era];
  X.setWt(era===2?'alloy':'disc');m80Wheel(X,0,r,zF,r,tw,true);m80Wheel(X,0,r,zR,r,tw,false);M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:tw,wi:i+1}));
  // кожух мотора и задний кузов: «капля» (до 1960), клин (1960–79), высокий короб с гранёным хвостом (с 1980)
  const sw=[0.27,0.285,0.3][era]*vs(2,0.92,1.1),yt=[0.64,0.66,0.7][era]+vo(18,-0.02,0.04),
    secs=[[-0.03,0.13,fy+0.05,yt-0.2],[-0.14,sw*0.92,fy+0.01,yt-0.03],[-0.4,sw,fy+0.03,yt],[zR+0.1,sw*0.86,fy+0.1,yt-0.02],[zR-0.14,sw*0.55,fy+0.16,yt-0.06],[zR-[0.3,0.26,0.2][era],sw*0.2,fy+0.24,yt-0.16]];
  const C=secs.map(q=>({z:q[0],p:rsec(q[1],q[1]*0.92,q[2],q[3],q[1]*0.3,q[1]*(era===2?0.14:0.3),n,'o')}));mLoft2(M,C,col,'paint',{wrap:true});mCap(M,C[0],col,'paint',1);mCap(M,C[C.length-1],col,'paint',-1);
  // нижняя кромка и вентиляционные жалюзи кожуха; крышка мотора справа
  [-1,1].forEach(sd=>{if(hi){for(let k=0;k<5;k++)b81Rib(M,t=>{const z=-0.2-k*0.045-0.0*t;return [[sd*(sw*(1-0.002*k)+0.004),fy+0.22+t*0.3,z],[sd,0,0]];},0,1,2,0.012,0.001,col2==col?shade(col,-0.35):col2,'paint');}});
  if(era===0)b81Patch(M,(a,b)=>[[0.0,yt-0.06+a*0.04,-0.4+b],[0,1,0]],0,1,-0.2,0.2,1,1,0.0,col2,'paint');
  // пол и коврик, боковая подножка
  const fz0=-0.03,fz1=zF-0.38,fwd=[0.2,0.21,0.23][era];mRBox(M,-fwd,fy-0.03,fz0-0.05,fwd,fy+0.012,fz1,0.02,shade(col,-0.1),'paint',2);
  mRBox(M,-fwd+0.02,fy+0.008,fz0,fwd-0.02,fy+0.02,fz1-0.02,0.008,'#1c1c1e','matte',2);[-1,1].forEach(sd=>mRBox(M,sd*fwd-0.012,fy-0.01,fz0,sd*fwd+0.012,fy+0.03,fz1,0.008,chrome,'chrome',2));
  // щиток для ног, колонка вилки, переднее крыло
  const hy=[0.98,1.0,1.05][era]+vo(13,-0.03,0.04),sh0=zF-0.38,sh1=zF-0.3+(era===2?0.05:0);
  m80Shield(M,fy+0.01,hy-0.08,sh0,sh1,fwd*0.95,[0.19,0.19,0.2][era],0.05,col,'paint',hi?6:3);
  [-1,1].forEach(sd=>tube([[sd*0.07,r,zF],[sd*0.07,2*r+0.04,zF-0.06],[0,2*r+0.14,zF-0.14]],0.014,'#8a8f96','chrome',hi?6:3));
  tube([[0,2*r+0.14,zF-0.14],[0,hy-0.06,zF-0.19],[0,hy,zF-0.2]],0.022,'#8a8f96','chrome',hi?6:4);
  mSweep(M,0,arcPath(r,zF,r+0.04,-0.35,Math.PI*(era===0?0.8:0.7),hi?10:4),tw+(era===0?0.1:0.06),0.025,era===1?col2:col,[r,zF]);
  if(era>0)[-1,1].forEach(sd=>tube([[sd*0.05,r+0.1,zF-0.04],[sd*0.01,hy-0.2,zF-0.2]],0.007,chrome,'chrome',4));
  // руль с кожухом: фара на крыле (до 1960), круглая в кожухе (1960–79) или прямоугольная в обтекателе (с 1980)
  const lS=vs(5,0.85,1.2),hbz=zF-0.22;
  if(era<2)mLathe(M,[0,hy-0.02,hbz-0.02],'y',hi?[[0.12,0],[0.125,0.02],[0.11,0.05],[0.07,0.08],[0.001,0.09]]:[[0.12,0],[0.1,0.05],[0.001,0.09]],hi?18:6,era===1?col2:col,'paint');
  if(era===2){const Cw=[{z:hbz+0.1,p:rsec(0.11,0.1,hy-0.02,hy+0.13,0.03,0.05,n,'o')},{z:hbz+0.02,p:rsec(0.19,0.17,hy-0.1,hy+0.17,0.04,0.06,n,'o')},{z:hbz-0.12,p:rsec(0.18,0.16,hy-0.08,hy+0.12,0.04,0.05,n,'o')}];
    mLoft2(M,Cw,col,'paint',{wrap:true});mCap(M,Cw[0],col,'paint',1);mCap(M,Cw[2],col,'paint',-1);
    if(hi)b81Lamp(M,[0,hy+0.04,hbz+0.108],[0,0,1],0.075*lS,{rim:blk,rimM:'paint',l:2});else{MTAG.l=2;b81Rev(M,[0,hy+0.04,hbz+0.11],[0,0,1],[[0.075*lS,0],[0.001,0.01]],6,'#eef0ea','lens');MTAG.l=0;}
    if(hi)[-1,1].forEach(sd=>{MTAG.l=2;b81Rev(M,[sd*0.15,hy+0.02,hbz+0.05],[sd*0.5,0,1],[[0.025,-0.01],[0.03,0],[0.02,0.02],[0,0.024]],8,'#e0901a','lens');MTAG.l=0;});}
  if(era===1){b81Rev(M,[0,hy+0.02,hbz+0.0],[0,0,1],hi?[[0.12,-0.1],[0.14*lS,-0.06],[0.15*lS,0.0],[0.14*lS,0.05]]:[[0.12,-0.1],[0.15*lS,0.0],[0.14*lS,0.05]],hi?18:6,col,'paint');if(hi)b81Lamp(M,[0,hy+0.02,hbz+0.052],[0,0,1],0.1*lS,{rim:chrome,l:2});else{MTAG.l=2;b81Rev(M,[0,hy+0.02,hbz+0.055],[0,0,1],[[0.1*lS,0],[0.001,0.01]],6,'#eef0ea','lens');MTAG.l=0;}}
  else if(era===0){tube([[0,2*r+0.04,zF+0.02],[0,r+0.32,zF+0.08]],0.012,chrome,'chrome',4);if(hi)b81Lamp(M,[0,r+0.32,zF+0.09],b81nrm([0,0.2,1]),0.062*lS,{rim:chrome,l:2});else{MTAG.l=2;b81Rev(M,[0,r+0.32,zF+0.1],b81nrm([0,0.2,1]),[[0.062*lS,0],[0.001,0.01]],6,'#eef0ea','lens');MTAG.l=0;}}
  const bw=0.34*vs(4,0.88,1.12);tube([[-bw,hy+0.04,hbz-0.1],[-0.2,hy+0.06,hbz-0.03],[0,hy+0.07,hbz],[0.2,hy+0.06,hbz-0.03],[bw,hy+0.04,hbz-0.1]],0.012,era===2?blk:chrome,era===2?'paint':'chrome',5);
  [-1,1].forEach(sd=>{tube([[sd*(bw-0.1),hy+0.04,hbz-0.1],[sd*bw,hy+0.04,hbz-0.1]],0.02,blk,'leather',5);if(hi)mLathe(M,[sd*(bw+0.002),hy+0.04,hbz-0.1],'x',[[0.022,0],[0.018,sd*0.012],[0,sd*0.014]],8,blk,'leather');
    if(hi)tube([[sd*(bw-0.14),hy+0.05,hbz-0.07],[sd*(bw-0.06),hy+0.07,hbz-0.06]],0.005,chrome,'chrome',3);
    if(hi&&(era>=1||V)){tube([[sd*(bw-0.2),hy+0.06,hbz-0.05],[sd*(bw-0.22),hy+0.2,hbz-0.07]],0.005,chrome,'chrome',3);b81Rev(M,[sd*(bw-0.22),hy+0.21,hbz-0.075],[0,0.1,-1],[[0.04,-0.008],[0.045,0.0],[0.001,0.01]],hi?10:5,chrome,'chrome');}});
  if(hi)b81Gauge(M,[0,hy+0.1,hbz-0.045],b81nrm([0,0.75,-0.4]),0.04,{val:0.3,ticks:12});
  // седло: пружинное одиночное (до 1960) или длинное двойное
  const sy=[0.76,0.78,0.8][era]+vo(19,-0.02,0.03);
  if(era===0){mRBox(M,-0.12,sy-0.03,-0.42,0.12,sy+0.03,-0.14,0.05,'#4a3021','leather',hi?3:2);tube([[0,yt-0.02,-0.3],[0,sy-0.03,-0.3]],0.02,dark,'paint',4);}
  else{const SL=era===1?0.56:0.62,L=[{z:-0.06,p:rsec(0.1,0.09,sy-0.06,sy,0.02,0.03,n,'o')},{z:-0.22,p:rsec(0.13,0.12,sy-0.07,sy+0.02,0.03,0.04,n,'o')},{z:-0.5,p:rsec(0.155,0.14,sy-0.08,sy+0.03,0.03,0.045,n,'o')},{z:zR+0.05,p:rsec(0.14,0.12,sy-0.07,sy+0.03,0.03,0.04,n,'o')}];
    mLoft2(M,L,'#1d1b19','leather',{wrap:true});mCap(M,L[0],'#1d1b19','leather',1);mCap(M,L[3],'#1d1b19','leather',-1);}
  // задний фонарь, номер, глушитель, запасное колесо у «гранёных» (по желанию легенды)
  X.tailLamp(0,yt-0.1,zR-[0.3,0.26,0.2][era]-0.02);if(S.num||true)X.plate([0,fy+0.22,zR-[0.3,0.26,0.2][era]-0.03],[0,0,-1],[1,0,0],0.17,0.11);
  const ml=vs(15,0.8,1.25);b81Rev(M,[0.14,fy+0.03,zR+0.4],[0,0.04,-1],[[0.02,0],[0.045,0.05],[0.048,0.3*ml],[0.04,0.34*ml],[0.001,0.34*ml]],hi?12:6,chrome,'chrome');M.exh=[[0.14,fy+0.03,zR+0.4-0.36*ml]];
  if((V?V.r(42)>0.55:false)&&era<2){const sp=[-sw-0.12,0.42,-0.3];if(hi)b81Rev(M,[sp[0]+0.03,sp[1],sp[2]],[1,0,0],[[0.19,0],[0.19,0.1],[0.12,0.1]],16,'#1a1a1c','tyre');}
  // ездок
  m80Rider(X,sy,-0.3,[0,hy+0.07,hbz-0.1,bw+0.005],[[-0.14,fy+0.02,fz1-0.2],[0.14,fy+0.02,fz1-0.2]],{hat:V?vp(43,['#e8e4d8','#c8102e','#2a3a8a','#1a1a1c'],'#e8e4d8'):'#e8e4d8'});
  M.eyeDown=1.3;M.foot=[-0.3,0.3,zR-0.36,zF+r+0.1];
  return {len:[zR-[0.34,0.3,0.24][era]-0.05,zF+r+0.12],track:0.3,lean:1};};

// выбор вида мопеда: велосипед с моторчиком (до 1958), «ступенька» из листа (Cub) или лёгкий мопед с баком и педалями (с 1976, кроме Японии и Китая)
function m80MopedEra(S,V){const y=S.y;if(y<1958)return 0;if(y<1976)return 1;
  const key=V?V.key:(S.lg||''),cc=S.cc||'';if(/honda|suzuki|yamaha|kawasaki|cub/i.test(key)||['jp','cn','tw','in','vn'].includes(cc))return 1;
  return V?(V.r(40)>0.5?2:1):2;}

B81_KINDS.moped80=function(X){const {M,S,K,hi,y}=X,V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0,vp=(i,arr,def)=>V?V.pick(i,arr):def;
  const era=m80MopedEra(S,V),col=S.color||'#8c2a2a',dark=K&&K.dark||'#1a1b1d',chrome='#cfd3d8',blk='#141416',tube=X.tube,n=hi?3:1,col2=V?vp(41,['#e9e6dc',shade(col,-0.4),'#1a1a1c',col],'#e9e6dc'):'#e9e6dc';
  const R=era===0?0.33:era===1?0.29:0.3,r=R*vs(1,0.94,1.08),wb=[1.12,1.2,1.16][era]*vs(0,0.95,1.06),zF=wb/2,zR=-wb/2,tw=[0.04,0.065,0.055][era]*vs(17,0.9,1.15);
  X.setWt(era===2&&y>=1980?'alloy':'wire');m80Wheel(X,0,r,zF,r,tw,true);m80Wheel(X,0,r,zR,r,tw,false);M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:tw,wi:i+1}));
  const lS=vs(5,0.85,1.2),bw=0.3*vs(4,0.88,1.15),mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const fender=(zc,a0,a1,w,c,m)=>mSweep(M,0,arcPath(r,zc,r+0.035,a0,a1,hi?10:4),w,0.018,c,[r,zc],{mat:m||'paint'});
  const stays=(zc,a)=>{if(hi)[-1,1].forEach(sd=>tube([[sd*0.03,r+0.0,zc],[sd*0.03,r+(r+0.035)*Math.cos(a),zc+(r+0.035)*Math.sin(a)*0+(r+0.035)*0]],0.004,chrome,'chrome',3));};
  let sy,hz,hyB,hand,feet,seatZ,eyeAdj=0,tz=zR-r-0.05;
  if(era===0){// велосипед с моторчиком: рама-«ступенька», педали, цепь; Solex — мотор над передним колесом, Quickly — у каретки
    const solex=S.cc==='fr'||(V&&V.r(42)>0.5),HT=[zF-0.17,0.98],BB=[0.0,0.3],ST=[zR+0.3,0.9],fc=col;
    tube([[0,HT[1]-0.18,HT[0]+0.0],[0,BB[1]+0.08,BB[0]+0.14],[0,BB[1],BB[0]]],0.025,fc,'paint',hi?7:4);tube([[0,BB[1],BB[0]],[0,ST[1],ST[0]]],0.024,fc,'paint',hi?7:4);
    tube([[0,HT[1]-0.02,HT[0]],[0,ST[1],ST[0]]],0.02,fc,'paint',hi?7:4);
    [-1,1].forEach(sd=>{tube([[sd*0.05,ST[1]-0.15,ST[0]-0.02],[sd*0.06,r,zR]],0.012,fc,'paint',4);tube([[sd*0.06,BB[1],BB[0]],[sd*0.06,r,zR]],0.012,fc,'paint',4);tube([[sd*0.04,HT[1]-0.1,HT[0]],[sd*0.045,r,zF]],0.013,chrome,'chrome',4);});
    tube([[0,r,zF],[0,HT[1]+0.04,HT[0]-0.0]],0.017,dark,'paint',4);tube([[-bw,1.13,HT[0]-0.12],[-0.15,1.14,HT[0]-0.06],[0.15,1.14,HT[0]-0.06],[bw,1.13,HT[0]-0.12]],0.011,chrome,'chrome',5);
    [-1,1].forEach(sd=>{tube([[sd*(bw-0.1),1.13,HT[0]-0.12],[sd*bw,1.13,HT[0]-0.13]],0.018,blk,'leather',4);tube([[sd*(bw-0.14),1.145,HT[0]-0.1],[sd*(bw-0.06),1.16,HT[0]-0.09]],0.005,chrome,'chrome',3);});
    // седло на пружинах, руль, переднее и заднее крылья, багажник, педали, цепь, моторчик
    mRBox(M,-0.085,ST[1]+0.04,ST[0]-0.14,0.085,ST[1]+0.1,ST[0]+0.12,0.035,'#2a1e16','leather',hi?3:2);tube([[0,ST[1],ST[0]],[0,ST[1]+0.05,ST[0]]],0.01,chrome,'chrome',3);
    fender(zF,-0.2,Math.PI*0.62,0.07,col);fender(zR,Math.PI*0.3,Math.PI*1.12,0.07,col);mRBox(M,-0.07,r*2+0.05,zR-0.26,0.07,r*2+0.075,zR-0.03,0.01,blk,'paint',2);
    const cr0=0.17,cb=[0,BB[1],BB[0]];[-1,1].forEach(sd=>{const a=sd<0?0.6:0.6+Math.PI,p=[sd*0.12,cb[1]+Math.sin(a)*cr0,cb[2]+Math.cos(a)*cr0];tube([[sd*0.08,cb[1],cb[2]],[sd*0.1,p[1],p[2]]],0.009,chrome,'chrome',3);mRBox(M,sd*0.12-0.045,p[1]-0.012,p[2]-0.04,sd*0.12+0.045,p[1]+0.012,p[2]+0.04,0.008,blk,'paint',2);});
    tube([[-0.085,BB[1],BB[0]],[-0.085,r,zR]],0.007,'#2a2b2e','metal',3);b81Rev(M,[-0.085,r,zR],[1,0,0],[[0.05,0],[0.05,0.006]],hi?12:6,'#9a9fa5','metal');
    if(solex){mRBox(M,-0.085,r+0.2,zF-0.14,0.085,r+0.42,zF+0.1,0.04,'#1b1c1f','paint',hi?3:2);b81Rev(M,[0,r*2+0.03,zF],[1,0,0],[[0.035,-0.05],[0.035,0.05]],hi?10:6,'#9a9fa5','metal');
      b81Rev(M,[0,r+0.42,zF-0.02],[0,1,0],[[0.07,0],[0.075,0.01],[0.07,0.12],[0.001,0.13]],hi?12:6,col2,'paint');}
    else{mRBox(M,-0.1,BB[1]-0.05,BB[0]-0.06,0.1,BB[1]+0.18,BB[0]+0.2,0.05,col,'paint',hi?3:2);b81Rev(M,[0,BB[1]+0.18,BB[0]+0.1],[0,1,0.15],[[0.06,0],[0.07,0.05],[0.062,0.12],[0.001,0.13]],hi?12:6,'#8d9096','metal');
      b81Pod(M,[ST[0]-0.1,ST[0]+0.2,(ST[0]+HT[0])/2,HT[0]-0.15],(z,a)=>b81Ell(0.065,0.07,(HT[1]+ST[1])/2-0.07,2.6)(a),col2==='#e9e6dc'?shade(col,0.0):col2,'paint',{K:hi?14:6});}
    b81Lamp(M,[0,0.97,HT[0]+0.07],b81nrm([0,0.1,1]),0.05*lS,{rim:chrome,l:2});tube([[0,0.96,HT[0]+0.0],[0,0.97,HT[0]+0.05]],0.007,chrome,'chrome',3);X.tailLamp(0,r*2+0.02,zR-0.28);
    sy=ST[1]+0.1;hz=HT[0]-0.12;hyB=1.13;seatZ=ST[0]-0.02;hand=[0,1.13,HT[0]-0.14,bw+0.005];feet=[[-0.12,cb[1]-0.14,cb[2]-0.05],[0.12,cb[1]+0.17,cb[2]+0.06]];M.exh=[[0,0.2,zR]];tz=zR-r-0.05;}
  else if(era===1){// «ступенька» из листа: щиток, рама-балка, мотор под ней, цепная крышка, багажник, длинное седло
    const fc=col,Fr=[[zF-0.14,0.64,0.88,0.075],[zF-0.28,0.44,0.72,0.09],[-0.08,0.32,0.46,0.095],[-0.28,0.36,0.68,0.12],[zR+0.04,0.5,0.72,0.11]].map(q=>({z:q[0],p:rsec(q[3],q[3]*0.9,q[1],q[2],0.04,0.045,n,'o')}));mLoft2(M,Fr,fc,'paint',{wrap:true});mCap(M,Fr[4],fc,'paint',-1);
    // щиток из пластика (белый или в цвет легенды), боковые крышки
    const Sh=[{z:zF-0.1,p:rsec(0.19,0.1,0.34,0.9,0.05,0.06,n,'o')},{z:zF-0.17,p:rsec(0.205,0.11,0.34,0.9,0.05,0.06,n,'o')}];mLoft2(M,Sh,col2,'matte',{wrap:true});mCap(M,Sh[0],col2,'matte',1);mCap(M,Sh[1],col2,'matte',-1);
    fender(zF,-0.15,Math.PI*0.7,0.1,col);fender(zR,Math.PI*0.3,Math.PI*1.1,0.1,col);
    mRBox(M,-0.1,0.2,-0.22,0.1,0.38,0.14,0.04,'#7c7f84','metal',hi?3:2);b81Rev(M,[0.105,0.28,-0.04],[1,0,0],[[0.06,0],[0.062,0.01],[0.05,0.016],[0.001,0.018]],hi?14:6,'#aeb2b8','metal');
    tube([[-0.11,0.3,-0.12],[-0.11,r+0.01,zR]],0.025,'#2a2b2e','paint',4);   // цепная крышка
    tube([[0,r,zF],[0,0.93,zF-0.12],[0,1.0,zF-0.16]],0.022,dark,'paint',hi?6:4);mRBox(M,-0.12,0.98,zF-0.25,0.12,1.04,zF-0.09,0.03,col,'paint',2);tube([[-bw,1.02,zF-0.22],[-0.15,1.035,zF-0.2],[0.15,1.035,zF-0.2],[bw,1.02,zF-0.22]],0.012,'#8a8f96','chrome',5);
    [-1,1].forEach(sd=>{tube([[sd*(bw-0.1),1.02,zF-0.22],[sd*bw,1.02,zF-0.23]],0.019,blk,'leather',4);tube([[sd*(bw-0.14),1.035,zF-0.2],[sd*(bw-0.06),1.05,zF-0.19]],0.005,chrome,'chrome',3);});
    b81Lamp(M,[0,1.01,zF-0.03],[0,0,1],0.056*lS,{rim:chrome,l:2});b81Gauge(M,[0,1.068,zF-0.17],b81nrm([0,0.8,-0.4]),0.034,{val:0.3,ticks:10});
    const SL=[{z:-0.1,p:rsec(0.1,0.09,0.76,0.82,0.02,0.03,n,'o')},{z:-0.32,p:rsec(0.125,0.115,0.75,0.83,0.03,0.04,n,'o')},{z:-0.52,p:rsec(0.11,0.1,0.76,0.82,0.03,0.04,n,'o')}];mLoft2(M,SL,'#1d1b19','leather',{wrap:true});mCap(M,SL[0],'#1d1b19','leather',1);mCap(M,SL[2],'#1d1b19','leather',-1);
    mRBox(M,-0.13,0.74,zR-0.2,0.13,0.775,-0.5,0.03,'#2a2b2d','metal',2);if(hi)for(let k=0;k<5;k++)tube([[-0.12,0.78,zR-0.18+k*0.07],[0.12,0.78,zR-0.18+k*0.07]],0.005,'#2a2b2d','metal',3);
    b81Rev(M,[0.12,0.25,zR+0.06],[0,0.1,-1],[[0.02,0],[0.04,0.05],[0.042,0.28],[0.001,0.3]],hi?12:6,chrome,'chrome');M.exh=[[0.12,0.25,zR-0.24]];
    X.tailLamp(0,0.68,zR-0.2);if(S.num)X.plate([0,0.58,zR-0.2],[0,0,-1],[1,0,0],0.16,0.1);
    sy=0.8;seatZ=-0.3;hand=[0,1.03,zF-0.24,bw+0.005];feet=[[-0.14,0.3,0.05],[0.14,0.3,0.05]];tz=zR-0.3;}
  else{// лёгкий мопед 1976–2000: рама-«труба» с баком, педали, подвижный блок мотора, пластиковые крылья, одиночная фара
    const fc=col;
    tube([[0,r+0.5,zF-0.12],[0,0.92,zF-0.3],[0,0.84,-0.08],[0,0.72,zR+0.08]],0.032,fc,'paint',hi?8:5);tube([[0,r+0.3,zF-0.18],[0,0.46,-0.05],[0,0.3,-0.04],[0,0.3,zR+0.3]],0.024,fc,'paint',hi?7:4);
    [-1,1].forEach(sd=>tube([[0,0.3,zR+0.3],[sd*0.07,0.3,zR+0.22],[sd*0.07,r,zR]],0.016,fc,'paint',4));
    [-1,1].forEach(sd=>tube([[sd*0.075,0.5,zR+0.15],[sd*0.075,r,zR]],0.013,fc,'paint',4));
    // бак, двойное седло, мотор с цилиндром, глушитель
    b81Pod(M,[zF-0.62,zF-0.5,zF-0.32,zF-0.14],(z,a)=>{const k=1-Math.pow((z-(zF-0.38))/0.3,2)*0.5;return b81Ell(0.09*Math.max(0.3,k),0.06,0.97-0.0,2.5)(a);},col,'paint',{K:hi?14:6});
    b81Rev(M,[0,1.04,zF-0.4],[0,1,0],[[0.03,0],[0.03,0.01],[0.001,0.012]],hi?10:5,chrome,'chrome');
    const SL=[{z:-0.05,p:rsec(0.09,0.08,0.79,0.85,0.02,0.03,n,'o')},{z:-0.25,p:rsec(0.115,0.1,0.78,0.86,0.03,0.04,n,'o')},{z:-0.5,p:rsec(0.11,0.095,0.79,0.86,0.03,0.04,n,'o')},{z:zR-0.0,p:rsec(0.1,0.08,0.8,0.85,0.03,0.04,n,'o')}];
    mLoft2(M,SL,'#1d1b19','leather',{wrap:true});mCap(M,SL[0],'#1d1b19','leather',1);mCap(M,SL[3],'#1d1b19','leather',-1);
    mRBox(M,-0.1,0.18,-0.18,0.1,0.42,0.06,0.05,'#7c7f84','metal',hi?3:2);b81Rev(M,[0,0.4,0.12],[0,0.8,0.55],[[0.05,0],[0.058,0.04],[0.05,0.1],[0.001,0.12]],hi?12:6,'#aeb2b8','metal');
    b81Rev(M,[0.12,0.3,-0.12],[0,0.1,-1],[[0.02,0],[0.045,0.06],[0.05,0.3],[0.001,0.34]],hi?12:6,chrome,'chrome');tube([[0.06,0.42,0.14],[0.1,0.3,0.04],[0.12,0.3,-0.12]],0.015,chrome,'chrome',4);M.exh=[[0.12,0.3,-0.48]];
    // педали и цепь
    const cb=[0,0.3,-0.04],cr0=0.17;[-1,1].forEach(sd=>{const a=sd<0?0.4:0.4+Math.PI,p=[sd*0.13,cb[1]+Math.sin(a)*cr0,cb[2]+Math.cos(a)*cr0];tube([[sd*0.08,cb[1],cb[2]],[sd*0.11,p[1],p[2]]],0.009,chrome,'chrome',3);mRBox(M,sd*0.13-0.045,p[1]-0.012,p[2]-0.04,sd*0.13+0.045,p[1]+0.012,p[2]+0.04,0.008,blk,'paint',2);});
    tube([[-0.09,cb[1],cb[2]],[-0.09,r,zR]],0.007,'#2a2b2e','metal',3);
    // вилка, руль с зеркалом и фарой, пластиковые крылья
    tube([[0,r,zF],[0,r+0.35,zF-0.07],[0,0.96,zF-0.16]],0.022,dark,'paint',hi?6:4);tube([[-bw,1.02,zF-0.28],[-0.15,1.03,zF-0.24],[0.15,1.03,zF-0.24],[bw,1.02,zF-0.28]],0.012,blk,'paint',5);
    [-1,1].forEach(sd=>{tube([[sd*(bw-0.1),1.02,zF-0.28],[sd*bw,1.02,zF-0.29]],0.019,blk,'leather',4);mLathe(M,[sd*(bw+0.002),1.02,zF-0.29],'x',[[0.02,0],[0.016,sd*0.01],[0,sd*0.012]],8,blk,'leather');
      if(hi){tube([[sd*(bw-0.18),1.04,zF-0.26],[sd*(bw-0.2),1.2,zF-0.28]],0.005,chrome,'chrome',3);b81Rev(M,[sd*(bw-0.2),1.21,zF-0.285],[0,0.1,-1],[[0.036,-0.008],[0.04,0],[0.001,0.01]],8,chrome,'chrome');}});
    b81Lamp(M,[0,0.99,zF-0.01],[0,0,1],0.06*lS,{rim:chrome,l:2});b81Gauge(M,[0,1.06,zF-0.2],b81nrm([0,0.8,-0.4]),0.034,{val:0.25,ticks:10});
    fender(zF,-0.15,Math.PI*0.7,0.085,col2==='#e9e6dc'?col:col2);fender(zR,Math.PI*0.3,Math.PI*1.1,0.085,col2==='#e9e6dc'?col:col2);
    X.tailLamp(0,0.78,zR-0.14);X.plate([0,0.62,zR-0.18],[0,0,-1],[1,0,0],0.16,0.1);
    sy=0.82;seatZ=-0.3;hand=[0,1.02,zF-0.29,bw+0.005];feet=[[-0.14,cb[1]-0.03,cb[2]-0.1],[0.14,cb[1]+0.17,cb[2]+0.04]];tz=zR-0.25;}
  m80Rider(X,sy,seatZ,hand,feet,{helm:y>=1972,legs:undefined});
  M.eyeDown=1.3;M.foot=[-0.3,0.3,zR-0.35,zF+r+0.1];
  return {len:[Math.min(tz,zR-0.3),zF+r+0.1],track:0.3,lean:1};};
