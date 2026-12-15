/* ===== 0.81 · 3D (81.6): последние два кузова на старом строителе — междугородний автобус b15 и штабная машина b26 до 1939 года =====
   До этого b15 («coach») шёл старым путём во все годы 1895–2000, а b26 («staff») — в 1895–1939 (с 1940 года его строит jeep40).
   Теперь оба — на новых видах, в облике своего года:
   • автобус b15 строится видом автобуса своего года (work10 до 1924, work25 1925–1959, work80 с 1960) — гладкий корпус, прозрачные
     окна, водитель, «За рулём» изнутри; междугородность — багажная решётка на крыше с поклажей (габариты и база — как у городского автобуса b14 своего года);
   • штабная машина b26 до 1939 года строится видом открытого фаэтона своего года (open10 до 1921, open20 1922–1939): военная окраска,
     канистра на подножке и антенна связи; с 1940 — как прежде jeep40.
   Чужие виды не правим: подменяем S на копию с кузовом-образцом (b14 / b3) и зовём их строителя, затем добавляем свои детали. */

function oldBodyKind81(S){if(!S||typeof S.y!=='number')return '';let k='';
  try{const bd=typeof BODIES!=='undefined'&&S.b?BODIES.find(q=>q.id===S.b):null;k=bd?bodyKind(bd):'';}catch(e){errQuiet(e);}
  if(S.style==='bus'&&k==='coach')return 'coach81';
  if(S.style==='tourer'&&k==='staff'&&S.y<1940)return 'staff81';
  return '';}
B81_PICK.push(S=>oldBodyKind81(S));

function ob81Via(X,bid,style){const S2=Object.assign({},X.S,{b:bid,style:style||X.S.style}),k=body81Kind(S2);
  if(!k||!B81_KINDS[k])return null;return {r:B81_KINDS[k](Object.assign({},X,{S:S2})),k};}

B81_KINDS.coach81=X=>{const {M,K,hi,y}=X,v=ob81Via(X,'b14');if(!v)return null;const r=v.r;
  // габариты кузова: берём из прямоугольника колёс и длины
  const z0=r.len[0],z1=r.len[1],tr=r.track||1.5,half=Math.max(0.8,tr/2),rk=y<1960,yR=ob81RoofY(M);
  // багажная решётка на крыше (рейки и поклажа) — только подробный уровень и только там, где у вида плоская крыша
  if(hi&&yR>0){const zA=z0*0.55+z1*0.05,zB=z0*0.12+z1*0.3,w=Math.min(0.72,half*0.8),rail='#6d6a63',bag='#5a4c3a';
    [-1,1].forEach(sd=>mTube(M,[[sd*w,yR+0.03,zA],[sd*w,yR+0.03,zB]],0.012,4,rail,'metal'));
    mTube(M,[[-w,yR+0.03,zA],[w,yR+0.03,zA]],0.012,4,rail,'metal');mTube(M,[[-w,yR+0.03,zB],[w,yR+0.03,zB]],0.012,4,rail,'metal');
    mBox(M,-w*0.8,yR+0.04,zA+0.1,-w*0.1,yR+0.3,zA+0.1+(zB-zA)*0.42,'#7a5a34','leather');
    mBox(M,w*0.05,yR+0.04,zA+0.2,w*0.8,yR+0.22,zB-0.15,bag,'leather');}
  return r;};

// высота самой верхней точки крыши корпуса (для багажника) — по вершинам, что уже построены
function ob81RoofY(M){let top=0;for(const f of M.F||[]){const m=f.m||f.mat||'';if(m==='glass')continue;for(const p of f.p||f.v||[]){if(p&&p[1]>top&&Math.abs(p[0])<0.9)top=p[1];}}return top>2.2?top:0;}

B81_KINDS.staff81=X=>{const {M,K,hi,y}=X,v=ob81Via(X,'b3','tourer');if(!v)return null;const r=v.r,z0=r.len[0],z1=r.len[1];
  if(hi){ // антенна связи у левого крыла (оттяжка к стеклу) и канистра на подножке справа
    mTube(M,[[-0.78,0.85,z1-1.1],[-0.8,2.0,z1-1.15]],0.007,4,'#2a2a2a','metal');
    mTube(M,[[-0.8,2.0,z1-1.15],[-0.6,1.1,z1-1.55]],0.0025,3,'#2a2a2a','metal');
    mBox(M,0.84,0.34,-0.45,0.9,0.66,-0.15,'#4a4f38','paint');mBox(M,0.84,0.66,-0.38,0.9,0.7,-0.22,'#2a2a2a','metal');}
  return r;};
