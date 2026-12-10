/* ================= 0.31: ЛЕГЕНДА ТРАССЫ — МЕХАНИК ЧИТАЕТ СТЕНОГРАММУ, КАК ШТУРМАН РАЛЛИ =================
   Раньше механик кричал о повороте, когда тот уже показался. Штурман ралли ведёт иначе: заранее, ровно и по порядку
   читает легенду — каждый поворот с направлением и углом («Правый сорок пять», «Левый девяносто», «Правая шпилька»),
   его характер («крутой», «длинный», «затягивается», «открывается», «не режь», «осторожно»), расстояние до следующего
   («сто», «пятьдесят», «сразу») и то, что ждёт по пути («гребень», «трамплин», «мост», «переезд», «деревня», «грязь»).
   Гонщик едет по голосу, не видя поворота: потому и читают за 4–5 секунд, а связки «сразу» — одной фразой.
   Легенда считается по геометрии трассы перед стартом: угол — сумма поворота дороги, крутизна — по радиусу дуги,
   «не режь» — у внутренней бровки дерево, столб, стена или обрыв. Разведка трассы (оснащение команды) — читает раньше.
   Слова записаны по одному (голос механика — nav), фраза собирается из них подряд, без пауз между словами.
   Режимы (кнопка 🗣 в гонке): вся легенда, только опасное, молчит. */
const LEG_W={R15:'Правый пятнадцать',L15:'Левый пятнадцать',R30:'Правый тридцать',L30:'Левый тридцать',R45:'Правый сорок пять',L45:'Левый сорок пять',
  R60:'Правый шестьдесят',L60:'Левый шестьдесят',R90:'Правый девяносто',L90:'Левый девяносто',R120:'Правый сто двадцать',L120:'Левый сто двадцать',
  R150:'Правый сто пятьдесят',L150:'Левый сто пятьдесят',RH:'Правая шпилька',LH:'Левая шпилька',
  tight:'крутой',long:'длинный',tighten:'затягивается',open:'открывается',nocut:'не режь',care:'осторожно',
  cut:'режь прямо',now:'сразу',d50:'пятьдесят',d100:'сто',d150:'сто пятьдесят',d200:'двести',d300:'триста',d400:'четыреста',d500:'пятьсот',dlong:'длинная прямая',
  crest:'гребень',jump:'трамплин',bridge:'мост',rail:'переезд',vill:'деревня',town:'город',tunnel:'тоннель',serp:'серпантин',mud:'грязь',finish:'финиш'};
// как это видно в подписи
const LEG_SUB={RH:'Правая шпилька',LH:'Левая шпилька',cut:'режь прямо',tight:'крутой',long:'длинный',tighten:'затягивается',open:'открывается',nocut:'не режь',care:'осторожно',
  now:'сразу',d50:'50',d100:'100',d150:'150',d200:'200',d300:'300',d400:'400',d500:'500',dlong:'длинная прямая',crest:'гребень',jump:'трамплин',bridge:'мост',rail:'переезд',
  vill:'деревня',town:'город',tunnel:'тоннель',serp:'серпантин',mud:'грязь',finish:'финиш'};
const LEG_ANG=[15,30,45,60,90,120,150];
function legSub(w){const m=/^([RL])(\d+)$/.exec(w);return m?(m[1]==='R'?'Правый ':'Левый ')+m[2]:LEG_SUB[w]||w;}
function legLines(){return Object.values(LEG_W);}
// угол → ближайший из 15, 30, 45, 60, 90, 120, 150
function legAng(deg){let b=LEG_ANG[0];for(const a of LEG_ANG)if(Math.abs(a-deg)<Math.abs(b-deg))b=a;return b;}
// крутизна по радиусу — тоже «в градусах», как у штурманов: широкая дуга на 140° проходится как «тридцать», только длинная
function legAngR(R){return R>=250?15:R>=160?30:R>=100?45:R>=65?60:R>=40?90:R>=26?120:150;}
/* ---------- легенда по геометрии трассы ---------- */
function legBuild(T){const n=T.n,st=T.step,K=T.K,cl=!!T.closed,W=T.W,P=T.pts;if(!n||!K)return {L:[],b0:0,span:0};
  const i0=cl?0:(T.startIdx||0),i1=cl?n-1:(T.finishIdx||n-1);
  const Ks=new Float32Array(n);for(let i=0;i<n;i++){let s=0,c=0;for(let d=-2;d<=2;d++){let j=i+d;if(cl)j=(j%n+n)%n;else if(j<0||j>=n)continue;s+=K[j];c++;}Ks[i]=c?s/c:0;}
  const TH=1/260;
  // замкнутый круг читаем с прямого места, чтобы поворот не разрезало «швом» круга
  let b0=i0;if(cl){let best=0,bv=1e9;for(let i=0;i<n;i+=2){let v=0;for(let d=-6;d<=6;d++)v+=Math.abs(Ks[((i+d)%n+n)%n]);if(v<bv){bv=v;best=i;}}b0=best;}
  const span=cl?n:Math.max(0,i1-i0),ix=k=>cl?(b0+k)%n:i0+k,L=[];
  // 1) повороты
  for(let k=0;k<span;){const i=ix(k);if(Math.abs(Ks[i])<TH){k++;continue;}const dir=Math.sign(Ks[i]);let k1=k,gap=0;
    while(k1+1<span){const j=ix(k1+1),a=Math.abs(Ks[j]),sg=Math.sign(Ks[j]);if(sg===dir&&a>=TH*0.6){k1++;gap=0;}else if(sg===dir&&gap<2){k1++;gap++;}else break;}
    k1-=gap;let ang=0,kmax=0,ka=k;const m=k1-k+1;let a1=0,a2=0;
    for(let q=k;q<=k1;q++){const j=ix(q),a=Math.abs(Ks[j]);ang+=Math.abs(K[j])*st;if(a>kmax){kmax=a;ka=q;}if(q-k<m/3)a1+=a;else if(q-k>=m*2/3)a2+=a;}
    const deg=ang*180/Math.PI,R=1/Math.max(1e-6,kmax);
    if(deg>=10||R<80)L.push({t:'c',k0:k,k1,ka,dir,deg:Math.max(deg,12),R,len:m*st,a1:a1/Math.max(1,Math.ceil(m/3)),a2:a2/Math.max(1,Math.ceil(m/3))});
    k=k1+1;}
  // 0.34: насколько крут поворот на самом деле — по гоночной траектории (вход снаружи, апекс, выход), а не по оси дороги:
  // отзыв «штурман страхуется и просит тормозить, а связку левый-правый часто можно пройти прямо по апексам»
  let LK=null;try{const LN=typeof lineOf==='function'?lineOf(T):null;if(LN&&LN.K&&LN.K.length===n)LK=LN.K;}catch(_){errQuiet(_);}
  const kLine=(a,b)=>{if(!LK)return 0;let m=0;for(let q=a;q<=b;q++){if(q<0||q>=span)continue;const v=Math.abs(LK[ix(q)]);if(v>m)m=v;}return m;};
  for(const c of L){const kl=kLine(c.k0-2,c.k1+2);c.Rl=LK?Math.max(c.R,1/Math.max(1e-6,kl)):c.R;}
  // характер поворота
  const colAt=(k,lat,r)=>{const j=ix(k),p=P[j],nn=T.N[j],x=p[0]+nn[0]*lat,z=p[2]+nn[1]*lat;return (typeof colNear==='function'?colNear(T,x,z,r):[]).some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||0.3)+r*0.6&&!/crowd|marsh|gend|photo/.test(o.kind||''));};
  for(const c of L){c.hair=c.deg>=140&&c.R<30;c.call=Math.min(legAng(c.deg),legAngR(c.Rl));c.w=c.hair?(c.dir<0?'RH':'LH'):(c.dir<0?'R':'L')+c.call;
    c.tight=!c.hair&&c.Rl<36&&c.deg>=40;c.long=!c.hair&&(c.deg>=c.call*1.6&&c.deg>=40||c.len>=90&&c.deg>=40);
    c.tighten=!c.hair&&c.deg>=40&&c.a2>c.a1*1.6;c.open=!c.hair&&c.deg>=40&&!c.tighten&&c.a1>c.a2*1.6;
    // внутренняя бровка — со стороны поворота (поворот налево: кривизна > 0, бровка слева, lat > 0)
    const inS=c.dir>0?1:-1;c.nocut=c.deg>=30&&(colAt(c.ka,inS*(W/2+1.3),1.6)||colAt(Math.round((c.k0+c.ka)/2),inS*(W/2+1.3),1.6));}
  // связка в разные стороны, которую гоночная траектория проходит почти прямо, — «режь прямо» (если внутри не стоит дерево или стена)
  // «почти прямо» — дуга, которую машина эпохи проходит на полной скорости (у 1910-х — радиус от ~150 м, у 1920-х — от ~220 м)
  {const y=(T.rc&&T.rc.y)||1910,top=clamp(25+0.7*(y-1895),25,48),flatR=top*top/(0.85*GRAV);
    for(let q=0;q+1<L.length;q++){const a=L[q],b=L[q+1];if(a.dir===b.dir||(b.k0-a.k1)*st>=60||a.hair||b.hair||a.nocut||b.nocut)continue;
      if(LK&&kLine(a.k0,b.k1)<1/flatR){a.cut=0;b.cut=1;a.flat=b.flat=1;}}
    // в связке «режь прямо» каждый поворот — пологий («пятнадцать»), «режь прямо» — в конце цепочки
    for(const c of L)if(c.flat&&!c.hair){c.call=15;c.w=(c.dir<0?'R':'L')+15;c.tight=c.long=false;}}
  // 2) опасности по пути: гребень и трамплин (по уклону), мост, тоннель, переезд, деревня и город, серпантин, грязь, финиш
  const H=[],add=(k,w,x)=>{if(k<0||k>=span)return;if(H.some(h=>h.w===w&&Math.abs(h.k0-k)*st<60))return;H.push(Object.assign({t:'h',k0:k,k1:k,w},x||{}));};
  const y=k=>P[ix(clamp(k,0,span-1))][1],gr=k=>(y(k+1)-y(k-1))/(2*st);
  for(let k=3;k<span-3;k++){const g0=gr(k-2),g1=gr(k+2),dg=g0-g1;if(g0>0.025&&g1<-0.015&&dg>0.05){let best=k,bv=dg;for(let q=k+1;q<Math.min(span-3,k+6);q++){const v=gr(q-2)-gr(q+2);if(v>bv){bv=v;best=q;}}add(best,bv>0.12?'jump':'crest');k=best+6;}}
  const S=T.segT;for(let k=1;k<span;k++){const j=ix(k),p=ix(k-1);
    if(T.bridge&&T.bridge[j]&&!T.bridge[p])add(k-2,'bridge');
    if(T.tunAt&&T.tunAt[j]&&!T.tunAt[p])add(k-2,'tunnel');
    if(S&&S[j]!==S[p]){if(S[j]===RSEG.town)add(k,'town');else if(S[j]===RSEG.village)add(k,'vill');else if(S[j]===RSEG.serp)add(k,'serp');}}
  for(const rl of T.rails||[]){if(rl.duel)continue;const k=cl?((rl.i-b0)%n+n)%n:rl.i-i0;add(k-1,'rail');}
  // грязь: ямы на раскисшей дороге идут через 150–350 м — штурман говорит «грязь» в начале грязного участка (и снова через километр), а не у каждой ямы
  {const ks=(T.patches||[]).filter(Pt=>Pt.kind==='mudhole'&&!Pt.rain).map(Pt=>cl?((Pt.i0-b0)%n+n)%n:Pt.i0-i0).filter(k=>k>=0&&k<span).sort((a,b)=>a-b);
    let z0=-1e9,last=-1e9;for(const k of ks){if((k-last)*st<400&&(k-z0)*st<1200){last=k;continue;}add(k,'mud');z0=last=k;}}
  if(!cl)add(span-1,'finish');
  // опасность внутри поворота — к самому повороту не пристраиваем, читаем перед ним
  const all=L.concat(H).sort((a,b)=>a.k0-b.k0||(a.t==='h'?-1:1));
  // «осторожно»: крутой поворот после длинной прямой или сразу за гребнем
  for(let q=0;q<all.length;q++){const c=all[q];if(c.t!=='c')continue;const prev=all[q-1];const straight=prev?(c.k0-prev.k1)*st:c.k0*st,sharp=c.hair||c.Rl<45;
    c.care=sharp&&(straight>=260||(prev&&prev.t==='h'&&(prev.w==='crest'||prev.w==='jump')&&(c.k0-prev.k0)*st<45));}
  return {L:all,b0,i0,span,cl,n};}
// слова одной записи легенды: поворот и характер; опасность — одно слово
function legWords(c,full){if(c.t==='h')return [c.w];const w=[c.w];if(c.care&&!c.flat)w.unshift('care');if(c.tight&&!c.flat)w.push('tight');if(c.long)w.push('long');
  if(full&&!c.flat){if(c.tighten)w.push('tighten');else if(c.open)w.push('open');if(c.nocut)w.push('nocut');}if(c.cut)w.push('cut');return w;}
function legDist(d){return d<30?'now':d<75?'d50':d<125?'d100':d<175?'d150':d<250?'d200':d<350?'d300':d<450?'d400':d<700?'d500':d<1200?'dlong':null;}
// опасное (режим «только опасное»): крутые, длинные и «осторожно», шпильки; гребни, трамплины, мосты, переезды, финиш
function legDanger(c){return c.t==='h'?['crest','jump','bridge','rail','finish','mud'].includes(c.w):!c.flat&&(c.hair||c.tight||c.care||(c.deg>=85&&c.Rl<120)||c.nocut);}
/* ---------- чтение по ходу ---------- */
function legMode(){const m=AU.on&&AU.on.nav;return m==='danger'||m==='off'?m:'full';}
function legPos(T,me){const G2=T.leg;if(!G2)return 0;return G2.cl?((me.idx-G2.b0)%G2.n+G2.n)%G2.n:me.idx-G2.i0;}
function legTick(me,T,recon){if(!T.leg)T.leg=legBuild(T);const LG=T.leg,L=LG.L;if(!L.length)return;const mode=legMode();if(mode==='off')return;
  const st=T.step,kc=legPos(T,me);
  // новый круг или машину вернули на трассу назад — указатель заново
  if(NAV.legK===undefined||kc<NAV.legK-20||kc>NAV.legK+60){NAV.legI=L.findIndex(c=>c.k1>=kc);if(NAV.legI<0)NAV.legI=L.length;}
  NAV.legK=kc;
  while(NAV.legI<L.length&&L[NAV.legI].k1<kc)NAV.legI++;
  if(NAV.legI>=L.length)return;
  const v=Math.max(5,me.vx||0),lead=clamp(v*4.3+30,70,300)*(recon?1.25:1);
  let c=L[NAV.legI],dA=(c.k0-kc)*st;
  // только опасное — остальное пропускаем
  if(mode==='danger')while(c&&!legDanger(c)){NAV.legI++;c=L[NAV.legI];if(!c)return;dA=(c.k0-kc)*st;}
  if(dA>lead)return;
  if(R.time<NAV.until)return;
  // поздно: поворот уже почти под колёсами — простое опускаем, опасное говорим коротко
  const late=dA<v*1.1;if(late&&!legDanger(c)){NAV.legI++;return;}
  const words=[],sub=[];let q=NAV.legI,cnt=0;
  while(q<L.length&&cnt<3){const cur=L[q];const w=late&&cnt===0?legWords(cur,false).slice(0,2):legWords(cur,mode==='full');words.push(...w);sub.push(w.map(legSub).join(' '));cnt++;
    const nx=L[q+1];if(!nx){q++;break;}
    if(mode==='danger'&&!legDanger(nx)){q++;break;}
    const gap=(nx.k0-cur.k1)*st,dw=legDist(gap);
    // «сразу» — следующая запись этой же фразой (до трёх подряд); дальше — следующая фраза тотчас
    if(dw==='now'){if(cnt<3){words.push('now');sub.push(LEG_SUB.now);q++;continue;}q++;break;}
    if(dw&&mode==='full'){words.push(dw);sub.push(legSub(dw));}
    q++;break;}
  NAV.legI=q;NAV.legSaid=(NAV.legSaid||0)+1;
  navSpeak(words.map(w=>LEG_W[w]),sub.join(' · '),5);}
// «Тормози!» — скорость для поворота впереди велика, тормозного пути осталось впритык, а гонщик не тормозит
// 0.51: по той же подсказке, что на экране (paceNote: настоящее замедление машины, быстрые дуги, дальний взгляд) — раньше голос считал путь
// по тормозам до 0.48 и только на 80 м вперёд: со 150 км/ч «тормози» звучало, когда поворот уже не взять
function legBrake(me,T){let pn=null;try{pn=paceNote(me);}catch(_){errQuiet(_);}if(!pn||pn.lvl!=='bad'||me.brk>0.5||pn.dist<4)return;
  if(NAV.brkJ!==undefined&&Math.abs(NAV.brkJ-pn.j)<=6)return;NAV.brkJ=pn.j;navSay('brk',10,0.9);}
