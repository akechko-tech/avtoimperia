// 0.80, блок 3 (ТЗ 8.51, п. 1–3 и 10; 8.49, п. 2–4): пари — ставка и касса на кнопке, «ва-банк», «Всё на кон», реванш только
// туда, где соперник стартует; причина банкротства; заводу при плане и фирме без гонок пари на гонку не приходит.
//   node game/test/duel80.js      (сохранения автора: «Ламборгини», май 1968; «Первый автозавод», сентябрь 1961)
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  let sd=5;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  // ---------- Ferrari: где она стартует в 1966–1968 годах ----------
  {const s=load('lamborghini-1968-05');const F=RACE_TEAMS.find(t=>t.n==='Ferrari'&&t.from===1947);let bad1=[],gp=0,end67=0;
   for(const rc of RACES.filter(r=>r.y>=1966&&r.y<=1968)){const runs=teamRuns(F,rc),inField=fieldTeams(rc,s,3).some(t=>t.n==='Ferrari');
     const no=rc.t==='rally'||rc.id==='indy'||(rc.y===1968&&(rc.t==='endurance'||rc.id==='targa'));
     if(no&&(runs||inField))bad1.push(rc.key);if(!no&&!runs)bad1.push('нет в '+rc.key);if(rc.t==='circuit'&&runs)gp++;if(rc.y===1967&&rc.t==='endurance'&&runs)end67++;}
   CK(!bad1.length&&gp>=18&&end67>=2,'1966–1968: Ferrari не стартует в ралли, на «Индианаполисе» и в спорткарах 1968 года; в Гран-при ('+gp+') и «Ле-Мане» 1967 года — стартует'+(bad1.length?' — '+bad1.join(', '):''));
   CK(teamRuns(F,RACES.find(r=>r.id==='indy'&&r.y===1952))&&!teamRuns(F,RACES.find(r=>r.id==='indy'&&r.y===1953)),'«Индианаполис»: Ferrari — только 1952 год');
   // правило команд гонки не изменило прежних составов: Miller и Duesenberg не едут ралли и «Ле-Ман», машины «Индианаполиса» — только там
   const rc30=RACES.find(r=>r.id==='lemans'&&r.y===1930),T30=fieldTeams(rc30,s,3).map(t=>t.n);CK(T30.length>=3&&!T30.some(n=>['Miller','Duesenberg','Frontenac','Durant'].includes(n))&&!fieldTeams(rc30,s,3).some(t=>t.indyOnly),'«Ле-Ман» 1930 года: американские машины «Индианаполиса» не едут ('+T30.join(', ')+')');}
  // ---------- реванш — только на гонку, где соперник стартует ----------
  {const s=load('lamborghini-1968-05');s.over=false;s.cash=5e7;s.pending=[];s.raceDone={};s.cres={};const picked=[];   // календарь 1966–1968 годов открыт заново: проверяем выбор гонки
   for(const [y,m] of [[1966,2],[1966,11],[1967,0],[1967,3],[1967,11],[1968,0],[1968,2],[1968,4]]){s.y=y;s.m=m;s.chal=null;s.revOffer={mq:'Ferrari',stake:100000,type:'race',mine:true};
     const r=duelRevenge(s);if(r&&s.chal){const rc=raceByKey(s.chal.rk);picked.push(rc.key+':'+rc.t);}else picked.push('—');}
   const P=picked.filter(x=>x!=='—');
   CK(P.length>=5&&!P.some(x=>/^indy-|^mcrally-/.test(x))&&!P.some(x=>/-1968:(endurance|road)/.test(x)),'реванш с Ferrari в восьми точках 1966–1968 годов: ни «Индианаполиса», ни ралли, ни спорткаров 1968 года — '+picked.join(' · '));
   CK(P.every(x=>!!teamOf('Ferrari',raceByKey(x.split(':')[0]))),'в каждой назначенной гонке Ferrari стартует');
   // сохранение автора: принятое пари на «Индианаполис» 1968 года — туда Ferrari не едет
   const s0=load('lamborghini-1968-05');CK(s0.chal&&s0.chal.rk==='indy-1968'&&!teamOf('Ferrari',raceByKey('indy-1968')),'в сохранении автора — пари с Ferrari на «Индианаполис» 1968 года; по новому правилу такой реванш не назначается');}
  // ---------- ставка растёт в полтора раза; на кнопке — ставка и касса; «ва-банк» и «Всё на кон» ----------
  {const s=load('lamborghini-1968-05');s.over=false;s.cash=2700000;s.loan=0;s.pending=[];s.raceDone={};s.cres={};s.y=1966;s.m=3;s.chal=null;
   let stake=53600,seen=[],labels=[];
   for(let i=0;i<8;i++){const rc=RACES.filter(r=>{const d=(r.y-1895)*12+r.m-mi(s);return d>=1&&d<=8&&r.t==='circuit';})[0];const C={type:'race',rk:rc.key,mq:'Ferrari',stake,acc:1,x:null};s.pending=[];
     duelOutcome(s,C,true,{});const ev=s.pending.find(e=>e.duel),ch=ev?ev.choices.find(c=>c[1]==='chalRev'):null;if(!ch)break;labels.push(ch[0]);
     const nx=Math.round(stake*1.5/50)*50;seen.push(nx/stake);CK(s.revOffer&&s.revOffer.stake===nx,'после победы соперник просит отыграться — ставка '+stake+' → '+nx);
     s.pending=[ev];resolve('chalRev');stake=nx;if(!s.chal)break;s.chal=null;s.m=(s.m+2)%12;if(s.m<2)s.y++;}
   CK(seen.length>=4&&seen.every(k=>Math.abs(k-1.5)<0.01),'ставка растёт в полтора раза за реванш, предела нет ('+seen.length+' реваншей)');
   CK(labels.every(l=>/ставка \\$[^·]+ · в кассе \\$/.test(l)),'на кнопке реванша — ставка и касса: «'+labels[0]+'»');
   // ва-банк: ставка больше кассы
   s.cash=2700000;s.loan=maxLoan(s);const A=allIn80(s,7237750),lab=revLabel80(s,'Ferrari',7237750,true);
   CK(A&&A.bust&&/ва-банк: проигрыш — банкротство/.test(lab)&&/ставка \\$7,2 млн · в кассе \\$2,7 млн/.test(lab.replace(/[\\u00a0\\u202f]/g,' ')),'ставка $7,2 млн при кассе $2,7 млн и выбранном кредите — «'+lab+'»');
   s.loan=0;const A2=allIn80(s,2800000),lab2=revLabel80(s,'Ferrari',2800000,false);CK(A2&&!A2.bust&&/ва-банк: проигрыш — долг \\$/.test(lab2)&&allIn80(s,2000000)===null,'ставка чуть больше кассы — «ва-банк: проигрыш — долг …»; ставка меньше кассы — без пометки');
   // газета «Всё на кон» — перед гонкой
   s.loan=maxLoan(s);s.y=1968;s.m=2;const rcM=RACES.find(r=>r.id==='monaco'&&r.y===1968);s.chal={type:'race',rk:rcM.key,mq:'Ferrari',stake:7237750,acc:1,x:null};s.pending=[];
   const far=(rcM.y-1895)*12+rcM.m-mi(s);duelMonth80(s);const early=s.pending.some(e=>e.title==='Всё на кон');
   s.m=rcM.m-1;s.pending=[];duelMonth80(s);const P=s.pending.find(e=>e.title==='Всё на кон');
   CK((far>1?!early:true)&&!!P&&/ставит против Ferrari \\$7.237.750/.test(P.text)&&/В кассе — \\$2.700.000/.test(P.text)&&/Счёт соперничества — \\d+:\\d+/.test(P.text)&&/Победа — /.test(P.text)&&/Проигрыш — .*кредиторы придут за заводом/.test(P.text)&&!/undefined|NaN/.test(P.text),'за месяц до гонки ва-банк — газета «Всё на кон»: ставка, касса, счёт, победа и проигрыш');
   s.pending=[];duelMonth80(s);CK(!s.pending.length,'газета «Всё на кон» выходит один раз');
   // проигрыш ва-банк: причина — в экране кредиторов, в газете банкротства и в итогах
   s.pending=[];const C=s.chal;s.chal=null;s.cash-=C.stake;duelOutcome(s,C,false,{});s.pending=[];
   CK(s.blow&&/проигранное пари с Ferrari/.test(bustWhy80(s))&&/\\$7,24 млн/.test(bustWhy80(s).replace(/[\\u00a0\\u202f]/g,' ')),'причина записана: «'+bustWhy80(s)+'»');
   CK(s.cash<-debtLimit(s)&&lastCall80(s),'касса ниже предела — экран «Кредиторы у ворот»');const Q=s.pending.find(e=>e.last80);
   CK(!!Q&&/Причина — проигранное пари с Ferrari/.test(Q.text),'в экране кредиторов названа причина');
   s.mgrNo83=1;/* 0.83: внешнего управления больше нет */s.pending=[Q];resolve('c80:lc:end');const B=s.pending.find(e=>e.title==='Банкротство');
   CK(s.over&&!!B&&/проигранное пари с Ferrari, \\$7,24 млн/.test(B.text.replace(/[\\u00a0\\u202f]/g,' '))&&/Кредиторы описали завод в [а-я]+ 1968 года/.test(B.text),'газета банкротства называет причину: '+(B?B.text:''));
   const T=legacyTable(s),[ti,sub]=legacyTitle(T);
   CK(/^«.+» закрыта в [а-я]+ 1968 года$/.test(ti)&&/^Банкротство в [а-я]+ 1968 года: проигранное пари с Ferrari, \\$7,24 млн\\./.test(sub.replace(/[\\u00a0\\u202f]/g,' '))&&T.place>0,'итоги: «'+ti+'» — «'+sub.slice(0,90)+'»; место по наследию остаётся ('+T.place+')');
   const s1=load('lamborghini-1968-05');const [t1,sub1]=legacyTitle(legacyTable(s1));CK(/закрыта/.test(t1)&&/Банкротство/.test(sub1)&&!/Роллс-Ройс эпохи/.test(t1),'сохранение автора (банкротство мая 1968 года): титул больше не «Роллс-Ройс эпохи» — «'+t1+'»');}
  // ---------- вызов на гонку: только если можно выйти на старт и фирма гоняется ----------
  {const s=load('rao-1961-09');let n=0,why=[];
   for(const [y,m] of [[1958,2],[1958,6],[1959,0],[1959,11],[1960,3],[1961,8]]){s.y=y;s.m=m;s.chal=null;s.chalLast=-99;const O=offerRace(s);if(O){n++;why.push(O.title);}}
   CK(n===0,'«Первый автозавод» (грузовики, гоночного отдела нет): пари на гонку не приходит ни в одной из шести дат'+(why.length?' — '+why.join('; '):''));
   s.y=1958;s.m=2;const rcG=RACES.find(r=>r.id==='monaco'&&r.y===1958);CK(rcG&&!canStart80(s,rcG),'Гран-при Монако 1958 года: формульной машины нет — на старт выйти нельзя');
   const rcS=RACES.find(r=>r.t==='endurance'&&r.y===1959);CK(rcS&&!canStart80(s,rcS),'грузовик «Цзефан» — не гоночная машина: «'+(rcS?rcS.name:'')+'» 1959 года закрыта');
   CK(!raceActive80(s),'фирма без гоночного отдела и без стартов за три года «гоняющейся» не считается');
   s.rdept=1;CK(raceActive80(s)&&offerRace(s)===null,'с гоночной мастерской, но без машины, которую можно выставить, вызова всё равно нет');
   // прибавки к ставке
   const s2=load('lamborghini-1968-05');s2.over=false;let kinds={};for(let i=0;i<400;i++){s2.m=i%12;s2.y=1960+Math.floor(i/12)%8;s2.rdept=0;const X=stakeExtra(s2,'Ferrari','t'+i);if(X)kinds[X.k]=1;}
   CK(!kinds.drv&&Object.keys(kinds).length>=3,'без гоночного отдела «гонщика соперника» в ставке не бывает ('+Object.keys(kinds).join(', ')+')');
   s2.soviet={t:0};let any=0;for(let i=0;i<200;i++){s2.m=i%12;if(stakeExtra(s2,'Ferrari','p'+i))any++;}delete s2.soviet;CK(any===0,'заводу при плане прибавок к ставке не предлагают');}
  // ---------- вызов частной фирме по-прежнему приходит — и только на гонку, где она стартует ----------
  {const s=load('lamborghini-1968-05');s.over=false;s.cash=5e6;s.pending=[];let got=0,badRc=[];
   for(let y=1964;y<=1967;y++)for(let m=0;m<12;m+=2){s.y=y;s.m=m;s.chal=null;const O=offerRace(s);if(O){got++;const rc=raceByKey(O.C.rk);if(!canStart80(s,rc)||!teamOf(O.C.mq,rc))badRc.push(rc.key+'/'+O.C.mq);}}
   CK(got>=6&&!badRc.length,'«Ламборгини» с гоночным отделом: вызовы на гонку приходят ('+got+' из 24 дат), и в каждой оба стартуют'+(badRc.length?' — '+badRc.join(', '):''));}
  CK(!ERRLOG.list.length,'журнал ошибок пуст'+(ERRLOG.list[0]?' — '+ERRLOG.list[0].where+': '+ERRLOG.list[0].msg:''));
  console.log(bad?'ОШИБОК: '+bad+' (прошло '+ok+')':'OK: '+ok+' из '+ok);if(bad)process.exitCode=1;
}`);
