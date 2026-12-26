// 0.80, блок 7 (ТЗ 8.7): гоночное КБ — машина по узлам (43n3-rkb80.js).
// Доработка узла меняет именно его числа и расчётный круг; старая доводка (lv) переводится в уровни узлов без потерь; потолки эпохи
// и рамки формулы; новая формула переносит годные узлы; покупка мотора и коробки у поставщика; продажа узлов — соперник сильнее.
//   node game/test/rkb80.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const txt=h=>String(h).replace(/<[^>]+>/g,' ').replace(/ +/g,' ');
  const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6)*Math.max(1,Math.abs(b));

  /* ---------- 1. новая партия, 1950 год: узлы по одному ---------- */
  {seed(3);START1895=false;newGame('custom','us','','normal','Т',{y0:1950});const s=G;s.cash=5e8;s.rdept=2;s.pending=[];s.rd.lvl=Math.max(s.rd.lvl,5);
    const F=formulaAt(s.y);s.formula={};s.formula[F.id]={y:1950,m:0};const car=formulaCar(s),d=formulaDonor(s);
    CK(F.id==='f47'&&car&&d,'формула 1947 года, машина и модель-основа есть');
    const u=rkbU80(car);CK(u&&RKB_U80.length===7&&RKB_U80.every(U=>u[U.k]===0),'у новой машины семь узлов, все — уровня 0');
    const a=rkbStats80(s),z=carStats(d,3,s.y);CK(a.hp===z.hp&&a.kg===z.kg&&a.lap>60&&a.lap<400,'числа машины — через carStats, расчётный круг '+rkbLapTxt80(a.lap));
    const up=(k)=>{u[k]++;const b=rkbStats80(s);u[k]--;return b;};
    const e=up('e');CK(near(e.hp,a.hp*1.03)&&e.kg===a.kg&&e.cd===a.cd&&e.grip===a.grip&&e.brk===a.brk&&e.lap<a.lap,'мотор: только мощность, +3 % ('+Math.round(a.hp)+' → '+Math.round(e.hp)+'), круг быстрее');
    const b=up('b');CK(b.hp===a.hp&&near(b.cd,a.cd*0.985)&&near(b.fx.bKg,a.fx.bKg*0.98)&&b.fx.cKg===a.fx.cKg&&b.vmax>a.vmax&&b.lap<a.lap,'кузов: сопротивление −1,5 %, вес кузова −2 %, мощность та же, круг быстрее');
    const c=up('c');CK(c.hp===a.hp&&c.cd===a.cd&&near(c.fx.cKg,a.fx.cKg*0.97)&&c.kg<a.kg&&near(c.grip,a.grip*1.01)&&c.lap<a.lap,'рама и подвеска: вес рамы −3 %, сцепление +1 %, круг быстрее');
    const g=up('g');CK(near(g.fx.eff,a.fx.eff*1.008)&&g.fx.gKg<a.fx.gKg&&g.hp===a.hp&&g.P>a.P&&g.lap<a.lap,'коробка: КПД и вес коробки, мощность мотора та же');
    const k=up('k');CK(near(k.brk,a.brk*1.04)&&k.hp===a.hp&&k.kg===a.kg&&k.grip===a.grip&&k.lap<=a.lap,'тормоза: только замедление');
    const w=up('w');CK(near(w.grip,a.grip*1.015)&&w.hp===a.hp&&w.kg===a.kg&&w.brk===a.brk&&w.lap<a.lap,'шины: только сцепление, круг быстрее');
    const f=up('f');CK(near(f.hp,a.hp*1.015)&&f.kg===a.kg&&f.cd===a.cd,'топливо и наддув: +1,5 % мощности');
    const G1=rkbGain80(s,'e'),G2=rkbGain80(s,'c'),G3=rkbGain80(s,'b');
    CK(/^[+][0-9]+ л[.] с[.]$/.test(G1.t)&&G1.dHp===Math.round(e.hp-a.hp),'что даст мотор: «'+G1.t+'»');
    CK(/−[0-9]+ кг/.test(G2.t)&&/лучше держит в быстрых поворотах/.test(G2.t),'что даст рама: «'+G2.t+'»');
    CK(/сопротивления воздуха/.test(G3.t)&&u.e===0&&u.b===0&&u.c===0,'что даст кузов: «'+G3.t+'»; примерка уровни не трогает');
    // соперники не получают уровней игрока
    const ai=aiCarMd(s.y,'x'),r0=carStats(ai,3,s.y);u.e=3;u.b=3;const r1=carStats(ai,3,s.y);u.e=0;u.b=0;CK(r0.hp===r1.hp&&r0.kg===r1.kg,'уровни узлов — только у машины игрока');
    // доработка — проект КБ на узел
    const P=rkbPreview80(s,'e'),Pk=rkbPreview80(s,'k'),B0=formPreview(s,'f47');
    CK(P&&!P.why&&P.cost>0&&Pk.cost<P.cost&&P.mo>=1&&P.cap===4,'мотор дороже тормозов ('+P.cost+' против '+Pk.cost+'), потолок 1950 года — 4 уровня');
    CK(near(P.cost+rkbPreview80(s,'b').cost,rkbBase80(s)*0.25,0.02),'мотор + кузов первого уровня — четверть цены постройки, как прежняя ступень');
    const c0=s.cash;CK(rkbStart80(s,'e')===true&&s.cash===c0-P.cost&&rkbBusy80(s,'e')&&rkbStart80(s,'e')===false,'доработка мотора — проект КБ, деньги сразу; вторая по тому же узлу не идёт');
    CK(rkbStart80(s,'k')===true&&rdActive(s).filter(p=>p.kind==='formup').length===2,'другой узел дорабатывается одновременно');
    const pj=rdActive(s).find(p=>p.kind==='formup'&&p.u==='e');formUpDone(s,pj);s.rd.projs=s.rd.projs.filter(p=>p!==pj);
    CK(u.e===1&&u.b===0&&/мотор — уровень 1/.test((s.log.slice(-1)[0]||{}).text||''),'готово: мотор — уровень 1, запись в журнале');
    const P2=rkbPreview80(s,'e');CK(P2.cost>P.cost&&P2.lv===1,'второй уровень дороже первого');
    u.e=4;CK(/предел техники/.test(rkbPreview80(s,'e').why)&&rkbStart80(s,'e')===false,'выше потолка эпохи не доработать');u.e=1;
    CK(rkbCap80('e',1934,F)===3&&rkbCap80('e',1970,F)===6&&rkbCap80('e',1999,F)===8,'потолок узла растёт с годом: 3 — 6 — 8');
    CK(rkbCap80('f',1958,FORMULAS.find(x=>x.id==='f54'))===2&&rkbCap80('f',1950,F)===4,'формула без наддува: «топливо и наддув» — не выше 2');
    // карточка
    const h=formulaCardHTML(s),t=txt(h);
    CK(RKB_U80.every(U=>t.includes(U.n))&&/Лучшие соперники 1950/.test(t)&&/Расчётный круг/.test(t),'карточка: таблица из семи узлов и сравнение с соперниками');
    CK((h.match(/data-act="rkbUp80"/g)||[]).length>=5&&/Доработать · /.test(t)&&/около [0-9]+ мес/.test(t)&&/[+][0-9]+ л[.] с[.]/.test(t),'у узлов — кнопка «Доработать»: цена, срок, что даст');
    CK(!/Доводка [0-9] из 6/.test(t)&&/Свой гоночный/.test(t)&&/id="sec-formula"/.test(h),'прежней строки «Доводка N из 6» нет, выбор мотора и раздел — на месте');
    CK(/Купить коробку у поставщика/.test(t)&&/Maserati/.test(t)&&/Ваши узлы — другим командам/.test(t),'карточка: покупка у поставщика и продажа узлов');

    /* ---------- покупка мотора и коробки ---------- */
    const rf=rkbRef80(s.y),L=rkbSupList80(s,'e'),i=L.findIndex(x=>x.n==='Maserati'),pr=rkbSupPrice80(s,L[i]),c1=s.cash,own=rkbStats80(s);
    CK(L.length>=2&&i>=0&&pr>rkbPreview80(s,'e').cost,'поставщики моторов 1950 года: '+L.map(x=>x.n).join(', ')+'; покупной дороже своей доработки');
    CK(rkbBuy80(s,'e',i)===true&&s.cash===c1-pr&&car.buy.e.who==='Maserati'&&car.buy.e.y===s.y,'мотор Maserati куплен на сезон, деньги списаны');
    const bs=rkbStats80(s);CK(near(bs.hp,rf.hp*0.93)&&bs.fx.eKg===fbKg83(s.y)&&bs.hp!==own.hp,'покупной мотор — сразу на уровне поставщика: '+Math.round(bs.hp)+' л. с. (93 % от '+Math.round(rf.hp)+'), свой давал '+Math.round(own.hp));
    u.e=3;CK(rkbStats80(s).hp===bs.hp,'уровень своего мотора покупному не прибавляет');u.e=1;
    CK(/на покупном моторе: Maserati/.test(txt(formulaCardHTML(s)))&&/покупной: Maserati/.test(txt(formulaCardHTML(s))),'на карточке — покупной мотор');
    const y0=s.y;s.y++;const nx=carStats(d,3,s.y);s.y=y0;CK(near(nx.hp/own.hp,1,0.2)&&!rkbBought80(car,'e',y0+1),'на следующий сезон покупка не действует');
    CK(rkbBuyOff80(s,'e')&&rkbStats80(s).hp===own.hp,'«вернуть свой» — снова свой мотор');
    const Lg=rkbSupList80(s,'g');CK(Lg.length>=1&&rkbBuy80(s,'g',0)&&rkbStats80(s).fx.eff>own.fx.eff,'коробка поставщика ('+Lg[0].n+'): КПД выше своей');rkbBuyOff80(s,'g');
    s.cash=0;CK(rkbBuy80(s,'e',i)===false,'без денег не купить');s.cash=5e8;

    /* ---------- продажа узлов ---------- */
    const T=rkbTeams80(s,s.y);CK(T.length>=2,'команды формулы '+s.y+' года: '+T.slice(0,4).join(', '));
    s.raceLog=s.raceLog||[];car.w=0;s.rkbT80=null;let n=0;for(let q=0;q<60;q++){rkbSellTick80(s);if(s.rkbOf80)n++;s.rkbOf80=null;}CK(n===0,'без побед никто не обращается');
    car.w=1;s.raceLog.push({y:s.y,key:'x',name:'x',place:1});s.pending=[];
    const m0=mi(s);let got=0,months=[];for(let q=0;q<40;q++){s.rkbOf80=null;const was=s.rkbT80;rkbSellTick80(s);if(s.rkbOf80){got++;}s.m++;if(s.m>11){s.m=0;s.y++;}if(s.rkbT80!==was)months.push(mi(s)-1);}
    s.y=y0;s.m=0;s.rkbOf80=null;s.rkbT80=null;s.pending=[];
    CK(got>=2&&months.every((x,j)=>!j||x-months[j-1]>=RKB_GAP80),'после побед обращаются, но не чаще раза в '+RKB_GAP80+' месяца ('+got+' за 40 месяцев)');
    const D=rkbOffer80(s,'e');s.rkbOf80=D;CK(D&&D.u==='e'&&T.includes(D.who)&&D.price>0&&D.y===s.y,'предложение: мотор, команда '+(D&&D.who)+', сезон, '+(D&&D.price));
    CK(/просит моторы/.test(txt(formulaCardHTML(s)))&&/data-act="rkbSell80"/.test(formulaCardHTML(s)),'предложение видно на карточке, с кнопками');
    const rc=RACES.find(r=>formulaRace(r)&&r.y===s.y),tm=fieldTeams(rc,s,0).find(x=>x.n===D.who),lm=RACES.find(r=>r.id==='lemans'&&r.y===s.y),b0=teamBoost(tm,rc),c2=s.cash,nl=s.log.length;
    CK(rkbSellAct80(s,'ok')===true&&s.cash===c2+D.price&&!s.rkbOf80,'согласие: деньги в кассу');
    CK(rkbSoldList80(s,s.y).some(x=>x.who===D.who&&x.u==='e')&&s.log.slice(nl).some(x=>/Продано команде/.test(x.text)),'сделка записана: у соперника — ваш мотор, строка в журнале');
    CK(s.pending.some(p=>/с мотором/.test(p.title)&&/Cosworth DFV/.test(p.text)),'газета пишет о сделке');s.pending=[];
    const b1=teamBoost(tm,rc);CK(b1>b0*1.03&&b1<b0*1.07,'соперник с вашим мотором сильнее: ×'+(b1/b0).toFixed(3));
    CK(!lm||near(teamBoost(tm,lm),teamBoost(tm,lm))&&(function(){const S0=s.rkbSold80;s.rkbSold80=null;const x=teamBoost(tm,lm);s.rkbSold80=S0;return x===teamBoost(tm,lm);})(),'вне формульных гонок — без прибавки');
    const fld=raceField(rc,s,1,[]),me=fld.find(x=>x.name===D.who);CK(!me||(me.rkb80==='e'&&/мотор/.test(me.label)),'в заезде соперник отмечен: '+(me?me.label:'(в этот заезд не попал)'));
    CK(/В сезоне на ваших узлах: /.test(txt(formulaCardHTML(s))),'покупатель — на карточке');
    s.rkbOf80=rkbOffer80(s,'g');const c3=s.cash;CK(rkbSellAct80(s,'no')===true&&s.cash===c3&&!s.rkbOf80&&/Отказ/.test(s.log.slice(-1)[0].text),'отказ: денег нет, строка в журнале');

    /* ---------- новая формула: что переходит ---------- */
    Object.assign(u,{e:3,g:2,c:3,k:2,w:4,b:3,f:1});
    const F54=FORMULAS.find(x=>x.id==='f54'),C=rkbCarry80(car,F,F54,1954);
    CK(C.u.w===4&&C.u.k===2&&C.u.g===2&&C.u.c===1&&C.u.e===0&&C.u.b===0&&C.u.f===0,'1947 → 1954: шины, тормоза, коробка — целиком; рама — половина; мотор и кузов — нет');
    const F38=FORMULAS.find(x=>x.id==='f38'),C2=rkbCarry80({u:{e:3,g:0,c:0,k:0,w:0,b:2,f:2}},F38,F,1947);CK(C2.u.e===3&&C2.u.f===2&&C2.u.b===0,'1938 → 1947: объём мотора тот же — мотор переходит');
    s.y=1952;s.m=3;const hh=txt(formulaCardHTML(s));CK(/С 1954 года — новая формула: что перейдёт/.test(hh)&&/Шины: уровень 4/.test(hh)&&/Мотор: нет/.test(hh),'за два года до новой формулы карточка показывает, какие узлы годятся дальше');
    formDone(s,{kind:'form',f:'f54'});const nc=s.formula.f54;s.pending=[];
    CK(nc&&nc.u&&nc.u.w===4&&nc.u.k===2&&nc.u.g===2&&nc.u.c===1&&nc.u.e===0&&nc.u.b===0,'новая машина построена: годные узлы перенесены');
    CK(s.log.some(x=>/перешли узлы прежней/.test(x.text))&&u.e===3,'запись в журнале; прежняя машина при своих узлах');}

  /* ---------- 2. старые сохранения: lv → уровни узлов без потерь ---------- */
  {let s=migrate(__S.read('lamborghini-1968-05'));G=s;const F=formulaAt(s.y);s.formula[F.id]={y:1967,m:0,lv:3};const d=formulaDonor(s),C82=Object.assign({},CEIL82);Object.assign(CEIL82,{eff:9,hp:9,grip:9,brk:9});/* 0.82: потолки узлов (ceil82.js) — отдельно, здесь — перевод сохранения */
    const st=carStats(d,3,s.y),car=formulaCar(s);Object.assign(CEIL82,C82);
    // числа — из прежнего кода (до узлов) на том же сохранении с lv=3
    CK(st.hp<=410*1.02&&st.hp>=410*0.9&&st.fx.car>=500&&st.fx.car<=560&&st.fx.eKg===168&&near(st.cd,0.53715312,1e-9),/* 0.82 (82.6): потолок мощности — лучшие моторы года (1968 — 410 л. с.), доводка его не поднимает: было 447 */'Ламборгини-1968, lv=3: уровни те же, мощность — в пределах лучших моторов года ('+Math.round(st.hp)+' л. с., '+st.kg+' кг, '+Math.round(st.vmax*3.6)+' км/ч)');
    CK(car.u&&car.u.e===3&&car.u.b===3&&car.u.g===0&&car.u.w===0&&car.lv===undefined&&car.lv0===3,'ступени переведены: мотор 3, кузов 3');
    CK(formulaLv(s)===6&&rkbPreview80(s,'e').lv===3,'дальше — доработка по узлам с этого места');
    const R=rkbRule80(F);CK(R.minKg===500&&st.fx.car>=500,'минимальный вес формулы 1966 года — 500 кг, машина не легче');
    // лёгкая машина упирается в минимум формулы
    const u=car.u;Object.assign(u,{c:8,b:8,g:8});const lt=carStats(d,3,s.y);Object.assign(u,{c:0,b:3,g:0});
    CK(lt.fx.car>=500-1e-6,'облегчение не опускает машину ниже минимума формулы ('+Math.round(lt.fx.car)+' кг'+(lt.fx.bal>0?', балласт '+Math.round(lt.fx.bal):'')+')');
    FORMULAS.find(x=>x.id===F.id).minKg=2000;const hv=carStats(d,3,s.y);delete FORMULAS.find(x=>x.id===F.id).minKg;CK(near(hv.fx.car,2000,1e-6)&&hv.fx.bal>0,'минимум, заданный в FORMULAS, главнее таблицы — балласт');
    FORMULAS.find(x=>x.id===F.id).ref={hp:410,kg:530};const rr=rkbRef80(s.y,true);delete FORMULAS.find(x=>x.id===F.id).ref;CK(rr.hp===410&&rr.fx.car===530&&rr.vmax>50,'эталон формулы (ref) — мера соперников');
    const L=rkbSupList80(s,'e');CK(L.some(x=>/Cosworth DFV/.test(x.n)),'1968: мотор Ford Cosworth DFV продаётся');
    const i=L.findIndex(x=>/DFV/.test(x.n));s.cash=1e9;CK(rkbBuy80(s,'e',i)&&near(carStats(d,3,s.y).hp,rkbRef80(s.y).hp),'DFV — на уровне лучших соперников: '+Math.round(carStats(d,3,s.y).hp)+' л. с.');rkbBuyOff80(s,'e');
    const t=txt(formulaCardHTML(s));CK(/уровень 3 из/.test(t)&&/минимум формулы — 500/.test(t),'карточка старого сохранения: уровни и минимум формулы');
    // незаконченная доводка прежнего вида (без узла) — мотор и кузов, как было
    formUpDone(s,{kind:'formup',f:F.id});CK(u.e===4&&u.b===4,'проект прежней доводки, начатый до обновления, — +1 мотор и +1 кузов');
    // сохранение и загрузка: узлы, покупка и сделки переживают
    s.rkbSold80={[s.y]:[{u:'e',who:'Lotus',price:1000,k:0.04}]};const s2=migrate(JSON.parse(JSON.stringify(s)));G=s2;
    CK(formulaCar(s2).u.e===4&&rkbRivalK80(s2,'Lotus',s2.y)===0.04&&carStats(formulaDonor(s2),3,s2.y).hp===carStats(d,3,s.y).hp,'после сохранения и загрузки — те же узлы и сделки');}
  {let s=migrate(__S.read('toyoda-1961-06'));G=s;const c=s.formula.f61,lv=c.lv,d=formulaDonor(s),st=carStats(d,3,s.y);
    CK((lv===1||c.lv0===1)&&c.u.e===1&&c.u.b===1,'Тоёда-1961: ступень 1 → мотор 1, кузов 1');
    const o=s.formula.f54;rkbU80(o);CK(o.u.e===3&&o.u.b===3,'прежняя машина (lv=3) — тоже по узлам');
    CK(/id="sec-formula"/.test(formulaCardHTML(s))&&/Доработать/.test(formulaCardHTML(s)),'карточка открывается');}
  /* ---------- 3. месяц идёт без ошибок ---------- */
  {let s=migrate(__S.read('honda-1971-04'));G=s;const e0=(ERRLOG.list||[]).length;s.formula.f66.w=3;s.raceLog=s.raceLog||[];s.raceLog.push({y:s.y,key:'x',name:'x',place:1});
    let off=0;for(let i=0;i<14&&!s.over;i++){s.pending=[];if(s.rkbOf80){off++;rkbSellAct80(s,'ok');}step();}
    CK(!s.over&&s.y===1972&&(ERRLOG.list||[]).length===e0,'14 месяцев партии Хонды с продажей узлов — без ошибок (сделок: '+off+')');
    CK(off>=1&&Object.values(s.rkbSold80||{}).flat().length===off,'за это время команды обращались сами, сделки записаны');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
