/* ================= 0.88 (88.2): ЗНАКИ ОТЛИЧИЯ — у игрока и у соперников =================
   Знак — форма, фигура и два цвета (или своя картинка из 88.4). В партии — только описание: s.liv88 = {me, tm, co, badge, helm}.
   me — личная машина гонщика, tm — его команда, co — заводские гоночные машины фирмы, badge — шильдик серийных моделей, helm — шлем. */
const MK88_F={circle:'Круг',shield:'Щит',diam:'Ромб',oval:'Овал',pennon:'Вымпел'},
  MK88_G={mono:'Буквы',bars:'Полосы',chev:'Шеврон',star:'Звезда',wing:'Крыло',arrow:'Стрела',comet:'Комета',wheel:'Колесо',swallow:'Ласточка',shoe:'Подкова',sail:'Парус',sun:'Солнце'};
const MK88_COL=['#f4f3ee','#17171a','#b3171a','#f07820','#f2c81e','#1f7a45','#24479c','#7fb2dc','#5a2a86','#c9a44a','#c0c5c9','#6e1a2c'];
function mark88Fig(g,k,t,r){const P=a=>{g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]*r,q[1]*r));g.closePath();g.fill();},C=(x,y,q)=>{g.beginPath();g.arc(x*r,y*r,q*r,0,7);g.fill();};
  if(k==='mono'){const s=String(t||'').toUpperCase().slice(0,3)||'A';g.save();g.font=`900 100px ${LIV88_FONT}`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(s).width,q=Math.min(1.3*r/w,1.25*r/74);g.scale(q,q);g.fillText(s,0,5);g.restore();}
  else if(k==='bars')[-.42,0,.42].forEach(x=>g.fillRect((x-.12)*r,-.62*r,.24*r,1.24*r));
  else if(k==='chev')[-.32,.2].forEach(y=>P([[-.62,y+.3],[0,y-.3],[.62,y+.3],[.62,y+.62],[0,y+.02],[-.62,y+.62]]));
  else if(k==='star'||k==='arrow'||k==='wing'){liv88Shape(g,k,r*(k==='wing'?.52:k==='arrow'?.55:.66));g.fill('evenodd');}
  else if(k==='comet'){C(.3,-.24,.34);P([[.1,-.5],[-.78,.18],[-.2,.1],[-.66,.62],[.05,.28],[-.2,.68],[.52,.02]]);}
  else if(k==='wheel'){g.lineWidth=.16*r;g.strokeStyle=g.fillStyle;g.beginPath();g.arc(0,0,.56*r,0,7);g.stroke();C(0,0,.16);for(let i=0;i<6;i++){const a=i*Math.PI/3;g.lineWidth=.09*r;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*.56*r,Math.sin(a)*.56*r);g.stroke();}}
  else if(k==='swallow'){g.beginPath();g.moveTo(.78*r,-.42*r);g.quadraticCurveTo(.3*r,-.42*r,.12*r,-.06*r);g.quadraticCurveTo(-.2*r,-.62*r,-.8*r,-.6*r);g.quadraticCurveTo(-.36*r,-.2*r,-.2*r,.16*r);g.quadraticCurveTo(-.5*r,.42*r,-.74*r,.72*r);g.lineTo(-.24*r,.5*r);g.lineTo(-.16*r,.78*r);g.quadraticCurveTo(.34*r,.4*r,.42*r,-.1*r);g.quadraticCurveTo(.52*r,-.3*r,.78*r,-.42*r);g.fill();}
  else if(k==='shoe'){g.lineWidth=.27*r;g.strokeStyle=g.fillStyle;g.beginPath();g.arc(0,-.06*r,.46*r,Math.PI*.78,Math.PI*2.22);g.stroke();P([[-.56,.2],[-.2,.34],[-.24,.62],[-.6,.5]]);P([[.56,.2],[.2,.34],[.24,.62],[.6,.5]]);}
  else if(k==='sail'){P([[.06,-.7],[.06,.28],[-.58,.28]]);P([[.16,-.5],[.62,.28],[.16,.28]]);P([[-.66,.4],[.7,.4],[.44,.68],[-.42,.68]]);}
  else{C(0,0,.32);for(let i=0;i<8;i++){const a=i*Math.PI/4;P([[Math.cos(a-.2)*.42,Math.sin(a-.2)*.42],[Math.cos(a)*.76,Math.sin(a)*.76],[Math.cos(a+.2)*.42,Math.sin(a+.2)*.42]]);}}}
// знак радиусом r вокруг начала координат
function mark88Draw(g,m,r){if(!m)return;const im=m.img&&typeof img88Now==='function'?img88Now(m.img):null;g.save();if(m.img){if(im){const q=im.width/im.height;g.imageSmoothingQuality='high';g.drawImage(im,-r*Math.min(1,q),-r*Math.min(1,1/q),2*r*Math.min(1,q),2*r*Math.min(1,1/q));g.restore();return;}}
  g.fillStyle=m.c2||'#f4f3ee';liv88Shape(g,m.f||'circle',r);g.fill();g.fillStyle=m.c1||'#24479c';liv88Shape(g,m.f||'circle',r*.88);g.fill();g.fillStyle=m.c2||'#f4f3ee';if(m.f==='pennon')g.translate(-r*.36,0);if(m.f==='shield')g.translate(0,-r*.08);
  mark88Fig(g,m.g||'mono',m.t,r*(m.f==='diam'?.66:m.f==='pennon'?.56:m.f==='oval'?.8:.84));g.restore();}
const MK88U=new Map();
function mark88Url(m,px){if(!m||typeof document==='undefined')return '';px=px||64;const k=liv88Hash(m)+px+(m.img?IMG88.n:'');if(MK88U.has(k))return MK88U.get(k);let u='';try{const cv=mkCanvas(px,px),g=cv.getContext('2d');g.translate(px/2,px/2);mark88Draw(g,m,px/2*(m.f==='oval'||m.f==='pennon'?.68:.94));u=cv.toDataURL('image/png');}catch(e){errQuiet(e);}if(MK88U.size>80)MK88U.clear();MK88U.set(k,u);return u;}
const mark88Img=(m,px,cls)=>{const u=mark88Url(m,(px||22)*2);return u?`<img class="mk88 ${cls||''}" src="${u}" width="${px||22}" height="${px||22}" alt="">`:'';};
// знак клетками 24×24, до 8 цветов, соседние клетки — одним прямоугольником (для шильдика и самолёта — там, где картинку на кузов не положить)
const MK88CL=new Map();
function mark88Cells(m){const k=liv88Hash(m)+(m.img?IMG88.n:'');if(MK88CL.has(k))return MK88CL.get(k);let out=[];try{const N=24,cv=mkCanvas(96,96),g=cv.getContext('2d',{willReadFrequently:true});g.translate(48,48);mark88Draw(g,m,48*(m.f==='oval'||m.f==='pennon'?.68:.98));const sm=mkCanvas(N,N),h=sm.getContext('2d',{willReadFrequently:true});h.imageSmoothingQuality='high';h.drawImage(cv,0,0,N,N);const D=h.getImageData(0,0,N,N).data,q=new Int32Array(N*N).fill(-1),cnt=new Map();
    for(let i=0;i<N*N;i++)if(D[i*4+3]>120){const s=m.img?51:36,c=[0,1,2].map(j=>Math.min(255,Math.round(D[i*4+j]/s)*s));q[i]=c[0]<<16|c[1]<<8|c[2];cnt.set(q[i],(cnt.get(q[i])||0)+1);}
    let pal=[...cnt].sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);if(!m.img)pal=[m.c1,m.c2].map(c=>{const v=hex2rgb(c||'#ffffff');return v[0]<<16|v[1]<<8|v[2];});const near=c=>{let b=pal[0],bd=1e9;pal.forEach(p=>{const d=Math.abs((p>>16)-(c>>16))+Math.abs((p>>8&255)-(c>>8&255))+Math.abs((p&255)-(c&255));if(d<bd){bd=d;b=p;}});return b;};for(let i=0;i<N*N;i++)if(q[i]>=0)q[i]=near(q[i]);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=q[y*N+x];if(c<0)continue;let x1=x+1;while(x1<N&&q[y*N+x1]===c)x1++;let y1=y+1;for(;y1<N;y1++){let ok=1;for(let i=x;i<x1;i++)if(q[y1*N+i]!==c){ok=0;break;}if(!ok)break;}for(let j=y;j<y1;j++)for(let i=x;i<x1;i++)q[j*N+i]=-1;out.push([x/N,y/N,x1/N,y1/N,'#'+c.toString(16).padStart(6,'0')]);}}catch(e){errQuiet(e);}if(MK88CL.size>40)MK88CL.clear();MK88CL.set(k,out);return out;}
/* ---------- описание раскраски строкой (MARKS88) → слои ---------- */
const MK88PC=new Map();
function mark88Parse(t){if(MK88PC.has(t))return MK88PC.get(t);const [c1,...R]=String(t||'').split(';'),L=[];R.forEach(q=>{const p=q.trim().split(/\s+/),[tt,s]=p[0].split('/'),n=[];let i=1;while(i<p.length&&/^-?[\d.]+$/.test(p[i]))n.push(+p[i++]);const [c,k]=(p[i++]||'#ffffff').split(':'),v=p.slice(i).join(' '),o={t:tt,s,c};if(k)o.k=k;
    if(tt==='line'){o.y=n[0];o.w=n[1];}else if(tt==='band'){o.x=n[0];o.w=n[1];}else if(tt==='diag'){o.x=n[0];o.w=n[1];o.a=n[2];}else if(tt==='chk'){o.y=n[0];o.w=n[1];}else{o.x=n[0];o.y=n[1];o.h=n[2];o.v=v;}L.push(o);});const r={c1:c1||'',L};MK88PC.set(t,r);return r;}
let MK88IX=null;
function mark88Of(y,m,team,id,name){if(!MK88IX){MK88IX={};MARKS88.forEach((r,i)=>{(MK88IX[r[0]]=MK88IX[r[0]]||[]).push(i);});}const ok=i=>{const r=MARKS88[i],f=/^m>=(\d+)$/.exec(r[6]||'');return y>=r[1]&&y<=r[2]&&(!f||m>=+f[1]);},K=[];[id,name].forEach(d=>{if(d){K.push(team+'@'+d);}});[id,name].forEach(d=>{if(d)K.push('@'+d);});if(team)K.push(team);
  for(const k of K){const i=(MK88IX[k]||[]).find(ok);if(i!==undefined)return {i,r:MARKS88[i],q:mark88Parse(MARKS88[i][3])};}return null;}
const HM88IX={};HELM88.forEach(h=>HM88IX[h[0]]={c:h[1],b:h[2],k:h[3]});
// машина заезда: соперникам — их отличия, своей — шлем; вызывается из startRace (41-race.js) для каждой машины
function mark88Car(c,rc){try{if(!c||!c.spec3||c.cls==='moto'||c.pace)return;const S=c.spec3,add={};if(!c.you){const M=rc.t==='rally'&&rc.y>1914?null:mark88Of(rc.y,rc.m,c.priv?'':c.name,c.drvId,c.drvName);/* в ралли — обычные машины, а не цвета команд Гран-при */if(M){c.mk88=M.i;const q=M.q;if(q.c1){c.color=q.c1;add.color=q.c1;}if(q.L.length)add.liv88=q.L;}
      const H=c.drvId&&rc.y>=1950?HM88IX[c.drvId]:null;if(H)add.helm88=H;}
    else if(c.drvId==='me'&&G&&G.liv88&&G.liv88.helm)add.helm88=G.liv88.helm;
    if(!Object.keys(add).length)return;const k=liv88Hash([add.color||'',add.liv88||0,add.helm88||0]);c.spec3=Object.assign({},S,add,{key:(S.key||'')+'|m'+k,liv84:Object.assign({c1:add.color||S.color,c2:'',txt:''},S.liv84||{},{k:((S.liv84||{}).k||'')+'m'+k})});c.spriteKey=c.spec3.key;}catch(e){errQuiet(e);}}
/* ---------- шлемы: цвет, полоса или рисунок ---------- */
let HM88=null;
{const f0=h81Shell;h81Shell=function(M,kind,P0,s,col,lo,o){const H=HM88;if(!H)return f0.apply(this,arguments);f0.call(this,M,kind,P0,s,H.c||col,lo,o);try{helm88Art(M,kind,P0,s,lo,H);}catch(e){errQuiet(e);}};}
function helm88Art(M,kind,P0,s,lo,H){const T=kind==='closed'?H81.closed:kind==='open'?H81.open:H81.snug,top=kind==='closed'?.0:kind==='open'?0:-.03,n=lo?8:20,ring=(h0,h1,c,a0,a1)=>{const full=a0===undefined,A0=full?0:a0,A1=full?Math.PI*2:a1,nn=full?n:3,G=[0,.5,1].map(t=>{const row=[];for(let j=0;j<=nn;j++)row.push(H81.pt(T,P0,s,h0+(h1-h0)*t+top,A0+(A1-A0)*j/nn,.0022));return row;});mGrid(M,G,c,'paint',{two:true,ref:()=>[P0[0],P0[1]+.14*s,P0[2]]});};
  const k=H.k||'band',b=H.b||'#f4f3ee';if(k==='oars'){for(let i=0;i<8;i++){const a=Math.PI/2+(i+.5)*Math.PI/4;ring(.206,.246,b,a-.1,a+.1);}}
  else if(k==='three'){ring(.206,.214,'#2360b8');ring(.218,.226,b);ring(.23,.238,'#c4231f');}else if(k==='two'){ring(.21,.234,b);if(kind!=='snug'&&kind!=='pud')ring(.05,.076,'#4a90d0');}
  else if(k==='tartan'){ring(.204,.24,b);if(!lo){ring(.2215,.2245,'#1c5a34');for(let i=0;i<10;i++){const a=i*Math.PI/5;ring(.2042,.2398,i%2?'#1c5a34':'#f2c81e',a-.03,a+.03);}}}
  else if(k==='peak'){mRBox(M,P0[0]-.082*s,P0[1]+.19*s,P0[2]+.07*s,P0[0]+.082*s,P0[1]+.203*s,P0[2]+.172*s,.008,b,'paint');}
  else if(k==='split')ring(.03-top,.1,b);else if(k!=='none'&&b!==H.c)ring(.208,.236,b);}
{const f0=mCrew3;mCrew3=function(M,x,seatY,z,kit,mech,S,hand){const H=!mech&&S&&S.helm88;if(!H)return f0.apply(this,arguments);const p=HM88;HM88=H;try{return f0.call(this,M,x,seatY,z,Object.assign({},kit,{hat:H.c||kit.hat,own:1},kit.scarf&&H.b?{scarf:H.b}:{},H.o?{coat:H.o}:{}),mech,S,hand);}finally{HM88=p;}};}
{const f0=f60Pilot;f60Pilot=function(X0,S,kit){const H=S&&S.helm88;if(!H)return f0.apply(this,arguments);const p=HM88,a=[...arguments];HM88=H;if(H.o&&kit)a[2]=Object.assign({},kit,{coat:H.o});try{return f0.apply(this,a);}finally{HM88=p;}};}
/* ---------- раскраска игрока ---------- */
const liv88St=s=>s.liv88=s.liv88||{};
const gp88=(rc,ser)=>['f1','f2_84','f3_84'].includes(ser||(rc&&typeof raceSer84==='function'&&raceSer84(rc)))||!!(rc&&typeof formulaRace==='function'&&!ser&&formulaRace(rc));
// слои с «моим знаком» получают сам знак; до 1968 года в Гран-при — цвет страны, но знак и имя машины можно
function liv88Use(Q,mark,o){if(!Q)return null;o=o||{};const L=(Q.L||[]).filter(l=>!(o.nospon&&l.spon)).map(l=>l.t==='mark'?Object.assign({},l,{m:mark||{f:'circle',g:'star',c1:'#24479c',c2:'#f4f3ee'}}):l);return {c1:o.nat||Q.c1||'',L,big:1};}
const mark88Me=s=>(s.liv88&&s.liv88.me&&s.liv88.me.mk)||null,mark88Tm=s=>(s.liv88&&s.liv88.tm&&s.liv88.tm.mk)||mark88Me(s),mark88Co=s=>(s.liv88&&s.liv88.co&&s.liv88.co.mk)||mark88Me(s);
// нынешняя раскраска команды (цвет, полоса, надпись) — в те же слои
function liv88Team(s,y){const T=tm84(s),Q=s.liv88&&s.liv88.tm;if(!T)return null;const yy=y||s.y,nat=gp88(null,T.ser)&&yy<1968?tmCol84(s,{y:yy}):'';if(Q&&Q.L&&Q.on)return liv88Use(Object.assign({},Q,{c1:Q.c1||T.col}),mark88Tm(s),{nat,nospon:!txtOn84(s,yy)});
  const t=T.txt||(txtOn84(s,yy)?(T.spon&&T.spon.big&&T.spon.y===s.y?T.spon.n:'')||T.n:''),L=[],c1=nat||T.col;if(T.col2&&!nat)L.push({t:'line',s:'T',y:.5,w:.16,c:T.col2});const lum=c=>{const q=hex2rgb(c);return q[0]*.3+q[1]*.59+q[2]*.11;};if(t)L.push({t:'txt',s:'S',x:.42,y:.55,h:.26,v:String(t).slice(0,18),c:T.col2&&!nat&&Math.abs(lum(T.col2)-lum(c1))>70?T.col2:lum(c1)>120?'#15171c':'#f4f1e8',auto:1});const m=s.liv88&&s.liv88.tm&&s.liv88.tm.mk;if(m)L.push({t:'mark',s:'T',x:.8,y:.5,h:.5,m});return {c1,L,big:1};}
{const f0=liv84;liv84=function(s,y){const L=f0.apply(this,arguments);if(!L)return L;try{const Q=liv88Team(s,y);if(Q){L.q88=Q;L.c1=Q.c1;L.k+='~'+liv88Hash(Q.L);}}catch(e){errQuiet(e);}return L;};}
{const f0=modelSpec;modelSpec=function(md,prep,y,o){let m=md;const s=G;try{if(md&&!md.liv88){if(md.liv84&&md.liv84.q88)m=Object.assign({},md,{liv88:md.liv84.q88});
      else if(s&&s.racer&&s.racer.car&&md===s.racer.car.md){const Q=liv88Own(s,null);if(Q)m=Object.assign({},md,{liv88:Q});}
      else if(s&&s.mode!=='racer'&&md.id&&prep>=1&&s.liv88&&s.liv88.co&&s.liv88.co.on&&s.models&&s.models.some(x=>x.id===md.id)){const Q=liv88Co(s,y,prep);if(Q)m=Object.assign({},md,{liv88:Q});}}}catch(e){errQuiet(e);}
    const S=f0.call(this,m,prep,y,o);try{if(S&&s&&s.liv88&&s.liv88.badge&&!prep&&md&&md.id&&s.models&&s.models.some(x=>x.id===md.id)){S.badge88=s.liv88.badge;S.key+='|b'+liv88Hash(s.liv88.badge)+(s.liv88.badge.img?IMG88.n:'');}if(S&&o&&o.helm88){S.helm88=o.helm88;S.key+='|h'+liv88Hash(o.helm88);}}catch(e){errQuiet(e);}return S;};}
// личная машина гонщика и заводские гоночные машины фирмы
function liv88Own(s,rc){const Q=s.liv88&&s.liv88.me;if(!Q||!Q.on)return null;const y=rc?rc.y:s.y,nat=rc&&gp88(rc)&&y<1968&&y>=1903&&COUNTRIES[s.racer.nat]?COUNTRIES[s.racer.nat].race:'';return liv88Use(Q,mark88Me(s),{nat});}
function liv88Co(s,y,prep){const Q=s.liv88.co,nat=prep===3&&y<1968&&y>=1903&&COUNTRIES[s.country]?COUNTRIES[s.country].race:'';return liv88Use(Q,mark88Co(s),{nat,nospon:y<1968});}
{const f0=racerRaceMd;racerRaceMd=function(s,rc){const r=f0.apply(this,arguments);try{if(!r)return r;if(RRS&&RRS.works){if(!r.liv84){const M=mark88Of(rc.y,rc.m,RRS.works,'','');if(M)return Object.assign({},r,{liv88:{c1:M.q.c1||r.paint,L:M.q.L,big:1}});}return r;}const Q=liv88Own(s,rc);if(Q)return Object.assign({},r,{liv88:Q});}catch(e){errQuiet(e);}return r;};}
/* ---------- шильдик серийной модели: на радиаторе или носу, прямоугольниками ---------- */
function badge88Add(M,S){const m=S.badge88,F=M.F.filter(f=>!f.w&&!f.point&&f.n&&f.n[2]>.55&&f.mat!==MATS.glass);if(!F.length)return;const T=[];F.forEach(f=>{for(let i=1;i<f.p.length-1;i++)T.push([f.p[0],f.p[i],f.p[i+1]]);});
  const hit=(x,y)=>{let b=null;for(const t of T){const A=t[0],B=t[1],C=t[2],d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(d)<1e-9)continue;const l1=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/d,l2=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const z=l1*A[2]+l2*B[2]+l3*C[2];if(b===null||z>b)b=z;}return b;};
  const r=.062;let zm=-9;for(let y=.35;y<1.5;y+=.05){const z=hit(0,y);if(z!=null&&z>zm)zm=z;}let best=null;for(let y=1.45;y>=.4;y-=.025){const z=hit(0,y),a=hit(-r,y),b=hit(r,y),u=hit(0,y+r),d=hit(0,y-r);if([z,a,b,u,d].some(v=>v==null))continue;const sp=Math.max(z,a,b,u,d)-Math.min(z,a,b,u,d);if(z<zm-.45||sp>.09)continue;best={y,z:Math.max(z,a,b,u,d)};break;}if(!best)return;
  mark88Cells(m).forEach(q=>{const X=v=>r-v*2*r,Y=v=>best.y+r-v*2*r,z=best.z+.012;mFace(M,[[X(q[0]),Y(q[1]),z],[X(q[2]),Y(q[1]),z],[X(q[2]),Y(q[3]),z],[X(q[0]),Y(q[3]),z]],q[4],'paint',[0,best.y,z-1]);});M.badge88=best;}
{const f0=carModel;carModel=function(S){const M=f0.apply(this,arguments);if(S&&S.badge88&&S.lod!=='lo'&&!S._lg&&M&&M.F)try{badge88Add(M,S);}catch(e){errQuiet(e);}return M;};}
/* ---------- самолёт: знак и номер на фюзеляже ---------- */
let AIRMK88=null;
{const f0=air3dKey;air3dKey=function(md){const k=f0.apply(this,arguments);return md&&md.mk88?k+'|k'+liv88Hash(md.mk88):k;};}
{const f0=g3Mesh;g3Mesh=function(mb){if(AIRMK88&&mb&&mb.n>300){const m=AIRMK88;AIRMK88=null;try{air88Add(mb,m);}catch(e){errQuiet(e);}}return f0.apply(this,arguments);};}
{const f0=air3dMesh;air3dMesh=function(md){if(!md||!md.mk88)return f0.apply(this,arguments);AIRMK88=md.mk88;try{return f0.apply(this,arguments);}finally{AIRMK88=null;}};}
function air88Add(mb,K){const T=[],V=i=>{const o=i*mb.st>>2;return [mb.f[o],mb.f[o+1],mb.f[o+2]];},N=i=>mb.b[i*mb.st+12]/127;let z0=1e9,z1=-1e9;for(let i=0;i<mb.ix.length;i+=3){const a=mb.ix[i];if(Math.abs(N(a))<.5)continue;const t=[V(a),V(mb.ix[i+1]),V(mb.ix[i+2])];if(t.some(p=>Math.abs(p[0])>1.4))continue;T.push(t);t.forEach(p=>{if(p[2]<z0)z0=p[2];if(p[2]>z1)z1=p[2];});}
  const hit=(z,y,sg)=>{let b=null;for(const t of T){const A=t[0],B=t[1],C=t[2],d=(B[1]-C[1])*(A[2]-C[2])+(C[2]-B[2])*(A[1]-C[1]);if(Math.abs(d)<1e-9)continue;const l1=((B[1]-C[1])*(z-C[2])+(C[2]-B[2])*(y-C[1]))/d,l2=((C[1]-A[1])*(z-C[2])+(A[2]-C[2])*(y-C[1]))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const x=(l1*A[0]+l2*B[0]+l3*C[0])*sg;if(x>0&&(b===null||x>b))b=x;}return b;};
  const L=z1-z0;let best=null;for(const r of [.34,.28,.22,.17,.13])for(let u=.24;u<=.6;u+=.04)for(let y=-.5;y<=.7;y+=.06){const z=z0+L*u;let mn=9,mx=-9,ok=1;for(const [a,b] of [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.7,-r*.7],[r*.7,r*.7]]){const x=hit(z+a,y+b,1);if(x==null){ok=0;break;}mn=Math.min(mn,x);mx=Math.max(mx,x);}if(!ok||mx-mn>.16)continue;const v=r*3-(mx-mn)*2-Math.abs(u-.42);if(!best||v>best.v)best={v,r,z,y};}
  if(!best)return;const put=(cells,z,y,r)=>[1,-1].forEach(sg=>cells.forEach(q=>{const P=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]].map(([a,b])=>{const zz=z+sg*(a*2-1)*r,yy=y+r-b*2*r,x=hit(zz,yy,1);return x==null?null:[sg*(x+.014),yy,zz];});if(P.every(Boolean))mb.poly(P,[sg,0,0],hex2rgb(q[4]),MID.paint);}));
  if(K.m)put(mark88Cells(K.m),best.z,best.y,best.r);if(K.num){const cells=mark88Cells({f:'circle',g:'mono',t:String(K.num).slice(0,2),c1:'#f4f3ee',c2:'#17171a'}),z=best.z+(K.m?best.r*2.3:0);put(cells,hit(z,best.y,1)!=null?z:best.z-best.r*2.3,best.y,best.r*.9);}
  AIR88ST.n=best;}
const AIR88ST={n:null};
/* ---------- итоги гонки, карточки, газета, ворота ---------- */
{const f0=openRaceResult;openRaceResult=function(){const r=f0.apply(this,arguments);try{const L=lastRace,s=G;if(!L)return r;const tm=s.racer&&tm84(s),m=s.mode==='racer'?(tm?mark88Tm(s):mark88Me(s)):mark88Co(s);if(m)document.querySelectorAll('#sheet table.pl tr.you').forEach(tr=>{const td=tr.children[1];if(td&&!td.querySelector('.mk88')&&/<small>/.test(td.innerHTML))td.insertAdjacentHTML('afterbegin',mark88Img(m,22,'fl'));});
    // соперники с историческим отличием — цвет их машин
    const T=document.querySelector('#sheet table.pl.res')||document.querySelector('#sheet table.pl');if(T&&L.rc)[...T.querySelectorAll('tr')].forEach(tr=>{if(tr.classList.contains('you')||tr.querySelector('.dot88'))return;const td=tr.children[1];if(!td)return;const n=(td.childNodes[0]||{}).textContent,x=(L.res||[]).find(q=>!q.you&&q.drv===n);if(!x)return;const M=mark88Of(L.rc.y,L.rc.m,x.priv?'':x.name,x.drvId,x.drv);if(!M)return;const q=M.q,a=q.c1||'#8a8f96',b=(q.L.find(l=>l.c&&l.c!==a)||{}).c||a;td.insertAdjacentHTML('afterbegin',`<i class="dot88" title="${esc(M.r[4])}" style="background:linear-gradient(90deg,${a} 62%,${b} 62%)"></i>`);});}catch(e){errQuiet(e);}return r;};}
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){const st=document.createElement('style');st.textContent='.mk88{vertical-align:middle;margin-right:6px}.mk88.fl{float:left;margin-top:2px}.dot88{display:inline-block;width:15px;height:11px;border-radius:3px;margin-right:6px;border:1px solid rgba(255,255,255,.25);vertical-align:-1px}';document.head.appendChild(st);}
