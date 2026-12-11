// 0.74: длина круга автодромов, допуск в формулу, рекорды за рулём, дата у старых заметок
// node game/test/v74.js
require('./harness.js')(`{
  console.warn=function(){};let bad=0,ok=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('FAIL',n);}};
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const R=(id,y)=>RACES.find(r=>r.id===id&&r.y===y),area=T=>{let A=0;const P=T.pts,n=T.n;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[2]-b[0]*a[2];}return A/2;};
  CK(/^0\\.(7[4-9]|8[0-9])/.test(GAME_VER),'версия 0.74 и новее');
  // ---------- автодромы с очертанием: круг настоящей длины ----------
  {const z=R('nlgp',1952),T=buildTrack(z,60),L=T.n*T.step;CK(trackCfg(z).realLap===4193&&T.closed&&Math.abs(L-4193)<60,'Зандворт: круг 4,19 км (в игре '+Math.round(L)+' м)');
    CK(area(T)<0,'Зандворт: по часовой стрелке (как в жизни)');
    const z49=R('nlgp',1949);CK((!z49||z49.name==='Гран-при Зандворта')&&R('nlgp',1950).name==='Гран-при Нидерландов','до 1950 года гонка в Зандворте — не Гран-при Нидерландов');
    const b=R('swissgp',1949),Tb=buildTrack(b,60);CK(trackCfg(b).realLap===7280&&Math.abs(Tb.n*Tb.step-7280)<80&&Tb.cfg.laps>=1,'Бремгартен: круг 7,28 км ('+Math.round(Tb.n*Tb.step)+' м, кругов '+Tb.cfg.laps+')');
    CK(trackCfg(R('bgp',1950)).realLap===4649&&trackCfg(R('bgp',1954)).realLap===4711&&trackCfg(R('bgp',1955)).realLap===4828,'Сильверстоун: 4,65 км до 1951 года, 4,71 — после; Эйнтри (1955) — свой круг по паспорту, 4,83 км');}
  // ---------- газета: старой заметке — дата ----------
  CK(agoTxt([1948,6,'x'],1949,5)==='В июле 1948-го: '&&agoTxt([1949,3,'x'],1949,5)===''&&agoTxt([1949,0,'x'],1949,5)==='В январе: '&&agoTxt([1948,4,'x'],1949,5)==='Год назад: ','«Также в номере»: заметке от трёх месяцев — когда это было');
  // ---------- формула: только формульные машины ----------
  {seed(3);START1895=false;newGame('custom','us','','normal','Т',{y0:1950});const s=G;s.cash=5e8;s.rdept=2;s.pending=[];const rc=RACES.find(r=>formulaRace(r)&&r.y===1951),F=formulaAt(1951);
    CK(!!rc&&formulaNeed(s,rc)&&!raceCarsFor(s,rc).some(m=>!isMoto(m)),'формульной машины нет — в Гран-при ('+(rc&&rc.name)+') автомобиль не допускают');
    CK(/допускают только машины формулы/.test(formulaNeedTxt(s,rc)),'и сказано почему');
    s.formula={};s.formula[F.id]={y:1950,m:0};const cars=raceCarsFor(s,rc).filter(m=>!isMoto(m)),md=cars[0];
    CK(cars.length>0&&!formulaNeed(s,rc),'формульная машина есть — допуск открыт');
    CK(md&&!prepAllowed(1,s,rc,md)&&!prepAllowed(2,s,rc,md)&&prepAllowed(3,s,rc,md),'подготовка в гонке формулы — только «формульная машина»');
    const e=defaultEntry(s,rc,[]);CK(e.prep===3,'заявка по умолчанию — формульная машина');
    let M=null;try{M=managerLineup(s,rc);}catch(_){}CK(!M||M.entries.every(x=>x.prep===3||isMoto(s.models.find(m=>m.id===x.car))),'команда сама заявляет только формульную машину');
    const lm=R('lemans',1951),ind=R('indy',1951);CK(!formulaRace(lm)&&prepAllowed(1,s,lm,md)&&raceCarsFor(s,lm).length>0,'Ле-Ман — не формула: серийные машины едут');
    const y33=RACES.find(r=>r.t==='circuit'&&r.y===1933&&GP_IDS.includes(r.id));CK(!y33||!formulaRace(y33),'до 1934 года формулы нет');}
  // ---------- рекорды: хозяин всегда возвращается за руль ----------
  {const s=G;s.retired={me:1950};s.inj={};CK(!meOut(s),'старое сохранение: «ушёл из гонок после травмы» хозяина больше не держит');
    const rc=R('indy',1951);s.y=1951;s.m=4;injApply(s,rc,[{you:true,drvId:'me',drv:'Я',label:'M',name:'Ф',inj:{sev:3,months:6,txt:'перелом ноги',retire:true}}]);
    const o=injOf(s,'me');CK(o&&o.until===mi(s)+12&&meOut(s),'тяжёлая травма хозяина: лечение вдвое дольше ('+(o?o.until-mi(s):'—')+' мес.), карьера не кончается');
    s.m=4;s.y=1952;s.m=5;CK(ownerKind80(s)==='pro'?!meOut(s):(meOut(s)&&!!s.ownerOff80),'через год: гонщик по ремеслу — снова за руль, любитель (0.80, 8.7) — больше не гоняется');
    CK(REC_DRV.h24===1&&REC_DRV.lsr===1&&REC_DRV.mlsr===1,'сам за рулём — во всех трёх рекордах, включая суточный');
    const sp=recRunSpec(s,'h24');CK(!!sp&&sp.prep===1&&sp.v>10,'суточный рекорд: заезд собирается на серийной машине ('+(sp?Math.round(sp.v*3.6):0)+' км/ч)');
    const H=recRowHTML(s,'h24');CK(/data-act="recDrive"/.test(H)&&(/Еду сам/.test(H)||(s.ownerOff80&&/Нужен пилот/.test(H))),'у суточного рекорда есть кнопка «Еду сам» (у любителя после аварии без пилотов — «Нужен пилот»)');
    s.inj.me={until:mi(s)+3,sev:2,txt:'ушиб'};CK(/Вы лечитесь: за руль — с /.test(recRowHTML(s,'lsr')||recRowHTML(s,'h24')),'при травме кнопка называет срок, а не «в больнице» без срока');}
  // ---------- свой аэродром показывает авиацех ----------
  {const s=G;s.company='Форд Мотор';s.air={lv:1,cap:60+20+3,line:3,models:[{id:1,status:'prod',role:'pax',name:'Л-1'},{id:2,status:'prod',role:'fight',name:'И-1'}],tech:{a:1,b:1,c:1},made:500};
    const U=fwOwnLevel();CK(U&&U.pl===1&&U.sh===2&&U.hg===2&&U.liner&&U.prod.length===2,'уровень авиацеха читается из мощности: завод, два цеха, два ангара, самолёты для линий');
    let err='',n0=0,n1=0,cols=0,park=0;const h0=fwHgt;try{fwHgt=()=>10;FW=FW||{};FW.col=[];FW.parked=[];const mb=new MB(),S={y:1950,fields:[]};fwOwnBase(mb,{x:0,z:0,r:400,y:10},S,{c:'us',parked:[]},-328,10,6,mulberry32(1),U);
      n1=mb.n;cols=FW.col.length;park=FW.parked.length;
      FW.col=[];FW.parked=[];const mb2=new MB();fwOwnBase(mb2,{x:0,z:0,r:400,y:10},S,{c:'us',parked:[]},-328,10,3,mulberry32(1),{cap:1.5,pl:0,sh:0,hg:1,line:1,sh2:1,liner:false,prod:[],made:0,tech:0,name:'Ф'});n0=mb2.n;
      CK(FW.parked.length===0&&FW.col.length<cols,'мастерская с одним ангаром: ни корпусов, ни ветки, ни стоянки с машинами');}catch(e){err=e.message;}finally{fwHgt=h0;}
    CK(!err,'свой аэродром строится без ошибок'+(err?': '+err:''));
    CK(n1>n0&&cols>=8&&park>=3,'завод, цеха, вышка, баки, мачта, ветка: геометрии больше ('+n0+' → '+n1+'), препятствий '+cols+', своих аэропланов на стоянке '+park);
    s.air=null;CK(fwOwnLevel()===null,'нет авиацеха — аэродром как у всех');}
  // ---------- до 2000 года: заметки газеты и рекорд скорости ----------
  {const n=FLAVOR.filter(x=>x[0]>=1960).length,yrs=new Set(FLAVOR.filter(x=>x[0]>=1960).map(x=>x[0])).size;CK(n>=80&&yrs===40,'«Также в номере»: 1960–1999 — '+n+' заметок, годов '+yrs);
    CK(FLAVOR.every((x,i)=>!i||(x[0]*12+x[1])>=(FLAVOR[i-1][0]*12+FLAVOR[i-1][1])),'заметки идут по порядку дат');
    const s={flvSeen:{},pioneer:'custom'};const L=flavorPick(s,1975,6,2,1,false);CK(L.length===2&&L.some(t=>/Союз|Сайгон/.test(t)),'газета июля 1975 года печатает новости 1975 года: '+L.join(' / '));
    CK(recHist('lsr',1950)[1]===634.4||Math.round(recHist('lsr',1950)[1])===634,'рекорд скорости 1950 года — Кобб');
    CK(Math.round(recHist('lsr',1966)[1])===967&&Math.round(recHist('lsr',1990)[1])===1020&&Math.round(recHist('lsr',1999)[1])===1228,'рекорд скорости: 967 км/ч в 1966-м, 1 020 в 1990-м, 1 228 в 1999-м');
    CK(LSR.every((x,i)=>!i||x[0]>LSR[i-1][0]),'таблица рекордов — по порядку дат');CK(/Блэк-Рок/.test(REC_CLS.lsr.where(1990))&&/Бонневиль/.test(REC_CLS.lsr.where(1965)),'место рекордов: Бонневиль, с 1983 года — Блэк-Рок');}
  console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
}`);
