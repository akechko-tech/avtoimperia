/* ================= 0.80, блок 12 (ТЗ 4.8, 4.10, 8.46 п. 6, 8.29, 8.30, 8.41): ТРЁХМЕРНЫЕ ОБЛИКИ 1960–2000 =================
   Было: все кузова 1960–2000 годов рисовались формами 1948–1950 годов (46h-work60.js): компактный седан и «пони-кар» — понтоном,
   хэтчбек — универсалом, клиновидное купе и суперкар — родстером, минивэн — микроавтобусом, кроссовер — армейским вездеходом;
   бронетранспортёр, самоходка, тяжёлый танк, БМП и основной танк — средним танком 1939 года; грузовик после войны — кабиной
   тридцатых годов. Здесь у каждого свой облик — тем же набором приёмов (кузов по шпангоутам w60Body, колёса, стёкла, фары).
   Размеры и приметы — по образцам (research/0.80/looks/forms.jsonl, у каждого числа источник):
     compact  — компактный седан (b70): Ford Falcon 1960 — 4590 × 1780 × 1380 мм, база 2781; Ford Cortina 1962;
     pony     — «пони-кар» (b71): Ford Mustang 1964½ — 4613 × 1732 × 1300, база 2743: длинный капот, короткий багажник;
     hatch65  — хэтчбек (b72, до 1973): Renault 16 1965 — 4230 × 1650 × 1450, база 2650/2720: покатая пятая дверь;
     hatch74  — хэтчбек (b72, с 1974): Volkswagen Golf 1974 — 3705 × 1610 × 1410, база 2400: два объёма, крутая корма;
     hatch91  — хэтчбек девяностых (b84): Golf III 1991 — 4020 × 1695 × 1425, база 2475: округлый, бамперы в цвет;
     miura    — клиновидное купе (b73, до 1970): Lamborghini Miura 1966 — 4360 × 1760 × 1050, база 2500, мотор за сиденьями;
     wedge    — клиновидное купе (b73, с 1971): Lamborghini Countach 1974 — 4140 × 1890 × 1070, база 2450: клин и прямые грани;
     sclass   — большой седан (b74): Mercedes-Benz W116 1972 — 4960 × 1870 × 1430, база 2865: рубленые грани, ребристые фонари;
     aero     — обтекаемый седан (b78): Audi 100 C3 1982 — 4793 × 1814 × 1422, база 2687: стёкла вровень с бортом;
     minivan  — минивэн (b76): Dodge Caravan 1984 — 4468 × 1760 × 1630, база 2850: короткий капот и один объём;
     crossover — кроссовер (b79): Toyota RAV4 1994 — 4115 × 1695 × 1655, база 2410: высокая посадка, запаска на двери;
     supercar — суперкар (b81): Ferrari F40 1987 — 4358 × 1970 × 1124, база 2450: заборники NACA, крыло на стойках;
     roadster89 — лёгкий родстер (b80): Mazda MX-5 1989 — 3970 × 1675 × 1230, база 2265: фары поднимаются, мягкий верх;
     luxoff   — комфортабельный вездеход (b77): Range Rover 1970 — 4470 × 1780 × 1780, база 2540: короб и большие стёкла;
     bubble   — лёгкий несущий кузов на четверых (b91): Fiat 500 1957, Subaru 360 1958 — 2970 × 1320 × 1325, база 1840;
     kei      — микроавтомобиль на четверых (b75): Honda N360 1967 — 2995 × 1295 × 1345, база 2000; tallkei — Suzuki Wagon R 1993;
     van65    — фургон с несущим кузовом (b88): Ford Transit 1965: короткий капот, высокий короб;
     truck48  — грузовик 1947–1964: Ford F-7 «Big Job» 1948: округлая кабина, крылья вровень с капотом;
     cabover  — грузовик с кабиной над мотором (с 1965 года) и тягачи b86, b87: Mercedes-Benz LP 1113, Volvo F12;
     и военная техника — halftrack, apc (БТР-60 / M113), stug, sph (M109), htank (Tiger, ИС-2, M103), ifv (БМП-1 / Marder),
     mbt (Т-62, M60, Leopard 1; Т-72, M1, Leopard 2).
   Чужие логотипы и надписи на кузове не рисуются: решётка — без знака, на корме — номер. */

// ---------- общие мелочи ----------
// прямоугольная фара или фонарь, плоское стекло, смотрит вперёд (dir 1) или назад (−1)
function w80Rect(X,x,y,z,w,h,dir,lit){const {M}=X;MTAG.l=lit===1?1:2;const P=[[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]];
  mFace(M,P,lit===1?'#9a1c14':'#f2ecd8','lens',[x,y,z-dir]);MTAG.l=0;if(lit===1)M.lamps.push([x,y,z+dir*0.02]);}
function w80Frame(X,x,y,z,w,h,col,r){X.tube([[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],[x-w,y-h,z]],r||0.012,col,col===X.K.bright?X.K.brightMat:'paint',3);}
// решётка: тёмный проём с рамкой и полосами (без знака марки)
function w80Grille(X,y,z,w,h,o){o=o||{};const {M,K,hi}=X,fr=o.frame||K.bright;mFace(M,[[-w,y-h,z],[w,y-h,z],[w,y+h,z],[-w,y+h,z]],'#121315','paint',[0,y,z-1]);
  if(o.frame!==false)w80Frame(X,0,y,z+0.004,w,h,fr,0.014);
  if(hi&&o.bars!==0){const nb=o.bars||3;for(let k=1;k<=nb;k++){const yy=y-h+2*h*k/(nb+1);X.tube([[-w*0.96,yy,z+0.006],[w*0.96,yy,z+0.006]],0.006,o.barCol||shade(fr,-0.1),'chrome',3);}}
  if(hi&&o.vbars){for(let k=-o.vbars;k<=o.vbars;k++){const xx=k*w/(o.vbars+0.5);X.tube([[xx,y-h*0.94,z+0.006],[xx,y+h*0.94,z+0.006]],0.006,shade(fr,-0.1),'chrome',3);}}}
// бампер: хромовая полоса, чёрный брус или в цвет кузова
function w80Bumper(X,z,w,y,dir,kind,h){const {K,B}=X;h=h||0.06;if(kind==='chrome'){w60Bumper(X,z,w,y,dir);return;}
  const c=kind==='body'?X.col:'#1a1b1d',m=kind==='body'?'paint':'matte',d=0.09;B(-w,y-h,dir>0?z-d:z,w,y+h,dir>0?z:z+d,c,m);
  [-1,1].forEach(sd=>B(sd>0?w-0.14:-w,y-h,dir>0?z-d-0.2:z+d,sd>0?w:-w+0.14,y+h,dir>0?z-d:z+d+0.2,c,m));}
// колёса для эпохи: диски до 1970 года, литые позже (у спортивных — с 1965 года)
function w80Wheel(X,y,sport){X.setWt(y>=(sport?1965:1972)?'alloy':'disc');}
// легковой кузов: шпангоуты + надстройка + фары, фонари, бамперы, экипаж
function w80Car(X,o){const {M,S,K,hi,col,B,tube}=X;w80Wheel(X,S.y,o.sport);
  // колесо видно в арке: наружная грань шины — у самого борта (арка нарисована тёмной, а не вырезана)
  const wMax=o.st.reduce((a,q)=>Math.max(a,q[1]),0);o=Object.assign({},o,{t:Math.max(o.t,2*(wMax-(o.tw||0.17)*0.35)),noArch:o.noArch!==false});
  // экипаж: голова под крышей
  if(o.green){o.crew=Object.assign({},o.crew||{});o.crew.ys=Math.min(o.crew.ys||9,o.green.yt-1.0);}
  const V=w80Vis(S),bs=S.bs||'';if(V.wide)o.tw=(o.tw||0.17)*1.3;if(bs.includes('+r')&&o.green&&!o.roofCol)o.roofCol=shade(col,0.6);
  w60Body(X,{wb:o.wb,t:o.t,r:o.r,tw:o.tw||0.17,yb:o.yb,tumble:o.tumble,st:o.st,green:o.green,roofCol:o.roofCol,noArch:o.noArch});
  const zf=o.st[0][0],zr=o.st[o.st.length-1][0],L=o.lamps||{},T=o.tails||{},G=o.grille;
  // фары
  [-1,1].forEach(sd=>{const x=sd*(L.x||0.6),yy=L.y||0.7,z=(L.z===undefined?zf-0.03:L.z);
    if(L.type==='round'){X.headlamp(x,yy,z-0.04,L.r||0.085,'bowl');}
    else if(L.type==='twin'){X.headlamp(x,yy,z-0.04,L.r||0.07,'bowl');X.headlamp(x-sd*(L.gap||0.17),yy,z-0.04,L.r||0.07,'bowl');}
    else if(L.type==='rect'||L.type==='wide'){w80Rect(X,x,yy,z+0.006,L.w||0.13,L.h||0.06,1);if(hi&&L.frame!==false)w80Frame(X,x,yy,z+0.008,(L.w||0.13)+0.008,(L.h||0.06)+0.008,L.frameCol||K.bright,0.008);}
    else if(L.type==='popup'){B(x-(L.w||0.12),yy-0.012,z-(L.d||0.3),x+(L.w||0.12),yy+0.012,z-0.02,col);}       // убраны: крышка вровень с капотом
    else if(L.type==='covered'){w80Rect(X,x,yy,z+0.006,L.w||0.13,L.h||0.05,1);}});
  if(G&&V.rear&&!o.sport){w80Grille(X,G.y,(G.z===undefined?zf+0.004:G.z),G.w*0.5,G.h*0.35,{bars:0});
    if(hi)for(let k=0;k<5;k++)tube([[-0.32,0.62+k*0.04,zr-0.008],[0.32,0.62+k*0.04,zr-0.008]],0.008,'#161718','paint',3);}   // мотор сзади: решётка — только щель, жалюзи на корме
  else if(G&&bs&&!o.sport)w80BrandGrille(X,Object.assign({},G,{z:G.z===undefined?zf+0.004:G.z}),bs);
  else if(G)w80Grille(X,G.y,(G.z===undefined?zf+0.004:G.z),G.w,G.h,G);
  if(V.big&&o.green){const zA=o.green.zA,hy=o.st[2][2];B(-0.26,hy-0.02,zA+0.15,0.26,hy+(V.big>1?0.07:0.035),zf-0.45,col);if(V.big>1)mFace(M,[[-0.18,hy+0.01,zf-0.449],[0.18,hy+0.01,zf-0.449],[0.18,hy+0.065,zf-0.449],[-0.18,hy+0.065,zf-0.449]],'#0e0f10','paint',[0,hy,zf]);}
  if(bs.includes('+s')&&hi)[-1,1].forEach(sd=>B(sd*(o.st[2][1]+0.006)-0.004,o.st[2][2]-0.16,zr+0.3,sd*(o.st[2][1]+0.006)+0.004,o.st[2][2]-0.12,zf-0.3,shade(col,-0.45)));
  // фонари сзади
  [-1,1].forEach(sd=>{const x=sd*(T.x||0.62),yy=T.y||0.72,z=(T.z===undefined?zr-0.004:T.z);
    if(T.type==='round'){X.tailLamp(x,yy,z+0.06);if(T.two)X.tailLamp(x-sd*0.16,yy,z+0.06);}
    else if(T.type==='vert3'){for(let k=-1;k<=1;k++)w80Rect(X,x-sd*k*0.075,yy,z,0.028,0.07,-1,1);}
    else if(T.type==='ribbed'){w80Rect(X,x,yy,z,T.w||0.17,T.h||0.09,-1,1);if(hi)for(let k=-2;k<=2;k++)tube([[x-(T.w||0.17),yy+k*0.032,z-0.008],[x+(T.w||0.17),yy+k*0.032,z-0.008]],0.007,'#2a1010','paint',3);}
    else w80Rect(X,x,yy,z,T.w||0.12,T.h||0.05,-1,1);});
  if(T.type==='band')w80Rect(X,0,T.y||0.72,(T.z===undefined?zr-0.004:T.z),(T.x||0.62)-0.1,0.028,-1,1);
  const bk=o.bump||(S.y>=1980?'body':S.y>=1974?'black':'chrome'),bw=o.bw||o.t/2+0.08;
  if(o.bumpF!==false)w80Bumper(X,zf+0.06,bw,o.bfY||0.4,1,bk,o.bh);if(o.bumpR!==false)w80Bumper(X,zr-0.05,bw,o.brY||0.42,-1,bk,o.bh);
  if(o.clad)[-1,1].forEach(sd=>B(sd*(o.st[2][1]+0.004)-0.01,o.yb+0.02,zr+0.25,sd*(o.st[2][1]+0.004)+0.01,o.clad,zf-0.25,'#2b2c2e','matte'));
  if(S.num)X.plate([0,o.plY||0.55,zr-0.012],[0,0,-1],[1,0,0],0.3,0.15);
  if(V.big)[-1,1].forEach(sd=>X.tube([[sd*0.45,0.28,zr+0.2],[sd*0.45,0.28,zr-0.08]],0.035,'#b8bcc2','chrome',6));   // две выхлопные трубы
  const C=o.crew||{};w60Crew(X,C.x||0.34,C.ys||0.5,C.z===undefined?0:C.z,{seat2:true});M.exh=[[0.42,0.28,zr+0.05]];
  return {len:[zr-0.14,zf+0.14],track:o.t,zf,zr};}

// ---------- стиль своей марки и видимые узлы (ТЗ 4.7) ----------
// Стиль марки — свой у каждой фирмы игрока и одинаковый у всех её моделей: рисунок решётки, полоса по борту, светлая крыша.
// Выбирается по названию фирмы (одно и то же название — один и тот же стиль); у соперников и легенд — их собственный облик.
const W80_GRILLES=['bars','mesh','split','shield','slot'];
function brandStyle80(md){try{if(typeof G==='undefined'||!G||!G.company||!(G.models||[]).includes(md))return '';let h=7;for(const ch of String(coSeed88(G)))h=(h*31+ch.charCodeAt(0))>>>0;
  return W80_GRILLES[h%5]+((h>>3)%2?'+s':'')+((h>>5)%3===0?'+r':'');}catch(e){errQuiet(e);return '';}}
// видимые узлы: мотор сзади (нет решётки спереди, жалюзи на корме), сильный мотор (выпуклость капота, две трубы), широкие шины
function visParts80(p,hp){try{const e=p.e||{},w=p.w||{},rear=/сзади|за задней осью|задн(им|ий) мотор/i.test((e.name||'')+' '+(e.note||''))?1:0,big=hp>=250?2:hp>=150?1:0,wide=(w.grip||0)>=1.5?1:0;
  return 'v'+rear+big+wide;}catch(e){errQuiet(e);return '';}}
function w80Vis(S){const v=String(S.vis||'');return {rear:v[1]==='1',big:+(v[2]||0),wide:v[3]==='1'};}
function w80BrandGrille(X,G0,bs){const {K,tube,M,hi}=X,k=bs.split('+')[0],y=G0.y,z=G0.z,w=G0.w,h=G0.h;
  if(k==='bars')return w80Grille(X,y,z,w,h,{bars:4});
  if(k==='mesh')return w80Grille(X,y,z,w,h,{bars:3,vbars:5});
  if(k==='slot')return w80Grille(X,y,z,w,h*0.45,{bars:1});
  if(k==='split'){[-1,1].forEach(sd=>{const x=sd*w*0.5;mFace(M,[[x-w*0.42,y-h,z],[x+w*0.42,y-h,z],[x+w*0.42,y+h,z],[x-w*0.42,y+h,z]],'#121315','paint',[x,y,z-1]);w80Frame(X,x,y,z+0.004,w*0.42,h,K.bright,0.012);});return;}
  if(k==='shield'){w80Grille(X,y,z,w,h*0.5,{bars:1,frame:false});mFace(M,[[-0.09,y-h*1.3,z+0.01],[0.09,y-h*1.3,z+0.01],[0.11,y+h*1.2,z+0.01],[-0.11,y+h*1.2,z+0.01]],'#121315','paint',[0,y,z-1]);w80Frame(X,0,y,z+0.014,0.1,h*1.25,K.bright,0.012);return;}}

// ---------- какая форма у модели ----------
const W80_MIL_EAST=['ru','cz','cn','in','kr0'];   // восточный образец техники (БТР-60, БМП-1, Т-62/Т-72); Индия брала советскую технику
function workKind80(S){if(!S)return '';const st=S.style||'',y=S.y||1960;
  // гоночные: одноместная машина после 1933 года — по эпохе формулы; соперник-«спортивная машина» в гонке на выносливость после 1949 года — прототип эпохи
  if((st==='gp1925'||st==='gp1912')&&y>=1934)return w80FormulaEra(y);
  if(st==='sport'&&S.mq&&y>=1950)return w80ProtoEra(y);
  if(st==='moto'){return S.b==='mb4'?'scooter':S.b==='mb7'?'moped':'';}
  if(!S.b||/^gp|^carriage/.test(st))return '';
  const east=W80_MIL_EAST.includes(S.cc);
  switch(S.b){
    case 'b70':return 'compact';case 'b71':return 'pony';case 'b72':return y<1974?'hatch65':'hatch74';case 'b84':return 'hatch91';
    case 'b73':return y<1971?'miura':'wedge';case 'b74':return 'sclass';case 'b78':return 'aero';case 'b76':return 'minivan';
    case 'b79':return 'crossover';case 'b81':return 'supercar';case 'b80':return 'roadster89';case 'b77':return 'luxoff';
    case 'b91':return 'bubble';case 'b75':return y>=1990?'tallkei':'kei';case 'b88':return 'van65';
    case 'b86':case 'b87':return 'cabover';
    case 'b60':return y<1950?'halftrack':east?'apc8':'apc113';
    case 'b61':return y<1955?'stug':'sph';
    case 'b62':return 'htank';
    case 'b63':return east?'bmp':'marder';
    case 'b64':return 'mbt';}
  // обычный грузовик после войны: облик по году
  if(st==='truck'){let b=null;try{b=byId(BODIES,S.b);}catch(_){errQuiet(_);}const k=b&&typeof bodyKind==='function'?bodyKind(b):'';
    if(b&&b.truck&&(!k||k==='truck')&&!['b12','b13'].includes(S.b)&&!(typeof workKind60==='function'&&workKind60(S)))return y>=1965?'cabover':y>=1947?'truck48':'';}
  return '';}

function workModel80(kind,X){const {M,S,K,hi,y,col,B,tube}=X,n=hi?3:1,chrome=(x0,y0,z0,x1,y1,z1)=>B(x0,y0,z0,x1,y1,z1,K.bright,K.brightMat);
  if(typeof W80_F!=='undefined'&&W80_F[kind])return W80_F[kind](X);
  if(typeof W80_MIL!=='undefined'&&W80_MIL[kind])return W80_MIL[kind](X);
  if(typeof W80_TWO!=='undefined'&&W80_TWO[kind])return W80_TWO[kind](X);
  if(kind==='compact'){const wb=2.75,zf=wb/2+0.86,zr=-wb/2-0.97,w=0.88,late=y>=1970;
    const r=w80Car(X,{wb,t:1.42,r:0.33,yb:0.3,st:[[zf+0.02,0.72,0.8,0.36,0.04],[zf-0.08,0.86,0.85,0.32,0.03],[zf-0.5,w,0.87,undefined,0.03],[0.5,w,0.88,undefined,0.03],[-1.2,w,0.88,undefined,0.03],[zr+0.35,w,0.87,undefined,0.03],[zr+0.06,0.86,0.85,0.33,0.03],[zr,0.76,0.82,0.38,0.03]],
      green:{zA:0.98,zB:0.48,zC:-0.82,zD:-1.32,wB:0.83,wT:0.7,yb:0.88,yt:1.38,wins:[[0.42,-0.24],[-0.32,-0.84]],rearK:0.78,rear0:0.12},
      lamps:late?{type:'rect',x:0.62,y:0.68,w:0.13,h:0.06}:{type:'round',x:0.66,y:0.7,r:0.085},grille:{y:0.66,w:late?0.46:0.52,h:0.08,bars:3},
      tails:late?{type:'rect',x:0.66,y:0.68,w:0.16,h:0.06}:{type:'round',x:0.68,y:0.7},bump:late?'black':'chrome',crew:{ys:0.52}});
    if(hi)[-1,1].forEach(sd=>chrome(sd*(w+0.005)-0.004,0.62,zr+0.3,sd*(w+0.005)+0.004,0.635,zf-0.35));
    return {len:[r.len[0],r.len[1]],track:1.42};}
  if(kind==='pony'){const wb=2.74,zf=wb/2+1.04,zr=-wb/2-0.82,w=0.86;
    const r=w80Car(X,{wb,t:1.43,r:0.34,yb:0.3,st:[[zf+0.02,0.74,0.76,0.38,0.05],[zf-0.08,0.84,0.82,0.33,0.04],[zf-0.6,w,0.84,undefined,0.05],[0.4,w,0.85,undefined,0.06],[-1.25,w,0.86,undefined,0.06],[zr+0.32,w,0.85,undefined,0.04],[zr+0.06,0.84,0.83,0.34,0.03],[zr,0.78,0.8,0.38,0.03]],
      green:{zA:0.62,zB:0.12,zC:-0.98,zD:-1.48,wB:0.8,wT:0.66,yb:0.86,yt:1.3,wins:[[0.06,-0.95]],rearK:0.76,rear0:0.18},
      lamps:{type:'round',x:0.6,y:0.66,r:0.085,z:zf-0.07},grille:{y:0.62,w:0.5,h:0.11,bars:1,vbars:0,z:zf-0.07},
      tails:{type:'vert3',x:0.58,y:0.68},bump:'chrome',crew:{ys:0.48,z:-0.15}});
    // бортовой заборник перед задним колесом и выпуклость капота
    if(hi)[-1,1].forEach(sd=>{B(sd*(w+0.01)-0.02,0.58,-0.85,sd*(w+0.01)+0.02,0.72,-0.55,shade(col,-0.35));});
    B(-0.32,0.85,1.1,0.32,0.89,zf-0.4,shade(col,0.06));
    return {len:r.len,track:1.43};}
  if(kind==='hatch65'){const wb=2.68,zf=wb/2+0.83,zr=-wb/2-0.68,w=0.82;
    const r=w80Car(X,{wb,t:1.34,r:0.31,yb:0.3,st:[[zf+0.02,0.66,0.74,0.36,0.06],[zf-0.1,0.8,0.8,0.32,0.06],[zf-0.5,w,0.84,undefined,0.06],[0.3,w,0.86,undefined,0.06],[-1.0,w,0.87,undefined,0.06],[zr+0.25,w,0.86,undefined,0.06],[zr+0.04,0.78,0.85,0.34,0.06],[zr,0.72,0.83,0.38,0.05]],
      green:{zA:0.98,zB:0.5,zC:-0.62,zD:zr+0.06,wB:0.78,wT:0.66,yb:0.86,yt:1.43,wins:[[0.42,-0.3],[-0.38,-0.9]],rearK:0.82,rear0:0.06},
      lamps:{type:'rect',x:0.52,y:0.66,w:0.15,h:0.065},grille:{y:0.66,w:0.32,h:0.065,bars:3},tails:{type:'rect',x:0.6,y:0.68,w:0.09,h:0.07},bump:'chrome',crew:{ys:0.52,z:0.05}});
    return {len:r.len,track:1.34};}
  if(kind==='hatch74'){const wb=2.4,zf=wb/2+0.7,zr=-wb/2-0.62,w=0.8,late=y>=1983;
    const r=w80Car(X,{wb,t:1.39,r:0.29,yb:0.28,st:[[zf+0.02,0.68,0.72,0.36,0.04],[zf-0.08,0.79,0.76,0.32,0.04],[zf-0.45,w,0.8,undefined,0.04],[0.2,w,0.84,undefined,0.04],[-0.9,w,0.86,undefined,0.04],[zr+0.12,w,0.88,undefined,0.04],[zr+0.02,0.78,0.88,0.34,0.04],[zr,0.74,0.86,0.36,0.04]],
      green:{zA:0.78,zB:0.32,zC:zr+0.3,zD:zr+0.06,wB:0.76,wT:0.64,yb:0.86,yt:1.41,wins:[[0.24,-0.5],[-0.58,zr+0.42]],rearK:0.86,rear0:0.05},
      lamps:late?{type:'rect',x:0.55,y:0.64,w:0.14,h:0.065}:{type:'round',x:0.55,y:0.66,r:0.08,z:zf-0.01},grille:{y:0.65,w:late?0.42:0.44,h:0.075,bars:late?4:2},
      tails:{type:'rect',x:0.6,y:0.66,w:0.12,h:0.07},bump:y>=1980?'body':'black',crew:{ys:0.5,z:0.0}});
    return {len:r.len,track:1.39};}
  if(kind==='hatch91'){const wb=2.47,zf=wb/2+0.82,zr=-wb/2-0.72,w=0.84;
    const r=w80Car(X,{wb,t:1.47,r:0.3,yb:0.3,tumble:0.9,st:[[zf+0.02,0.66,0.66,0.36,0.14],[zf-0.12,0.8,0.74,0.32,0.12],[zf-0.55,w,0.82,undefined,0.1],[0.2,w,0.88,undefined,0.1],[-0.9,w,0.92,undefined,0.1],[zr+0.18,w,0.94,undefined,0.1],[zr+0.03,0.8,0.92,0.34,0.12],[zr,0.74,0.88,0.36,0.12]],
      green:{zA:0.86,zB:0.28,zC:zr+0.4,zD:zr+0.08,wB:0.8,wT:0.62,yb:0.9,yt:1.43,wins:[[0.2,-0.5],[-0.58,zr+0.5]],rearK:0.86,rear0:0.06},
      lamps:{type:'rect',x:0.52,y:0.66,w:0.17,h:0.06,frame:false},grille:{y:0.64,w:0.3,h:0.04,bars:1,frame:false},tails:{type:'rect',x:0.6,y:0.74,w:0.14,h:0.07},bump:'body',bh:0.09,crew:{ys:0.52,z:0.0}});
    return {len:r.len,track:1.47};}
  if(kind==='miura'){const wb=2.5,zf=wb/2+1.0,zr=-wb/2-0.82,w=0.86;
    const r=w80Car(X,{sport:1,wb,t:1.42,r:0.32,yb:0.24,tumble:0.86,st:[[zf+0.02,0.6,0.5,0.3,0.12],[zf-0.15,0.8,0.58,0.26,0.14],[zf-0.7,w,0.66,undefined,0.14],[0.4,w,0.7,undefined,0.14],[-0.6,w,0.74,undefined,0.14],[zr+0.4,w,0.76,undefined,0.12],[zr+0.08,0.82,0.74,0.28,0.1],[zr,0.76,0.7,0.3,0.06]],
      green:{zA:0.72,zB:0.18,zC:-0.42,zD:-1.6,wB:0.78,wT:0.56,yb:0.72,yt:1.05,wins:[[0.16,-0.4]],rearK:0.5,rear0:0.05},
      lamps:{type:'round',x:0.55,y:0.56,r:0.075,z:zf-0.38},grille:{y:0.34,w:0.48,h:0.06,bars:2,frame:false},tails:{type:'rect',x:0.62,y:0.58,w:0.14,h:0.04},bump:'chrome',bfY:0.3,brY:0.4,crew:{ys:0.36,z:-0.1}});
    // жалюзи над мотором за кабиной
    if(hi)for(let k=0;k<7;k++){const z=-0.6-k*0.13;tube([[-0.42,0.98-k*0.025,z],[0.42,0.98-k*0.025,z]],0.012,'#141516','paint',3);}
    return {len:r.len,track:1.42};}
  if(kind==='wedge'){const wb=2.45,zf=wb/2+0.92,zr=-wb/2-0.82,w=0.94,wing=y>=1978;
    const r=w80Car(X,{sport:1,wb,t:1.5,r:0.33,yb:0.24,tumble:0.84,st:[[zf+0.02,0.74,0.42,0.3,0.03],[zf-0.12,0.86,0.47,0.27,0.03],[zf-0.8,w,0.62,undefined,0.03],[0.2,w,0.72,undefined,0.03],[-0.6,w,0.76,undefined,0.03],[zr+0.3,w,0.8,undefined,0.03],[zr+0.05,0.9,0.8,0.28,0.03],[zr,0.86,0.78,0.3,0.03]],
      green:{zA:0.82,zB:0.0,zC:-0.55,zD:-1.45,wB:0.84,wT:0.62,yb:0.7,yt:1.07,wins:[[-0.05,-0.6]],rearK:0.52,rear0:0.05},
      lamps:{type:'popup',x:0.5,y:0.6,w:0.14,d:0.3,z:zf-0.62},grille:{y:0.36,w:0.6,h:0.05,bars:2,frame:false},tails:{type:'rect',x:0.62,y:0.62,w:0.18,h:0.05},bump:'body',bfY:0.32,brY:0.42,crew:{ys:0.36,z:-0.1}});
    // боковые заборники-«ящики» над задними крыльями и заборники NACA на борту
    [-1,1].forEach(sd=>{B(sd*0.6-0.18,0.98,-0.65,sd*0.6+0.18,1.06,-1.15,col);mFace(M,[[sd*0.6-0.15,1.0,-0.64],[sd*0.6+0.15,1.0,-0.64],[sd*0.6+0.15,1.05,-0.64],[sd*0.6-0.15,1.05,-0.64]],'#0e0f10','paint',[sd*0.6,1.0,-1]);
      if(hi)mFace(M,[[sd*(w+0.004),0.55,-0.35],[sd*(w+0.004),0.55,-0.85],[sd*(w+0.004),0.7,-0.85]],'#0e0f10','paint',[0,0.6,-0.6]);});
    if(wing){B(-0.8,1.12,zr+0.05,0.8,1.15,zr+0.38,col);[-1,1].forEach(sd=>B(sd*0.45-0.03,0.8,zr+0.12,sd*0.45+0.03,1.12,zr+0.3,col));}
    return {len:r.len,track:1.5};}
  if(kind==='sclass'){const wb=2.865,zf=wb/2+0.98,zr=-wb/2-1.1,w=0.93;
    const r=w80Car(X,{wb,t:1.52,r:0.35,yb:0.32,st:[[zf+0.02,0.8,0.8,0.36,0.03],[zf-0.08,0.92,0.85,0.33,0.03],[zf-0.5,w,0.88,undefined,0.04],[0.5,w,0.9,undefined,0.04],[-1.3,w,0.9,undefined,0.04],[zr+0.35,w,0.9,undefined,0.04],[zr+0.06,0.92,0.88,0.34,0.03],[zr,0.84,0.86,0.38,0.03]],
      green:{zA:1.05,zB:0.5,zC:-1.05,zD:-1.55,wB:0.86,wT:0.74,yb:0.9,yt:1.43,wins:[[0.44,-0.3],[-0.38,-1.02]],rearK:0.8,rear0:0.12},
      lamps:{type:'wide',x:0.6,y:0.7,w:0.2,h:0.07},grille:{y:0.7,w:0.24,h:0.13,bars:0,vbars:4,z:zf+0.03},tails:{type:'ribbed',x:0.63,y:0.7,w:0.18,h:0.085},bump:y>=1979?'black':'chrome',bh:0.07,crew:{ys:0.54}});
    chrome(-0.26,0.84,zf-0.05,0.26,0.86,zf+0.04);   // верх решётки
    return {len:r.len,track:1.52};}
  if(kind==='aero'){const wb=2.69,zf=wb/2+0.95,zr=-wb/2-1.12,w=0.9;
    const r=w80Car(X,{wb,t:1.47,r:0.32,yb:0.3,tumble:0.9,st:[[zf+0.02,0.76,0.66,0.36,0.1],[zf-0.1,0.88,0.72,0.32,0.1],[zf-0.6,w,0.84,undefined,0.1],[0.4,w,0.9,undefined,0.12],[-1.2,w,0.92,undefined,0.12],[zr+0.3,w,0.92,undefined,0.1],[zr+0.05,0.88,0.9,0.34,0.08],[zr,0.82,0.88,0.38,0.06]],
      green:{zA:0.98,zB:0.32,zC:-0.98,zD:-1.75,wB:0.88,wT:0.68,yb:0.91,yt:1.42,wins:[[0.3,-0.35],[-0.42,-1.12]],rearK:0.84,rear0:0.06},
      lamps:{type:'wide',x:0.58,y:0.62,w:0.22,h:0.06,frame:false},grille:{y:0.6,w:0.3,h:0.06,bars:3,frame:false},tails:{type:'wide',x:0.6,y:0.74,w:0.24,h:0.06},bump:'body',bh:0.08,crew:{ys:0.52,z:-0.05}});
    return {len:r.len,track:1.47};}
  if(kind==='minivan'){const wb=2.85,zf=wb/2+0.86,zr=-wb/2-0.78,w=0.88;
    const r=w80Car(X,{wb,t:1.5,r:0.33,yb:0.3,tumble:0.94,st:[[zf+0.02,0.76,0.82,0.36,0.08],[zf-0.08,0.86,0.88,0.32,0.08],[zf-0.55,w,0.98,undefined,0.06],[0.5,w,1.0,undefined,0.06],[-1.3,w,1.0,undefined,0.06],[zr+0.2,w,1.0,undefined,0.06],[zr+0.03,0.86,0.98,0.34,0.06],[zr,0.82,0.96,0.38,0.05]],
      green:{zA:1.5,zB:0.82,zC:zr+0.14,zD:zr+0.03,wB:0.85,wT:0.74,yb:1.0,yt:1.63,wins:[[0.76,0.05],[-0.05,-0.9],[-1.0,zr+0.3]],rearK:0.9,rear0:0.04},
      lamps:{type:'rect',x:0.58,y:0.72,w:0.16,h:0.06},grille:{y:0.72,w:0.34,h:0.06,bars:3},tails:{type:'rect',x:0.7,y:0.84,w:0.08,h:0.14},bump:y>=1980?'black':'chrome',bh:0.07,crew:{ys:0.62,z:0.45}});
    if(hi)[-1,1].forEach(sd=>tube([[sd*(w+0.01),1.38,0.05],[sd*(w+0.01),1.38,-0.95]],0.01,'#2a2b2d','paint',3));   // полозок сдвижной двери
    return {len:r.len,track:1.5};}
  if(kind==='crossover'){const wb=2.41,zf=wb/2+0.82,zr=-wb/2-0.66,w=0.84;
    const r=w80Car(X,{wb,t:1.46,r:0.36,yb:0.42,tumble:0.92,st:[[zf+0.02,0.72,0.86,0.46,0.12],[zf-0.1,0.82,0.92,0.44,0.1],[zf-0.5,w,0.98,undefined,0.08],[0.3,w,1.02,undefined,0.08],[-0.9,w,1.04,undefined,0.08],[zr+0.15,w,1.06,undefined,0.08],[zr+0.03,0.82,1.04,0.46,0.08],[zr,0.78,1.02,0.48,0.08]],
      green:{zA:0.86,zB:0.3,zC:zr+0.16,zD:zr+0.06,wB:0.8,wT:0.68,yb:1.04,yt:1.66,wins:[[0.24,-0.45],[-0.52,zr+0.3]],rearK:0.86,rear0:0.04},
      lamps:{type:'rect',x:0.56,y:0.84,w:0.15,h:0.06,frame:false},grille:{y:0.84,w:0.28,h:0.05,bars:2,frame:false},tails:{type:'rect',x:0.7,y:0.92,w:0.08,h:0.12},bump:'black',bh:0.09,bfY:0.55,brY:0.56,clad:0.62,crew:{ys:0.66,z:0.05},plY:0.75});
    X.spare(0,1.02,zr-0.12,0.34,0.2,'z');
    return {len:[r.len[0]-0.24,r.len[1]],track:1.46};}
  if(kind==='supercar'){const wb=2.45,zf=wb/2+0.98,zr=-wb/2-0.93,w=0.96,mcl=y>=1992;
    const r=w80Car(X,{sport:1,wb,t:1.6,r:0.33,yb:0.2,tumble:0.84,st:[[zf+0.02,0.8,0.42,0.24,0.05],[zf-0.15,0.9,0.5,0.22,0.06],[zf-0.8,w,0.62,undefined,0.08],[0.1,w,0.7,undefined,0.08],[-0.8,w,0.76,undefined,0.08],[zr+0.3,w,0.82,undefined,0.06],[zr+0.05,0.92,0.82,0.24,0.04],[zr,0.88,0.8,0.26,0.03]],
      green:{zA:0.86,zB:0.18,zC:-0.42,zD:-1.62,wB:0.82,wT:0.6,yb:0.68,yt:1.12,wins:[[0.12,-0.45]],rearK:0.55,rear0:0.05},
      lamps:{type:mcl?'rect':'popup',x:0.62,y:0.5,w:0.13,h:0.04,d:0.28,z:mcl?zf-0.25:zf-0.5},grille:{y:0.34,w:0.6,h:0.05,bars:2,frame:false},tails:{type:'round',x:0.62,y:0.62,two:true},bump:'body',bfY:0.26,brY:0.36,crew:{ys:0.32,z:-0.1}});
    // большое заднее крыло (F40) и заборники NACA
    if(!mcl){B(-0.9,1.0,zr+0.02,0.9,1.04,zr+0.32,col);[-1,1].forEach(sd=>{B(sd*0.9-0.02,0.78,zr+0.02,sd*0.9+0.02,1.06,zr+0.34,col);});}
    if(hi)[-1,1].forEach(sd=>{mFace(M,[[sd*0.3,0.6,1.3],[sd*0.42,0.62,0.9],[sd*0.22,0.62,0.9]],'#0e0f10','paint',[sd*0.3,0,1.0]);
      mFace(M,[[sd*(w+0.004),0.5,-0.4],[sd*(w+0.004),0.5,-0.95],[sd*(w+0.004),0.68,-0.95]],'#0e0f10','paint',[0,0.6,-0.6]);});
    return {len:r.len,track:1.6};}
  if(kind==='roadster89'){const wb=2.265,zf=wb/2+0.86,zr=-wb/2-0.84,w=0.82;
    w80Wheel(X,y,1);w60Body(X,{wb,t:1.41,r:0.3,tw:0.17,yb:0.26,tumble:0.9,st:[[zf+0.02,0.66,0.5,0.3,0.12],[zf-0.12,0.78,0.58,0.27,0.12],[zf-0.6,w,0.7,undefined,0.1],[0.3,w,0.76,undefined,0.08],[-0.7,w,0.78,undefined,0.08],[zr+0.25,w,0.8,undefined,0.1],[zr+0.04,0.78,0.78,0.28,0.12],[zr,0.72,0.74,0.3,0.12]]});
    // открытый кокпит: тёмная ниша, ветровое стекло в рамке, сложенный верх за сиденьями
    mFace(M,[[-0.7,0.785,0.45],[0.7,0.785,0.45],[0.7,0.785,-0.75],[-0.7,0.785,-0.75]],'#16120f','leather',[0,0,-0.15]);
    X.windscreen(0.48,0.72,0.78,1.18,{lean:0.32});B(-0.62,0.78,-0.8,0.62,0.88,-1.05,'#1d1d1f','matte');
    [-1,1].forEach(sd=>{B(sd*0.5-0.13,0.69,zf-0.62,sd*0.5+0.13,0.715,zf-0.3,col);w80Rect(X,sd*0.62,0.6,zr-0.004,0.12,0.045,-1,1);});
    mFace(M,[[-0.22,0.36,zf+0.025],[0.22,0.36,zf+0.025],[0.18,0.44,zf+0.01],[-0.18,0.44,zf+0.01]],'#0e0f10','paint',[0,0.4,zf-1]);   // «рот»
    if(S.num)X.plate([0,0.5,zr-0.012],[0,0,-1],[1,0,0],0.3,0.15);
    w60Crew(X,0.32,0.4,-0.25,{seat2:true});M.exh=[[0.4,0.22,zr+0.02]];return {len:[zr-0.1,zf+0.1],track:1.41};}
  if(kind==='luxoff'){const wb=2.54,zf=wb/2+0.86,zr=-wb/2-1.08,w=0.89;
    const r=w80Car(X,{wb,t:1.49,r:0.38,yb:0.46,tumble:0.97,st:[[zf+0.02,0.84,1.02,0.48,0.03],[zf-0.06,0.88,1.04,0.46,0.03],[zf-0.5,w,1.06,undefined,0.03],[0.5,w,1.06,undefined,0.03],[-1.2,w,1.06,undefined,0.03],[zr+0.2,w,1.06,undefined,0.03],[zr+0.03,0.88,1.05,0.46,0.03],[zr,0.86,1.04,0.48,0.03]],
      green:{zA:1.1,zB:0.78,zC:zr+0.1,zD:zr+0.04,wB:0.86,wT:0.8,yb:1.06,yt:1.78,wins:[[0.7,-0.3],[-0.4,-1.12],[-1.2,zr+0.3]],rearK:0.92,rear0:0.04,},roofCol:shade(col,0.08),
      lamps:{type:'round',x:0.66,y:0.86,r:0.085},grille:{y:0.86,w:0.42,h:0.09,bars:4,frame:'#2a2b2d'},tails:{type:'rect',x:0.78,y:0.86,w:0.06,h:0.11},bump:'black',bfY:0.56,brY:0.58,bh:0.07,crew:{ys:0.78,z:0.1},plY:0.78});
    chrome(-0.89,1.06,zf-1.0,-0.885,1.075,zf-0.02);chrome(0.885,1.06,zf-1.0,0.89,1.075,zf-0.02);   // кромки «раковины» капота
    return {len:r.len,track:1.49};}
  if(kind==='bubble'){const wb=1.84,zf=wb/2+0.6,zr=-wb/2-0.52,w=0.65,sub=S.cc==='jp';
    const r=w80Car(X,{wb,t:1.12,r:0.26,tw:0.12,yb:0.24,tumble:0.86,st:[[zf+0.02,0.42,0.52,0.32,0.18],[zf-0.12,0.6,0.62,0.28,0.2],[zf-0.45,w,0.72,undefined,0.2],[0.2,w,0.8,undefined,0.18],[-0.6,w,0.8,undefined,0.18],[zr+0.25,w,0.74,undefined,0.2],[zr+0.08,0.58,0.66,0.3,0.2],[zr,0.42,0.56,0.34,0.18]],
      green:{zA:0.66,zB:0.22,zC:-0.6,zD:-1.02,wB:0.6,wT:0.48,yb:0.78,yt:1.33,wins:[[0.18,-0.55]],rearK:0.7,rear0:0.15},roofCol:sub?col:'#2b2925',
      lamps:{type:'round',x:sub?0.44:0.48,y:sub?0.6:0.64,r:0.07,z:zf-0.12},grille:null,tails:{type:'round',x:0.5,y:0.62,z:zr+0.06},bump:'chrome',bw:0.6,bfY:0.38,brY:0.4,crew:{x:0.26,ys:0.44,z:-0.05}});
    if(hi)for(let k=0;k<5;k++)tube([[-0.25,0.62-k*0.035,zr-0.005],[0.25,0.62-k*0.035,zr-0.005]],0.008,'#1b1b1c','paint',3);   // жалюзи над задним мотором
    return {len:r.len,track:1.12};}
  if(kind==='kei'||kind==='tallkei'){const tall=kind==='tallkei',wb=tall?2.33:2.0,zf=wb/2+(tall?0.52:0.56),zr=-wb/2-(tall?0.42:0.44),w=0.64;
    const r=w80Car(X,{wb,t:1.14,r:0.26,tw:0.13,yb:0.25,tumble:0.92,st:[[zf+0.02,0.54,tall?0.74:0.66,0.3,0.06],[zf-0.08,0.62,tall?0.78:0.7,0.28,0.06],[zf-0.4,w,tall?0.84:0.76,undefined,0.06],[0,w,tall?0.86:0.78,undefined,0.06],[-0.7,w,tall?0.88:0.8,undefined,0.06],[zr+0.06,w,tall?0.88:0.8,undefined,0.06],[zr,0.6,tall?0.86:0.78,0.3,0.06]],
      green:tall?{zA:0.84,zB:0.36,zC:zr+0.12,zD:zr+0.04,wB:0.62,wT:0.56,yb:0.88,yt:1.64,wins:[[0.3,-0.25],[-0.33,zr+0.28]],rearK:0.9,rear0:0.04}:{zA:0.72,zB:0.3,zC:-0.85,zD:zr+0.12,wB:0.61,wT:0.52,yb:0.8,yt:1.34,wins:[[0.26,-0.3],[-0.38,-0.86]],rearK:0.8,rear0:0.1},
      lamps:tall||y>=1979?{type:'rect',x:0.44,y:tall?0.72:0.62,w:0.11,h:0.05}:{type:'round',x:0.44,y:0.6,r:0.07},grille:{y:tall?0.7:0.6,w:0.24,h:0.05,bars:2},tails:{type:'rect',x:0.52,y:tall?0.78:0.64,w:0.06,h:0.08},bump:y>=1980?'body':'chrome',bw:0.62,bfY:0.36,brY:0.38,crew:{x:0.26,ys:0.48,z:0}});
    return {len:r.len,track:1.14};}
  if(kind==='van65'){const wb=2.69,zf=wb/2+0.9,zr=-wb/2-0.82,w=0.93,blind=true;
    const r=w80Car(X,{wb,t:1.6,r:0.33,yb:0.34,tumble:0.98,noArch:false,st:[[zf+0.02,0.84,0.86,0.38,0.06],[zf-0.08,0.9,0.92,0.36,0.06],[zf-0.5,w,1.02,undefined,0.06],[zf-0.6,w,1.98,undefined,0.1],[zr+0.05,w,1.98,undefined,0.1],[zr,0.9,1.96,0.38,0.08]],
      lamps:{type:y>=1978?'rect':'round',x:0.66,y:0.78,r:0.085,w:0.12,h:0.06},grille:{y:0.8,w:0.42,h:0.09,bars:4},tails:{type:'rect',x:0.8,y:0.86,w:0.06,h:0.12},bump:y>=1978?'black':'chrome',bh:0.06,crew:{ys:0.88,z:zf-1.2}});
    // лобовое стекло и боковые окна кабины на высоком коробе
    const zw=zf-0.6,zs=yy=>zf-0.5-0.1*(yy-1.02)/0.96+0.014;mFace(M,[[-0.82,1.2,zs(1.2)],[0.82,1.2,zs(1.2)],[0.8,1.85,zs(1.85)],[-0.8,1.85,zs(1.85)]],K.glass,'glass',[0,1.4,zw-1]);
    [-1,1].forEach(sd=>mFace(M,[[sd*(w+0.006),1.22,zw-0.05],[sd*(w+0.006),1.22,zw-0.75],[sd*(w+0.006),1.72,zw-0.75],[sd*(w+0.006),1.72,zw-0.05]],K.glass,'glass',[0,1.4,zw-0.4]));
    if(hi&&blind)[-1,1].forEach(sd=>{for(let k=0;k<3;k++)B(sd*w-0.012,0.7+k*0.36,zr+0.3,sd*w+0.012,0.715+k*0.36,zw-0.95,shade(col,-0.2));});
    return {len:r.len,track:1.6};}
  if(kind==='truck48'){// Ford F-7 «Big Job» 1948: кабина «миллион долларов», крылья вровень с капотом, решётка-полосы; кузов-платформа с бортами
    const wb=3.9,t=1.7,r=0.48,tw=0.24,zf=2.75,zc=0.95,dk=shade(col,-0.35);X.setWt('disc');
    [-1,1].forEach(sd=>{X.WH(sd*t/2,r,1.95,r,tw,false,true);X.WH(sd*t/2,r,-1.95,r,tw,false,false);X.WH(sd*(t/2+tw+0.02),r,-1.95,r,tw,false,false);
      B(sd*0.45-0.06,0.58,-3.4,sd*0.45+0.06,0.74,zf-0.1,K.chassis);});
    const P=(z,ww,yt,yb,rt)=>({z,p:rsec(ww,ww*0.94,yb,yt,0.04,rt,n,'o')});
    const hoodS=[P(zf,0.44,1.38,0.7,0.18),P(zf-0.15,0.5,1.48,0.66,0.2),P(zc+0.15,0.52,1.56,0.66,0.2),P(zc,0.52,1.56,0.66,0.2)];mLoft2(M,hoodS,col,'paint',{wrap:true});mCap(M,hoodS[0],col,'paint',1);
    // крылья: длинные, вровень с боком капота, с выштамповкой у колеса
    [-1,1].forEach(sd=>{const F=[P(zf-0.05,0.3,1.12,0.78,0.14),P(1.95+0.55,0.32,1.22,0.72,0.16),P(1.95,0.32,1.24,0.72,0.16),P(1.95-0.55,0.3,1.16,0.74,0.14),P(zc-0.05,0.26,0.98,0.76,0.1)].map(s=>({z:s.z,dx:sd*0.72,p:s.p}));
      mLoft2(M,F,col,'paint',{wrap:true});mCap(M,F[0],col,'paint',1);mCap(M,F[4],col,'paint',-1);X.headlamp(sd*0.72,1.16,zf-0.03,0.1,'bowl');});
    for(let k=0;k<4;k++)chrome(-0.42,0.82+k*0.12,zf+0.01,0.42,0.86+k*0.12,zf+0.05);
    X.cabin(zc,zc-1.2,0.88,1.5,2.36,{round:1,wins:[[zc-0.12,zc-1.05]]});B(-0.88,0.7,zc-1.2,0.88,1.5,zc+0.02,col);
    w60Bumper(X,zf+0.12,1.0,0.78,1);
    const zb0=zc-1.35,zb1=-3.55;B(-1.15,0.9,zb1,1.15,0.98,zb0,'#6a4a2c','wood');[-1,1].forEach(sd=>B(sd*1.15-0.03,0.98,zb1,sd*1.15+0.03,1.5,zb0,dk));B(-1.15,0.98,zb1-0.03,1.15,1.5,zb1+0.03,dk);B(-1.15,0.98,zb0-0.03,1.15,1.7,zb0+0.03,dk);
    X.tailLamp(0.95,0.85,zb1-0.02);if(S.num)X.plate([0,0.9,zb1-0.05],[0,0,-1],[1,0,0],0.3,0.16);
    w60Crew(X,0.38,1.12,zc-0.5,{});M.exh=[[0.6,0.5,zb1]];return {len:[zb1-0.1,zf+0.2],track:t};}
  if(kind==='cabover'){// кабина над мотором: Mercedes-Benz LP 1113 (1960-е), тягач — Volvo F12 (1977); b87 — спальная кабина и обтекатель на крыше
    const tr=S.b==='b86'||S.b==='b87',sleep=S.b==='b87'||y>=1978,wb=tr?3.4:4.2,t=1.9,r=0.5,tw=0.26,zf=2.4,dk=shade(col,-0.35),zcb=zf-(sleep?2.15:1.6);X.setWt('disc');
    [-1,1].forEach(sd=>{X.WH(sd*t/2,r,zf-0.9,r,tw,false,true);X.WH(sd*t/2,r,zf-0.9-wb,r,tw,false,false);X.WH(sd*(t/2+tw+0.02),r,zf-0.9-wb,r,tw,false,false);B(sd*0.45-0.06,0.62,zf-0.9-wb-1.0,sd*0.45+0.06,0.8,zf-0.3,K.chassis);});
    // кабина: короб со скруглёнными гранями, большое лобовое стекло, решётка внизу
    mRBox(M,-1.15,0.86,zcb,1.15,2.75,zf,0.09,col,'paint');
    mFace(M,[[-1.02,1.85,zf+0.004],[1.02,1.85,zf+0.004],[0.98,2.5,zf-0.05],[-0.98,2.5,zf-0.05]],K.glass,'glass',[0,2.1,zf-1]);
    [-1,1].forEach(sd=>{mFace(M,[[sd*1.155,1.85,zf-0.15],[sd*1.155,1.85,zf-0.95],[sd*1.155,2.5,zf-0.95],[sd*1.155,2.5,zf-0.2]],K.glass,'glass',[0,2.1,zf-0.5]);
      w80Rect(X,sd*0.85,1.12,zf+0.006,0.13,0.07,1);B(sd*1.15-0.02,0.95,zf-0.4,sd*1.15+0.02,1.5,zf-0.32,dk);});   // фары и подножка
    w80Grille(X,1.42,zf+0.006,0.62,0.25,{bars:5,frame:'#2a2b2d'});w80Bumper(X,zf+0.08,1.2,0.88,1,y>=1975?'black':'chrome',0.09);
    if(sleep&&y>=1978){const P=[{z:zf-0.2,p:rsec(1.1,0.9,2.75,2.8,0.02,0.02,n,'o')},{z:zf-0.9,p:rsec(1.1,1.0,2.75,3.25,0.02,0.1,n,'o')},{z:zcb+0.05,p:rsec(1.1,1.05,2.75,3.3,0.02,0.1,n,'o')}];mLoft2(M,P,col,'paint',{wrap:true});mCap(M,P[0],col,'paint',1);mCap(M,P[2],col,'paint',-1);}
    let zb1;if(tr){// седло и полуприцеп с тентом
      const z0=zcb-0.35;zb1=z0-8.5;B(-0.5,1.02,z0-1.4,0.5,1.1,z0-0.6,'#2a2b2d');
      B(-1.22,1.25,zb1,1.22,1.4,z0,dk);B(-1.22,1.4,zb1,1.22,3.4,z0,shade(col,0.45),'matte');
      [-1,1].forEach(sd=>[zb1+1.3,zb1+2.6].forEach(z=>{X.WH(sd*t/2,r,z,r,tw,false,false);X.WH(sd*(t/2+tw+0.02),r,z,r,tw,false,false);}));
      [-1,1].forEach(sd=>B(sd*0.9-0.05,0.4,z0-3.6,sd*0.9+0.05,1.25,z0-3.5,'#2a2b2d'));}   // опоры
    else{zb1=zf-0.9-wb-1.4;const z0=zcb-0.15;B(-1.2,1.05,zb1,1.2,1.15,z0,'#6a4a2c','wood');[-1,1].forEach(sd=>B(sd*1.2-0.03,1.15,zb1,sd*1.2+0.03,1.7,z0,dk));B(-1.2,1.15,zb1-0.03,1.2,1.7,zb1+0.03,dk);B(-1.2,1.15,z0-0.03,1.2,1.9,z0+0.03,dk);}
    X.tailLamp(1.0,0.95,zb1-0.02);if(S.num)X.plate([0,1.0,zb1-0.05],[0,0,-1],[1,0,0],0.3,0.16);
    w60Crew(X,0.55,1.7,zf-0.75,{});M.exh=[[1.25,2.8,zcb]];return {len:[zb1-0.1,zf+0.18],track:t};}
  return null;}
