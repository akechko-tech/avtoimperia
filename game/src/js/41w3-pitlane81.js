/* ================= 0.81 · трассы, 81.Т23: ПИТ-ЛЕЙН ПО НАСТОЯЩЕЙ СХЕМЕ =================
   Слово автора (15 декабря): «На пит-стоп должна быть дорожка для заезда и выезда и раздельные места машин для обслуживания своих
   авто, машины не могут проезжать насквозь друг друга. Возьми реальные схемы и организацию пит-стопов на всех трассах, где они
   использовались».
   Было (0.80, 8.7; 81.Т14): пит-лейн — полоса 4,6 м, прилипшая к краю дороги; бокс — случайное место в отрезке ~50 м (у двух машин
   могло совпасть); в пит-лейне машина — «призрак» и проходит сквозь другие.
   Стало:
   1. Схема. Где пит-лейн есть в OpenStreetMap (41w1-pitlane81-data.js, выгрузка «Рельефа») — по его ломаной: съезд от трассы,
      дорожка на своём расстоянии от трассы за стенкой, выезд. Где нет — по правилу эпохи: отдельный пит-лейн за стенкой
      (кольца с 1965 года, овалы с 1957 — «Инди», research/0.81/pits/locations_a.tsv) или стоянка у обочины перед боксами (раньше).
      Годы и вид у отдельных трасс — PITERA81 (research/0.81/pits/locations_*.tsv).
   2. Две полосы: быстрая (ближе к трассе) и рабочая у боксов. У каждой команды свой бокс в ряду: машины одной команды — в одном
      боксе, вторая ждёт за первой. Порядок — по месту на старте, лучшая команда ближе к выезду (как выбирают боксы на «Инди» и в
      NASCAR по квалификации; оценка для прочих серий — PLN81.order).
   3. Машины не проходят сквозь друг друга: в пит-лейне каждая держит дистанцию до передней на своей полосе, на другую полосу
      сворачивает, только если там свободно; из бокса выезжает, когда сзади на быстрой полосе никто не едет; на выезде вливается
      в поток, когда сзади на трассе есть место. Машину в пит-лейне трасса не «проходит»: при касании отталкивается только та,
      что на трассе (пит-лейн ведёт «рельс»).
   Все расстояния — оценки, если не сказано иное. */
const PLN81={lw:4.2,      // ширина полосы пит-лейна, м (быстрая и рабочая)
  gap:1.4,                // от края трассы до стенки, м (у синтетической схемы)
  road:5,                 // стоянка у обочины: ширина полосы перед боксами, м
  tIn:70,tOut:90,         // синтетическая схема: длина съезда и выезда, м
  syn:[-260,150],         // синтетическая схема без места в PITLOC81: начало и конец пит-лейна от линии финиша, м
  dec:7,                  // м/с²: торможение «рельса» в очереди
  relBack:30,relFront:7,  // из бокса — когда на быстрой полосе нет едущей машины на 30 м сзади и 7 м спереди
  mergeT:2.4,mergeFront:14,// выезд на трассу: машина сзади не ближе 2,4 с, спереди не ближе 14 м
  lane:2.4,               // поперёк: машины на одной полосе, если их оси ближе 2,4 м
  order:'exit',           // лучшая команда — ближе к выезду
  bldMax:40};             // зданий боксов не больше
// вид пит-лейна: 'lane' — отдельный за стенкой, 'road' — стоянка у обочины
function plForm81(rc,id){const E=id&&typeof PITERA81!=='undefined'?PITERA81[id]:null,y=(rc&&rc.y)||1950;
  if(E){for(const q of E)if(y>=q[0]&&y<=q[1])return q[2];}
  if(rc&&rc.t==='oval')return y>=1957?'lane':'road';return y>=1965?'lane':'road';}
// длина бокса вдоль пит-лейна по эпохе, м (оценка; где нашёлся источник — PITBOX81)
function plSlotLen81(rc){const y=(rc&&rc.y)||1950;if(typeof PITBOX81==='function'){const v=PITBOX81(rc);if(v)return v;}return y<1930?7:y<1960?8:y<1980?10:12;}
function plD81(P,s){if(s<P.s0||s>P.s1)return 0;const f=(s-P.s0)/P.ds,i=Math.floor(f),t=f-i,a=P.D[i],b=P.D[Math.min(P.D.length-1,i+1)];return a+(b-a)*t;}
// поперёк, от оси трассы в сторону боксов: ось быстрой и рабочей полосы
function plFast81(P,s,W){if(P.form==='road')return W/2+1.25;return Math.max(W/2-1.4,plD81(P,s)-P.lw/2);}
function plWork81(P,s,W){if(P.form==='road')return W/2+3.75;return Math.max(W/2+1.2,plD81(P,s)+P.lw/2);}
// схема пит-лейна на эту трассу (после pitLaneBuild: PITL уже по месту трассы)
function plBuild81(trk){trk.pl=null;if(!trk.pit||!trk.closed)return;const W=trk.W,n=trk.n,st=trk.step,len=trk.len,rc=trk.rc;
  const id=trk.real&&trk.real.d?realIdOf(rc):null,form=plForm81(rc,id),L=id?PITLOC81[id]:null,O=id&&typeof PITLANE81!=='undefined'?PITLANE81[id]:null;
  let sd=trk.pit.sd,s0,s1,D,ds=4,src='правило эпохи';
  if(O&&Math.abs(O.len-len)<=Math.max(12,len*0.02)){let a=O.s0-((L&&L.sf81)||0);if(a<-len/2)a+=len;if(a>len/2)a-=len;const b=a+(O.d.length-1)*O.ds;
    if(a>-len/2+10&&b<len/2-10){sd=O.sd;s0=a;s1=b;ds=O.ds;D=Float32Array.from(O.d);src='OpenStreetMap';}}
  if(!D){if(L&&L.s0!==undefined&&L.s1-L.s0>120){s0=PITL.sA;s1=PITL.sOut1;}else if(form==='lane'){s0=Math.max(-len/2+20,PLN81.syn[0]);s1=Math.min(len/2-20,PLN81.syn[1]);}else{s0=PITL.sA;s1=PITL.sOut1;}
    const m=Math.ceil((s1-s0)/ds)+1,full=W/2+PLN81.gap+PLN81.lw,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},tI=Math.min(PLN81.tIn,(s1-s0)*0.3),tO=Math.min(PLN81.tOut,(s1-s0)*0.3);
    D=new Float32Array(m);for(let k=0;k<m;k++){const s=s0+k*ds,f=Math.min(sm((s-s0)/tI),sm((s1-s)/tO));D[k]=W/2-1.2+(full-(W/2-1.2))*f;}}
  const P={sd,form,s0,s1,ds,D,lw:PLN81.lw,src,id};
  // на изгибе трассы дорожка с внутренней стороны не дальше радиуса поворота (иначе ломаная складывается в петлю)
  for(let k=0;k<D.length;k++){const s=s0+k*ds,i=((Math.round(s/st)%n)+n)%n;let kk=0;for(let q=-3;q<=3;q++)kk=Math.max(kk,Math.abs(trk.K[((i+q)%n+n)%n]||0));if(kk>1e-4)D[k]=Math.min(D[k],Math.max(W/2+0.5,0.8/kk-PLN81.lw));}
  if(form==='lane'){// середина отделена стенкой: внутренний край быстрой полосы — не ближе стенки
    const mx=D.reduce((a,b)=>Math.max(a,b),0),need=W/2+PLN81.gap+P.lw;for(let k=0;k<D.length;k++)if(D[k]>mx*0.7)D[k]=Math.max(D[k],need);
    let a=-1,b=-1;for(let k=0;k<D.length;k++)if(D[k]-P.lw>W/2+0.5){if(a<0)a=k;b=k;}
    if(a<0||b-a<6)P.form='road';else{P.sIn=s0+a*ds;P.sOut0=s0+b*ds;}}
  if(P.form==='road'){P.sIn=s0+Math.min(40,(s1-s0)*0.2);P.sOut0=s1-Math.min(40,(s1-s0)*0.2);}
  // боксы — ряд между съездом и выездом; у обочины — у середины
  if(P.form==='lane'){P.sB0=P.sIn+12;P.sB1=P.sOut0-12;}else{P.sB0=P.sIn+6;P.sB1=P.sOut0-6;}
  if(P.sB1-P.sB0<20){const m=(P.sB0+P.sB1)/2;P.sB0=m-10;P.sB1=m+10;}
  P.slot=plSlotLen81(rc);
  P.sW0=typeof plWall89==='function'&&P.form==='lane'?plWall89(P,trk):P.sIn+4;   // 0.89 (89.1): стенка начинается, где дорожка уже отошла от трассы (77a-pits89.js)
  // постоянные PITL — по схеме (съезд, середина, выезд): их читают сигнал «в боксы», ИИ и канистра
  PITL.sA=s0;PITL.sIn=P.sIn;PITL.sOut0=P.sOut0;PITL.sOut1=s1;PITL.sBox=(P.sB0+P.sB1)/2;
  trk.pit.sd=sd;
  // поперёк по точкам трассы: где дорога шире (съезд и выезд, стоянка у обочины), где стенка, до куда земля ровная
  const X=new Float32Array(n),Fl=new Float32Array(n),Wl=new Float32Array(n),out=s=>P.form==='road'?W/2+PLN81.road:plD81(P,s)+P.lw;
  const k0=Math.floor(s0/st)-1,k1=Math.ceil(s1/st)+1;
  for(let k=k0;k<=k1;k++){const s=k*st,j=((k%n)+n)%n;if(s<s0-st||s>s1+st)continue;const o=out(clamp(s,s0,s1));
    Fl[j]=Math.max(0,o+1.5-W/2);
    if(P.form==='road'){const f=s<P.sIn?clamp((s-s0)/Math.max(1,P.sIn-s0),0,1):s>P.sOut0?clamp((s1-s)/Math.max(1,s1-P.sOut0),0,1):1;X[j]=PLN81.road*f;}
    else if(s<P.sW0||s>P.sOut0-4){X[j]=Math.max(0,Math.min(o-W/2,18));}
    else{const wo=Math.max(W/2+0.6,plD81(P,s)-P.lw-0.45);Wl[j]=wo;const b=trk.bar[j]||{},key=sd>0?'L':'R';if(!(b[key]<wo)){trk.bar[j]=Object.assign({},b,{[key]:wo});}}}
  trk.pitX=X;trk.pitFlat=Fl;trk.plWall=Wl;trk.pit.w=Math.min(30,out(PITL.sBox)-W/2)+0.4;trk.pit.k0=k0;trk.pit.k1=k1;
  // полоса и боксы свободны: деревья, столбы, знаки и зрители убраны; прежние здания боксов — тоже (ставятся рядом с боксами)
  const far=k=>{const s=clamp(k*st,s0,s1);return out(s)+11;};
  for(let k=k0-2;k<=k1+2;k++){const j=((k%n)+n)%n,lim=far(k),p=trk.pts[j],nn=trk.N[j],tt=trk.T[j];
    if(trk.spr[j])trk.spr[j]=trk.spr[j].filter(it=>it.t==='banner'||it.t==='wall'||it.t==='rlm'||it.off===undefined||(it.t!=='pits'&&!(it.off*sd>W/2-0.3&&it.off*sd<lim)));
    const Lc=trk.segCol&&trk.segCol[j];if(Lc)for(const o of Lc){if(o.kind==='stand'||o.median)continue;const d=((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])*sd,al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1];
      if(o.kind==='pits'||(Math.abs(al)<=st&&d>W/2-0.3&&d<lim+Math.min(o.r||0,3))){o.x=1e7;o.z=1e7;}}}
  for(let j=0;j<n;j++)if(trk.spr[j])trk.spr[j]=trk.spr[j].filter(it=>it.t!=='pits');
  for(const o of trk.col)if(o.kind==='pits'){o.x=1e7;o.z=1e7;}
  // ряд зданий боксов за рабочей полосой
  const span=P.sB1-P.sB0,nb=Math.max(1,Math.min(PLN81.bldMax,Math.round(span/15)));
  for(let q=0;q<nb;q++){const s=P.sB0+(q+0.5)*span/nb,j=((Math.round(s/st)%n)+n)%n,off=sd*(out(s)+2.6);trk.spr[j].push({t:'pits',off,v:0,k:'s'});
    const o=solidAt(trk,'pits',j,off);if(o)addCollider(trk,o.x,o.z,o.r,'pits',j,o);}
  // столб растяжки у финиша — за пит-лейном
  {const fi=trk.finishIdx,p=trk.pts[fi],nn=trk.N[fi];for(const o of trk.col)if(o.kind==='post'&&o.i===undefined){const d=((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])*sd;if(d>W/2&&d<out(0)+1&&Math.hypot(o.x-p[0],o.z-p[2])<out(0)+2){o.x=1e7;o.z=1e7;}}}
  trk.pl=P;}
{const f0=pitLaneBuild;pitLaneBuild=function(trk){const r=f0.apply(this,arguments);try{plBuild81(trk);}catch(e){errQuiet(e);trk.pl=null;}return r;};}
// команда машины: ваши машины — одна команда; частники — каждый сам по себе
// 0.82: марка — не всегда одна команда: на «Инди» 1974 года пять Eagle — пять разных владельцев (поле по протоколу); у одного бокса они
// запирали друг друга. Бокс — не больше чем на две машины марки.
function plTeam81(c){const o8=plOwn83(c);if(o8)return o8;if(c.you)return '@you';if(c.priv)return 'p'+c.num;const n=c.name||c.label||'n'+c.num;if(c.plk82&&c.plk82.R===R)return c.plk82.k;
  const L=R&&R.cars?R.cars.filter(x=>!x.you&&!x.priv&&(x.name||x.label||'n'+x.num)===n).sort((a,b)=>a.num-b.num):[],k=L.length>2?n+'#'+Math.floor(Math.max(0,L.indexOf(c))/2):n;c.plk82={R,k};return k;}
// боксы раздаются по месту на старте (порядок машин в гонке), лучшая команда — ближе к выезду
function plAlloc81(T){const P=T.pl;if(P.alloc&&P.allocN===R.cars.length)return P.alloc;const keys=[];for(const c of R.cars){const k=plTeam81(c);if(keys.indexOf(k)<0)keys.push(k);}
  const span=P.sB1-P.sB0,N=Math.max(1,keys.length);let sl=P.slot;if(sl*N>span)sl=Math.max(6,span/N);const cap=Math.max(1,Math.floor(span/sl));
  const A={};keys.forEach((k,i)=>{const q=i%cap,s=PLN81.order==='exit'?P.sB1-(q+0.5)*sl:P.sB0+(q+0.5)*sl;A[k]={i:q,s};});P.alloc=A;P.allocN=R.cars.length;P.slotUse=sl;return A;}
function plBox81(c,T){if(c.box81&&c.box81.T===T)return c.box81;const A=plAlloc81(T),b=A[plTeam81(c)]||{i:0,s:(T.pl.sB0+T.pl.sB1)/2};c.box81={T,s:b.s,i:b.i};return c.box81;}
// длина машины, м (по базе)
function plLen81(c){return (c.L||2.5)+1.7;}
// сколько можно проехать вперёд по своей полосе до машины впереди (в пит-лейне)
function plRoom81(c,lat){let room=1e9;for(const o of R.cars){if(o===c||!o.pitRail||o.dnf)continue;const dl=Math.abs((o.pLat||0)-lat);if(dl>=PLN81.lane)continue;const d=o.pS-c.pS;if(d<=0)continue;if(dl>=1.9&&d<(plLen81(c)+plLen81(o))/2+0.8)continue;/* 0.82: машина рядом, бортом к борту, — не впереди: двое у соседних боксов ждали друг друга вечно */
  const g=d-(plLen81(c)+plLen81(o))/2-0.8;if(g<room)room=g;}return room;}
// можно ли сдвинуться поперёк на lat (нет машины сбоку на этой полосе)
function plSideFree81(c,lat){for(const o of R.cars){if(o===c||!o.pitRail||o.dnf)continue;if(Math.abs((o.pLat||0)-lat)>Math.abs((o.pLat||0)-c.pLat)+1e-6)continue;/* 0.82: отходим от соседа, а не к нему */if(Math.abs((o.pLat||0)-lat)>=PLN81.lane||Math.abs((o.pLat||0)-c.pLat)<PLN81.lane*0.5)continue;
  if(Math.abs(o.pS-c.pS)<(plLen81(c)+plLen81(o))/2+0.8)return false;}return true;}
// быстрая полоса за боксом свободна (едущих нет на relBack сзади и relFront спереди)
function plRelFree81(c,T){const fl=plFast81(T.pl,c.pS,T.W);for(const o of R.cars){if(o===c||!o.pitRail||o.dnf||o.vx<0.8)continue;if(Math.abs((o.pLat||0)-fl)>=PLN81.lane)continue;
  const d=o.pS-c.pS;if(d>-Math.max(PLN81.relBack,Math.pow(Math.max(0,o.vx-6),2)/26)&&d<PLN81.relFront)return false;/* 0.83: сзади успевают притормозить, а выезжающий уже разгоняется */}return true;}
// трасса на выезде свободна: сзади никто не подъедет быстрее mergeT секунд, спереди — дальше mergeFront метров
function plMergeFree81(c,T){const sd=T.pl.sd,W=T.W;for(const o of R.cars){if(o===c||o.pitRail||o.dnf||o.fin!==null&&o.vx<1)continue;if(o.lat*sd<W/2-6)continue;
  let d=pitS(T,o)-c.pS;if(d>T.len/2)d-=T.len;if(d<-T.len/2)d+=T.len;
  if(d>=0){if(d<PLN81.mergeFront+plLen81(o)&&o.vx<c.vx+3&&Math.abs(o.lat*sd-(W/2-1.6))<3.5)return false;continue;}
  const cl=Math.max(0.5,o.vx-c.vx),tt=(-d-plLen81(o))/cl;if(-d<plLen81(o)+2||tt<PLN81.mergeT)return false;}return true;}
// машина в пит-лейне по схеме: 1 — к своему боксу, 2 — бригада работает, 3 — к выезду. Возвращает true, пока ведёт машину
function pitTick81(c,T,dt){if(!c.pitRail&&!pitTryEnter(c,T))return false;
  const P=T.pl,W=T.W,n=T.n,st=T.step,bx=plBox81(c,T),K8=pitMan83(c),vl=pitSpeed83(c,T,bx);let v=Math.max(0,c.vx),want=vl,tgt;
  if(c.pitRail===1&&c.pl81!=='in'){c.pl81='in';}
  if(c.pitRail===2){v=0;tgt=c.pLat;
    if(c.pitT>0){c.pitT-=dt;if(c.pitT<=0){c.pitT=0;pitDone(c);c.pl81='rel';}else if(c.player&&R.mode!=='sim'){R.msg='БОКСЫ: '+(c.pitWhat||'осмотр')+' — '+Math.ceil(c.pitT)+' с';R.msgT=0.3;}}
    if(c.pl81==='rel'&&!(c.go83>R.time)&&plRelFree81(c,T)){c.pitRail=3;c.pl81='out';pitLog83(c,'out');}
    else if(c.pl81==='rel'&&c.player&&R.mode!=='sim'){R.msg='БОКСЫ: ЖДЁМ — НА ПОЛОСЕ МАШИНА';R.msgT=0.3;}}
  else if(c.pitRail===1){
    // 0.82: машины одной команды — в очередь за первой (раньше вторая вставала на быстрой полосе рядом с боксом, и обе ждали друг друга)
    let qn=0;for(const o of R.cars)if(o!==c&&(o.pitRail===1||o.pitRail===2)&&!o.dnf&&Math.abs(plBox81(o,T).s-bx.s)<0.1&&(o.pitRail===2||o.pS>c.pS+0.01||Math.abs(o.pS-c.pS)<=0.01&&(o.num||0)<(c.num||0)))qn++;
    const sStop=bx.s-qn*(plLen81(c)+1.4),dS=sStop-c.pS;
    // скорость: съезд — с трассы до ограничения к началу пит-лейна, дальше ограничение; к боксу — плавно
    want=Math.min(dS>0?Math.sqrt(2*K8.dec*0.72*dS)+0.4:0,c.pS>=P.sIn-1.5?vl:Math.sqrt(vl*vl+2*K8.dec*0.9*Math.max(0,P.sIn-1.5-c.pS)));/* 0.89 (89.2): к черте — уже на пределе */
    tgt=dS<Math.max(16,v*1.5)?plWork81(P,c.pS,W):plFast81(P,c.pS,W);
    if(!qn&&dS<1.2&&v<1.2&&Math.abs(c.pLat-plWork81(P,c.pS,W))<0.9){v=0;c.pitRail=2;c.pl81='svc';const S=pitPlan(c,T);c.pitT=S.t+pitMiss83(c);pitLog83(c,'box');c.pitWhat=S.what.join(', ');if(c.player)rMsg('БОКСЫ: '+(c.pitWhat||'осмотр'),1.5);}
    else if(qn&&c.player&&R.mode!=='sim'&&dS<40){R.msg='ОЧЕРЕДЬ: '+qn+' '+plural(qn,'МАШИНА','МАШИНЫ','МАШИН');R.msgT=0.3;}
    else if(c.pS>P.sOut0-4){/* проехал бокс (очередь сдвинула) — стоим на рабочей полосе */v=0;c.pitRail=2;c.pl81='svc';const S=pitPlan(c,T);c.pitT=S.t;c.pitWhat=S.what.join(', ');}}
  else{// к выезду: разгон по быстрой полосе, на выезде — вливаемся, когда на трассе свободно
    want=c.pS>P.sOut0?Math.max(vl,Math.min((c.vtop||30)*0.75,vl+(c.pS-P.sOut0)*0.6)):vl;tgt=plFast81(P,c.pS,W);
    {const e=W/2-1.6,k=clamp((P.s1-c.pS)/50,0,1);tgt=e+(tgt-e)*k;}   // к концу выезда — к краю трассы
    if(c.pS>P.sOut0){const free=plMergeFree81(c,T);c.pl81mf=free;
      if(!free){tgt=Math.max(tgt,W/2+1.2);const hold=P.s1-12-c.pS;want=Math.min(want,hold>0?Math.sqrt(2*PLN81.dec*hold):0);if(c.player&&R.mode!=='sim'){R.msg='ВЫЕЗД: ПРОПУСКАЕМ МАШИНУ';R.msgT=0.3;}}}}
  // очередь: не ближе машины впереди на своей полосе
  const room=plRoom81(c,c.pLat);if(room<1e8){want=Math.min(want,room>0?Math.sqrt(2*PLN81.dec*room):0);}
  if(c.pitRail!==2){v+=clamp(want-v,-(v>want+6?14:K8.dec)*dt,K8.acc*dt);if(v<0)v=0;const mv=Math.max(0,Math.min(v*dt,room>0?room:0));
    // поперёк: к своей полосе, если сбоку свободно
    const nl=c.pLat+pitSide83(c,tgt,v,dt);if(Math.abs(nl-c.pLat)<1e-5||plSideFree81(c,nl))c.pLat=nl;else c.lv83=0;
    let ns=c.pS+mv;if(c.pitRail===3&&c.pl81mf===false&&ns>P.s1-3)ns=Math.max(c.pS,P.s1-3);   // на выезде ждём у линии
    v=dt>0?(ns-c.pS)/dt:0;c.pS=ns;}
  if(typeof plKeep89==='function')plKeep89(c,T);   // 0.89 (89.1): рядом со стенкой — целиком со стороны пит-лейна
  // положение по (pS, pLat)
  const f=c.pS/st,i0=Math.floor(f),t=f-i0,j0=((i0%n)+n)%n,j1=(j0+1)%n,a=T.pts[j0],b=T.pts[j1],na=T.N[j0],nb=T.N[j1],ta=T.T[j0],tb=T.T[j1];
  const nx=na[0]+(nb[0]-na[0])*t,nz=na[1]+(nb[1]-na[1])*t,tx=ta[0]+(tb[0]-ta[0])*t,tz=ta[1]+(tb[1]-ta[1])*t,o=c.pLat*P.sd;
  c.x=a[0]+(b[0]-a[0])*t+nx*o;c.z=a[2]+(b[2]-a[2])*t+nz*o;pitPose83(c,a[1]+(b[1]-a[1])*t,tx,tz,nx,nz,v,P.sd,dt);   /* 0.83 (83.15): курс и высота — без скачков */
  c.vx=v;c.vy=0;c.r=0;c.thr=c.pitRail===3?0.5:0;c.brk=c.pitRail===2?1:0;c.ghostT=Math.max(c.ghostT||0,0.3);c.slipR=0;c.slipF=0;c.spinw=0;c.gu=0;c.off=0;c.surf='';
  if(c.gr){c.gear=1;c.rpm=Math.max(0.12,v/c.gr[0]);}c.heat+=(30-c.heat)*Math.min(1,dt/11);
  trackLocal(T,c);c.pgP=c.prog;c.pgT=0;c.st2=0;
  if(c.pitRail===3&&c.pS>=P.s1-2&&c.pl81mf!==false&&(c.pLat<=W/2+0.6||c.pS>P.s1+30)){c.pitRail=0;c.pl81=null;c.ghostT=0;c.lapSeen=c.lap;pitLog83(c,'end');if(c.player){c.npP=c.prog;c.npT=0;c.stuck=0;c.offIdx=-1;rMsg('НА ТРАССЕ!',1);}return false;}
  return true;}
// касание машины на трассе с машиной в пит-лейне: отталкивается только та, что на трассе (машину в пит-лейне ведёт «рельс»)
{const f0=carsCollide;carsCollide=function(A,B){const a=!!A.pitRail,b=!!B.pitRail;if(!R||!R.trk||!R.trk.pl||(!a&&!b))return f0.apply(this,arguments);
  if(a&&b)return 0;const Rl=a?A:B,O=a?B:A;if(O.ghostT>0)return 0;const sv=[Rl.x,Rl.z,Rl.vx,Rl.vy,Rl.r,Rl.ghostT,Rl.dmg],ox=O.x,oz=O.z;Rl.ghostT=0;
  let r=0;try{r=f0.apply(this,arguments);}finally{const dx=Rl.x-sv[0],dz=Rl.z-sv[1];[Rl.x,Rl.z,Rl.vx,Rl.vy,Rl.r,Rl.ghostT,Rl.dmg]=sv;O.x-=dx;O.z-=dz;}return r;};}
// сторона боксов, если ни пит-лейна OSM, ни источника нет: с внутренней стороны круга (как у овалов — боксы в инфилде;
// у колец — оценка). Направление круга — по сумме кривизны (+ — круг против часовой, внутри слева).
{const f0=pitSd81;pitSd81=function(trk){const L=pitLoc81(trk);if(L&&L.sd)return f0.apply(this,arguments);
  try{if(trk&&trk.closed&&trk.K&&trk.cfg&&trk.cfg.pits){if(trk.sd81===undefined){let s=0;for(let i=0;i<trk.n;i++)s+=trk.K[i];trk.sd81=s>=0?1:-1;}return trk.sd81;}}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
/* Правила пит-лейна по сериям и годам — research/0.81/pits/rules81.tsv (помощник на Sonnet, 15 декабря, у каждого числа источник):
   ограничение скорости — «Формула-1» с Гран-при Монако 1994 года (числа — у plLimit81 ниже; до того в гонке ограничения не было); «Инди» —
   100 миль/ч с 1993 года (в 1992 — только под жёлтым флагом); NASCAR — с 21 апреля 1991 года (после гибели механика в Атланте
   в 1990-м), число по трассам не найдено — 55 миль/ч, оценка; Ле-Ман 1990 — 80 км/ч (41v-pitstop81.js). Где ограничения нет —
   прежняя скорость «рельса». Длина бокса вдоль пит-лейна: «Инди» — 30 футов до 1974 года, 40 футов в 1974–1981, около 47 футов
   с 1982; NASCAR — 24–25 футов (источник 2000 года). Боксы на «Инди» и в NASCAR выбирают по квалификации — первым поул. */
/* 0.89 (89.2, сверка по источникам): у «Формулы-1» в гонке было не 80. Гран-при Монако 15 мая 1994 года — 80 км/ч по согласию всех команд
   (Motor Sport, июнь 1994, «A weekend to be endured»); дальше в гонке 120 км/ч, на тренировках 80 (f1technical.net/articles/62 и
   atlasf1.com/news/safety.html: «1994: Pit lane speed limited to 80km/h in practice, 120 km/h in the race»; регламент 1997–1999 — то же);
   Монако и в 1999-м — 80 (zonef1.com, регламент 1999: «sauf au GP de Monaco, 80 km/h»). С 1 января 2000 года — 80 км/ч в гонке,
   в Монако 60 (Спортивный регламент ФИА 2000 года, статья 104: «80 km/h during the Warm Up and the race (60 km/h in Monaco)»).
   До Монако 1994 года предела в гонке не было. Число для надписей и знака — только отсюда (pitLim89). */
function plF1Lim89(rc){const y=rc.y||0;if(y<1994||(y===1994&&rc.m!==undefined&&rc.m<4))return 0;if(rc.id==='monaco')return y>=2000?60:80;return y>=2000?80:120;}
function plLimit81(rc){if(!rc)return 0;const y=rc.y||0;
  if(rc.id==='indy')return y>=1993?161:0;
  if(rc.ser81==='nascar')return y>=1991?88:0;
  if(typeof GP_IDS!=='undefined'&&GP_IDS.includes&&GP_IDS.includes(rc.id)&&y>=1994)return plF1Lim89(rc);
  if(rc.ser81==='f1'&&y>=1994)return plF1Lim89(rc);return 0;}
function PITBOX81(rc){if(!rc)return 0;const y=rc.y||0;if(rc.id==='indy')return y<1974?9.1:y<1982?12.2:14.3;if(rc.ser81==='nascar')return 7.6;return 0;}
{const f0=pitVLim;pitVLim=function(c){const v=f0.apply(this,arguments);try{const L=plLimit81(R&&R.rc);if(L)return Math.min(L/3.6,Math.max(6,(c.vtop||30)*0.6));if(R&&R.rc&&R.rc.y>=1950)return Math.max(v,Math.min(22,(c.vtop||30)*0.35));/* 0.82 (82.7): ограничения ещё не было — ход разумный для тормозов, до 80 км/ч */}catch(e){errQuiet(e);}return v;};}
