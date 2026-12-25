// Игра до 2000 года (0.70): рынки и экономика 1961–2000, техника и нормы, соперники и новые страны, гонки, мотоциклы, авиация, события.
// node game/test/v70.js
require('./harness.js')(`{
  const fs=require('fs');console.warn=function(){};let bad=0,ok=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('FAIL',n);}};
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const run=(n)=>{let e='';try{for(let i=0;i<n&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);try{resolve(K[K.length-1]);}catch(_){ }if(G.pending[0]===P)G.pending.shift();}step();}}catch(x){e=x.stack.split('\\n').slice(0,3).join(' | ');}return e;};
  /* ---------- 1. конец партии и таблицы ---------- */
  CK(END_Y===2000&&/^0\.(7[0-9]|8[0-9])/.test(GAME_VER),'партия идёт до 2000 года, версия 0.70 и новее');
  const OLD=['us','uk','fr','de','it','jp'];let full=true;for(const c of OLD)for(let y=1961;y<=2000;y++)if(!(MKT[c][y]>0))full=false;CK(full,'легковой рынок шести больших стран — по годам до 2000-го');
  CK(mktAt(MKT.us,1973.5)>1.1e7&&mktAt(MKT.us,1975.2)<mktAt(MKT.us,1973.2)*0.8&&mktAt(MKT.us,1982)<mktAt(MKT.us,1978),'США: провалы 1974–1975 и 1980–1982 годов в таблице');
  CK(Math.abs(tabAt(CPI,2000.5)-17.22)<0.01&&tabAt(CPI,1960.5)<3&&tabAt(INC.us,2000.5)>50000&&tabAt(WAGE.us,2000.5)>2500,'индекс цен, доход и зарплата США идут до 2000 года');
  for(const c of Object.keys(COUNTRIES))CK(isFinite(tabAt(INC[c],1999.5))&&tabAt(INC[c],1999.5)>0&&isFinite(tabAt(WAGE[c],1999.5))&&tabAt(HH[c],1999)>0&&CALIB.k[c]&&CALIB.k[c].people[1999.5]!==undefined&&CALIB.fleet[c][2000]>0,c+': доходы, зарплата, семьи и калибровка — до 2000 года');
  CK(econ(1974,0,'us').label==='Нефтяное эмбарго: очереди у заправок'&&econ(1998,9,'ru').label==='Дефолт 1998 года'&&econ(1968,4,'fr').f<0.5&&econ(1998,3,'kr').f<=0.5&&econ(1955,3,'us').label==='Автомобильный бум','подписи эпох: нефтяное эмбарго, дефолт, май 1968-го, азиатский кризис; 1955 год — как был');
  CK(oilShock(1972)===0&&oilShock(1974)>0.7&&oilShock(1980)===1&&charW('people','us',{y:1974,m:0}).econ>charW('people','us',{y:1972,m:0}).econ+0.1&&charW('people','us',{y:1955,m:0})===CHAR_W.people,'нефтяной шок: покупатель считает литры; до 1961 года веса прежние');
  /* ---------- 2. торговля ---------- */
  CK(tradeRule('us','jp',1985).quota>0&&tradeRule('us','jp',1995).quota===undefined&&tradeRule('us','de',1975).dTruck===0.25&&tradeRule('us','de',1975).duty===0.03,'США: квота на японские машины 1981–1994 годов, «куриный налог» на грузовики, пошлина 3 %');
  CK(tradeRule('fr','de',1970).duty===0&&tradeRule('fr','de',1962).duty>0&&tradeRule('de','uk',1978).duty===0&&tradeRule('de','jp',1975).duty===0.11&&tradeRule('it','jp',1980).quota>0,'Общий рынок: пошлин внутри нет с 1968 года, Британия — с 1977-го; внешний тариф и итальянская квота на японцев');
  CK(tradeRule('kr','us',1980).ban===1&&!tradeRule('kr','us',1990).ban&&tradeRule('ru','de',1993).duty===0.25&&tradeRule('cn','jp',1990).duty>1&&tradeRule('in','uk',1970).ban===1&&tradeRule('us','de',1955).duty===0.1,'Корея закрыта до 1987 года, Россия открыта с 1992-го, Китай — пошлина выше 100 %, Индия закрыта; США 1955 года — 10 % (0.80, блок 7: тариф 1930–1960 по источнику)');
  /* ---------- 3. каталог и эталоны ---------- */
  for(const k in RIVAL_CAR)for(const [y,nm,p] of RIVAL_CAR[k]){for(const [key,A] of [['e',ENGINES],['g',GEARBOX],['c',CHASSIS],['k',BRAKES],['b',BODIES],['w',TYRES]]){const x=byId(A,p[key]);if(!x){CK(false,k+' '+y+' '+nm+': нет детали '+key+'='+p[key]);continue;}if(y>=1961)CK(x.y<=y,k+' '+y+' '+nm+': деталь '+x.id+' ('+x.y+') моложе эталона');}
    if(y>=1961&&!/^m(oto|oside)$/.test(k)){const e=byId(ENGINES,p.e),c=byId(CHASSIS,p.c);CK(k==='mtank'||e.hp<=c.max,k+' '+y+' '+nm+': мотор '+e.hp+' л.с. на шасси до '+c.max);}}
  {const ids=new Set();let dup='';for(const A of [ENGINES,GEARBOX,CHASSIS,BRAKES,BODIES,TYRES,EQUIP])for(const x of A){if(ids.has(x.id))dup+=x.id+' ';ids.add(x.id);}CK(!dup,'номера деталей не повторяются '+dup);}
  CK(ENGINES.filter(e=>e.y>=1960&&!e.moto).length>=38&&byId(ENGINES,'e49').hybrid&&byId(BRAKES,'k10').abs&&byId(BRAKES,'k11').esp&&byId(BODIES,'b76').seats===7&&byId(BODIES,'b72').hatch,'техника 1960–2000: гибрид, ABS, ESP, минивэн, хэтчбек');
  {G={y:1975,m:5,country:'us',pioneer:'none',models:[],dealers:{},rep:50};const v=y=>carStats(aiCarMd(y),3,y).vmax*3.6,p=y=>carStats(aiCarMd(y),2,y).vmax*3.6;
    CK(v(1962)<v(1960)&&v(1962)<280&&v(1975)>290&&v(1975)<345&&v(1999)<365&&p(1988)<380&&carStats(aiCarMd(1955),3,1955).vmax*3.6>300,'гоночные машины: формула 1,5 литра медленнее прежней, дальше — не быстрее 365 км/ч ('+[1962,1975,1988,1999].map(y=>Math.round(v(y))).join(', ')+')');
    for(const k of Object.keys(ART2000)){const svg=carSVG({e:'e60',g:'g10',c:'c16',k:'k8',b:k,w:'w14',t:'t0',paint:'#a8322c',name:k},{});CK(/<svg/.test(svg)&&!/undefined|NaN/.test(svg),'рисунок кузова '+k);}}
  /* ---------- 4. нормы ---------- */
  {seed(5);START1895=true;newGame('ford','us','','normal','Т');const s=G;s.cash=1e8;s.pending=[];s.models[0].status='prod';const md=s.models.find(m=>m.status==='prod'&&!isTruck(m)&&!isMoto(m));md.eq=(md.eq||[]).filter(x=>x!=='sb'&&x!=='cat'&&x!=='ab');
    s.y=1967;s.m=0;CK(!normBlock(md,'us',s),'1967: в США ремни ещё не обязательны');s.y=1968;CK(normBlock(md,'us',s)&&/Не по нормам/.test(normLine(md,s)),'1968: без ремней в США не продать, строка в карточке');
    const c0=s.cash;CK(normFitOne(s,md)&&!normBlock(md,'us',s)&&s.cash<c0&&eqHas(md,'sb'),'«Поставить»: ремни стоят, модель снова продаётся');
    s.y=1974;s.m=0;s.norm={};s.helper={on:0};normsMonth(s,{});CK(s.pending.some(p=>/нейтрализатор/.test(p.title)),'за год до нормы — событие о нейтрализаторе');
    s.pending=[];s.y=1975;normsMonth(s,{});CK(s.pending.some(p=>/нейтрализатор/.test(p.title))&&normBlock(md,'us',s),'1975: норма в силе');normEvent(s,'norm:fit:cat');CK(!normBlock(md,'us',s),'«поставить на все модели»');
    s.norm={};s.pending=[];md.eq=md.eq.filter(x=>x!=='cat');s.helper={on:1};s.y=1975;normsMonth(s,{});CK(eqHas(md,'cat')&&!s.pending.length,'помощник ставит нужное сам, без события');
    CK(!normBlock({...md,e:'e36',eq:['sb']},'us',s)&&!normBlock({...md,e:'e39',eq:['sb']},'us',s),'мотор CVCC и дизель проходят норму 1975 года без нейтрализатора');
    s.y=1986;s.m=0;s.pending=[];s.cafe={y:1985,n:100000,gal:100000/20};const c1=s.cash;normsMonth(s,{});CK(s.cash===c1&&s.pending.some(p=>/Недобор/.test(p.title)),'CAFE (83.42): 20 миль при норме 27,5 — предупреждение на три года');for(const y of [1987,1988,1989]){s.y=y;s.pending=[];s.cafe={y:y-1,n:10,gal:10/27};normsMonth(s,{});}CK(Math.abs((c1-s.cash)-5*75*100000)<5e5&&s.pending.some(p=>/Штраф/.test(p.title)),'не закрыт за три года — штраф $5 × 75 × 100 000');
    CK(cafeStd(1977)===0&&cafeStd(1978)===18&&cafeStd(1985)===27.5&&cafeStd(1987)===26&&cafeStd(1989)===26.5&&cafeStd(1999)===27.5,'нормы CAFE по годам');
    s.y=1995;const A=adviceList({...s,pending:[]});md.eq=md.eq.filter(x=>x!=='ab'&&x!=='cat');CK(adviceList(s).some(a=>/не проходит нормы/.test(a.text)),'в «Делах» — предупреждение о модели не по нормам');}
  /* ---------- 5. соперники, новые страны, герои ---------- */
  CK(Object.keys(COUNTRIES).length===12&&['kr','cn','in'].every(c=>COUNTRIES[c].new2000&&COMPS[c].length>=5&&MCOMPS[c].length>=3&&WORLD_XY[c]&&BOND[c]&&AMATEUR[c]&&PREF_LAND[c]),'три новые страны: марки, мотоциклы, карта, облигации, свои фамилии');
  {const s={y:1999,m:5,country:'none',pioneer:'none',models:[],dealers:{},pw:{},rep:50};G=s;const top=c=>COMPS[c].filter(cp=>!cp.imp).map(cp=>[compName(cp,s),compVol(cp,s)]).sort((a,b)=>b[1]-a[1])[0][0];
    CK(top('us')==='Ford'&&top('de')==='Volkswagen'&&top('jp')==='Toyota'&&top('kr')==='Hyundai'&&top('in')==='Maruti'&&top('ru')==='ВАЗ'&&top('it')==='FIAT'&&top('fr')==='Renault','первые марки 1999 года: Ford, Volkswagen, Toyota, Hyundai, Maruti, ВАЗ, FIAT, Renault');
    s.y=1985;const us=COMPS.us.filter(cp=>compVol(cp,s)>0).map(cp=>compName(cp,s));CK(us.includes('Toyota (США)')&&us.includes('Honda (США)')&&us.includes('AMC')&&!us.includes('Studebaker'),'США 1985 года: Toyota и Honda на рынке, AMC ещё жив, Studebaker — нет');
    CK(BRAND_GROUP['Lancia']===1969&&BRAND_GROUP['Škoda']===1991&&BRAND_GROUP['Toyota (США)']===0,'слияния по истории: Lancia — 1969, Škoda — 1991');}
  START1895=false;for(const [k,y,c] of [['tata',1954,'in'],['rao',1956,'cn'],['lamborghini',1963,'it'],['chung',1968,'kr']]){seed(181);BOTS_OFF=false;let e='';try{newGame(k,c,'','normal','');}catch(x){e=x.message;}const s=G;CK(!e&&s.y===y&&s.country===c&&s.models[0].legend,k+': начало в '+y+' году со своей первой машиной '+e);if(!e){s.helper={on:1};e=run(6);CK(!e&&!/undefined|NaN/.test(JSON.stringify(s.log.slice(-80))),k+': полгода без ошибок '+e);}}
  START1895=true;for(const [c,y0] of [['kr',1985],['cn',1990],['in',1990]]){seed(60+y0);BOTS_OFF=false;let e='';try{newGame('custom',c,'','normal','Первая',{y0});}catch(x){e=x.message;}const s=G;if(!e){s.helper={on:1};s.cash=Math.max(s.cash,3e5*cpi(s));e=run(8);}CK(!e&&isFinite(s.cash),COUNTRIES[c].name+', '+y0+': своя партия идёт '+e);}
  {let n=0,badL='';for(const L of Object.values(LEGENDS2000).flat()){n++;for(const [key,A] of [['e',ENGINES],['g',GEARBOX],['c',CHASSIS],['k',BRAKES],['b',BODIES],['w',TYRES]])if(!byId(A,L.d[key]))badL+=L.id+':'+key+' ';const e=byId(ENGINES,L.d.e),c=byId(CHASSIS,L.d.c);if(e&&c&&e.hp>c.max)badL+=L.id+':мощность ';}CK(n>=45&&!badL,'легенды 1960–2000: '+n+', детали на месте '+badL);}
  /* ---------- 6. СССР ---------- */
  {seed(7);START1895=true;newGame('custom','ru','','normal','Т');const s=G;s.soviet={ev:{},res:{}};s.y=1991;s.m=11;s.pending=[];s.cash=1e7;let e='';try{suCheck(s);s.y=1992;s.m=0;s.pending=[];suCheck(s);}catch(x){e=x.message;}CK(!e&&!s.soviet&&s.exSoviet&&s.exSoviet.y===1992,'январь 1992 года: плана больше нет, завод — акционерное общество '+e);CK(suWho(1975)==='Министерство автомобильной промышленности'&&suWho(1960)==='Совнархоз','главк по годам');}
  /* ---------- 7. гонки, выставки, события ---------- */
  {let mx=0,mm=0;for(let y=1961;y<=1999;y++){const L=RACES.filter(r=>r.y===y&&!r.reg81);mx=Math.max(mx,L.length);   /* 0.81 · трассы: региональные гонки КНР (Макао, Гонконг — Пекин) — только при присутствии в Китае, в предел сезона не входят */for(let m=0;m<12;m++)mm=Math.max(mm,L.filter(r=>r.m===m).length);CK(L.length>=10&&['monaco','indy','lemans','itgp'].every(id=>L.some(r=>r.id===id)),y+': в календаре не меньше десяти гонок, Монако, Инди, Ле-Ман и Монца на месте');}
    CK(mx<=12&&mm<=3,'не больше двенадцати гонок в год и трёх в месяц (до '+mx+' и '+mm+')');
    CK(WC_IDS[1985].includes('monaco')&&WC_IDS[1999].includes('jpgp')&&CHAMPS.wrc.years(1980)&&!CHAMPS.wrc.years(1970)&&champValue('wc',{y:1995},1,false)===10&&champValue('wc',{y:1970},1,false)===9&&champValue('wc',{y:1955},1,false)===8,'чемпионаты: «Формула-1» по годам, ралли с 1973 года, очки за победу 8 → 9 → 10');
    CK(formulaAt(1970).id==='f66'&&formulaAt(1990).id==='f89'&&formulaAt(1955).id==='f54','формулы по годам');
    CK(RACE_TEAMS.some(t=>t.n==='Williams'&&t.from===1977)&&DRIVERS.some(d=>d.id==='senna'&&d.from===1984&&d.to===1994)&&DRIVERS.filter(d=>d.from<=1975&&d.to>=1975).length>=12,'команды и гонщики 1961–1999');
    CK(SHOWS.filter(x=>x.y===1975).length>=5&&SHOWS.some(x=>x.h==='frankfurt'&&x.y===1999)&&!SHOWS.some(x=>x.h==='frankfurt'&&x.y===1998),'выставки: Франкфурт — по нечётным годам');
    const W2=WORLD.filter(w=>w.y>=1961&&!/^br80-/.test(w.id));/* 0.80: события-отделения героев (11q3-branch80.js) — свои, им проверка в blk5 */CK(W2.length===13&&W2.every(W=>W.ch.length===2&&W.ch.every(c=>typeof W.res[c[1]]==='function')&&W.text.length>200&&W.mean),'тринадцать событий мира 1961–1999 годов: у каждого два решения и итог');
    seed(3);newGame('ford','us','','normal','Т');const s=G;s.cash=1e8;s.last={rev:5e6};let e='';try{for(const W of W2)for(const c of W.ch){const t=W.res[c[1]](s);if(typeof t!=='string'||/undefined|NaN/.test(t))e+=W.id+':'+c[1]+' ';}}catch(x){e+=x.message;}CK(!e,'решения событий отрабатывают без ошибок '+e);}
  /* ---------- 8. завод, КБ, мотоциклы, авиация ---------- */
  CK(TECH.auto.lv.length===4&&TECH.lean&&TECH.cad&&TECH_ORDER.includes('lean')&&RD_MAX===17&&RD_Y[17]===1982,'завод: роботы, бережливое производство, ЭВМ; КБ — 17 ступеней');
  {const s={y:1985,m:5,country:'none',pioneer:'none',models:[],dealers:{},pw:{},rep:50};G=s;for(const c of ['us','uk','jp','it','ru','de']){for(const y of [1965,1985,1999]){const sum=MCOMPS[c].filter(cp=>!cp.until||cp.until>y).reduce((a,cp)=>a+(tabAt(cp.v,y+0.5)||0),0),mk=mktAt(MKT_MOTO[c],y);CK(sum>mk*0.8&&sum<mk*1.05,c+' '+y+': мотоциклетные марки дают 92 % рынка ('+Math.round(sum/mk*100)+' %)');}}
    CK(RIVAL_CAR.moto[RIVAL_CAR.moto.length-1][1]==='Yamaha YZF-R1'&&byId(ENGINES,'me19').hp===67,'мотоциклы: эталоны до 1998 года');
    const st=airStats({...AIR_RIVAL.pax.find(x=>x[1]==='Boeing 747')[2],role:'pax'},1972);CK(st.pax>400&&st.v>850&&st.v<1100&&isFinite(st.range),'авиация: эталон «Боинг 747» считается ('+Math.round(st.v)+' км/ч, '+st.pax+' мест)');
    CK(AIR_REC.speed[AIR_REC.speed.length-1][1]>3500&&ACOMPS.fr.some(cp=>cp.n==='Airbus')&&tabAt(AIR_MKT.us.line,1960.5)===tabAt(AIR_MKT.us.line,1960.9),'рекорды до SR-71, Airbus в списке заводов, рынок 1960 года прежний');}
  /* ---------- 0.71: сверка и баланс ---------- */
  {const run=n=>{for(let i=0;i<n&&!G.over;i++){let g=0;while(G.pending.length&&g++<30){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);const k=K.find(x=>x==='rescueYes')||K[K.length-1]||'ok';try{resolve(k);}catch(_){}if(G.pending[0]===P)G.pending.shift();}step();}};
    // сверка: ряды и даты
    CK(Math.abs(tabAt(LOAN_RATE,1968)-0.0631)<1e-6&&Math.abs(tabAt(LOAN_RATE,1977)-0.0683)<1e-6&&Math.abs(tabAt(LOAN_RATE,1981)-0.1887)<1e-6,'прайм-рейт: полный годовой ряд ФРС (1968 — 6,31%, 1977 — 6,83%, 1981 — 18,87%)');
    CK(MKT.kr[1988]===324000&&MKT.kr[1989]===514000&&MKT.kr[1998]===568000,'Корея: продажи 1988, 1989 и 1998 годов — по таблице KAMA');
    CK(MKT.se[1976]>310000&&MKT.se[1978]<205000&&MKT.se[1993]<130000&&MKT.se[1988]>335000,'Швеция: ряд по годам (пик 1976-го, провал 1978-го и 1993-го)');
    CK(!SHOWS.some(x=>x.h==='frankfurt'&&x.y===1971)&&SHOWS.some(x=>x.h==='frankfurt'&&x.y===1973)&&/амфитеатр/i.test((SHOWS.find(x=>x.h==='chicago'&&x.y===1968)||{}).venue||''),'выставки: Франкфурта 1971 года не было; Чикаго 1967–1970 — в Амфитеатре');
    CK(AIR_REC.alt.some(r=>r[1]===31513)&&/182/.test(RACES.find(r=>r.key==='dakar-1979').hist),'рекорд высоты F-104C (31 513 м) и 182 участника первого «Дакара»');
    {const r1=tradeRule2000('us','de',1963.99,{duty:0.085}),r2=tradeRule2000('us','de',1964.1,{duty:0.085});CK(r1.dTruck<0.2&&r2.dTruck===0.25,'«куриный налог» — с января 1964 года');}
    // нормы: партия, начатая после закона
    START1895=false;seed(7);BOTS_OFF=false;newGame('custom','us','','normal','Т',{y0:1973});{const s=G,md=s.models[0];CK(isTruck(md)||(eqHas(md,'sb')&&!normBlock(md,'us',s)),'свой герой 1973 года в США: первая машина уже с ремнями и продаётся');
      s.helper={on:1};run(14);CK(!s.over,'мастерская 1973 года в США с помощником живёт (раньше — банкротство за 10 месяцев)');
      const L=s.last||{},rv6=((s.hist&&s.hist.sales)||[]).slice(-6).reduce((a,b)=>a+(b||0),0)/6*s.models[0].price*0.8;/* 0.76: месяц может уйти на заказ — выручку берём и за полгода */CK(s.ad<=Math.max((L.rev||0)*0.15,rv6*0.15,40*cpi(s)),/* 0.80 (5.4): реклама по доле рынка — до 15 % выручки */'реклама помощника — по выручке, а не по размеру рынка страны ('+Math.round(s.ad)+' в месяц при выручке '+Math.round(L.rev||0)+'; прежняя планка — '+Math.round(adRef(s)*0.15)+')');
      run(14);const lack=s.models.filter(m=>(m.status==='prod'||m.status==='dev')&&normLack(m,'us',s).length);CK(s.y>=1975&&!lack.length,'1975 год: нейтрализатор помощник поставил сам');}
    // конструкция стареет
    seed(8);newGame('custom','us','','normal','Т',{y0:1973});{const s=G,md=s.models[0];const u0=techOld(md,s);s.y=1999;s.m=0;const u1=techOld(md,s),Gp=techGap(md,s);
      CK(u0===0&&u1>0.6&&u1<=1.6&&Gp.gap>18,'машина 1973 года в 1999-м: конструкция устарела (штраф '+u1.toFixed(2)+', отставание '+Math.round(Gp.gap)+' лет); в год выпуска штрафа нет');
      CK(hiddenTerms(md,s).L.some(t=>t.id==='old'&&/устарела/.test(t.txt)),'строка «Конструкция устарела» есть среди скрытых штрафов');
      s.y=1955;CK(techOld(md,s)===0,'до 1961 года правила нет');}
    // суперкары и старт Ламборгини
    seed(9);newGame('lamborghini','it','','normal','');{const s=G,md=s.models[0];CK(s.imp.us===1&&s.dealers.us>=3&&s.dealers.it<=12&&md.price===13900,'Ламборгини: импортёры с первого дня, дома — дюжина дилеров, цена 350 GT — 13 900');
      run(2);const d=demandAt(md,s,md.price),d2=demandAt(md,s,4000*3.2);CK(d>1.5&&d<40,'350 GT находит покупателя: спрос '+d.toFixed(1)+' машины в месяц на пять стран (было 0,15; 0.81 · 81.48 — класс «Суперкар»: по истории 13 машин в 1964 году, около 50 в 1965-м)');
      const RX=mkCountry('us',s,[md]),zx=RX.segs.exo;CK(segOf(md)==='exo'&&zx&&zx.you>0&&zx.you<0.2*zx.size,'0.81 · 81.48: 350 GT — в классе «Суперкар», в США — доля среди старых имён (Ferrari, Maserati, Aston Martin) меньше пятой части: '+(zx?(zx.you/zx.size*100).toFixed(1):'—')+' %');
      const cheap={...md,price:4200};CK(exoticW(cheap,'us',s,4200)===0,'машине по цене класса эта правка ничего не добавляет');
      s.y=1955;CK(exoticW(md,'us',s,13900)===0,'до 1961 года суперкаров в спросе нет');}
    // главы марок и пробеги
    CK((h73=>!h73||!/Уолтер Крайслер/.test(h73.n))(rivalHead('Maxwell / Chrysler',1973))&&rivalHead('Maxwell / Chrysler',1935)&&trialRoute('us',1973)[1]!==trialRoute('us',1925)[1],'в 1973 году вызов бросает не Уолтер Крайслер (0.81: глава года — '+((rivalHead('Maxwell / Chrysler',1973)||{}).n||'никто')+') и не по дороге Линкольна');
    /* ---------- 0.72: антимонопольное право США, малый завод, имя соперников ---------- */
    START1895=false;seed(11);BOTS_OFF=false;newGame('custom','us','','normal','Т',{y0:1973});{const s=G,md=s.models[0];
      CK(s.lateStart===1&&capEff(s)>=1900&&capEff(s)<=2100&&s.cash>1e7&&md.lic===1&&!isTruck(md)&&s.tech.line>=1,'свой герой 1973 года: малый завод на две тысячи машин в месяц, касса '+Math.round(s.cash/1e6)+' млн, лицензионная модель, техника своего времени');
      const d=demandAt(md,s,md.price),capC=capEff(s)/complexity(md);CK(d>capC*0.15&&d<capC*2.5&&md.price>unitCost(md,s),'цена первой машины — выше себестоимости; спрос ('+Math.round(d)+' при выпуске '+Math.round(capC)+') — сколько берёт сеть новой марки (0.76: дилеров и верных покупателей у неё ещё нет)');
      CK(s.dealers.us>=10&&s.dealers.us<=Math.round(capEff(s)/15)+1,'дилеров — под выпуск завода ('+s.dealers.us+')');
      s.helper={on:1};run(30);{const sd=(s.last.sold||0)+(s.last.ordN||0);CK(!s.over&&sd>100,'за два с половиной года завод жив и продаёт — 0.80: с дилерами по продажам (5.5) и цехами по загрузке (5.8) рост медленнее, планка 100 ('+sd+' в месяц, с поставками по заказам выставки)');}
      // антимонопольное право: расследование от 50%, иск от 60% два года подряд, суд пять лет
      s.pending=[];s.anti=null;s.hist.share=Array(12).fill(52);antiMonth(s,s.last);CK(s.anti.st==='watch'&&s.pending.some(e=>/Министерство юстиции/.test(e.title)),'доля 52% за год — расследование министерства юстиции');
      CK(/антимонопольный/.test(antiDealBlock(s,'us'))&&!antiDealBlock(s,'de'),'под расследованием покупать соперников дома нельзя');
      s.pending=[];s.hist.share=Array(12).fill(63);const m2={...md,id:s.nextId++,name:'Вторая',status:'prod',soldBy:{us:10},lastMade:10};s.models.push(m2);md.soldBy={us:500};md.lastMade=500;
      for(let i=0;i<24;i++)antiMonth(s,s.last);CK(s.anti.st==='suit'&&s.pending.some(e=>/Иск о разделе/.test(e.title)&&e.choices.length===2),'доля 63% два года подряд — иск о разделе компании: согласиться или судиться');
      const cap0=s.cap,c0=s.cash;s.pending=[];antiEvent(s,'anti:fight');CK(s.anti.st==='trial'&&s.anti.end===mi(s)+60,'судиться — процесс на пять лет');
      const t0=mi(s);s.y+=5;s.hist.share=Array(12).fill(55);antiMonth(s,s.last);CK(s.anti.st==='sup'&&s.cap===cap0&&s.pending.some(e=>/закрыто/.test(e.title)),'к решению доля ниже 60% — раздела нет, пять лет надзора (как у Alcoa в 1950 году)');
      s.anti={st:'suit',n:0};s.pending=[];antiEvent(s,'anti:split');CK(s.anti.st==='sup'&&md.status==='off'&&s.cap<cap0&&s.cash>c0&&s.wfx.some(f=>f.anti&&f.k<0&&f.c==='us'),'согласиться — самое большое отделение уходит с цехами, касса получает оценку, на рынке новый соперник');
      s.country='de';s.anti=null;s.hist.share=Array(12).fill(70);antiMonth(s,s.last);CK(!s.anti,'в Европе «национальных чемпионов» не делят: правило только для США');s.country='us';}
    seed(12);newGame('custom','jp','','normal','Т',{y0:1985});{const s=G;s.helper={on:1};run(4);CK((s.last.made||0)>500,/* 0.80: новичок по правилам блока 5 растёт медленнее; проверка — что потолка 250 нет */'Япония, 1985 год: потолка 250 машин в месяц (закон 1936 года) больше нет ('+(s.last.made||0)+' в месяц)');}
    {const s={y:1975,m:0};CK(rivalName(s,1.0,false)>0.3&&rivalName(s,0.4,false)===0&&rivalName({y:1955,m:0},1.0,false)===0&&rivalName(s,1.0,true)===0,'имя соперников: с шестидесятых слава выше 0,5 сначала закрывает их уровень; новичку и до 1961 года — без перемен');}
    {seed(13);START1895=true;newGame('ford','us','','normal','Т');const s=G;s.y=1975;let bad71=0;for(let i=0;i<3;i++){const d=autoDesign('people',s,null,{cap:true});if(d&&(byId(ENGINES,d.e)||{}).heavy)bad71++;}CK(!bad71,'подбор не ставит грузовой мотор в легковую машину');}
    START1895=true;}
  console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
}`);
