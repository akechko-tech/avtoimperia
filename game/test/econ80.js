// 0.80, блок 5 — экономика и баланс: дилеры за границей (5.5), мотоцикл и рынок мотоциклов (5.6), помощник: цеха и техника (5.8),
// развитие по размеру выручки (5.10), награда «за технику» (5.11), доход от патентов (5.12). Правки — game/src/js/105t-econ80.js.
//   node game/test/econ80.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};const NOTE=t=>console.log('  · '+t);
  const S=__S;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};seed(7);
  const run=(n,each)=>{for(let i=0;i<n&&!G.over;i++){G.pending=[];step();if(each)each(G,i);}};

  // ================= 5.5. Дилеры за границей живут с продаж =================
  {START1895=false;BOTS_OFF=false;seed(5);newGame('custom','us','','normal','Т',{y0:1960});const s=G;s.cash=1e8;
   CK(dealerSign(s,'de')!==Infinity&&dealerSign(s,'de')>=3,'за границей договор подписывают по продажам, а не без предела ('+dealerSign(s,'de')+')');
   impUp(s,'de');const lim0=dealerSign(s,'de');CK(impLv(s,'de')===1&&dlrMonthsIn80(s,'de')===0&&lim0>=3&&lim0<=Math.max(3,Math.ceil(0.6*capEff(s)/(2*dealerLive(s)))),'первые полтора года новым торговцам верят на слово — не больше 60 % того, что возьмёт страна и даст завод ('+lim0+')');
   const n0=dealerCount(s,'de');buyDealers(s,'de',5000);CK(dealerCount(s,'de')===Math.max(n0,Math.min(dealerMax(s,'de'),lim0)),'нанять за границей всю страну разом нельзя: '+n0+' → '+dealerCount(s,'de')+' при пределе сети '+dealerMax(s,'de'));
   // отсрочка: первые 18 месяцев сеть не трогают
   s.dealers.de=60;s.dsl={de:40};s.dsm={de:40};s.impSince.de=mi(s)-10;let r={};for(let i=0;i<6;i++)dealersLeave(s,r,'de',40);CK(s.dealers.de===60&&!r.dlrLeft,'отсрочка: в первые полтора года в стране дилеры не уходят');
   s.impSince.de=mi(s)-30;const sg=dealerSign(s,'de'),lv=typeof dlrLiveAt81==='function'?dlrLiveAt81(s,'de'):dealerLive(s);CK(sg===Math.max(3,Math.ceil(40/(2*lv))),'после отсрочки договор подпишут '+sg+' дилеров: каждому — вдвое больше, чем нужно, чтобы выжить ('+lv.toFixed(2)+' машины в месяц при ценах марки — 81.43: мера в деньгах)');
   CK(dealerRoom(s,'de')===0,'мест для найма нет: 60 дилеров на 40 машин в месяц');
   r={};for(let i=0;i<24;i++)dealersLeave(s,r,'de',40);const keep=dealerKeep80(s,'de');CK(s.dealers.de<60&&s.dealers.de>=keep&&r.dlrLeft===60-s.dealers.de,'после отсрочки лишние уходят, по 3 % в месяц: 60 → '+s.dealers.de+' за два года (продажи кормят '+keep+')');
   for(let i=0;i<400;i++)dealersLeave(s,{},'de',40);CK(s.dealers.de===keep,'сеть сходится к тому, что кормят продажи: '+s.dealers.de);
   s.dealers.de=4;s.dsl.de=0;s.dsm.de=0;for(let i=0;i<60;i++)dealersLeave(s,{},'de',0);CK(s.dealers.de===3,'без продаж остаются три агента импортёра');
   CK((s.log||[]).some(l=>/Германия: дилеры уходят/.test(l.text)),'об уходе дилеров за границей — строка в журнале');
   // война — как дома: сеть не трогают
   const y0=s.y;s.y=1943;s.m=0;s.impSince.de=mi(s)-40;s.dealers.de=50;dealersLeave(s,{},'de',0);CK(s.dealers.de===50,'в войну сеть за границей не трогают');s.y=y0;
   // дома правило прежнее
   const t={country:'us',y:1965,m:0,dealers:{us:3000},dsl:{us:2000},dsm:{us:2000},hist:{sales:new Array(60).fill(2000)},models:[{...s.models[0],status:'prod'}],pending:[]};
   CK(dealerSign(t,'us')===Math.ceil(2000/(2*dealerLive(t))),'дома правило 0.76 прежнее');
   CK(dealerSign({...s,soviet:true},'de')===Infinity,'в СССР дилеров нет — правило не действует');}
  // партия автора (Ламборгини, май 1968; разорена): в США 1 024 дилера импортёра при трёх машинах в месяц — теперь так не нанять и не удержать
  {const s=load('lamborghini-1968-05');const d0=dealerCount(s,'us'),sl=(s.dsl&&s.dsl.us)||0;
   CK(d0>1000&&sl<5&&dealerSign(s,'us')===3&&dealerRoom(s,'us')===0,'партия автора, Ламборгини 1968: в США '+fmtN(d0)+' дилеров при '+sl.toFixed(1).replace('.',',')+' машины в месяц — по новому правилу договор подпишут '+dealerSign(s,'us')+', нанимать некого');
   for(let i=0;i<36;i++)dealersLeave(s,{},'us',sl);CK(dealerCount(s,'us')<d0*0.4,'за три года без продаж сеть сжимается: '+fmtN(d0)+' → '+fmtN(dealerCount(s,'us')));}
  // партия автора (Тоёда, июнь 1961) с помощником, три года: сеть за границей идёт к тому, что кормят продажи; техника — не раньше её года; награды
  {seed(11);const s=load('toyoda-1961-06');s.helper={on:1};s.showPol='auto';const d0={...s.dealers},k0={},s0={};for(const c in d0)if(c!==s.country){k0[c]=dealerKeep80(s,c);s0[c]=(s.dsl&&s.dsl[c])||0;}const t0=JSON.stringify(s.tech||{}),techEarly=[];let hire=[],prev={...d0};
   const a0=(s.awards||[]).filter(a=>a.k==='tech').length,n0=s.showsDone||0;
   run(36,g=>{for(const c in g.dealers){if(c===g.country||dlrMonthsIn80(g,c)<DLR_ABROAD_GRACE)continue;const d=dealerCount(g,c);if(d>(prev[c]||0)&&d>dealerSign(g,c)+3)hire.push(dstr(g)+' '+c+' '+d);}prev={...g.dealers};});
   const ab=Object.keys(d0).filter(c=>c!==s.country&&d0[c]>0),fat=ab.filter(c=>d0[c]>k0[c]*1.2&&dlrMonthsIn80(s,c)>=DLR_ABROAD_GRACE+36&&!warCut(s,c));
   const lst=fat.map(c=>COUNTRIES[c].name+': дилеров '+d0[c]+'→'+s.dealers[c]+', продаж в месяц '+Math.round(s0[c])+'→'+Math.round((s.dsl&&s.dsl[c])||0)+', кормят '+dealerKeep80(s,c)).join('; ');
   CK(fat.length>=2&&fat.every(c=>dealerCount(s,c)<d0[c]&&dealerCount(s,c)>=Math.min(dealerKeep80(s,c),k0[c])-1),'Тоёда 1961–1964 с помощником: где дилеров больше, чем кормят продажи, сеть убывает. '+lst);
   CK(!hire.length,'помощник не нанимает за границей сверх того, что кормят продажи страны'+(hire.length?': '+hire.slice(0,3).join('; '):''));
   const T0=JSON.parse(t0);for(const k in s.tech)for(let l=(T0[k]||0);l<s.tech[k];l++)if(TECH[k].lv[l].y>s.y)techEarly.push(k+(l+1)+' ('+TECH[k].lv[l].y+')');
   CK(!techEarly.length&&(!s.techBuild||TECH[s.techBuild.k].lv[techLv(s,s.techBuild.k)].y<=s.y),'5.8: помощник за три года не внедрил техники раньше её года'+(techEarly.length?': '+techEarly.join(', '):''));
   const t=(s.awards||[]).filter(a=>a.k==='tech').length-a0,n=(s.showsDone||0)-n0;CK(n>=5&&t<=Math.ceil(n/(SHOW_TECH_GAP+1)),'5.11: Тоёда, 1961–1964, выставки ведёт управляющий: стендов '+n+', наград за технику '+t+' — не чаще, чем раз в четыре выставки');}

  // ================= 5.8. Помощник: цех — по загрузке; техника — не раньше истории =================
  {const s={helper:{},last:{capUsed:30,made:30},cap:100,tech:{},shifts:1};const cE=capEff(s);
   s.last.capUsed=0.5*cE;let a=[];for(let i=0;i<5;i++)a.push(helperCapOk80(s,cE*3,cE));CK(a.every(x=>!x),'завод загружен наполовину — цех не закладывают, каким бы ни был прогноз спроса');
   s.last.capUsed=0.95*cE;a=[];for(let i=0;i<4;i++)a.push(helperCapOk80(s,cE*1.3,cE));CK(!a[0]&&!a[1]&&a[2]&&a[3],'загрузка 95 % и спрос больше мощности: цех — на третий месяц подряд');
   a=[];for(let i=0;i<4;i++)a.push(helperCapOk80(s,cE*0.9,cE));CK(a.every(x=>!x),'завод загружен, но спрос (с учётом строящихся цехов) мощности не превышает — цех не нужен');
   s.last.capUsed=0.95*cE;helperCapOk80(s,cE*1.3,cE);s.last.capUsed=0.6*cE;helperCapOk80(s,cE*1.3,cE);s.last.capUsed=0.95*cE;CK(!helperCapOk80(s,cE*1.3,cE),'месяц простоя сбрасывает счёт: «несколько месяцев подряд»');}
  {START1895=false;BOTS_OFF=false;seed(11);newGame('lamborghini','it','','normal','');const s=G;s.helper={on:1};const cap0=s.cap;let seq=0,badOrd=[],ord=0,units=cap0,twin=0,lowY=0,nY=0;
   run(36,(g,i)=>{const u=capUtil(g),bld=(g.capBuild||[]).reduce((x,b)=>x+b.units,0),now=g.cap+bld;if(now>units){ord++;if(seq<HELP_LOAD_N80)badOrd.push(dstr(g)+': перед закладкой полных месяцев подряд — '+seq);if((g.capBuild||[]).length>1)twin++;}units=now;seq=u>=HELP_LOAD80?seq+1:0;if(i>=24){nY++;if(u<0.5)lowY++;}});
   CK(!badOrd.length,'Ламборгини с октября 1963 года, три года с помощником: цех закладывают только после трёх месяцев загрузки от 85 %'+(badOrd.length?': '+badOrd.join('; '):'')+' (мест '+cap0+' → '+units+', закладок '+ord+')');
   CK(twin===0,'пока цех строится, второй не закладывают');
   CK(units<=cap0*3.25,'за три года мастерская выросла не больше чем втрое с четвертью (0.82: 12 случайных партий — 13–26 мест, в среднем 21): '+cap0+' → '+units+' мест (было: 8 → 16 за первые три месяца при загрузке на треть; по одному прогнозу — 8 → 32 к 1966 году; 0.81 · 81.48: со своим рынком суперкаров спрос растёт, как у Lamborghini в 1964–1966 годах — около 13, 50 и 100 машин)');}
  {const s=load('ford-1944-bot');s.helper={on:1};s.y=1958;s.m=3;s.cash=5e9;s.loan=0;s.techBuild=null;s.hist.profit=new Array(12).fill(5e7);s.tech.auto=2;s.tech.line=2;s.tech.tools=4;s.rd.lvl=12;
   const nx=techNext(s,'auto');CK(nx&&nx.y===1962&&techOpen(s,'auto'),'проба: «Промышленные роботы» (1962) в 1958 году большому бюро доступны досрочно');
   s.pending=[];helperMonth(s);CK(!s.techBuild||(TECH[s.techBuild.k].lv[techLv(s,s.techBuild.k)].y<=s.y),'помощник роботов раньше 1962 года не покупает'+(s.techBuild?' (взял: '+s.techBuild.k+')':''));
   s.techBuild=null;s.y=1962;s.m=3;s.hist.profit=new Array(12).fill(5e7);let got='';for(let i=0;i<8&&!got;i++){s.pending=[];s.techBuild=null;s.cash=5e9;helperMonth(s);if(s.techBuild)got=s.techBuild.k;}
   CK(got!=='', 'а в 1962 году — берёт технику по её году'+(got?' ('+got+')':''));}

  // ================= 5.10. Помощник держит бюро и опытные работы по размеру выручки =================
  {const mk=(y,lvl)=>{const s=load('ford-1944-bot');s.helper={on:1};s.y=y;s.m=3;s.cash=5e9;s.loan=0;s.rd.lvl=lvl;s.hist.profit=new Array(12).fill(8e7);s.techBuild={k:'x',left:99};return s;};
   const climb=s=>{for(let i=0;i<30;i++){s.pending=[];s.cash=5e9;helperMonth(s);}return s.rd.lvl;};
   let s=mk(1950,7);const rev=bizRev(s);const l50=climb(s);CK(l50===14,'Форд, 1950 год, оборот $'+(rev/1e9).toFixed(1)+' млрд: помощник растит бюро с 7-й ступени до 14-й — высшей, какая есть в истории к 1950 году ('+l50+': '+RD_LV[l50]+')');
   const sh=(rdUpkeep(s)-rdExtUpk80(s))*12/bizRev(s);CK(sh>0.012&&sh<0.02,'её содержание (без отделов, проба №2) — '+(sh*100).toFixed(1).replace('.',',')+' % годового оборота (формула 0.51: до 1,5 %)');
   CK(rdActive(s).some(p=>p.kind==='early')&&helperRdYear80(s)<=RD_HELP_SHARE*bizRev(s)*1.001,'свободные слоты — на опытную работу (прототип узла раньше истории): траты бюро за год — '+(helperRdYear80(s)/bizRev(s)*100).toFixed(1).replace('.',',')+' % оборота, не больше меры 6 %');
   s=mk(1957,7);const l57=climb(s);CK(l57===15,'1957 год: открыт «Технический центр» (1956) — ступень '+l57+', содержание '+(rdUpkeep(s)*12/bizRev(s)*100).toFixed(1).replace('.',',')+' % оборота');
   s=mk(1990,7);const l90=climb(s);CK(l90===RD_MAX&&RD_LV[l90],'1990 год: высшая ступень — '+l90+' («'+RD_LV[l90]+'»), несуществующей 18-й помощник не берёт (было: 18-я ступень в 1946 году)');
   s=mk(1950,7);s.hist.profit=new Array(12).fill(-1e6);CK(climb(s)===7&&!rdActive(s).some(p=>p.kind==='early'&&(s.helper.rdP||[]).length),'убыточная фирма бюро не растит и опытных работ не начинает');
   s=mk(1938,7);CK(climb(s)===7,'до 1946 года правило не действует (прежнее поведение)');
   // проба №2, развилка 6: бюро растёт с фирмой — отделы сверх ступени
   s=mk(1957,7);climb(s);const shX=rdUpkeep(s)*12/bizRev(s);CK(rdExt80(s)>=1&&rdSlots(s)>=8+rdExt80(s)&&shX>0.03&&shX<=RD_HELP_SHARE*1.001,'Форд, 1957: ступень на пределе года — помощник открывает отделы бюро: '+rdExt80(s)+' из '+rdExtMax80(s)+', мест '+rdSlots(s)+', содержание '+(shX*100).toFixed(1).replace('.',',')+' % оборота (было — до 2,5 %)');
   {const t=mk(1957,15);t.world.my.r12=4e6;CK(rdExtMax80(t)===0,'мастерской с оборотом $4 млн отделов не положено');}
   {const t=mk(1957,15);const n0=rdSlots(t),c=rdExtCost80(t);CK(rdExtUp80(t)&&rdSlots(t)===n0+1&&rdExtDown80(t)&&rdSlots(t)===n0,'отдел открывается за '+money(c)+' (полгода его содержания) и закрывается — места бюро ±1');}}

  // ================= 5.11. Награда «за технику» — только за настоящую новинку =================
  {START1895=false;BOTS_OFF=false;seed(3);newGame('custom','us','','normal','Т',{y0:1960});const s=G,sh={y:1960,h:Object.keys(SHOW_HOST)[0],id:'t1'};
   const old={...s.models[0]};PART_KEYS.forEach(k=>{const cat=PART_CATS.find(c=>c.k===k),x=cat.arr().filter(p=>!p.moto&&!p.own&&!p.trk&&!p.air&&(p.y||1895)<=1950&&p.id===old[k])[0];if(!x){const y=cat.arr().filter(p=>!p.moto&&!p.own&&!p.trk&&!p.air&&!p.truck&&(p.y||1895)<=1950).sort((a,b)=>b.y-a.y)[0];if(y)old[k]=y.id;}});old.eq=[];
   const pOld=parts(old),allOld=PART_KEYS.every(k=>(pOld[k].y||1895)<=1957);
   if(allOld){const T=showTech80(s,sh,old,3);CK(T.p===0&&!T.N.length,'машина без единой новинки: награды за технику нет даже с павильоном марки (было: шанс 10 % на каждой выставке)');}
   else NOTE('проба «старая машина» не собрана: '+PART_KEYS.map(k=>pOld[k].id+':'+pOld[k].y).join(' '));
   const pick=(k,y0,y1,not)=>PART_CATS.find(c=>c.k===k).arr().filter(p=>!p.moto&&!p.own&&!p.air&&!p.trk&&!p.truck&&!p.heavy&&p.y>=y0&&p.y<=y1&&p.id!==not)[0];
   let kN='e',eNew=null;for(const k of ['e','g','k','w','c']){eNew=pick(k,1958,1960);if(eNew){kN=k;break;}}
   const neu={...old,[kN]:eNew.id};const T1=showTech80(s,sh,neu,1);CK(T1.p>=0.1&&T1.N.some(x=>x.key==='p:'+eNew.id),'новый узел («'+eNew.name+'», '+eNew.y+') — новинка: шанс '+Math.round(T1.p*100)+' %');
   showTechWon80(s,T1);s.showsDone=(s.showsDone||0)+1;const T2=showTech80(s,sh,neu,3);CK(T2.p===0,'за ту же новинку второй раз не награждают');
   let gNew=null,kG='g';for(const k of ['g','k','w','c','e']){if(k===kN)continue;gNew=pick(k,1958,1960);if(gNew){kG=k;break;}}
   if(gNew){const two={...neu,[kG]:gNew.id};s.showsDone=1;const T3=showTech80(s,sh,two,2);CK(T3.p===0&&T3.rest&&T3.N.length===1,'другая новинка («'+gNew.name+'»), но после награды прошла одна выставка — жюри технику марки пока не отмечает');
    s.showsDone=1+SHOW_TECH_GAP+1;const T4=showTech80(s,sh,two,2);CK(T4.p>0,'через '+(SHOW_TECH_GAP+1)+' выставки — снова можно: шанс '+Math.round(T4.p*100)+' %');}
   else NOTE('второй новинки 1958–1960 годов в каталоге нет');
   // первенство марки: свежее — считается, давнее — нет
   s.techAw=null;s.showsDone=0;s.firsts={['part:'+old.e]:{y:1940,name:'старое первенство',hy:1950,who:'—'}};CK(showTech80(s,sh,old,3).p===0||!allOld,'первенство двадцатилетней давности наградой не кормит (было: +25 % к шансу на каждой выставке)');
   s.firsts={['part:'+old.e]:{y:1959,name:'свежее первенство',hy:1965,who:'—'}};const T5=showTech80(s,sh,old,1);CK(T5.p>=0.25&&/чего ещё нет ни у кого/.test(T5.txt),'первенство прошлого года — новинка: шанс '+Math.round(T5.p*100)+' %');
   // счёт наград: сто выставок подряд одной моделью с одной новинкой
   let was=0,now=0;{seed(21);s.techAw=null;s.awards=[];s.showsDone=0;s.firsts={};const md={...neu,name:'Проба'};
     for(let i=0;i<100;i++){const shi={y:1960+Math.floor(i/5),h:sh.h,id:'x'+i};const p=parts(md),y=shi.y,fresh=PART_KEYS.filter(k=>(p[k].y||1895)>=y-1).length;
       const again=was>0;if(Math.random()<clamp(0.1*fresh+0.06,0,0.5)*(again&&i%5<5?0.2:1))was++;   // прежнее правило 0.80: потолок 0,5, повтор за год — впятеро реже, большой стенд +0,06
       const T=showTech80(s,shi,md,2);if(Math.random()<T.p){showTechWon80(s,T);now++;}s.showsDone++;}}
   CK(now<=1,'сто выставок с одной и той же новинкой: наград за технику — '+now+' (по прежнему правилу — '+was+')');}
  // партии автора: как часто награду давали раньше
  {const a=load('ford-1957-06'),ta=(a.awards||[]).filter(x=>x.k==='tech').length;CK(ta/a.showsDone>0.5,'для сравнения — партия автора (Форд до 1957 года, правило до 0.80): '+a.showsDone+' выставки, наград за технику '+ta+' — на '+Math.round(ta/a.showsDone*100)+' % выставок');}

  // ================= 5.6. Мотоцикл у мотоциклетного завода; рынок мотоциклов Японии; цена мопеда =================
  {START1895=false;BOTS_OFF=false;seed(11);newMotoGame('honda','jp','','normal','');const s=G,m0=s.models[0];s.helper={on:1};
   CK(m0.status==='prod'&&isMoto(m0)&&segOf(m0)==='moto'&&m0.price>0&&s.lines.moto===1,'Хонда, август 1949: первая модель «'+m0.name+'» стоит в производстве (цена $'+m0.price+')');
   let none=0,made=0,why=[];run(48,g=>{g.models.filter(m=>m.status==='prod'&&isMoto(m)).forEach(m=>{made+=m.lastMade||0;if((m.lastDem||0)>=2&&!(m.lastMade>0)&&!(m.stock>0)&&!(m.lastSold>0)){none++;if(why.length<4)why.push(dstr(g)+' «'+m.name+'» спрос '+(m.lastDem||0).toFixed(1));}});});
   CK(made>0&&none<=2,'четыре года с помощником: мотоциклов выпущено '+made+'; месяцев «спрос есть, а выпуска, склада и продаж нет» — '+none+(why.length?' ('+why.join('; ')+')':''));
   // рынок Японии — поставки на внутренний рынок по JAMA (всего / до 50 см³)
   const J={1960:[1423309,889229],1965:[1311478,416964],1970:[1190929,598165],1975:[1129293,778117],1980:[2370036,1978426],1981:[3061878,2599197],1982:[3285327,2784578],1985:[2096250,1646115],1990:[1618933,1213512],1995:[1212852,884718],2000:[779877,558459]};
   const offT=[],offM=[];for(const y in J){const sp=motoSplit80('jp',{y:+y,m:0}),tot=sp.moto+sp.moside+sp.scooter+sp.moped;if(Math.abs(tot/J[y][0]-1)>0.012)offT.push(y+': '+Math.round(tot)+' при '+J[y][0]);if(Math.abs(sp.moped/tot-J[y][1]/J[y][0])>0.012)offM.push(y+': '+pct(sp.moped/tot,0)+' при '+pct(J[y][1]/J[y][0],0));}
   CK(!offT.length,'рынок мотоциклов Японии 1960–2000 — поставки на внутренний рынок по JAMA, в пределах 1,2 %'+(offT.length?': '+offT.join('; '):''));
   CK(!offM.length,'доля класса до 50 см³ («Мопед») — по JAMA'+(offM.length?': '+offM.join('; '):'')+' (1975 — '+pct(motoSplit80('jp',{y:1975,m:0}).moped/1129293,0)+', было 27 %)');
   {const sp=motoSplit80('jp',{y:1958,m:0}),tot=sp.moto+sp.moside+sp.scooter+sp.moped;CK(Math.abs(tot/501332-1)<0.02,'1958 год: рынок '+Math.round(tot)+' при выпуске 501 332 (вывоза ещё почти нет)');}
   // выпуск JAMA = внутренний рынок + вывоз: 1970 — 2 947 672 = 1 190 929 + 1 737 602 (+ запасы); 1981 — 7 412 582 = 3 061 878 + 4 362 124
   CK(Math.abs((1190929+1737602)/2947672-1)<0.02&&Math.abs((3061878+4362124)/7412582-1)<0.02,'выпуск Японии = поставки дома + вывоз (1970, 1981) — рынок игры меряется поставками дома, не выпуском');
   // цена класса «Мопед» в Японии против Super Cub
   const A=[[1958,55000,360],[1966,57000,360],[1971,68000,360],[1974,90000,292]],offP=[];let txt=[];
   A.forEach(([y,yen,rate])=>{const p=prefP('moped','jp',{y,m:0}),h=yen/rate;txt.push(y+' — $'+Math.round(p)+' при $'+Math.round(h));if(Math.abs(p/h-1)>0.04)offP.push(y);});
   CK(!offP.length,'цена класса «Мопед» в Японии против Honda Super Cub (иены по курсу года): '+txt.join('; '));
   const sc58=prefP('scooter','jp',{y:1958,m:0});CK(Math.abs(sc58/(166000/360)-1)<0.1,'цена класса «Мотороллер» в Японии, 1958: $'+Math.round(sc58)+' при $'+Math.round(166000/360)+' у Rabbit Superflow (166 000 иен) — в пределах 10 %, не правилась');
   // VéloSoleX во Франции — самая простая машина класса: покупатель даёт ей меньше цены класса
   const sx=[];[[1960,348,4.9],[1969,420,5.19],[1974,584,4.81]].forEach(([y,fr,rate])=>{s.y=y;s.m=0;try{REF_E_CACHE.clear();}catch(_){}const d={...RIVAL_CAR.moped[0][2],t:'t0',id:-5,status:'prod',launched:mi(s)-24,made:1e5,vol:5000,stock:0,price:0},cl=prefP('moped','fr',s),rp=refPrice(d,s,'fr');sx.push({y,h:fr/rate,cl,rp});});
   CK(sx.every(x=>x.rp<x.cl&&x.cl>x.h),'VéloSoleX во Франции стоит меньше цены класса: '+sx.map(x=>x.y+' — класс $'+Math.round(x.cl)+', по достоинству $'+Math.round(x.rp)+', в истории $'+Math.round(x.h)).join('; '));
   // себестоимость эталона — для сведения (в ведомость): Super Cub в игре дороже своей цены
   {s.y=1958;s.m=0;const d={...RIVAL_CAR.moped[2][2],t:'t0',id:-6,status:'prod',launched:mi(s)-24,made:2e5,vol:8000,stock:0,price:150};NOTE('для сведения: Super Cub в игре, 1958 год, 8 тысяч в месяц — себестоимость $'+Math.round(unitCost(d,s))+' при цене класса $'+Math.round(prefP('moped','jp',s))+' (заводу после скидки дилеру — $'+Math.round(prefP('moped','jp',s)*(1-dMargin(s)))+')');}}

  // ================= 5.12. Патенты: доход по образцу настоящих лицензий =================
  {START1895=true;BOTS_OFF=false;seed(9);newGame('ford','us','','normal','');const s=G;s.y=1955;s.m=0;try{REF_E_CACHE.clear();}catch(_){}
   const ref=rivalCar('people',1955,'us')[2],P=parts({...ref,t:'t1'}),price=prefP('people','us',s);
   const per=['e','g','c','w','k'].reduce((a,k)=>a+price*PAT_CAR_ROY*patNodeW80(k),0),was=['e','g','c','w','k'].reduce((a,k)=>a+patBase(P[k],s)*PAT_ROY,0);
   CK(per/price>=0.03&&per/price<=0.05&&per>=25&&per<=150,'ставка по образцу: отчисления за все пять узлов народной машины 1955 года — $'+Math.round(per)+' с машины, '+(per/price*100).toFixed(1).replace('.',',')+' % цены (образец: 3–5 % цены или $25–150 с машины; было 6 % цены узла — $'+Math.round(was)+', '+(was/price*100).toFixed(1).replace('.',',')+' %)');
   {const s38={...s,y:1938,m:0};try{REF_E_CACHE.clear();}catch(_){}const r38=rivalCar('people',1938,'us')[2],P38=parts({...r38,t:'t1'}),pr38=prefP('people','us',s38),w38=['e','g','c','w','k'].reduce((a,k)=>a+patBase(P38[k],s38)*PAT_ROY,0);
    CK(w38/pr38>0.08,'для сравнения: по прежней ставке за пять узлов народной машины 1938 года выходило '+(w38/pr38*100).toFixed(1).replace('.',',')+' % цены — вдвое выше образца');try{REF_E_CACHE.clear();}catch(_){}}
   // ошибка счёта: фургоны 1897 года
   {const s97={...s,y:1897,m:0,pat:{me:{},fn:[],suits:[]}};let cars=0;Object.keys(SEG).forEach(g=>{try{cars+=segAnnual('us',g,s97)||0;}catch(_){}});let mx=0,nm='';for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(z=>{if(patHolder(s97,z)){const u=patUse(s97,z);if(u>mx){mx=u;nm=z.name;}}});
    CK(mx<=cars*1.001,'1897 год, США: продано '+Math.round(cars)+' машин — узел под патентом стоит не больше чем на '+Math.round(mx)+' из них (было: 47 тысяч «фургонов» — пул покупателей перевозок вместе с теми, кто возит на лошадях)');}
   // охват: своя страна и страны со своим отделением
   const live=[];for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(x=>{if(patHolder(s,x)&&patIncome(s,x)>0)live.push(x);});
   const x=live.sort((a,b)=>patUse(s,b)-patUse(s,a))[0];CK(!!x,'есть узел под патентом, который ставит отрасль ('+(x?x.name:'—')+')');
   s.imp={};const u0=patUse(s,x);let usAll=0,worldAll=0;Object.keys(SEG).forEach(g=>{Object.keys(COUNTRIES).forEach(c=>{try{const n=segAnnual(c,g,s)||0;worldAll+=n;if(c==='us')usAll+=n;}catch(_){}});});
   const sW={...s,imp:Object.fromEntries(Object.keys(COUNTRIES).filter(c=>c!=='us').map(c=>[c,2]))},uW=patUse(sW,x);
   CK(u0>0&&u0<=usAll&&uW>u0*1.05,'патент — право страны: отчисления идут с машин своей страны ('+fmtN(Math.round(u0))+' в год из '+fmtN(Math.round(usAll))+' проданных в США), а не всего мира ('+fmtN(Math.round(uW))+')');
   s.imp={de:2,fr:1};const u1=patUse(s,x);s.imp={};CK(u1>u0&&patLands80({...s,imp:{de:2,fr:1}}).join()===['us','de'].sort((a,b)=>Object.keys(COUNTRIES).indexOf(a)-Object.keys(COUNTRIES).indexOf(b)).join(),'со своим отделением в Германии платит и её отрасль; импортёр во Франции патента не защищает');
   // срок: договор — десять лет с появления узла; патент — дольше
   const s2={...s,pat:{me:{},fn:[],suits:[]}};s2.y=x.y+11;s2.m=0;CK(!!patHolder(s2,x)&&patIncome(s2,x)===0,'узел '+x.y+' года: на 12-й год патент ещё действует, а отчислений уже нет — договор на '+PAT_LIC_Y+' лет');
   s2.y=x.y+5;const left=(patLicEnd80(s2,x)-mi(s2))/12;CK(Math.abs(left-5)<0.01&&patPrice(s2,x)===Math.max(ownPatCost(s2),Math.round(patIncome(s2,x)*12*left*0.75/1000)*1000),'цена патента у изобретателя — три четверти отчислений за оставшиеся годы договора');
   // весь доход отрасли — сколько это против выручки
   let pool=0;live.forEach(z=>{pool+=patIncome(s,z)*12;});let ind=0;Object.keys(SEG).forEach(g=>{try{ind+=(segAnnual('us',g,s)||0)*prefP(g,'us',s);}catch(_){}});
   CK(pool/ind<0.0064+1e-9,'все патенты отрасли разом, США, 1955 год: $'+(pool/1e6).toFixed(0)+' млн в год — '+(pool/ind*100).toFixed(2).replace('.',',')+' % выручки отрасли страны; предел — 0,64 % (3,2 % цены × пятая часть отрасли); было $146 млн со всего мира');
   // купленный патент: покупка, доход, конец договора
   const sale=live.filter(z=>{const H=patHolder(s,z);return H&&H.anon&&patForSale(z)&&(patLicEnd80(s,z)-mi(s))>=24;})[0];
   if(sale){s.cash=1e10;const pr=patPrice(s,sale);CK(patBuy(s,sale.id)&&s.pat.me[sale.id]&&/договор — 10 лет/.test(s.log[s.log.length-1].text),'патент куплен за '+money(pr)+'; в журнале — срок договора');
     const r={};patMonth(s,r);CK(r.licIn>0&&Math.abs(r.licIn-Math.round(patIncome(s,sale)))<=1,'отчисления идут: '+money(r.licIn)+' в месяц');
     s.y=sale.y+PAT_LIC_Y;s.m=1;const r2={};patMonth(s,r2);CK(!(r2.licIn>0),'через десять лет после появления узла отчисления кончаются');}
   else NOTE('в 1955 году нет патента на продажу с двумя годами договора впереди');}
  {CK(capCostK80(1960)===1&&Math.abs(capCostK80(1982)-1.47)<1e-9&&capCostK80(1999)===1.6,'5.3: цена завода до 1966 года — прежняя, к 1982 году ×1,47, потолок ×1,6');}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
