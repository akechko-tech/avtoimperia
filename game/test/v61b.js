// 0.61, вечер 6 декабря 2026 — по слову автора: реактивный истребитель «сразу приняли», рекорд скорости за рулём,
// формульная машина как вещь (облик, доводка, счёт), совет при создании новой модели.  node game/test/v61b.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
const run=n=>{const t0=mi(G);for(let i=0;i<n*4&&mi(G)<t0+n&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];for(const k of C){if(!k)continue;try{resolve(k);}catch(_){}if(G.pending[0]!==P)break;}if(G.pending[0]===P)G.pending.shift();}if(G.cash<20000)G.cash+=200000;step();}};
const txt=h=>String(h).replace(/<[^>]+>/g,' ').replace(/ +/g,' ');
console.warn=function(){};try{SCN_OFF=true;}catch(_){}setupRender=()=>{};setupRaceUI=()=>{};try{auRaceStart=()=>{};auSfx=()=>{};}catch(_){}
seed(61);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(8);G.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(G)-3;}});run(2);
const s=G;s.y=1947;s.m=2;s.cash=9e8;s.pending=[];s.rdept=3;

/* ---------- реактивный истребитель: кадр 3D-полёта не падает на пустом списке винтов ---------- */
{const src=require('fs').readFileSync(__dirname+'/../src/js/41m-fly.js','utf8');
  CK(/FL[.]meMesh[.]props&&FL[.]meMesh[.]props[.]length/.test(src),'выхлоп мотора: у самолёта без винтов (реактивный) список винтов пуст — кадр его не трогает');
  CK(!/FL[.]meMesh[.]props[[]0[]]/.test(src.replace(/props[.]length[)][{][^;]*;/,'')),'больше нигде первый винт без проверки не берётся');}

/* ---------- формульная машина: облик, доводка, основа, счёт ---------- */
{s.formula={f47:{y:1946,m:8}};const F=formulaAt(s.y),d=formulaDonor(s),car=formulaCar(s);
  CK(F&&F.id==='f47'&&car&&d,'формула 1947 года и машина под неё есть, основа — '+(d&&d.name));
  CK(carStyle(d,3,1947,true)==='gp1925'&&carStyle(d,2,1947,true)!=='moto','формульная машина в гонке и на карточке — одноместная с открытыми колёсами');
  const a=carStats(d,3,1947);car.lv=3;const b=carStats(d,3,1947);car.u.e=0;car.u.b=0;   // 0.80 (8.7): ступень lv переводится в уровни узлов — мотор и кузов (43n3-rkb80.js)
  CK(b.hp>a.hp*1.08&&b.kg<a.kg&&b.vmax>a.vmax,'три доводки: мощность '+Math.round(a.hp)+' → '+Math.round(b.hp)+' л. с., вес '+a.kg+' → '+b.kg+' кг, скорость растёт');
  CK(carStats(d,2,1947).hp<a.hp,'формульная быстрее того же шасси с гоночным кузовом');
  s.rd.projects=[];const U=formUpPreview(s);const B0=formPreview(s,'f47');CK(U&&!U.why&&U.cost>0&&B0&&U.cost<B0.cost*0.35&&U.mo>=1,'доработка узла (мотор) стоит меньше четверти постройки: '+U.cost+' против '+(B0&&B0.cost));
  const c0=s.cash;CK(formUpStart(s)===true&&rdActive(s).some(p=>p.kind==='formup')&&formUpBusy(s),'доводка уходит в КБ отдельным проектом');
  CK(formUpStart(s)===false,'вторая доработка того же узла, пока идёт первая, не запускается');
  const pj=rdActive(s).find(p=>p.kind==='formup');formUpDone(s,pj);s.rd.projects=s.rd.projects.filter(p=>p!==pj);CK(car.u.e===1&&!s.pending.length&&/мотор — уровень 1/.test(((s.log||[]).slice(-1)[0]||{}).text||''),'доработка закончена: мотор — уровень 1, запись в журнале (без газеты на каждый шаг)');s.pending=[];
  car.u.e=rkbCap80('e',s.y,F);const U2=formUpPreview(s);CK(U2&&U2.why,'на потолке узла доработок больше нет: '+(U2&&U2.why));car.u.e=1;
  const L=formulaDonors(s);if(L.length>1){const other=L.find(x=>x.id!==d.id);car.base=other.id;CK(formulaDonor(s).id===other.id,'цвет машины — от выбранной модели; на скорость не влияет');car.base=null;}
  const rc=RACES.find(r=>formulaRace(r)&&r.y===1947);CK(!!rc,'Гран-при 1947 года в календаре есть');
  formulaTally(s,rc,[{you:true,prep:3,pos:1,dnf:null},{you:false,prep:3,pos:2}]);formulaTally(s,rc,[{you:true,prep:3,pos:4,dnf:null}]);formulaTally(s,rc,[{you:true,prep:2,pos:1}]);
  CK(car.st===2&&car.w===1,'счёт машины: два старта, одна победа (заезд не на формульной не в счёт)');
  const h=txt(formulaCardHTML(s));CK(/F-47/.test(h)&&/Мотор уровень 1 из 4/.test(h)&&/Доработать/.test(h)&&/стартов: 2, побед: 1/.test(h)&&/Свой гоночный/.test(h)&&!/с модели/.test(h),'карточка: имя машины, ступень доводки, мотор, счёт');
  s.pending=[{title:'т',choices:[['К машине','formula:open']]}];tab='plant';resolve('formula:open');CK(tab==='race','«К машине» из газеты ведёт в «Гонки»');s.pending=[];}

/* ---------- рекорд скорости за рулём ---------- */
const drive=(opt)=>{opt=opt||{};const me=R.me,D=R.rec,dt=1/60;let f=0,mx=0;
  while(R&&f<220*60){f++;if(R.t<=0){R.t+=dt;if(R.t<=0)continue;}
    if(opt.quitAt&&R.time>opt.quitAt){finishRace(true);break;}
    RW.drag=false;const l=me.lat||0;rKeys.left=!opt.hands&&l<-1.5;rKeys.right=!opt.hands&&l>1.5;rKeys.brake=false;rKeys.gas=!(opt.lift&&me.prog>D.p0+100&&me.prog<D.p0+100+opt.lift);playerControl(me,dt);
    R.t+=dt;R.time+=dt;raceTick(dt);if(!R)break;mx=Math.max(mx,Math.abs(me.lat||0));}
  return {f,mx};};
const mkCar=(v,rel)=>{const B=recBase(s);s.recCars=[{id:'rcT',name:'Стрела',base:B.m.id,baseName:B.m.name,eng:'ae2',body:'full',hp:5000,kg:4500,v:v||812,rel:rel||0.95,cost:2e6,y:1946}];s.recTry={};s.pending=[];s.rec=null;s.inj={};};
{CK(REC_DRV.lsr&&REC_DRV.mlsr&&REC_DRV.h24,'за рулём — рекорд скорости автомобиля и мотоцикла; с 0.74 — и суточный (своя смена)');
  CK(recVenue('lsr',1930).terr==='beach'&&recVenue('lsr',1947).terr==='salt'&&recVenue('lsr',1900).terr==='dirt'&&recVenue('mlsr',1935).terr==='concrete','место заезда — по истории: пляж Дейтоны, соль Бонневиля, дорога в Ашере, автобан');
  CK(TERR.salt&&SURF.salt&&trackCfg({id:'bonneville',y:1950,t:'sprint',host:'us'}).terr==='salt','«Неделя скорости» в Бонневиле идёт по соли, а не по пляжу с морем');
  mkCar();const sp=recRunSpec(s,'lsr'),pl=recRunPlan(sp,s.y,'salt');
  CK(sp.prep===3&&Math.abs(sp.v*3.6-812)<0.01&&sp.kg===4500,'образец: облик одноместной машины, вес и скорость — по расчёту КБ');
  CK(pl.K>=1&&pl.t<=REC_T0+0.5&&pl.d>500&&pl.d<8000,'разгон сжат до '+pl.t.toFixed(0)+' с (в '+pl.K.toFixed(1)+' раза), '+Math.round(pl.d)+' м');
  CK(/Еду сам/.test(txt(recRowHTML(s,'lsr')))&&/Доверить гонщику/.test(txt(recRowHTML(s,'lsr')))&&(recCan(s,'h24')||/Еду сам/.test(txt(recRowHTML(s,'h24')))),'в «Мировых рекордах» — «Еду сам» и «Доверить гонщику» (0.74: «Еду сам» и у суточного)');
  // чистый заезд
  seed(7);mkCar();const fee=recFee(s,'lsr'),c0=s.cash;CK(recDrive(s,'lsr')===true&&R&&R.rec&&R.mode==='drive'&&R.cars.length===1,'заезд начался: на прямой одна машина');
  CK(R.trk.cfg.terr==='salt'&&R.trk.cfg.hilly===0&&Math.abs(R.me.vtop*3.6-812)<1&&R.me.recCar===1&&R.rec.gusts.length>=3&&R.rec.gusts.length<=5,'соль, ровная прямая, предел машины — расчётные 812 км/ч, порывов ветра '+R.rec.gusts.length);
  CK(Math.abs(R.rec.trap-1609)<1&&R.trk.raceLen>R.rec.trap+2000&&R.trk.len-R.trk.raceLen>600,'мерная миля в конце прямой, за финишем есть место остановиться');
  R.rec.failAt=-1;const r1=drive();const rec=s.rec&&s.rec.lsr,ev=s.pending[0]||{};
  CK(!R&&rec&&rec.v>812*0.96&&rec.v<=812*1.005&&/Мировой рекорд/.test(ev.kicker||'')&&/за рулём были вы сами/.test(ev.text||''),'газ в пол и поправки рулём: '+(rec&&rec.v)+' км/ч — мировой рекорд, в газете — что за рулём были вы');
  CK(r1.mx<8&&Math.abs((c0-s.cash)-fee)<1&&/следующая попытка/.test(recCan(s,'lsr'))&&!s.recCars[0].out,'машина осталась на полосе (до '+r1.mx.toFixed(1)+' м от оси), выезд оплачен один раз, следующая попытка — через полгода');
  // без руля — ветер сносит с полосы
  seed(7);mkCar();recDrive(s,'lsr');R.rec.failAt=-1;const r2=drive({hands:1});const v2=s.rec&&s.rec.lsr?s.rec.lsr.v:0;
  CK(r2.mx>6&&v2<rec.v-20,'без руля порывы ветра сносят с полосы (до '+r2.mx.toFixed(1)+' м) — итог хуже: '+(v2||'рекорда нет'));
  // отпустили газ на мерной миле
  seed(7);mkCar();recDrive(s,'lsr');R.rec.failAt=-1;drive({lift:500});const v3=s.rec&&s.rec.lsr?s.rec.lsr.v:0,e3=s.pending[0]||{};
  CK(v3<rec.v-15||/не хватило/.test(e3.title||''),'отпустили газ на мерной миле — средняя ниже: '+(v3||e3.title));
  // мотор не выдержал
  seed(7);mkCar();recDrive(s,'lsr');R.rec.failAt=1500;const c4=s.cash;drive();const e4=s.pending[0]||{};
  CK(!R&&/не выдержала/.test(e4.title||'')&&!s.recCars[0].out&&Math.abs((c4-s.cash)-300000)<1&&!(s.rec&&s.rec.lsr),'поломка на разгоне: образец цел, ремонт — 15 % его цены, рекорда нет');
  // ушли с прямой сами
  seed(7);mkCar();recDrive(s,'lsr');R.rec.failAt=-1;const c5=s.cash;drive({quitAt:6});const e5=s.pending[0]||{};
  CK(!R&&/заезд прерван/.test(e5.title||'')&&!s.recCars[0].out&&Math.abs(c5-s.cash)<1&&/следующая попытка/.test(recCan(s,'lsr')),'кнопка «Выход» на разгоне: заезд прерван, образец цел, попытка засчитана');
  // расчётная попытка работает как раньше
  seed(3);mkCar();const o6=recTryNow(s,'lsr');CK(o6&&['rec','short','dnf'].includes(o6.res)&&s.pending.length===1,'«Доверить гонщику» — расчётная попытка, как раньше: '+(o6&&o6.res));
  // серийная машина на пляже 1930 года
  seed(5);s.y=1930;s.recCars=[];s.recTry={};s.pending=[];s.rec=null;const E7=recEntry(s,'lsr');
  if(E7){CK(recDrive(s,'lsr')===true&&R.trk.cfg.terr==='beach','1930 год, серийная машина: заезд на пляже');R.rec.failAt=-1;drive();const e7=s.pending[0]||{};
    CK(!R&&/(Мировой рекорд|Попытка рекорда)/.test(e7.kicker||'')&&!/NaN|undefined/.test(e7.title+e7.text),'заезд доведён до газеты: '+e7.title);}
  s.y=1947;s.pending=[];s.recTry={};}

/* ---------- совет при создании новой модели ---------- */
{const L=advList(s),h=txt(advHTML(s));
  CK(L.length>=4&&L.every((x,i)=>!i||L[i-1].rev>=x.rev)&&L.every(x=>x.tot>0&&x.est>0&&x.est<x.tot&&x.price>0),'классы по убыванию денег для новой модели: '+L.map(x=>x.name+' $'+fmtN(x.rev)).join(', '));
  CK(L[0].tags.includes('больше всего денег')&&L.some(x=>x.tags.includes('самый большой рынок')||x===L[0]),'первому — «больше всего денег»');
  CK(/Что сейчас берут/.test(h)&&/оценка игры/.test(h)&&/В моде/.test(h)&&/через три года/.test(h),'блок совета: рынок, прогноз, оценка игры, мода');
  CK((advHTML(s).match(/data-act="kkind"/g)||[]).length===L.length,'каждая строка совета — кнопка: сразу в конструктор этого класса');
  const p=L.find(x=>x.mine>0);CK(!p||p.margin!==null,'прибыль считается только там, где есть свои модели класса');CK(L.filter(x=>!x.mine).every(x=>x.margin===null&&x.tags.includes('у вас здесь пусто')),'где своих моделей нет — «у вас здесь пусто», прибыль не выдумывается');
  const s25=Object.assign({},s,{y:1925}),F=advFashion(s25),F47=advFashion(s);
  CK(F.lines.some(x=>/закрытый кузов берут [0-9]+ %/.test(x))&&F.lines.some(x=>/тормоза на все колёса — у [0-9]+ %/.test(x)),'мода 1925 года: доля закрытых кузовов и тормозов на все колёса');
  CK(F47.lines.some(x=>/норма/.test(x))&&F47.lines.some(x=>/яркая окраска/.test(x)),'мода 1947 года: закрытый кузов — норма, яркая окраска продаёт');}
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
