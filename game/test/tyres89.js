// 89.12: виды шин — годы, время круга на сухой, сырой и мокрой дороге, прогноз, соперники, смена в боксах, расчёт без заезда, старые сохранения.
//   node game/test/tyres89.js   (V=1 — все строки)
require('./_sv83.js');require('./_race83.js');
require('./harness.js')(`{${PRE83}${RPRE83}
const RCK=(id,y)=>RACES.find(r=>r.key===id+'-'+y)||RC83(id,y),DRY=[0,0],DAMP=[.9,0],WET=[1,.9];
// ---------- годы ----------
const ls=(y,o)=>tyList89(Object.assign({y,t:'circuit'},o)).join();
CK(ls(1904)==='soft,mid,hard'&&ls(1905)==='soft,mid,hard,stud'&&ls(1919)==='soft,mid,hard,stud'&&ls(1920)==='soft,mid,hard'&&ls(1962)==='soft,mid,hard','до 1963 года дождевых нет, с шипами — 1905–1919');
CK(ls(1963)==='soft,mid,hard,rain'&&ls(1969)==='soft,mid,hard,rain'&&ls(1970)==='soft,mid,hard,inter,rain','дождевые — с 1963, промежуточные — с 1970');
CK(ls(1985,{t:'oval'})==='soft,mid,hard'&&ls(1985,{cls81:'stock'})==='soft,mid,hard','на овалах и в NASCAR погодных шин нет');
CK(ty89Slick({y:1971,t:'circuit'})&&!ty89Slick({y:1970,t:'circuit'})&&!ty89Slick({y:1985,t:'rally'}),'слики — на кольцах с 1971 года');
CK(tyG89('soft')===1.07&&tyG89('mid')===1.015&&tyG89('hard')===.96&&tyW89('soft')===1.25&&tyW89('mid')===1&&tyW89('hard')===.8,'сухие: прежние мягкие и жёсткие, средние между ними');
CK(Math.abs(tyCap89('soft')-1.03)<.002&&Math.abs(tyCap89('hard')-.98)<.002,'классы с пределом сцепления: мягкие и жёсткие — как были');
// ---------- таблица п. 3: чистый круг ----------
const put=(rc,k)=>{const md=LEAD83(rc);SEED(5);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:formulaMust(rc,md)?3:2,tyre:k||'mid',gear:0}]});R.cars=[R.me];R.me.sk=.9;return R.me;};
const lapOf=(me,k,W)=>{R.wetK=W[0];R.rainK=W[1];tySet89(me,k);me.surf='';tyTick89();R.trk.eta82=null;const t=etaProf82(me,R.trk);return t[R.trk.n];};
for(const [id,y] of [['gpacf',1909],['gpacf',1908],['monaco',1937],['monaco',1965],['monaco',1985],['monaco',1999]]){const rc=RCK(id,y);if(!rc){if(y!==1909)CK(false,'нет гонки '+id+' '+y);continue;}const me=put(rc),g0=me.grip,m0=me.m,w0=me.wearK,T={};
  for(const [n,W] of [['сухая',DRY],['сырая',DAMP],['мокрая',WET]]){T[n]={};for(const k of tyList89(rc))T[n][k]=lapOf(me,k,W);}const D=T['сухая'],S=T['сырая'],M=T['мокрая'],pc=(a,b)=>(a/b-1)*100,f=x=>x.toFixed(1)+' %',nm=rc.key;
  CK(D.soft<D.mid&&D.mid<D.hard&&pc(D.hard,D.soft)>1.5&&pc(D.hard,D.soft)<7,nm+': на сухом мягкие — средние — жёсткие, разница '+f(pc(D.hard,D.soft)));
  if(y<1920)CK(D.stud>D.mid&&M.stud<M.mid&&pc(M.mid,M.stud)>1,nm+': с шипами на сухом хуже на '+f(pc(D.stud,D.mid))+', на мокром лучше на '+f(pc(M.mid,M.stud)));   // быстрая дорога Дьеппа: на наибольшей скорости — треть круга, в заезде разница 2 %
  if(y===1937)CK(Object.keys(D).length===3&&pc(M.soft,M.mid)<0,nm+': особых шин нет, порядок прежний');
  if(y>=1963)CK(pc(D.rain,D.mid)>=3.5&&pc(D.rain,D.mid)<=6.5,nm+': дождевые на сухом +'+f(pc(D.rain,D.mid)));
  if(y===1965)CK(pc(M.mid,M.rain)>=5.5&&pc(M.mid,M.rain)<=9,nm+': протектор на мокром +'+f(pc(M.mid,M.rain)));
  if(y>=1970){CK(pc(D.inter,D.mid)>=1&&pc(D.inter,D.mid)<=2.2,nm+': промежуточные на сухом +'+f(pc(D.inter,D.mid)));
    CK(Math.min(...Object.values(S))===S.inter&&pc(S.mid,S.inter)>=1.5&&pc(S.mid,S.inter)<=4&&pc(S.rain,S.inter)>=1.5&&pc(S.rain,S.inter)<=3.5,nm+': сырая — промежуточные лучшие, сухие +'+f(pc(S.mid,S.inter))+', дождевые +'+f(pc(S.rain,S.inter)));
    CK(Math.min(...Object.values(M))===M.rain&&pc(M.inter,M.rain)>=2.5&&pc(M.inter,M.rain)<=4.5&&pc(M.mid,M.rain)>=12,nm+': мокрая — дождевые лучшие, промежуточные +'+f(pc(M.inter,M.rain))+', слик +'+f(pc(M.mid,M.rain)));}
  tySet89(me,'mid');CK(Math.abs(me.grip/g0-1)<1e-9&&Math.abs(me.m-m0)<1e-6&&Math.abs(me.wearK/w0-1)<1e-9,nm+': сменили и вернули — машина прежняя');
  CK(ty89Wear('rain',0,'asphalt')===3&&ty89Wear('rain',1,'asphalt')<1,nm+': дождевые на сухом горят втрое быстрее');R=null;}
// ---------- таблица п. 3 на пяти других трассах (89.12 п. 12): порядок тот же; на быстрых трассах разрывы меньше ----------
for(const [id,y] of [['santamonica',1909],['degp',1937],['itgp',1965],['bgp',1985],['jpgp',1999]]){const rc=RCK(id,y);if(!rc||rc.y!==y){CK(false,'нет гонки '+id+' '+y);continue;}const me=put(rc),T={};
  for(const [n,W] of [['сухая',DRY],['сырая',DAMP],['мокрая',WET]]){T[n]={};for(const k of tyList89(rc))T[n][k]=lapOf(me,k,W);}const D=T['сухая'],S=T['сырая'],M=T['мокрая'],pc=(a,b)=>(a/b-1)*100,f=x=>(x>=0?'+':'')+x.toFixed(1)+' %',nm=rc.key,bst=o=>Math.min(...Object.values(o));
  console.log('  '+nm+' ('+(R.trk.len/D.mid*3.6).toFixed(0)+' км/ч): '+['сухая','сырая','мокрая'].map(n=>n+' — '+Object.keys(T[n]).map(k=>tyName89(k)+' '+(T[n][k]===bst(T[n])?'лучшие':f(pc(T[n][k],bst(T[n]))))).join(', ')).join('; '));
  CK(D.soft<D.mid&&D.mid<D.hard,nm+': на сухом мягкие — средние — жёсткие, разница '+f(pc(D.hard,D.soft)));
  if(y<1920)CK(D.stud>D.mid&&bst(M)===M.stud&&pc(M.mid,M.stud)>=.5,nm+': с шипами на сухом хуже на '+f(pc(D.stud,D.mid))+', на мокром — лучшие, средние '+f(pc(M.mid,M.stud)));
  if(y>=1920&&y<1963)CK(Object.keys(D).length===3&&M.soft<M.mid&&M.mid<M.hard,nm+': особых шин нет, порядок на мокром прежний');
  if(y>=1963)CK(bst(D)===D.soft&&pc(D.rain,D.mid)>=1.5&&pc(D.rain,D.mid)<=6.5&&bst(M)===M.rain,nm+': дождевые на сухом '+f(pc(D.rain,D.mid))+', на мокром — лучшие');
  if(y>=1963&&y<1970)CK(pc(M.mid,M.rain)>=3.5&&pc(M.mid,M.rain)<=9,nm+': протектор на мокром '+f(pc(M.mid,M.rain)));
  if(y>=1970){CK(D.mid<D.inter&&D.inter<D.rain&&pc(D.inter,D.mid)>=.8&&pc(D.inter,D.mid)<=2.2,nm+': на сухом средние — промежуточные ('+f(pc(D.inter,D.mid))+') — дождевые');
    CK(bst(S)===S.inter&&pc(S.mid,S.inter)>=1.5&&pc(S.mid,S.inter)<=4&&pc(S.rain,S.inter)>=1.2&&pc(S.rain,S.inter)<=3.5,nm+': сырая — промежуточные лучшие, средние '+f(pc(S.mid,S.inter))+', дождевые '+f(pc(S.rain,S.inter)));
    CK(M.rain<M.inter&&M.inter<M.mid&&pc(M.inter,M.rain)>=2&&pc(M.inter,M.rain)<=4.5&&pc(M.mid,M.rain)>=9,nm+': мокрая — дождевые, промежуточные '+f(pc(M.inter,M.rain))+', слик '+f(pc(M.mid,M.rain)));}
  R=null;}
// ---------- грунт до 1919 года: шины и дождь — ходом (проверка 2 января) ----------
// «Вандербильт» 1909 и 1906: по расчёту круга машина три четверти пути идёт на наибольшей скорости — вид шин и дождь не меняли круг вовсе (0,0 %)
for(const key of ['vanderbilt-1909','vanderbilt-1906']){const rc=RACES.find(r=>r.key===key);if(!rc){CK(false,'нет гонки '+key);continue;}const me=put(rc),D={},M={},pc=(a,b)=>(a/b-1)*100,f=x=>x.toFixed(1)+' %';
  tySet89(me,'mid');R.wetK=0;R.rainK=0;me.surf='';tyTick89();CK(me.pk89===1&&me.pe89===1&&me.vk89===1&&me.rw89===1&&me.tk89===1,key+': на сухом у гладких шин поправок нет — темп сухой гонки прежний');
  for(const k of tyList89(rc)){D[k]=lapOf(me,k,DRY);M[k]=lapOf(me,k,WET);}
  CK(pc(D.stud,D.mid)>=1&&pc(D.stud,D.mid)<=1.5,key+': сухой грунт — с шипами +'+f(pc(D.stud,D.mid)));
  CK(Math.min(...Object.values(M))===M.stud&&pc(M.mid,M.stud)>=1.5&&pc(M.mid,M.stud)<=3,key+': мокрый грунт — шипы лучшие, средние +'+f(pc(M.mid,M.stud)));
  CK(pc(M.mid,D.mid)>=3&&pc(M.mid,D.mid)<=6,key+': дождь на грунте, средние шины — +'+f(pc(M.mid,D.mid)));
  CK(pc(M.stud,D.stud)>0&&pc(M.stud,D.stud)<pc(M.mid,D.mid),key+': шипы теряют от дождя меньше — +'+f(pc(M.stud,D.stud)));R=null;}
// расчёт без заезда — то же правило; после 1919 года — прежний счёт
{const p=(k,h)=>ty89Pace(k,1909,h,'dirt',false),d=(p('mid',0)/p('stud',0)-1)*100,w=(p('stud',1)/p('mid',1)-1)*100;CK(d>=1&&d<=1.5&&w>=1.5&&w<=3,'расчёт без заезда, грунт 1909 года: на сухом шипы медленнее на '+d.toFixed(1)+' %, на мокром быстрее на '+w.toFixed(1)+' %');
  CK(ty89Pull('mid',1937,1,'dirt')===1&&ty89Cut(1937,1,'dirt')===1&&ty89Pull('mid',1909,0,'dirt')===1&&ty89Pull('mid',1909,1,'pave')===1&&ty89Cut(1909,1,'pave')===1,'после 1919 года, на сухом и на булыжнике — без поправок');}
// ---------- умение ехать в дождь в расчёте без заезда (rcWet81): на сухом — ноль, в дождь — разброс в пределах нескольких процентов ----------
{const dry=RACES.filter(r=>r.y>=1950&&r.t==='circuit'&&!tyWx89(r).h.some(x=>x>.25)),wet=RACES.filter(r=>r.y>=1950&&r.t==='circuit'&&tyWx89(r).h.filter(x=>x>.25).length>=54);
  CK(dry.length>50&&dry.every(r=>rcWet81(r)===0),'сухая гонка: поправки на дождь нет, гонок '+dry.length);CK(wet.length>5&&wet.every(r=>rcWet81(r)>.75&&rcWet81(r)<=.85),'дождь всю гонку: мокрых гонок '+wet.length+', доля '+(wet.length?rcWet81(wet[0]).toFixed(2):'—'));
  if(wet.length&&dry.length){const rc=wet[0],D=DRIVERS.filter(d=>d.from<=rc.y&&d.to>=rc.y&&!d.moto),k=D.map(d=>perfK81(effSk81(d,d.sk,dry.find(r=>r.y>=rc.y)||dry[0]),effSk81(d,d.sk,rc)));const lo=Math.min(...k),hi=Math.max(...k);
    CK(D.length>50&&lo<.995&&hi>1.005&&lo>.96&&hi<1.05,rc.key+': сила пилотов в дождь — от ×'+lo.toFixed(3)+' до ×'+hi.toFixed(3)+' (пилотов '+D.length+')');
    const a=D.map(d=>drvAttr81(d)).filter(Boolean),up=D.filter((d,i)=>k[i]>1.004).every(d=>{const q=drvAttr81(d);return q.wet>Math.min(q.spd,q.brk);});CK(a.length>50&&up,'в дождь прибавляют те, у кого «дождь» выше скорости или тормозов');}}
// аквапланирование — только у слика в луже
{const me=put(RCK('monaco',1985),'mid');R.wetK=1;R.rainK=.9;me.vx=30;me.surf='puddle';tyTick89();const a=me.tk89;me.tyreType='rain';tyTick89();CK(a<.3&&me.tk89>1,'слик в луже всплывает ('+a.toFixed(2)+'), дождевая — нет ('+me.tk89.toFixed(2)+')');R=null;}
// ---------- пробег ----------
{const rc=RCK('monaco',1965),md=LEAD83(rc),L=k=>tyreLife(md,rc,{tyre:k});CK(L('soft')<L('mid')&&L('mid')<L('hard'),'пробег: мягкие '+L('soft')+', средние '+L('mid')+', жёсткие '+L('hard')+' км');}
// ---------- дождь с середины гонки: смена окупает остановку, короткий дождь — нет ----------
const plan0=scnWxPlan;
const go=(rc,P,sw)=>{scnWxPlan=()=>P;const me=put(rc,'mid');scnWxPlan=plan0;me.fuelRate=0;me.plan83=null;me.punctRate=0;me.tyreRate=1e-7;R.mode='watch';const pl=tyPlan89;if(sw!==1)tyPlan89=()=>{};GO83(900,()=>{me.err=0;me.fixNeed=0;me.dmg=0;if(sw===2&&me.lap===1&&!me.fs){me.fs=1;me.tyNext89='rain';me.pitCall=true;}if(me.fin!==null||me.dnf)return false;});tyPlan89=pl;const r={t:me.fin,n:me.tyN89||0,k:me.tyreType,d:me.dnf};R=null;return r;};
{const rc=RCK('monaco',1985),long=[[0,'cloudy',0,0],[.3,'overcast',.9,0]],short=[[0,'cloudy',0,0],[.3,'overcast',.35,0],[.36,'clear',0,0]];
  const a=go(rc,long,0),b=go(rc,long,1);CK(a.t&&b.t&&b.n>=1&&b.t<a.t,'дождь до финиша: со сменой '+(b.t||0).toFixed(1)+' с ('+b.k+'), без смены '+(a.t||0).toFixed(1)+' с');
  const c=go(rc,short,0),d=go(rc,short,1),e=go(rc,short,2);CK(e.n>=1&&e.t>c.t+3,'короткий дождь: поехал за дождевыми — проиграл '+((e.t||0)-(c.t||0)).toFixed(1)+' с');CK(d.n===0,'короткий дождь: в боксы не зовут (смен '+d.n+'), время '+(d.t||0).toFixed(1)+' против '+(c.t||0).toFixed(1));}
// ---------- грунт до 1919 года в заезде: дождь отнимает 3–6 %, шипы на мокром быстрее средних (было: дождь 15–30 %) ----------
{const rc=RACES.find(r=>r.key==='vanderbilt-1909'),run=(k,P)=>{scnWxPlan=()=>P;TY89_WX.clear();const me=put(rc,k);scnWxPlan=plan0;me.fuelRate=0;me.plan83=null;me.punctRate=0;me.tyreRate=1e-7;me.wait=0;R.mode='watch';let t0=null;
    GO83(900,()=>{me.err=0;me.fixNeed=0;me.dmg=0;me.wait=0;if(me.punct){me.tp=[0,0,0,0];twSync(me);me.flat=false;}if(t0===null&&me.vx>.5)t0=R.time;if(me.fin!==null||me.dnf)return false;});const t=me.fin!==null&&!me.dnf?me.fin-(t0||0):0;R=null;return t;};   // время — с места до финиша, без жребия старта
  const dry=[[0,'clear',0,0]],wet=[[0,'overcast',.9,0]],a=run('mid',dry),b=run('mid',wet),c=run('stud',wet),pc=(x,y)=>(x/y-1)*100;TY89_WX.clear();
  CK(a>0&&b>0&&c>0&&pc(b,a)>=2.5&&pc(b,a)<=7,'«Вандербильт» 1909, заезд: дождь на средних шинах +'+pc(b,a).toFixed(1)+' % ('+(a||0).toFixed(1)+' → '+(b||0).toFixed(1)+' с)');
  CK(c<b&&pc(b,c)>=1&&pc(b,c)<=3.5,'заезд в дождь: средние медленнее шин с шипами на '+pc(b,c).toFixed(1)+' %');
  // соперники и совет: в дождь — с шипами, на сухом — гладкие
  scnWxPlan=()=>wet;TY89_WX.clear();const w1=tyWxPick89(rc);scnWxPlan=()=>dry;TY89_WX.clear();const w0=tyWxPick89(rc);scnWxPlan=plan0;TY89_WX.clear();CK(w1==='stud'&&w0==='','совет и выбор соперников на «Вандербильте»: в дождь — '+(w1||'обычные')+', на сухом — '+(w0||'обычные'));}
// ---------- боксы: вид меняют на всех четырёх ----------
{const me=put(RCK('monaco',1985),'mid');R.wetK=0;me.tw=[5,5,5,5];twSync(me);CK(twPlan(me,true).length===0,'свежие средние менять незачем');me.tyNext89='rain';CK(twPlan(me,true).length===4,'другой вид — все четыре колеса');const S=pitPlan(me,R.trk);CK(S.what.includes('дождевые шины'),'подпись: '+S.what.join(', '));pitDone(me);CK(me.tyreType==='rain'&&me.tyNext89===null&&me.tw.every(x=>x===0),'после остановки — дождевые');
  R.wetK=1;R.rainK=.9;me.tyreType='mid';pitPlan(me,R.trk);CK(me.tyGo89==='rain','ничего не выбрано — ставят то, что отметил инженер');R=null;}
// ---------- прогноз ----------
{const E={a:[0,0],b:[0,0],c:[0,0]};let t1=0;for(const r of RACES){const X=tyWx89(r),F=ty89Forecast(r);if(!/^Сейчас /.test(F.t)||F.lv<0||F.lv>2)t1++;if(X.now||ty89NoWet(r)||X.terr==='snow')continue;const real=X.P.some(p=>p[2]>.2),e=E[r.y<1950?'a':r.y<1980?'b':'c'];e[1]++;if(real&&X.lv===0||!real&&X.lv===2)e[0]++;}
  CK(t1===0,'прогноз есть у каждой гонки');const q=e=>e[0]/Math.max(1,e[1]);CK(E.a[0]>0&&q(E.a)>q(E.c),'ошибается: до 1950 — '+(q(E.a)*100).toFixed(0)+' %, 1950–1979 — '+(q(E.b)*100).toFixed(0)+' %, с 1980 — '+(q(E.c)*100).toFixed(0)+' %');
  // погода заявки — та же, что в заезде
  let bad=0,n=0;for(const k of ['monaco','begp','degp','itgp','gpacf'])for(const y of [1937,1965,1985]){const rc=RCK(k,y);if(!rc||rc.y!==y)continue;TY89_WX.clear();const P=JSON.stringify(tyWx89(rc).P);put(rc);n++;if(JSON.stringify(R.scn.wxP)!==P)bad++;R=null;}CK(n>=8&&!bad,'план погоды в заявке и в заезде совпал, гонок '+n+', расхождений '+bad);}
// ---------- соперники ----------
{let old=0,nw=0,n=0,one=0,all=0,wrong=0,wetOk=0,wetN=0;G=null;LOAD('duryea-1908-10');const rf=RACES.filter((r,i)=>i%11===0&&r.y>=1900&&r.y<2000);for(const r of rf){G.y=r.y;let L=[];try{L=raceField(r,G,1,[]);}catch(e){continue;}if(L.length<4)continue;all++;if(new Set(L.map(e=>e.tyre)).size===1)one++;
    L.forEach(e=>{if(!tyList89(r).includes(e.tyre))wrong++;if(tyWxPick89(r,e.cls==='moto')){wetN++;if(tyWeather89(e.tyre))wetOk++;return;}if(tyWeather89(e.tyre)||e.tm84)return;n++;nw+=tyG89(e.tyre)*(e.gk89||1);old+=e.cls==='moto'?1.07:e.priv&&e.spec?.96:1.015;});}
  CK(all>40&&one/all<=.5,'один вид у всего поля — в '+one+' гонках из '+all);CK(!wrong,'чужих своему году шин у соперников нет');CK(Math.abs(nw/old-1)<.006,'сцепление поля на сухом — прежнее: ×'+(nw/old).toFixed(4)+' (машин '+n+')');CK(wetN>10&&wetOk/wetN>.7&&wetOk<wetN,'в дождь на погодных '+wetOk+' из '+wetN+', остальные рискуют');}
// ---------- расчёт без заезда ----------
{const rc=Object.assign({},RCK('monaco',1985),{key:'t89-wet'}),p0=scnWxPlan;TY89_WX.clear();scnWxPlan=()=>[[0,'overcast',.9,0]];tyWx89(rc);scnWxPlan=p0;const md=LEAD83(rc),was=CTX81.rc;CTX81.rc=rc;const q=k=>tyCalc89(k,rc,md);CK(q('rain')===1&&q('inter')<1&&q('mid')<.92,'ливень: дождевые ×1, промежуточные ×'+q('inter').toFixed(2)+', средние ×'+q('mid').toFixed(2));CTX81.rc=was;
  const pl=k=>{let s=0;for(let i=0;i<60;i++){SEED(100+i);const C=raceCalc({rc,mode:'calc',entries:[{drv:'me',md,prep:3,tyre:k,gear:0}]}),me=C.res.find(r=>r.you);s+=me.pos;}return s/60;};const a=pl('rain'),b=pl('mid');CK(b>a+.3,'среднее место в ливень: на дождевых '+a.toFixed(1)+', на средних '+b.toFixed(1));
  CK(tyCalc89('auto',rc,md)===1,'без выбора (тихий расчёт) — прежняя сила');}
// ---------- заявка и старые сохранения ----------
{LOAD('duryea-1908-10');const rc=raceByKey('gpacf-1908')||RACES.find(r=>r.y===1908&&r.t==='circuit'),md=G.models.find(m=>m.status==='prod'&&!isMoto(m));CK(tyNorm89('soft',rc,md)==='soft'&&tyNorm89('hard',rc,md)==='hard'&&tyNorm89('rain',rc,md)==='mid'&&tyNorm89(undefined,rc,md)==='mid','ключи soft и hard прежние, чужой году вид — средние');CK(defaultEntry(G,rc,[]).tyre==='mid','по умолчанию — средние');
  const h=tyPickHTML89(rc,'mid','data-x',md);CK(/на сухое/.test(h)&&/на мокрое/.test(h)&&/С шипами/.test(h)&&!/Дождевые/.test(h),'заявка 1908 года: две строки, с шипами есть, дождевых нет');CK(/появятся в 1963-м/.test(tyPickHTML89(RCK('monaco',1937),'mid','',md)),'1937: дождевых ещё не делают');
  const a=raceAdvice(rc,{drv:'me',car:md.id,prep:1,tyre:'mid',gear:0},md,carStats(md,1,rc.y),G);CK(TY89[a.rec.tyre]&&a.tips.some(t=>/шин|[Мм]ягкие|[Сс]редние|[Жж]ёсткие/.test(t)),'совет: '+a.tips.find(t=>/шин|[Мм]ягкие|[Сс]редние|[Жж]ёсткие/.test(t)));}
END('tyres89');}`);
