/* ================= MODEL ================= */
let G=null,tab='plant',draft=null,auto=null;
const T=s=>(s.y-1895)+s.m/12;
const mi=s=>(s.y-1895)*12+s.m;
const yf=s=>s.y+s.m/12;
const dstr=s=>MONTHS[s.m]+' '+s.y;
const unlocked=(arr,s)=>arr.filter(x=>x.y<=s.y);
const isTruck=md=>!!byId(BODIES,md.b).truck;
const segOf=md=>isTruck(md)?'truck':isMoto(md)?motoSegOf(md):(typeof segSuv81==='function'&&segSuv81(md))?segSuv81(md)/* 0.81 (81.3, 81.48): кузов вездехода — «Внедорожник», подкласс по отделке */:md.t==='t0'?'people':md.t==='t1'?'middle':md.t==='t3'?((typeof segExo81==='function'&&segExo81(md))||'sport')/* 0.81 (81.48): дороже двух цен класса — «Суперкар» */:md.t==='t4'?'mini':'lux';   /* 0.80: t4 — «Малолитражка» */
// Спортивное оснащение — только на открытом кузове
// 0.60, правки 28.11: открытый кузов — по данным кузова (не закрытый, не грузовой и не мотоциклетный), а не по списку кузовов
// до 1930 года: «Спортивный родстер» 1948 года не попадал в список, и машина с ним уезжала в «Люкс»
const OPEN_B=['b1','b2','b3','b10'];
const bodyOpen=id=>{const b=typeof BODIES!=='undefined'?BODIES.find(x=>x.id===id):null;return b?!b.closed&&!b.truck&&!b.kind&&!b.moto:OPEN_B.includes(id);};
function DIF(){return DIFFS[(G&&G.diff)||'normal'];}
const upgL=id=>(G&&G.rd&&G.rd.upg[id])||0;
// 0.32: детали мотоциклов — в тех же каталогах с пометкой moto: автомобилю их не предлагаем, мотоциклу — только их
// 0.61: гусеницы (x.trk) — отдельный список: колёсным машинам их не предлагают
function unlockedTrk(s){const L=TYRES.filter(x=>x.trk&&(x.y<=s.y||(s.rd&&s.rd.early&&s.rd.early.includes(x.id))));if(s&&s.custom&&s.custom.length)s.custom.forEach(x=>{if(x.k==='w'&&x.trk)L.push(x);});return L;}
function bodyTrk(md){const b=md&&byId(BODIES,md.b);return !!(b&&b.trk);}
function partsFor(k,s,mo,md){return k==='w'&&bodyTrk(md)?unlockedTrk(s):unlockedP(PART_CATS.find(c=>c.k===k).arr(),s,mo);}
// ходовая должна подходить кузову: гусеничной машине — гусеницы, колёсной — шины (новейшие из доступных)
function trkFix(md,s){if(!md||!s)return md;const bt=bodyTrk(md),w=byId(TYRES,md.w),wt=!!(w&&w.trk);if(bt===wt)return md;
  if(bt){const L=unlockedTrk(s);md.w=(L.length?L[L.length-1]:{id:'wt1'}).id;}else{const L=unlockedP(TYRES,s,isMoto(md)),N=L.filter(x=>!x.solid);const P=N.length?N:L;if(P.length)md.w=P[P.length-1].id;}return md;}
function unlockedP(arr,s,moto){const noT=arr===TYRES;/* 0.61: гусеницы прячем только в списке шин — у кузовов trk значит «гусеничная машина» (танки, трактор), и они из-за этого пропали из конструктора */const L=arr.filter(x=>!!x.moto===!!moto&&!(noT&&x.trk)&&(x.y<=s.y||(s.rd&&s.rd.early.includes(x.id))));
  if(s&&s.custom&&s.custom.length){if(OWN_FOR!==s.custom)ownSync(s);s.custom.forEach(x=>{if(OWN_ARR[x.id]===arr&&!!x.moto===!!moto&&!(noT&&x.trk))L.push(x);});}return L;}   // 0.51, этап 4в: свои узлы — только своим машинам
// Конструкторское бюро: 14 уровней (0.48: отзыв «допустить расширение КБ за пределы 8, каждый уровень принципиально дороже в
// поддержании») — расширение и содержание растут геометрически (×1,6 и ×1,65 за уровень), проектов одновременно — до семи,
// прототипы — до десяти лет вперёд. Чем больше бюро, тем больше проектов оно ведёт одновременно
const RD_LV=['','Чертёжная комната','Мастерская опытных образцов','Конструкторское бюро','Испытательная станция','Экспериментальный цех','Исследовательский отдел','Научный центр','Институт автомобиля',
  'Лаборатория моторов','Полигон и испытательный трек','Аэродинамическая труба','Научно-исследовательский институт','Академия конструкторов','Всемирный центр исследований','Технический центр'];
const RD_MAX=17,RD_OLD=14;   /* игра до 2000 года: ещё две ступени — 10b-plant2000.js */ //   // 0.61: 15-я ступень — «Технический центр» (General Motors, Уоррен, открыт 16 мая 1956 года: наука, инженеры, стиль и технологи под одной крышей)
function rdSlots(s){return 1+Math.floor((s.rd.lvl-1)/2);}
function rdPoints(s){return (2+s.rd.lvl)/3*bn('rd');}          // очков в месяц на один проект
/* ---------- 0.51: содержание бюро и гоночного отдела — по масштабу бизнеса ----------
   ТЗ 0.51 (решение автора): «каждый следующий уровень должен стоить дороже, и это должно соотноситься с масштабами бизнеса».
   Замер этапа 1: бюро доходило до высшей ступени к 1910 году, её содержание — меньше 1 % выручки; гоночный отдел высшей ступени —
   $50 тыс. в год при выручке в сотни миллионов. Теперь у содержания есть нижняя планка от оборота: чем выше ступень, тем большая
   доля годовой выручки (скользящей, 16-world.js: W.my.r12) уходит на неё — у высшей ступени бюро 1,5 %, у высшей ступени гоночного
   отдела 0,6 % (инженерные службы автозаводов 1920-х стоили 1–2 % продаж). Мастерская платит по-прежнему сотни долларов. Расширение
   стоит не меньше полугода нового содержания. Ступень можно и сократить (rdDown, rdeptDown). */
const RD_SHARE=0.015,RDEPT_SHARE=0.006;
// 0.61 (слово автора 6 декабря 2026: «что-то глобально не так с ценами и переходом из режима военного времени в обычный»):
// военный заказ оплачивают по издержкам — материалы проходят через кассу насквозь, заводу остаётся вознаграждение. Раньше весь этот
// оборот раздувал «большой фирме — большое бюро»: КБ, команда и сборы стоили долю от миллиардов, которых фирма не зарабатывала,
// и ещё год после войны (годовая выручка скользящая). Теперь в оборот для бюро идёт только вознаграждение (m12 — издержки армии).
// В старом сохранении издержки армии (m12) ещё не записаны до первого хода — считаем их на месте (milTurn0), иначе до хода
// всё, что меряется оборотом, стоит по военным миллиардам: у автора формульная машина — 345 млн долларов (0,4 % оборота).
function bizRev(s){const M=s&&s.world&&s.world.my;if(!M||!(M.r12>0))return 0;let m=M.m12;if(m==null){try{m=typeof milTurn0==='function'?milTurn0(s,s.world,s.last||{}):0;}catch(_){m=0;}}return Math.max(0,M.r12-(m||0));}
// 0.61: ступени до 14-й стоят как раньше (до 1,5 % выручки); каждая ступень после — ещё +1 % (ТЗ: развитие 6–15 % выручки и после 1930 года)
const RD_SHARE2=0.01;
function rdBizShare(lvl){return lvl<=RD_OLD?RD_SHARE*Math.pow(clamp((lvl-1)/(RD_OLD-1),0,1),1.5):RD_SHARE+RD_SHARE2*(lvl-RD_OLD);}
function rdUpkeepBase(s,lvl){return Math.round(60*Math.pow(1.65,lvl-1)*cpi(s)*(1+0.03*T(s))*(lineOn(s,'car')?1:0.5));}
function rdUpkeepAt(s,lvl){return Math.max(rdUpkeepBase(s,lvl),Math.round(bizRev(s)*rdBizShare(lvl)/12));}
/* 0.51, общая калибровка: у ступени бюро есть свой год (ТЗ, тема 3: «бюро у бота доходит до высшей ступени к 1912 году» — на замере
   в шести партиях из шести). Испытательных треков, аэродинамических труб и исследовательских институтов у автозаводов 1912 года
   не было: General Motors Research — 1920 год, полигон в Милфорде — 1924-й, лаборатория Форда в Дирборне — 1924-й. Раньше своего
   года ступень стоит по общему правилу опережения: ×1,6 за каждый год (годы ступеней — оценка, сверить). RDYOFF=1 — как было. */
const RD_Y=[0,1895,1895,1897,1899,1901,1903,1906,1909,1911,1914,1917,1920,1923,1926,1956];
function rdAhead(s,lvl){return globalThis.RDYOFF?0:Math.max(0,(RD_Y[lvl]||0)-s.y);}
/* 0.80 (ТЗ 6.11, слово автора: «Цена вопроса космическая… сравнима с программой „Аполлон“» — $2,33 млрд за 16-ю ступень в 1952 году,
   «на 13 лет раньше — в 8,8 раза дороже»). Наценка за ступень раньше её года была общей с деталями: +60 % за каждый год, без предела.
   У поздних ступеней годы стоят далеко друг от друга (1926, 1956, 1965, 1982), и опережение на десять с лишним лет давало кратную цену
   от и без того большой суммы — полугода содержания, то есть доли оборота. Теперь: +60 % за первый год, +10 % за каждый следующий,
   но не больше чем вдвое. Основа цены сверена со стройкой: Технический центр General Motors в Уоррене (открыт 16 мая 1956 года) стоил
   около $100 млн, из них $60 млн — здания (en.wikipedia: General Motors Technical Center, сверено 11 декабря 2026 года); в игре
   15-я ступень — «Технический центр» — стоит полгода её содержания: 1,25 % годового оборота, у фирмы с оборотом $10 млрд — $125 млн. */
const RD_AHEAD_MAX=2,
  // с чем сравнить: настоящие стройки. Вторая — из исследования вне Википедии (claude/issledovanie-0.80-chatgpt.md, пачка 4, сверено 11 декабря)
  RD_REFS=[{n:'Технический центр General Motors в Уоррене',y:1956,usd:100e6,txt:'около $100 млн, из них $60 млн — здания'},
           {n:'Технический центр Chrysler в Оберн-Хиллс',y:1991,usd:1e9,txt:'около $1 млрд'}];
function rdAheadK(yrs){yrs=Math.max(0,yrs||0);return yrs<=0?1:Math.min(RD_AHEAD_MAX,1+(AHEAD_COST-1)+0.1*(yrs-1));}
function rdUpCost(s){return Math.round(Math.max(Math.round(3000*Math.pow(1.6,s.rd.lvl-1)*cpi(s)*(1+0.05*T(s))/100)*100,Math.round(rdUpkeepAt(s,s.rd.lvl+1)*6/100)*100)*rdAheadK(rdAhead(s,s.rd.lvl+1))/100)*100;}
// с чем сравнить цену большой ступени: настоящая стройка в ценах текущего года
function rdRef(s){return s.y>=1975?RD_REFS[1]:RD_REFS[0];}
function rdRefHTML(s){const R=rdRef(s),c=rdUpCost(s),ref=Math.round(R.usd*cpi(s)/tabAt(CPI,R.y)/1e5)*1e5;if(s.rd.lvl>=RD_MAX||c<ref*0.1)return '';const r=bizRev(s);
  return `<p class="small muted" style="margin-top:4px">Для сравнения: ${R.n} (${R.y}) стоил ${R.txt}${s.y!==R.y?` — в ценах ${s.y} года это ${money(ref)}`:''}.${r>0?` Ваша ступень — ${(c/r*100).toFixed(1).replace('.',',')} % годового оборота.`:''}</p>`;}
// 0.32: КБ мотомастерской (пока нет автомобиля) — вдвое дешевле: чертёжник и пара механиков
function rdUpkeep(s){return rdUpkeepAt(s,s.rd.lvl);}
function rdMaxUpg(s){return s.rd.lvl>=7?5:s.rd.lvl>=5?4:3;}
function rdHorizon(s){return [0,2,3,4,4,5,6,7,7,8,8,9,9,10,10][s.rd.lvl]||2;}
function rdActive(s){return s.rd.projs||[];}
// Все инженеры бюро делят силы между проектами по долям: один проект получает всё
// 0.36: гоночный опыт — после гонки с гоночной командой КБ несколько месяцев работает быстрее (43-season.js, raceDevLearn)
function rdRaceK(s){return s.rd&&(s.rd.raceUntil||0)>mi(s)?1+(s.rd.raceK||0):1;}
function rdTotal(s){return rdPoints(s)*rdSlots(s)*((s.rd.engUntil||0)>mi(s)?1.15:1)*((s.rd.engOut||0)>mi(s)?0.7:1)*rdRaceK(s);}
function rdShare(s,pj){const L=rdActive(s),sw=L.reduce((a,p)=>a+(p.w||1),0);return sw?(pj.w||1)/sw:1;}
function rdPtsOf(s,pj){return rdTotal(s)*rdShare(s,pj)*kitRdK(s,pj);}
const UPG_TXT={e:'+8% мощности, +2% надёжности',g:'+1% КПД, машину легче водить',c:'+12% допустимой мощности, рама легче и мягче',w:'+6% сцепления, шины живут на 10% дольше',k:'+5% силы тормозов',b:'кузов удобнее и легче, у грузовых +5% груза'};
// 0.32–0.33: проекты КБ — для той техники, которую завод умеет делать: автомобили и (с оборудованием для мотоциклов) мотоциклы
const MOTO_CAT={e:'Мотор мотоцикла',g:'Передача мотоцикла',c:'Рама мотоцикла',w:'Шины мотоцикла',k:'Тормоз мотоцикла',b:'Коляска'};
// мотоциклетная деталь проще автомобильной — проект короче; опыт автомобильных моторов (прототипы и ★) удешевляет мотор мотоцикла
function engExp(s,mo){let n=0;ENGINES.forEach(x=>{if(!!x.moto!==!!mo)return;if(s.rd.early.includes(x.id))n++;n+=upgL(x.id)/3;});return n;}
function motoRdK(s,ck){return 0.6*(ck==='e'&&engExp(s,0)>=1?0.7:1);}
function rdLines(s){const L=[];if(lineOn(s,'car')||s.carShopB||!lineOn(s,'moto'))L.push(0);if(lineOn(s,'moto')||s.mshopB)L.push(1);return L;}
/* ---------- 0.51: цена опережения (ТЗ 0.51, тема 3; решение автора) ----------
   «Если Форд пытается на пять лет раньше начать производство двигателя или технологии — должен быть мультипликатор, который
   делает это более дорогим и более затратным». Замеры этапов 1–2: прототип на десять лет раньше истории стоил немногим дороже,
   чем на год (3 + 0,4 × лет), а в деньгах — тысячи долларов; гоночная машина с мотором из будущего выигрывала 9 гонок из 10.
   В 0.51 каждый год опережения был ×AHEAD_COST к цене и ×AHEAD_TIME к сроку (пять лет — вдесятеро дороже и впятеро дольше; с 0.60 — см. ниже),
   и у цены есть нижняя планка от оборота фирмы: AHEAD_REV годовой выручки × тот же множитель (год — 0,16 %, пять лет — 1 %,
   десять лет — 11 %: «за прорыв платят как за завод»). Деталь, которую история ещё не освоила, дороже и в серии:
   +15 % за каждый год до её исторического года (aheadPartK), не больше +90 % — поставщиков ещё нет. Заводская технология
   раньше своего года дорожает тем же множителем. Риск доработки прототипа и трудной наладки был и раньше (10f-risk.js). */
/* 0.60, правка автора 23 ноября: «штраф за передовые технологии более трёх лет неправдоподобно астрономический — поменяй формулу,
   не делай её прогрессивной». Было 1,6^лет к цене и 1,4^лет к сроку (десять лет — в 110 раз дороже). Теперь каждый год опережения
   прибавляет одно и то же: +60 % цены и +40 % срока от обычных (год — ×1,6, три — ×2,8, пять — ×4, десять — ×7). */
const AHEAD_COST=1.6,AHEAD_TIME=1.4,AHEAD_REV=0.001;
function aheadCostK(yrs){return 1+(AHEAD_COST-1)*Math.max(0,yrs||0);}
function aheadTimeK(yrs){return 1+(AHEAD_TIME-1)*Math.max(0,yrs||0);}
function aheadPartK(x,s){const d=x&&s?(x.y||1895)-yf(s):0;return d>0?1+Math.min(0.9,0.15*d):1;}
function rdProjects(s){
  const list=[],used=new Set();s.models.filter(m=>m.status!=='off').forEach(m=>PART_KEYS.forEach(k=>used.add(m[k])));
  const busy=new Set(rdActive(s).map(p=>p.kind+':'+p.id)),mx=rdMaxUpg(s),hz=rdHorizon(s),MU=massParts(s.y);
  rdLines(s).forEach(mo=>PART_CATS.forEach(cat=>{const arr=cat.arr().filter(x=>!!x.moto===!!mo),cn=mo?MOTO_CAT[cat.k]:cat.rd,rk=mo?motoRdK(s,cat.k):1;
    // 0.51 (отзыв автора: «не могу найти свой новый мотор при попытке его улучшить»): свои узлы лежат вне каталогов, и сюда их добавляет
    // unlockedP — но только если получает сам каталог, а не его отфильтрованную копию. Раньше приходила копия: своих узлов в «Улучшениях» не было
    unlockedP(cat.arr(),s,mo).forEach(x=>{const l=upgL(x.id),age=Math.max(0,s.y-Math.max(1893,x.y)-6);if(l<mx&&!busy.has('upg:'+x.id))list.push({kind:'upg',id:x.id,cat:cn,ck:cat.k,moto:mo,name:x.name,lvl:l+1,py:x.own?9999:x.y||1895,own:x.own?1:0,mine:used.has(x.id),mass:MU.has(x.id),know:!!(s.rd.know&&s.rd.know[x.id]),need:Math.max(2,Math.round(((6+x.q/8)*Math.pow(1.6,l)+(l>=3?6*(l-2):0))*(1+0.08*age)*upgCatchK(s,x.id,MU)*rk))});});
    const nx=arr.filter(x=>x.y>s.y&&!s.rd.early.includes(x.id)).sort((a,b)=>a.y-b.y)[0];
    if(nx&&nx.y-s.y<=hz&&!busy.has('early:'+nx.id)){const pj={kind:'early',id:nx.id,cat:cn,ck:cat.k,moto:mo,name:nx.name,need:Math.max(4,Math.round(10*aheadTimeK(nx.y-s.y)*rk)),yrs:nx.y-s.y};
      /* 0.60 (отзыв автора 26 ноября): мотор, который не выдержит ни одна ваша рама, — это деньги на прототип, который некуда ставить.
         Проект помечается: сколько держит самая крепкая рама и какая рама каталога нужна (её прототип — отдельный проект) */
      if(cat.k==='e'){const top=frameTop(s,mo,null);if(nx.hp>top){const fr=CHASSIS.filter(c=>!!c.moto===!!mo&&c.max*bn('chassisTol')>=nx.hp).sort((a,b)=>a.y-b.y)[0];pj.noframe={top:Math.round(top),hp:nx.hp,fr:fr?{id:fr.id,name:fr.name,y:fr.y}:null};}}
      list.push(pj);}
  }));
  // 0.32: «Перенос» — технология, которую марка освоила в одной линейке, в другую (105e-moto.js)
  try{xferProjects(s).forEach(pj=>list.push(pj));}catch(e){console.warn('xfer',e);}
  // 0.30: новинки оснащения (стартер, электросвет…) — раньше поставщиков
  if(typeof eqProjects==='function')eqProjects(s).forEach(pj=>list.push(pj));
  return list;
}
// 0.24: устаревшая деталь — её уже обогнала деталь новее (по своей главной мере), появившаяся хотя бы два года назад,
// а сама она старше восьми лет и не стоит на ваших машинах: улучшать её почти незачем
const PART_BETTER={e:(z,x)=>z.rel>=x.rel&&z.hp>=x.hp*0.9,g:(z,x)=>z.eff>=x.eff&&(z.relK||1)>=(x.relK||1),c:(z,x)=>z.max>=x.max&&z.ride>=x.ride,
  w:(z,x)=>z.grip>=x.grip&&z.life>=x.life&&!z.solid&&(!x.pit||(z.pit&&z.pit<=x.pit)),k:(z,x)=>z.brk>=x.brk,b:(z,x)=>!!z.truck===!!x.truck&&bodyKind(z)===bodyKind(x)&&!!z.closed===!!x.closed&&z.seats>=x.seats&&(z.comf||1)>=(x.comf||1)&&(z.pay||0)>=(x.pay||0)&&z.cd<=x.cd*1.1};
function partObsolete(ck,id,s){const cat=PART_CATS.find(c=>c.k===ck),f=PART_BETTER[ck];if(!cat||!f)return false;const arr=cat.arr(),x=byId(arr,id);if(!x||s.y-Math.max(1893,x.y||1895)<8)return false;
  return arr.some(z=>z!==x&&!!z.moto===!!x.moto&&(z.y||1895)>(x.y||1895)&&(z.y||1895)<=s.y-2&&traitOk83(ck,z,x)&&f(z,x));}   // 0.33: мотоциклетную деталь сравниваем только с мотоциклетными
// 0.22: проект КБ стоит денег сверх содержания бюро — опытные образцы, материалы, стенды и испытания.
// Улучшение — тем дороже, чем выше ступень и дороже сама деталь; прототип будущей детали — дороже всего.
function rdCost(pj,s){s=s||G;if(!pj||pj.kind==='study')return 0;if(pj.kind==='eq')return eqCostRD(pj,s);
  if(pj.kind==='own'||pj.kind==='aeng')return ownRdCost(pj,s);
  if(pj.kind==='rec')return recRdCost(pj,s);if(pj.kind==='form')return formRdCost(pj,s);if(pj.kind==='formup')return formUpCost(pj,s);   // 0.51, этап 6: рекордный образец
  if(pj.kind==='xfer')return xferCost(pj,s);
  const cat=PART_CATS.find(c=>c.k===pj.ck),x=cat?byId(cat.arr(),pj.id):null,pc=x?partCost(x,s):250*cpi(s);
  const k=pj.kind==='early'?3*aheadCostK(pj.yrs||1):0.8*Math.pow(1.5,(pj.lvl||1)-1);/* 0.48: каждая ступень улучшения в полтора раза дороже и в 1,6 раза дольше (rdProjects: need) */
  // в 1890-х опыты — дело мастерской: дёшево; к 1905 году — настоящие опытные цеха и стенды
  const era=Math.min(1,0.25+0.05*Math.max(0,yf(s)-1895));
  const base=Math.max(50,Math.round(((80+25*(pj.need||10))*cpi(s)*(1+0.03*T(s))*bn('rdCost')+pc*k)*era*rdShareK(pj,s)/50)*50);
  return pj.kind==='early'?Math.max(base,Math.round(bizRev(s)*AHEAD_REV*aheadCostK(pj.yrs||1)/50)*50):base;}
// 0.32 (ТЗ «Мото и технологии»): опыт у марки общий — звёзды КБ на моторах и шинах одной линейки удешевляют проекты
// моторов и шин другой: −6% за звезду, до −30% (моторист, доводивший автомобильный мотор, знает и мотоциклетный)
function rdShareK(pj,s){if(!pj||(pj.ck!=='e'&&pj.ck!=='w')||!s||!s.rd||!s.rd.upg)return 1;const cat=PART_CATS.find(c=>c.k===pj.ck),x=cat?byId(cat.arr(),pj.id):null;if(!x)return 1;
  const st=cat.arr().reduce((a,z)=>a+(!!z.moto!==!!x.moto?Math.min(3,s.rd.upg[z.id]||0):0),0);return 1-Math.min(0.3,0.06*st);}
// начать проект: деньги сразу (в отчёте месяца — строка КБ)
function rdBegin(s,pj){const c=rdCost(pj,s);if(!pj||noPay(s,c)||rdActive(s).length>=rdSlots(s))return false;
  s.cash-=c;s.rdPaid=(s.rdPaid||0)+c;s.rd.projs.push({...pj,prog:0,cost:c});addLog(`КБ начало проект: ${pj.name} (${money(c)} на опыты и образцы).`);return true;}
function PB(){return (G&&PIONEERS[G.pioneer]||PIONEERS.custom).b;}
function bn(k,d=1){const b=PB();return sagaBn(k,b[k]!==undefined?b[k]:d);}
function segBonus(g){const b=PB();return (b.seg&&b.seg[g]||1)*sagaSegK(g);}
/* ---------- prices, wages, parts ---------- */
function cpi(s){return tabAt(CPI,yf(s));}
function wageBase(s,c){return tabAt(WAGE[c||s.country],yf(s));}
const WAGE_POL={low:{name:'Ниже рынка',k:0.85,prod:0.9,strike:0.045,turn:'высокая'},market:{name:'По рынку',k:1,prod:1,strike:0.02,turn:'обычная'},good:{name:'Выше рынка',k:1.25,prod:1.07,strike:0.008,turn:'низкая'},five:{name:'«Пять долларов в день»',k:2.2,prod:1.28,strike:0.002,turn:'почти нет',y:1914}};
function wageNow(s){return wageBase(s)*WAGE_POL[s.wagePol||'market'].k*(s.shifts>1?1.08:1);}
// В США поставщики рано перешли на поток: с 1903 года детали там заметно дешевле
const PART_US={1895:0.95,1899:0.86,1903:0.8,1910:0.72};
function partCountry(s){const c=s.country;return c==='us'?tabAt(PART_US,yf(s)):c==='uk'||c==='it'?1.05:1;}
// деталь дешевеет с годами (поставщики учатся), но не больше чем вдвое; отсчёт — с появления детали или с 1895 года
function partCost(x,s){return x.c*1.15*cpi(s)*Math.max(0.5,1-0.025*Math.max(0,yf(s)-Math.max(1895,x.y)))*partCountry(s)*flawK(x,s,'c')*aheadPartK(x,s)*(typeof patCostK==='function'?patCostK(x,s):1);}/* 0.61: держателю патента узел дешевле на долю отчислений */
// 0.32: неудачный перенос технологии — своя деталь тяжелее или дороже, пока поставщики не начнут делать её как следует (105e-moto.js)
function flawK(x,s,k){const F=s&&s.rd&&s.rd.flaw&&x&&s.rd.flaw[x.id];return F&&F[k]&&s.y<(x.y||1895)?F[k]:1;}
// Детали модели. У старых сохранений и чужих машин коробки и тормозов может не быть — берём типичные для эпохи
function defGear(y){return y>=1914?'g6':y>=1906?'g5':y>=1899?'g3':'g2';}
function defBrake(y){return y>=1920?'k3':y>=1902?'k2':'k1';}
const parts=md=>({e:byId(ENGINES,md.e),g:byId(GEARBOX,md.g||'g2'),c:byId(CHASSIS,md.c),k:byId(BRAKES,md.k||'k1'),b:byId(BODIES,md.b),t:byId(TRIMS,md.t||'t0'),w:byId(TYRES,md.w||'w2')});
const PART_KEYS=['e','g','c','w','k','b'];
// Улучшения КБ работают только на ваших машинах: у соперников и «эталона» класса их нет
// После ★3 каждое улучшение даёт вдвое меньше: старую конструкцию бесконечно не улучшишь
// Соперники тоже дорабатывают свои машины: эталон класса с каждым годом после выхода лучше (как улучшения КБ, до ★2,5)
function upgOf(md,id){if(md&&md.ref)return md.rl||0;if(md&&md.ai)return 0;const l=upgL(id);return l<=3?l:3+0.5*(l-3);}
function chassisMax(c,md){return c.max*(md&&(md.ai||md.ref)?1:bn('chassisTol'))*(1+0.12*upgOf(md,c.id))*(md&&md.dv&&md.dv.c&&md.c===c.id?dvNow(md,'c'):1);}
function engineHp(e,md){return e.hp*(1+0.08*upgOf(md,e.id))*(md&&md.dv&&md.dv.e&&md.e===e.id?dvNow(md,'e'):1);}
function overpower(md){const p=parts(md);return p.e.hp>chassisMax(p.c,md);}
// Сложность деталей для конструкторов: от неё бюджет и срок разработки
function designEffort(md){const p=parts(md);return PART_KEYS.reduce((a,k)=>a+p[k].q*(1+0.12*upgOf(md,p[k].id)),0)+p.t.q;}
// 0.32: улучшенная в КБ деталь дороже в деле — точнее обработка, лучше металл, больше операций: +3% за звезду
function baseCost(md,s){const p=parts(md);return PART_KEYS.reduce((a,k)=>a+partCost(p[k],s)*(1+0.03*upgOf(md,p[k].id)),0)+p.t.c*cpi(s)+(typeof eqCost==='function'?eqCost(md,s):0);}
function learn(md){return Math.max(0.85,Math.pow(1+(md.made||0)/200,-0.045));}
// Экономия масштаба. Скидка поставщиков за объём: 5 машин в месяц — детали на четверть дороже обычного,
// сотни — по обычной цене, тысячи и десятки тысяч — на 10–40% дешевле. До массового производства
// (около 1908 года) скидка ограничена: детали всё равно точат и подгоняют вручную
// 0.21: у скидки за объём есть предел — поставщики тоже должны зарабатывать (не дешевле 66% обычной цены)
function volFactor(v,s){const lo=s?clamp(0.95-0.035*(yf(s)-1900),0.66,0.95):0.66;return clamp(1.36-0.16*Math.log10(1+Math.max(0,v)),lo,1.3);}
// Опыт рабочих: с каждым удвоением выпущенных машин модели нужно ~9% меньше часов (до −55%)
function labLearn(md){return Math.max(0.45,Math.pow(1+(md.made||0)/150,-0.14));}
// Разделение труда: большой поток — у каждого рабочего своя операция; штучная сборка — мастера делают всё
function labRate(v){return clamp(1.15-0.075*Math.log10(1+Math.max(0,v)),0.85,1.15);}
function modelVol(md){return md.vol||md.lastMade||1;}
// 0.80 (613): сборка из машинокомплектов хозяина лицензии (Hyundai — Ford Cortina, 1968; TELCO — Mercedes-Benz L 312, 1954): узлы сделаны
// на большом заводе, цена — как при массовой серии (20 тысяч в месяц), плюс упаковка, фрахт и наценка хозяина (оценка игры: 15 %)
const KIT_VOL=20000,KIT_SHIP=1.15;
// 0.33: нижняя граница цены — половина себестоимости (кнопка «−» дальше не опускает)
function priceFloor(md,s){try{return Math.max(20,Math.round(unitCost(md,s)*0.5/5)*5);}catch(_){return 20;}}
function matCost(md,s){const p=parts(md),tc=s.tech||{};let c=baseCost(md,s);
  if(tc.foundry)c-=partCost(p.e,s)*0.18;if(tc.press&&!isTruck(md))c-=partCost(p.b,s)*0.15;
  return Math.max(10,c*(md.kit?volFactor(KIT_VOL,s)*KIT_SHIP:volFactor(outsrcVol(md,s),s))*(typeof scale60==='function'?scale60(md,s):1)*learn(md)*bn('matCost')*(s.supplyNow||1)*worldMat(s)*(md.legend?legendK(md,'cost'):1)*(typeof supK==='function'?supK(s):1));}
function complexity(md){const p=parts(md);return p.e.cx*p.g.cx*p.c.cx*p.k.cx*p.b.cx*p.t.cx*(typeof eqCx==='function'?eqCx(md):1);}
/* ---------- характеристики машины глазами покупателя ---------- */
const CHAR_K=['perf','rel','comf','ease','safe','econ','cap'];
const CHAR_NAMES={perf:'Мощность',rel:'Надёжность',comf:'Комфорт',ease:'Простота вождения',safe:'Тормоза и безопасность',econ:'Экономичность',cap:'Вместимость'};
const CHAR_HINT={perf:'лошадиных сил на тонну',rel:'реже ломается',comf:'рессоры, шины, кузов, плавность мотора',ease:'коробка, педали, вес',safe:'тормоза, сцепление шин, закрытый кузов',econ:'бензин, шины, ремонт',cap:'места или груз'};
// Что ценят покупатели каждого класса (сумма весов — 1)
// 0.26 (по работам о спросе на машины — Court 1939, Griliches 1961, Raff и Trajtenberg 1996, Berry, Levinsohn и Pakes 1995):
// народный класс считает, во что обходится километр на человека — бензин, ремонт, места в салоне; средний класс платит за комфорт;
// люкс ждёт лучшего во всём, кроме экономии; спортивный — скорости, тормозов и яркой машины
const CHAR_W={people:{perf:0.08,rel:0.22,comf:0.06,ease:0.12,safe:0.05,econ:0.32,cap:0.15},
  // 0.80: малолитражку берут за цену, расход и простоту; мощность и вместимость весят меньше, чем у народной
  mini:{perf:0.04,rel:0.22,comf:0.05,ease:0.16,safe:0.04,econ:0.41,cap:0.08},
  middle:{perf:0.17,rel:0.16,comf:0.32,ease:0.1,safe:0.1,econ:0.05,cap:0.1},
  lux:{perf:0.22,rel:0.16,comf:0.3,ease:0.1,safe:0.12,econ:0,cap:0.1},
  // спортивные: скорость и разгон, тормоза и сцепление, лёгкость управления; комфорт почти не важен
  sport:{perf:0.5,rel:0.1,comf:0.03,ease:0.12,safe:0.2,econ:0,cap:0.05},
  truck:{perf:0.12,rel:0.38,comf:0,ease:0.06,safe:0.06,econ:0.38,cap:0},
  // 0.32: мотоцикл — скорость, надёжность, цена владения; с коляской — надёжность, места, работа в непогоду
  moto:CHAR_W_MOTO.moto,moside:CHAR_W_MOTO.moside,scooter:CHAR_W_MOTO.scooter,moped:CHAR_W_MOTO.moped};
// 0.51: что ценит покупатель каждого нового вида техники (ТЗ 0.51, тема 3: «у каждого вида свой покупатель»)
Object.assign(CHAR_W,{bus:{perf:0.08,rel:0.34,comf:0.06,ease:0.06,safe:0.1,econ:0.26,cap:0.1},coach:{perf:0.18,rel:0.26,comf:0.24,ease:0.04,safe:0.12,econ:0.12,cap:0.04},
  school:{perf:0.04,rel:0.3,comf:0.04,ease:0.06,safe:0.22,econ:0.24,cap:0.1},fire:{perf:0.38,rel:0.4,comf:0,ease:0.08,safe:0.12,econ:0.02,cap:0},
  amb:{perf:0.22,rel:0.34,comf:0.26,ease:0.06,safe:0.1,econ:0.02,cap:0},mail:{perf:0.14,rel:0.42,comf:0,ease:0.08,safe:0.04,econ:0.32,cap:0},
  tank:{perf:0.1,rel:0.36,comf:0,ease:0.06,safe:0.12,econ:0.36,cap:0},dump:{perf:0.2,rel:0.42,comf:0,ease:0.06,safe:0.06,econ:0.26,cap:0},
  refuse:{perf:0.06,rel:0.4,comf:0,ease:0.12,safe:0.06,econ:0.36,cap:0},taxi:{perf:0.06,rel:0.3,comf:0.16,ease:0.12,safe:0.06,econ:0.3,cap:0},
  tractor:{perf:0.3,rel:0.34,comf:0,ease:0.1,safe:0,econ:0.26,cap:0},crawler:{perf:0.4,rel:0.38,comf:0,ease:0.06,safe:0,econ:0.16,cap:0},
  staff:{perf:0.3,rel:0.4,comf:0.1,ease:0.08,safe:0.08,econ:0.04,cap:0},mamb:{perf:0.16,rel:0.44,comf:0.24,ease:0.06,safe:0.08,econ:0.02,cap:0},
  armored:{perf:0.36,rel:0.44,comf:0,ease:0.08,safe:0.12,econ:0,cap:0},ltank:{perf:0.4,rel:0.5,comf:0,ease:0.06,safe:0.04,econ:0,cap:0}});
// вид техники модели — ключ весов, порогов и насыщений: у нового вида свой, у прочих — класс
function kindKey(md){const g=segOf(md);if(g!=='truck')return g;const k=bodyKind(byId(BODIES,md.b));return CHAR_W[k]?k:'truck';}
// В Европе налог на лошадиные силы и дорогой бензин: народные и средние машины ценят за экономичность
function charW(g,c,s){let W=CHAR_W[g];if(c&&c!=='us'&&(g==='people'||g==='middle'))W={...W,perf:W.perf-0.07,econ:W.econ+0.07};if(s&&s.y>=1961&&typeof charW2000==='function')W=charW2000(W,g,c,yf(s));return W;}
/* Плавность мотора — часть комфорта: чем больше цилиндров, тем ровнее ход. 0.60 (отзыв автора 26 ноября: «V12, 46 л.с. — изобрели
   эти двигатели, но они почему-то недоступны»): в таблице не было двенадцати и шестнадцати цилиндров — V-16 считался ровным, как
   «четвёрка». 12 и 16 — оценка: ровнее «восьмёрки» (о V-16 1930 года писали, что на ходу слышен один вентилятор). */
const ENG_SMOOTH={1:0.75,2:0.85,4:1,6:1.15,8:1.25,12:1.32,16:1.38};
function engSmooth(e){return (ENG_SMOOTH[e&&e.cyl]||1)*(e&&e.sleeve?1.1:1);}
function carChar(md,y){
  const p=parts(md),U=id=>upgOf(md,id),st=carBase(md,0,y),truck=!!p.b.truck;
  const pay=truck?(p.b.pay||1)*(1+0.05*U(p.b.id)):0,mass=st.kg+pay*500,eff=p.g.eff*(1+0.01*U(p.g.id));
  const mtbf=1/Math.max(0.01,1-st.rel),smooth=engSmooth(p.e);
  const fuel=p.e.fuel*Math.pow(mass/1000,0.6)/eff;
  return {perf:st.hp*eff/mass*1000,rel:Math.sqrt(mtbf),
    comf:p.c.ride*(1+0.03*U(p.c.id))*(p.w.ride||1)*(1+0.02*U(p.w.id))*(p.b.comf||1)*(1+0.04*U(p.b.id))*smooth*({t0:1,t1:1.25,t2:1.6,t3:0.95,t4:0.9}[p.t.id]||1),
    ease:p.g.ease*(1+0.04*U(p.g.id))*(0.6+0.4*p.k.ease)*(p.w.solid?0.85:1)*Math.pow(1000/Math.max(500,mass),0.2),
    safe:st.brk*st.grip*(p.b.closed?1.12:1),econ:Math.pow(1/fuel,0.8)*Math.pow((p.w.life||300)*(1+0.1*U(p.w.id)),0.05)*Math.pow(mtbf,0.1),
    cap:truck?pay:(p.b.seats||2),hp:st.hp,kg:st.kg,relP:st.rel,fuel,mtbf,vT:truck?truckSpeed(st,pay)*(p.b.trk?0.45:p.b.farm?0.6:1):0,seats:p.b.seats||2,trk:p.b.trk?1:0,arm:p.b.arm||0};
}
// 0.26: средняя скорость гружёного грузовика в пути, км/ч: полный кузов, подъём 2%, дороги эпохи (≈55% предельной)
function truckSpeed(st,pay){const m=st.kg+pay*1000,g=9.81,A=st.kd,B=(st.crr+0.02)*m*g;let v=10;for(let i=0;i<30;i++){const f=A*v*v*v+B*v-st.P,df=3*A*v*v+B;v=Math.max(2,v-f/df);}
  return clamp(v*3.6*0.55,6,45);}
const CH_CACHE=new Map();
// 0.33: в ключе — и отклонения от ТЗ (они тают по месяцам): иначе модель «не по ТЗ» и новый проект с теми же деталями делили бы один расчёт
function dvSig(md){return md&&md.dv?Object.keys(md.dv).map(k=>k+dvNow(md,k).toFixed(3)).join(','):'';}
// 0.80 (ТЗ 8.36, п. 2): доводка своего узла меняет его черты, а номер узла остаётся — в ключе кэша стоит номер доводки
function ownSig(md){if(typeof OWN_MAP==='undefined')return '';let o='';for(const k of PART_KEYS){const x=OWN_MAP[md[k]];if(x)o+=k+(x.rev||1)+'.'+Math.round((x.q||0)*10);}return o;}
function charOf(md,y){const key=[md.e,md.g,md.c,md.k,md.b,md.t,md.w,y,md.ref?'r'+(md.rl||0):md.ai?'a':(G?G.pioneer+kitCarSig(G):'')+PART_KEYS.map(k=>upgL(md[k])).join('')+ownSig(md)+dvSig(md)].join('|');
  let v=CH_CACHE.get(key);if(!v){v=carChar(md,y);if(CH_CACHE.size>800)CH_CACHE.clear();CH_CACHE.set(key,v);}return v;}
// С кем сравнивают: фургон — с фургонами, грузовик — с грузовиками, легковую — с машинами своего класса
function rivalKind(md){const b=byId(BODIES,md.b);return b.truck?bodyKind(b):segOf(md);}/* 0.51: у нового вида техники — свой эталон */
// 0.33: грузовик сравнивают с грузовиком своей грузоподъёмности: трёхтонку — с трёхтонкой соперников (её мотор, рама, коробка),
// а не с полуторатонкой (раньше 3-тонный грузовик выглядел «прожорливым и слабым» — на вдвое больший груз)
// 0.60, правки 28.11: эталон класса может оказаться исторической машиной марки самого игрока (у Форда — Ford V-8): так и подписываем
function refOwnTag(s,name){try{const P=s&&s.pioneer,hb=typeof HERO_BRAND!=='undefined'&&HERO_BRAND[P],p=typeof PIONEERS!=='undefined'&&PIONEERS[P];
  const w=hb?String(hb[1]).split(/[\s/]/)[0]:p&&p.wiki?String(p.wiki).trim().split(/\s+/).pop():'';return w&&w.length>2&&String(name).startsWith(w)?' — историческая машина вашей марки':'';}catch(_){return '';}}
function rivalRef(md,y){const kind=rivalKind(md),r=rivalCar(kind,y),b=byId(BODIES,md.b),tb=kind==='truck'&&b&&b.truck&&!isVanBody(b)&&(b.y||1895)<=y?md.b:null;
  return {name:r[1],y:r[0],kind,md:{...r[2],...(tb?{b:tb}:{}),t:KIND_TRIM[kind]||'t0',ref:1,rl:Math.round((clamp(0.3*(y-r[0]),0,2.5)+copyExtra(kind))*10)/10}};}
/* ---------- 0.51: убывающая полезность каждой черты (ТЗ 0.51, тема 3; решение автора) ----------
   Раньше оценка была произведением отношений к сопернику класса: вдвое лучше нормы — вдвое больше вклад, и так до ×4; вместе со спросом
   (куб качества) это давало машине «с запасом» преимущество без предела (замер этапа 2: у бота надёжность 2,9 нормы, экономичность 3,1).
   Теперь у черты три области. Норма класса и года — машина соперника (она взята из истории). Сверх нормы прибавка тает и упирается
   в предел CHAR_SAT: покупатель народной машины не платит за мощность в полтора раза выше обычной — это уже следующий класс (Dodge 1915 года:
   35 сил против 20 у Ford T — и цена на 60 % выше). Ниже нормы — как раньше; ниже порога CHAR_THR машина для класса не годится: каждая
   следующая потеря стоит втрое дороже (циклокары 1913–1914 годов с 8–10 силами продавались два сезона). Итог — взвешенная сумма
   полезностей по весам класса (CHAR_W), S — её экспонента: у нормы S = 1, как и было, поэтому мир без игрока не меняется. */
const CHAR_SAT_DEF={perf:1.5,rel:1.6,comf:1.6,ease:1.5,safe:1.5,econ:1.5,cap:1.3};
const CHAR_SAT={mini:{perf:1.25,comf:1.3,econ:2.2},people:{perf:1.35,comf:1.4},lux:{perf:1.7,rel:1.8,comf:2,econ:1.2},sport:{perf:2.5,safe:1.8,comf:1.3,econ:1.2},truck:{perf:1.3,comf:1.2,econ:1.6},moto:{perf:1.8},moside:{perf:1.4},
  scooter:{perf:1.25,comf:1.8},moped:{perf:1.15,econ:2}};   // 0.80: мотороллеру сверх нормы мощность почти не нужна, зато удобство ценят долго; мопед берут за расход — его потолок выше
const CHAR_THR_DEF={perf:0.6,rel:0.6,comf:0.5,ease:0.5,safe:0.6,econ:0.5,cap:0.5};
const CHAR_THR={lux:{comf:0.7,rel:0.7},sport:{perf:0.75},truck:{perf:0.7,rel:0.7}};
// 0.51: новые виды. Пожарной и военной машине нельзя быть слабой и ненадёжной; школьному автобусу — плохо тормозить; автобусу и
// цистерне мощность сверх нормы почти ничего не даёт, пожарной и танку — даёт
Object.assign(CHAR_SAT,{bus:{perf:1.3,comf:1.3,econ:1.6},coach:{perf:1.6,comf:1.8},school:{perf:1.2,comf:1.2,econ:1.6},fire:{perf:1.8,rel:1.8},amb:{perf:1.5,comf:1.8,rel:1.7},mail:{perf:1.4,econ:1.6},
  tank:{perf:1.3,econ:1.6},dump:{perf:1.5,rel:1.7},refuse:{perf:1.2,econ:1.6},taxi:{perf:1.3,comf:1.5,econ:1.6},tractor:{perf:1.6,rel:1.7},crawler:{perf:1.7,rel:1.7},
  staff:{perf:1.6,rel:1.8},mamb:{perf:1.4,rel:1.8,comf:1.6},armored:{perf:1.7,rel:1.8},ltank:{perf:1.7,rel:1.9}});
Object.assign(CHAR_THR,{bus:{perf:0.7,rel:0.7,safe:0.7},coach:{perf:0.75,rel:0.7,comf:0.7},school:{rel:0.7,safe:0.75},fire:{perf:0.75,rel:0.75},amb:{perf:0.7,rel:0.75,comf:0.7},mail:{rel:0.75},
  tank:{perf:0.7,rel:0.7,safe:0.7},dump:{perf:0.7,rel:0.7},refuse:{rel:0.7},taxi:{rel:0.7},tractor:{perf:0.7,rel:0.7},crawler:{perf:0.75,rel:0.7},
  staff:{perf:0.7,rel:0.75},mamb:{rel:0.75,comf:0.7},armored:{perf:0.75,rel:0.75},ltank:{perf:0.75,rel:0.8}});
const CHAR_LOW=3;   // ниже порога каждая потеря весит втрое
function charSat(g,k){const t=CHAR_SAT[g];return (t&&t[k])||CHAR_SAT_DEF[k]||1.5;}
function charThr(g,k){const t=CHAR_THR[g];return (t&&t[k])||CHAR_THR_DEF[k]||0.5;}
// r — во сколько раз черта лучше нормы класса; ответ — полезность в «логарифмах отношения» (у нормы 0)
function traitU(r,thr,sat){const x=Math.log(r);if(x>=0){const L=Math.log(sat);return L*Math.tanh(x/L);}const xt=Math.log(thr);return x>=xt?x:xt+(x-xt)*CHAR_LOW;}
// область: low — ниже порога (не годится), below — ниже нормы, norm, above — лучше нормы, sat — насыщение (дальше почти ничего)
function traitZone(r,thr,sat){return r<thr?'low':r<0.95?'below':r<=1.05?'norm':r<sat*0.98?'above':'sat';}
const ZONE_N={low:'ниже порога',below:'ниже нормы',norm:'норма',above:'лучше нормы',sat:'с запасом — дальше не ценят'};
// Во сколько раз машина лучше типичной машины соперников класса (1 — такая же), по каждой черте и в сумме
function classCompare(md,s,c){const y=s.y,g=kindKey(md),ref=rivalRef(md,y),A0=charOf(md,y),R=charOf(ref.md,y),W=charW(g,c||s.country,s),by={},u={},zone={};let lnS=0;
  // 0.22: у легендарной модели марки — свои сильные черты и громкое имя
  const LC=md.legend?legendCh(md):null;let A=LC?Object.assign({},A0):A0;if(LC)for(const k in LC)if(A[k])A[k]*=LC[k];
  {const ok=outsrcK(md,s,'rel');if(ok!==1){if(A===A0)A=Object.assign({},A0);A.rel*=ok;}}   // 0.80 (8.19, п. 6): строгая приёмка узлов поставщиков (10p-outsrc80.js)
  CHAR_K.forEach(k=>{const r=clamp(A[k]/R[k],0.25,4),th=charThr(g,k),sa=charSat(g,k);by[k]=r;u[k]=traitU(r,th,sa);zone[k]=traitZone(r,th,sa);if(W[k])lnS+=W[k]*u[k];});
  // 0.26: люкс — машина без слабых мест: худшая черта (кроме экономичности) тянет вниз всю оценку
  if(g==='lux'){let lo=0;CHAR_K.forEach(k=>{if(W[k]>0.05)lo=Math.min(lo,u[k]);});lnS+=0.35*lo;}
  return {S:Math.exp(lnS)*bn('quality')*(overpower(md)?0.85:1)*(md.legend?legendK(md,'appeal'):1),by,u,zone,W,ref,A,R};}
function classScore(md,s,c){return classCompare(md,s,c).S;}
// 0.51: годится ли деталь x (категория k) этому виду техники при остальных деталях проекта: 'low' — черта ниже порога вида (слабый мотор
// для трёхтонки, слабые тормоза для автобуса), 'frame' — мотор не по раме, 'old' — устарела (есть деталь не хуже ни в чём), 'sat' — с запасом
// (черта в области насыщения: платить дальше незачем), '' — годится
const FIT_TRAIT={e:'perf',g:'ease',c:'comf',k:'safe',w:'safe'};
// «устарела» для конструктора — строже, чем partObsolete у «Передовой модели»: есть другая доступная деталь, которая не хуже ни в одном
// свойстве и не дороже (дешёвый экономичный мотор рядом с мощным дорогим — не устаревший, а другой выбор)
const DOM_HI={e:['hp','rel'],g:['eff','ease'],c:['max','ride'],w:['grip','life'],k:['brk','ease']},DOM_LO={e:['fuel','kg'],g:[],c:['kg'],w:[],k:[]};
/* 0.83 (83.31): сравнивать подобное с подобным. Особое свойство — то, чего нет в списке черт: полный или передний привод, мотор сзади или в
   середине, тяжёлая рама, дизель, воздушное охлаждение, ABS… Деталь без него другую с ним не «обгоняет»: полноприводное шасси было «устаревшим»
   с 1941 года — года своего появления. Новое (моложе пяти лет, прототип) и свой узел в год доводки «устаревшими» не бывают. */
const TRAIT83={c:['awd','fwd','rear','mid','heavy'],e:['diesel','heavy','air','rotary','hybrid','clean'],k:['abs','esp'],w:['solid','pit','disc','trk','scooter'],g:[]};
function traitOk83(k,z,x){for(const f of TRAIT83[k]||[])if(!!x[f]&&!z[f])return false;return true;}
function young83(x,s){return s.y-(x.y||1895)<5;}
function partDominated(k,x,s,mo){return !!partBetter83(k,x,s,mo);}
function partBetter83(k,x,s,mo){if(young83(x,s))return null;const cat=PART_CATS.find(c=>c.k===k),hi=DOM_HI[k],lo=DOM_LO[k];if(!cat||!hi)return null;const cx=partCost(x,s);
  return unlockedP(cat.arr(),s,mo).find(z=>{if(z.id===x.id||!!z.solid!==!!x.solid||!traitOk83(k,z,x))return false;let strict=false;for(const f of hi){if((z[f]||0)<(x[f]||0))return false;if((z[f]||0)>(x[f]||0))strict=true;}
    for(const f of lo){if((z[f]||0)>(x[f]||0))return false;if((z[f]||0)<(x[f]||0))strict=true;}
    if(k==='e'){const a=engSmooth(z),b=engSmooth(x);if(a<b-1e-9)return false;if(a>b+1e-9)strict=true;}   // 0.60: «шестёрка» ровнее «четвёрки» — её не обогнали, если та лишь сильнее и легче
    const cz=partCost(z,s);if(cz>cx)return false;return strict||cz<cx;})||null;}
// чем именно обогнали — строкой: «есть „…“ — крепче на 120 л. с., дешевле на $90»
function whyOld83(k,x,s,mo){const z=partBetter83(k,x,s,mo);if(!z)return 'устарело';const L=[],n=(a,b)=>Math.round(Math.abs(a-b)),pr=partCost(x,s)-partCost(z,s);
  if(k==='c'){if(z.max>x.max)L.push(`крепче на ${n(z.max,x.max)} л. с.`);if(z.kg<x.kg)L.push(`легче на ${n(z.kg,x.kg)} кг`);}if(k==='e'){if(z.hp>x.hp)L.push(`сильнее на ${n(z.hp,x.hp)} л. с.`);if(z.kg<x.kg)L.push(`легче на ${n(z.kg,x.kg)} кг`);}
  if(k==='k'&&z.brk>x.brk)L.push('тормозит сильнее');if(k==='w'&&z.grip>x.grip)L.push('держит лучше');if(k==='g'&&z.eff>x.eff)L.push('КПД выше');if(pr>=1)L.push(`дешевле на ${money(pr)}`);
  return `устарело: есть «${z.name}»${L.length?' — '+L.slice(0,2).join(', '):''}`;}
// самая крепкая из доступных рам — сколько лошадиных сил она держит (с улучшениями КБ)
function frameTop(s,mo,md){return Math.max(0,...unlockedP(CHASSIS,s,mo).map(c=>chassisMax(c,md)));}
function partFit(md,k,x,s){try{const t={...md,[k]:x.id},mo=isMoto(md);
    if(k==='e'){const mx=frameTop(s,mo,t);if(engineHp(x,t)>mx)return 'frame';}
    if(k==='c'&&overpower(t))return 'frame';
    if(partDominated(k,x,s,mo))return 'old';
    const z=classCompare(t,s,s.country).zone[FIT_TRAIT[k]];return z==='low'?'low':z==='sat'?'sat':'';}catch(_){return '';}}
// Качество для рынка: доля лучшей машины эпохи (у соперников класса — QG)
function mq(md,s,c,g){return Math.max(0.05,QG[g||segOf(md)]*classScore(md,s,c));}
function modelR(md,s){return classScore(md,s);}
// Грузоподъёмность: фургон стоит дешевле грузовика, трёхтонка — дороже
function payK(md){const b=byId(BODIES,md.b);return b.truck?(b.pk||Math.pow((b.pay||1.5)/1.5,0.6)):1;}/* 0.51: pk — типичная цена нового вида против полуторатонки */
const KIND_TRIM={mini:'t4',people:'t0',middle:'t1',lux:'t2',sport:'t3',van:'t0',truck:'t0',moto:'t0',moside:'t0',scooter:'t0',moped:'t0'};
for(const k in KIND_NEW)KIND_TRIM[k]='t0';
const KIND_NAME={mini:'Малолитражка',people:'Народная',middle:'Средний класс',lux:'Люкс',sport:'Спортивная',van:'Фургон',truck:'Грузовик',moto:'Мотоцикл',moside:'Мотоцикл с коляской',scooter:'Мотороллер',moped:'Мопед'};
for(const k in KIND_NEW)KIND_NAME[k]=KIND_NEW[k].n;
// вид → класс рынка: всё «не легковое» покупают как технику для дела (рынок работ, 105-market.js)
function kindSeg(kind){return kind==='van'||kind==='truck'||kindIsNew(kind)?'truck':kind;}
function kindBodyOk(kind,b){if(isMotoSeg(kind))return !!b.moto&&motoBodyKind80(b)===kind;if(b.moto)return false;   // 0.80: кузов мотороллера — только в класс «Мотороллер», мопеда — в «Мопед»
  if(kindIsNew(kind))return bodyKind(b)===kind;
  return kind==='van'?bodyKind(b)==='van':kind==='truck'?!!b.truck&&bodyKind(b)==='truck':kind==='sport'?sportBody82(b.id)/* 0.82 (82.12): с середины 1950-х спортивная — и купе */:kind==='mini'?!!b.mini&&!b.truck:!b.truck;}
// Конструкция соперника класса — отправная точка для новой модели
function rivalDesign(kind,y){const r=rivalCar(kind,y);return {...r[2],t:KIND_TRIM[kind]};}
// Подбор конструкции: по очереди меняем каждую деталь на лучшую для прибыли при подходящей цене
// Себестоимость считаем при том выпуске, который купят (экономия масштаба); если по обычной цене
// машина убыточна, пробуем и цену «себестоимость + 10–25%» — иначе «лучшей» оказалась бы машина, которую никто не берёт
// Убыток считаем не меньше чем на плановый выпуск: иначе «выгоднее» всего машина, которую никто не купит
/* 0.51, этап 4б: подбор учитывает мощность завода (замечание автора 21 ноября). R — «сколько места на заводе» (designRoom);
   без R подбор считает как раньше — так его зовут проверки и те, кому нужна «разумная машина класса» без оглядки на цех.
   Места новой модели, по порядку:
     1) свободные места общего конвейера (с заказанными цехами) — даром;
     2) цех, который можно достроить на свои деньги (касса сверх резерва): место стоит содержания стен и окупаемости за три года;
     3) места нынешних серий: за каждое — их прибыль на место; берутся, только если новая модель приносит на место больше.
   Выпуск не больше того, что так наберётся; скидка за объём — при этом выпуске, а не при спросе. Поэтому при загруженном заводе
   и пустой кассе выигрывает машина с наибольшей прибылью на место, а не та, которую больше купят.
   • модели того же вида и класса, что и новая, считаются заменёнными: их места свободны, а спрос считается без них
     (так делает игрок и так делали заводы: новая «народная» сменяет старую, а не делит с ней цех);
   • 0.60: «своих линий» и штрафа конвейера за число моделей больше нет (13c-lines.js) — размещение ничего не стоит сверх мест.
   Замер (журнал этапа 4б): два первых варианта — «доля мест по спросу» и «только свободные места» — разоряли бота в начале
   партии: подбор предлагал малую дорогую машину под свободный угол цеха, хотя место на заводе окупается за месяцы.
   share — сколько модель получит при запуске, если ничего не строить и не снимать (модели общего конвейера ужимаются поровну). */
function designRoom(s,kind){const all=(s.models||[]).filter(m=>m.status==='prod'),kOf=m=>{try{return designKind(m);}catch(_){return segOf(m);}},rep=kind?all.filter(m=>kOf(m)===kind):[],act=all.filter(m=>!rep.includes(m)),vol=m=>Math.max(m.fc||0,m.lastMade||0),kk=Math.max(0.05,xlK(s));
  const w=()=>1;
  const cap=capEff(s)+(s.capBuild||[]).reduce((a,b)=>a+(b.units||0),0)*kk,used=act.reduce((a,m)=>a+vol(m)*placesOf(m,s)*w(m),0);
  const prof=act.reduce((a,m)=>a+vol(m)*w(m)*Math.max(0,m.price*(1-dMargin(s))-unitCost(m,s)),0);
  const cars=act.filter(m=>!isMoto(m)),hrH=wageNow(s)/Math.max(1,hoursPerWorker(s)),n=cars.reduce((a,m)=>a+w(m),0),cu=capUnitCost(s);
  const ext=0;   // соседи по заводу часов не теряют: штрафа за число моделей нет
  return {cap,used,free:Math.max(0,cap-used),ppp:used>0?prof/used:0,n,ext,hrH,conv:techLv(s,'line')===2,rep:rep.map(m=>m.id),repN:rep.map(m=>m.name),
    build:Math.max(0,s.cash-xlReserve(s))/cu*kk,bcost:cu/kk*(0.009+1/XL_PAY),cu:cu/kk};}
function designPlace(md,s,d,R){return {cost:0,own:false,pen:null};}   // 0.60: место новой модели — только места завода
// оценка проекта: лучшая цена из шести и прибыль в месяц при ней. Возвращает {v — с поправкой на риск, prof (убыток — не меньше чем
// на плановый выпуск: мерка поиска), raw — прибыль в месяц как есть (для показа), price, d — купят, out — сделают,
// tight — мест не хватает, build — сколько мест достроить, share, own}
function designEval(md,s,R){const ref=refPrice(md,s),V=Math.max(5,md.vol||20),dm=dMargin(s);let best=null;
  const uc0=unitCost({...md,vol:V},s),cands=[0.85,1,1.15,1.3].map(k=>ref*k).concat([1.1,1.25].map(k=>uc0/(1-dm)*k));
  for(const P of cands){md.price=Math.round(P);const d=forecastDemand(md,s,R&&R.rep.length?R.rep:null);
    if(!R){const m=md.price*(1-dm)-unitCost({...md,vol:Math.max(5,d)},s),v=m>0?d*m:m*Math.max(d,V);if(!best||v>best.prof)best={prof:v,raw:d*m,price:md.price,d,out:d,share:d,tight:false,own:false,build:0};continue;}
    const pl=designPlace(md,s,d,R),cx=placesOf(md,s),need=d*cx,tight=!pl.own&&need>R.free+1e-6,opts=[];
    if(!tight)opts.push({out:d,cost:pl.cost,build:0});
    else{const b=Math.min(need-R.free,R.build),o1={out:Math.min(d,(R.free+b)/cx),cost:pl.cost+b*R.bcost,build:b};opts.push(o1);
      if(need>R.free+b+1e-6&&R.used>0){const out2=Math.min(d,(R.cap+b)/cx);opts.push({out:out2,cost:o1.cost+Math.max(0,out2*cx-R.free-b)*R.ppp,build:b});}}
    for(const o of opts){const t={...md,vol:Math.max(5,o.out)},uc=pl.pen!=null?matCost(t,s)+hoursPerCar(t,s,pl.pen)/hoursPerWorker(s)*wageNow(s):unitCost(t,s);
      const m=md.price*(1-dm)-uc,v=m>0?o.out*m-o.cost:m*Math.max(o.out,V)-o.cost;
      if(!best||v>best.prof)best={prof:v,raw:o.out*m-o.cost,price:md.price,d,out:o.out,uc,tight,own:pl.own,build:o.build,buildC:o.build*R.cu,share:tight?Math.max(R.free,R.cap*need/Math.max(1,R.used+need))/cx:d};}}
  md.price=best.price;best.v=best.prof>0?best.prof*(1-0.3*modelRisk(md,s.y)):best.prof;return best;}
function designValue(md,s,R){return designEval(md,s,R).v;}
// opt.cap — с оглядкой на мощность завода (кнопка «Самая прибыльная»). Поиск идёт от образца эпохи и от прежнего ответа
// («без завода»), лучший по новой мерке побеждает — так подбор с мощностью никогда не хуже прежнего по своей же оценке.
function autoDesign(kind,s,base,opt){if(!(opt&&opt.cap))return autoDesignRun(kind,s,base,null);
  const R=designRoom(s,kind),a=autoDesignRun(kind,s,base,null),L=[autoDesignRun(kind,s,base,R),autoDesignRun(kind,s,a,R),a];let best=null,bv=-Infinity;
  for(const x of L){const v=designValue(x,s,R);if(v>bv+1e-9){bv=v;best=x;}}return best;}
function autoDesignRun(kind,s,base,R,flt){   // 0.77: flt(k,x) — какие детали подбору разрешены (10n-origin77.js)
  const vol=Math.max(20,(s.last&&s.last.made)||20);
  let md={...(base||rivalDesign(kind,s.y)),t:KIND_TRIM[kind],id:-1,made:0,vol,launched:mi(s),status:'prod',price:0};
  const mo=isMotoSeg(kind);
  const ok=(k,x)=>k!=='b'||kindBodyOk(kind,x),avail=(k,id)=>partsFor(k,s,mo,md).some(x=>x.id===id);
  // кузов должен подходить классу и уже продаваться (грузовик до 1910 года — только прототип КБ)
  if(!ok('b',byId(BODIES,md.b))||!avail('b',md.b)){const bL=unlockedP(BODIES,s,mo).filter(x=>kindBodyOk(kind,x)),b=s.y>=1961&&!mo&&!kindIsTruck(kind)?bL.sort((p,q)=>(q.y||0)-(p.y||0))[0]:bL[0];/* 0.82: после 1960 года — с нового кузова, а не с двухместного 1885-го */if(b)md.b=b.id;else if(kind==='truck'){kind='van';md.b='b6';}}
  PART_KEYS.forEach(k=>{if(k!=='b'&&!avail(k,md[k])){const L=partsFor(k,s,mo,md);if(L.length)md[k]=L[L.length-1].id;}});trkFix(md,s);
  // мотор мощнее рамы — подбираем к нему самую дешёвую раму, которая его выдержит
  const fit=t=>{if(!overpower(t))return t;const cs=unlockedP(CHASSIS,s,mo).filter(c=>!overpower({...t,c:c.id})).sort((a,b)=>partCost(a,s)-partCost(b,s));return cs.length?{...t,c:cs[0].id}:null;};
  if(overpower(md))md=fit(md)||md;
  let bestV=designValue(md,s,R);
  for(let pass=0;pass<2;pass++)for(const k of PART_KEYS){const arr=PART_CATS.find(c=>c.k===k).arr();let bx=null;
    for(const x of (k==='w'?partsFor('w',s,mo,md):unlockedP(arr,s,mo))){if(x.id===md[k]||!ok(k,x))continue;if(flt&&!flt(k,x))continue;if(s.y>=1961&&(x.y||1895)<s.y-35&&!x.own)continue;if(x.heavy&&k!=='b'&&!((byId(BODIES,md.b)||{}).truck))continue;/* 0.72: грузовой мотор и рама тяжёлого грузовика — не для легковой (подбор ставил 90-сильную «шестёрку» грузовика в народную машину) *//* игра до 2000 года: деталь старше тридцати пяти лет в подбор не идёт — каталог вырос втрое, а на новой машине её не ставят */const t=fit({...md,[k]:x.id});if(!t||t[k]!==x.id)continue;const v=designValue(t,s,R);if(v>bestV){bestV=v;bx=t;}}
    if(bx)md=bx;}
  // 0.30: оснащение — всё, что покупатели класса уже ждут, и то, что окупается
  try{md.eq=eqAuto(md,kindSeg(kind),s);}catch(_){md.eq=[];}
  designValue(md,s,R);return md;}
// 0.34: «Передовая модель» — современные детали (и прототипы КБ), которые больше всего поднимают итог против соперника
// у покупателей класса, без оглядки на себестоимость (в «Самой прибыльной» решает прибыль). Устаревшие детали
// (их уже обогнали новые) меняются на лучшие современные — даже если старый мотор экономичнее: передовая машина не ездит
// на моторе 1895 года. Меняется механика — мотор, коробка, рама, шины, тормоза; кузов остаётся: он задаёт тип машины
// (народный фаэтон не превращается в лимузин, полуторатонка — в трёхтонку). Раму подбираем под мотор.
// Грузовик — лучший для фирм при той же цене (тонно-километр). Оснащение — все новинки, которые ценят покупатели класса.
const FRONT_KEYS=['e','g','c','w','k'];
function frontDesign(kind,s,base){
  let md={...(base||rivalDesign(kind,s.y)),t:KIND_TRIM[kind],id:-1,made:0,vol:Math.max(20,(s.last&&s.last.made)||20),launched:mi(s),status:'prod',price:0};
  const mo=isMotoSeg(kind),tr=kindSeg(kind)==='truck';
  const P0=tr?refPrice(md,s):0,val=t=>tr&&typeof xTruckU==='function'?xTruckU(t,s,P0):classScore(t,s,s.country);
  const cand=k=>unlockedP(PART_CATS.find(c=>c.k===k).arr(),s,mo).filter(x=>!partObsolete(k,x.id,s));
  const frames=cand('c'),fit=t=>{if(!overpower(t))return t;let best=null,bv=-1e18;frames.forEach(c=>{const u={...t,c:c.id};if(overpower(u))return;const v=val(u);if(v>bv){bv=v;best=u;}});return best;};
  // устаревшие детали — сразу на лучшие современные
  FRONT_KEYS.forEach(k=>{if(!partObsolete(k,md[k],s))return;let bx=null,bv=-1e18;cand(k).forEach(x=>{const t=fit({...md,[k]:x.id});if(!t||t[k]!==x.id)return;const v=val(t);if(v>bv){bv=v;bx=t;}});if(bx)md=bx;});
  if(overpower(md))md=fit(md)||md;
  let bestV=val(md);
  for(let pass=0;pass<3;pass++){let moved=false;
    for(const k of FRONT_KEYS){let bx=null;
      for(const x of cand(k)){if(x.id===md[k])continue;const t=fit({...md,[k]:x.id});if(!t||t[k]!==x.id)continue;const v=val(t);if(v>bestV*1.0005){bestV=v;bx=t;}}
      if(bx){md=bx;moved=true;}}
    if(!moved)break;}
  try{md.eq=tr||mo?[]:eqFront(md,kind,s);}catch(_){md.eq=[];}
  return md;}
/* ---------- factory ---------- */
const TECH={
  tools:{name:'Станочный парк',max:4,lv:[{y:1897,name:'Токарные и фрезерные станки',hrs:0.8,F:800,v:160},{y:1904,name:'Специальные станки под деталь',hrs:0.62,F:3000,v:320},{y:1911,name:'Многошпиндельные автоматы',hrs:0.5,F:9000,v:520},{y:1920,name:'Автоматические линии обработки',hrs:0.42,F:25000,v:700}],
    desc:'Станки делают детали быстрее и точнее — меньше часов на машину.'},
  elec:{name:'Электрификация цехов',max:2,lv:[{y:1900,name:'Групповой привод от электромотора',hrs:0.92,cap:1.05,F:1500,v:120},{y:1910,name:'Свой мотор у каждого станка',hrs:0.85,cap:1.1,F:6000,v:260}],
    desc:'Электромоторы вместо трансмиссий от паровой машины: светлые цеха, гибкая расстановка станков.'},
  parts:{name:'Взаимозаменяемые детали',max:1,lv:[{y:1908,name:'Калибры и допуски',hrs:0.75,F:4000,v:250,need:{tools:2},hist:[1908,'Cadillac']}],
    desc:'Любая деталь подходит к любой машине без подгонки напильником. В 1908 году Cadillac разобрал три машины, смешал детали и собрал снова — и получил за это приз Дьюара.'},
  line:{name:'Сборочная линия',max:2,lv:[{y:1901,name:'Поточная сборка на тележках',hrs:0.82,cap:1.25,F:1500,v:80,hist:[1901,'Olds']},{y:1913,name:'Движущийся конвейер',hrs:0.4,cap:2.0,F:15000,v:420,need:{parts:1,elec:1},hist:[1913,'Ford'],flex:1,y0:1913}],
    desc:'Машина едет к рабочему. Конвейер в разы ускоряет сборку, но каждая дополнительная модель на нём стоит эффективности.'},
  school:{name:'Школа мастеров',max:1,lv:[{y:1905,name:'Обучение рабочих',hrs:0.92,F:3000,v:0,pw:15}],desc:'Обученные рабочие меньше ошибаются и быстрее осваивают новые модели.'},
  qc:{name:'Контроль качества',max:4,lv:[{y:1900,name:'Отдел технического контроля',def:0.05,F:1500,v:30},{y:1908,name:'Испытательный стенд',def:0.03,F:6000,v:60},{y:1920,name:'Заводская лаборатория',def:0.015,F:20000,v:90},{y:1950,name:'Статистический контроль качества',def:0.008,F:60000,v:120}],
    desc:'Меньше брака — меньше гарантийных ремонтов и лучше репутация.'},
  foundry:{name:'Литейка и моторный цех',max:1,lv:[{y:1905,name:'Свои отливки и моторы',mat:0.82,F:20000,v:150,hist:[1917,'Ford River Rouge']}],desc:'Моторы делаются на заводе, а не покупаются у поставщика: мотор дешевле на 18%.'},
  press:{name:'Кузовной пресс',max:1,lv:[{y:1914,name:'Штампованный стальной кузов',hrs:0.88,mat:0.85,F:40000,v:260,hist:[1914,'Dodge / Budd']}],desc:'Кузов штампуют из стали, а не собирают из дерева: дешевле и прочнее.'},
  paint:{name:'Быстросохнущая эмаль',max:1,lv:[{y:1924,name:'Нитроэмаль вместо лака',hrs:0.93,cap:1.1,F:8000,v:120,hist:[1924,'General Motors (Duco)']}],desc:'Покраска за часы вместо недель: склады краски и сушильные цеха больше не нужны.'},
  // 0.61 (ТЗ, раздел 6): завод после 1926 года. Год — из источника (claude/issledovanie-0.61.md); множители, цены — оценка игры
  carb:{name:'Твердосплавный инструмент',max:1,lv:[{y:1927,name:'Резцы из твёрдого сплава',hrs:0.9,F:40000,v:300,need:{tools:3},hist:[1927,'Krupp (Widia)']}],
    desc:'Спечённый карбид вольфрама режет сталь в несколько раз быстрее быстрорежущей стали — станки успевают больше. Krupp вывел сплав «Видиа» на рынок в 1926–1927 годах, General Electric свой «Карболой» — в 1928-м.'},
  bigpress:{name:'Большие прессы',max:1,lv:[{y:1935,name:'Цельная стальная крыша',hrs:0.95,mat:0.96,F:120000,v:400,need:{press:1},hist:[1935,'General Motors (Fisher Body)']}],
    desc:'Широкий стальной лист и мощные прессы: крыша — одной штамповкой, без деревянной вставки с тканью. Кузов прочнее и тише, а собирать его быстрее. У General Motors — с машин 1935 модельного года. Штампы под каждую модель свои: переналадка под новую модель дороже на 20 %.'},
  auto:{name:'Автоматизация',max:2,lv:[{y:1951,name:'Автоматические линии: деталь сама идёт от станка к станку',hrs:0.85,cap:1.12,F:250000,v:900,need:{line:2,tools:4},hist:[1951,'Ford (Кливленд)']},
      {y:1955,name:'Станки с программным управлением',hrs:0.96,F:200000,v:250,hist:[1952,'MIT']}],
    desc:'В 1947 году Форд завёл отдел автоматизации, в 1951-м построил моторный завод в Кливленде: блоки цилиндров идут по линии без рук. Плата — линия сделана под одну деталь: переналадка завода под новую модель дороже в полтора раза. Станок, читающий размеры с перфоленты (показан в 1952 году, серийные — с 1955-го), возвращает гибкость: переналадка — дороже лишь на пятую часть.'},
  credit:{name:'Продажа в кредит',max:1,lv:[{y:1919,name:'Своя кредитная компания',F:25000,v:0,dem:0.15,hist:[1919,'General Motors (GMAC)']}],desc:'Покупатель платит частями: спрос выше на 15%, но касса ждёт денег дольше.'}
};
const TECH_ORDER=['tools','carb','elec','parts','line','auto','school','qc','foundry','press','bigpress','paint','credit'];
function techLv(s,k){return (s.tech&&s.tech[k])||0;}
function techNext(s,k){const d=TECH[k],l=techLv(s,k);return l<d.max?d.lv[l]:null;}
function techEarly(s){const l=s.rd?s.rd.lvl:1;return (l>=10?5:l>=7?4:l>=5?3:l>=4?2:l>=3?1:0)+(bn('convEarly',0)?1:0);}
function techOpen(s,k){const nx=techNext(s,k);if(!nx)return false;if(nx.y>s.y+techEarly(s))return false;if(nx.need)for(const r in nx.need)if(techLv(s,r)<nx.need[r])return false;return true;}
function techCost(s,k){const nx=techNext(s,k);if(!nx)return 0;return Math.round((nx.F+nx.v*s.cap)*cpi(s)*(k==='line'&&techLv(s,k)===1?1/bn('lineCost'):1)*techCatch(s,k)*aheadCostK((nx.y||1895)-s.y)/100)*100;}   // 0.51: раньше своего года — дороже
function techMul(s,key){let m=1;for(const k in TECH){const l=techLv(s,k);for(let i=0;i<l;i++){const v=TECH[k].lv[i][key];if(v!==undefined)m*=v;}}return m;}
function defectRate(s){const l=techLv(s,'qc'),d=l?TECH.qc.lv[l-1].def:0.08;return typeof planLeap80==='function'&&planLeap80(s)?d*1.25:d;}   /* 0.80 (8.48): «большой скачок» — торопливая работа, брака больше на четверть (оценка) */
// До 0.51 каждая модель сверх первой прибавляла 12 % часов всем машинам завода с движущимся конвейером; в 0.51 штраф снимали
// «свои линии». С 0.60 (правка автора 23 ноября) нет ни линий, ни штрафа: число моделей на часы не влияет.
// pen — множитель задан снаружи (расчёт «что если»).
function hoursPerCar(md,s,pen){const conv=techLv(s,'line')===2,mo=isMoto(md),mk=mo&&typeof motoHrsK==='function'?motoHrsK(s):1;
  const pk=pen!=null?pen:1;   // 0.60: штрафа за число моделей нет — каждая модель собирается в своём цехе (13c-lines.js)
  // в Америке станков на рабочего больше: машина требует меньше часов
  return Math.max(60*complexity(md),4500*(s.country==='us'?0.66:1)*complexity(md)*Math.pow(techMul(s,'hrs'),0.72)*pk*labLearn(md)*labRate(modelVol(md))*(typeof scale60==='function'?scale60(md,s):1)*(md.ramp>0?1.5:1)*(s.hrsK||1)*mk*outsrcK(md,s,'hrs'));}
function hoursPerWorker(s){return (s.y<1915?250:s.y<1921?235:215)*WAGE_POL[s.wagePol||'market'].prod*bn('workerEff')*(s.strikeNow?0.5:1)*(s.green>0?1-GREEN_K*s.green:1);}   // 0.76: новички у конвейера (10m-econ76.js)
function capEff(s){return s.cap*techMul(s,'cap')*(s.shifts>1?1.85:1)*bn('lineCap')*(convRebuild(s)?0.75:1)*techTroubleK(s)*(typeof w2CapK==='function'?w2CapK(s):1)*(typeof suCapK==='function'?suCapK(s):1);}
// 0.33: завод один — мотоциклы делают в тех же цехах (места мотоцикл занимает в 7–10 раз меньше машины)
function mcapEff(s){return capEff(s);}
// загрузка завода в прошлом месяце: занятые места (машины и мотоциклы — по трудоёмкости, военная продукция) к мощности
function capUtil(s){const L=s&&s.last;if(!L)return 0;return Math.min(1,(L.capUsed!=null?L.capUsed:L.made||0)/Math.max(1,capEff(s)));}
// станки, конвейер и электромоторы делают цех производительнее — но и дороже: место в цеху стоит больше
function capUnitCost(s){return Math.round(1500*cpi(s)*(1+0.12*techLv(s,'tools')+0.08*techLv(s,'elec'))*Math.pow(techMul(s,'cap'),0.6)*bn('lineCost')*outsrcS(s,'cap')*worldCapK(s));}
function plantOverhead(s){return s.plantVal*0.009+30*cpi(s)*(1+s.workers/150);}
/* ---------- sales network ---------- */
// Дилер — независимый торговец в своём городе: покупает у завода машины со скидкой (16% цены), продаёт их,
// держит мастерскую и запчасти. Завод платит за разъездных агентов, вывеску, демонстрационную машину и выучку механика.
// Сколько городов нужно, чтобы вашу машину можно было купить по всей стране, — DEALER_NEED; в больших городах дилеров
// несколько, поэтому всего сеть не больше ~1,3 от этого числа. Лишних дилеров не бывает: им негде торговать.
// За границей всё начинается с импортёра, потом — своё отделение, потом — сборочный завод (так шёл Ford: агент
// Персиваль Перри в Англии 1904, отделение Ford of Britain 1909, сборка в Траффорд-парке 1911).
function dealerNeed(c,s){return tabAt(DEALER_NEED[c],yf(s));}
// Сколько машин в месяц продаёт новый дилер; большой — с продавцами, гаражом и складом — втрое-вчетверо больше
function dealerTP(s){return tabAt(DEALER_TP,yf(s));}
function dealerTPmax(s){return dealerTP(s)*3.5;}
// Представительство за границей: импортёр берёт свою долю и торгует только в больших городах;
// своё отделение — вся страна и никаких посредников; сборочный завод собирает машины из комплектов: пошлина и доставка меньше, машины «свои»
// 0.21: сборка из комплектов (пошлина только на детали, 6–9 мес.) и свой завод в стране (как местная марка, 12–24 мес.)
const IMP_LV=[{n:'Нет'},{n:'Импортёр',cut:0.08,cap:0.4,pen:0.3,ad:0.35,tar:1,ship:1},{n:'Своё отделение',cut:0,cap:1.3,pen:0.22,ad:0.5,cost:40000,up:600,tar:1,ship:1,mo:2},
  {n:'Сборка из комплектов',cut:0,cap:1.3,pen:0.14,ad:0.6,cost:200000,up:3000,tar:0.6,ship:0.5,y:1904,mo:[6,9]},
  {n:'Свой завод',cut:0,cap:1.3,pen:0.05,ad:0.7,cost:900000,up:9000,tar:0,ship:0,y:1908,mo:[12,24]}];
function impLv(s,c){return c===s.country?9:(s.imp&&s.imp[c])||0;}
function impOf(s,c){return c===s.country?null:IMP_LV[impLv(s,c)||1];}
function impTar(s,c){const L=impOf(s,c);return L&&L.tar?L.tar:1;}
function impShip(s,c){const L=impOf(s,c);return L&&L.ship?L.ship:1;}
// Размер рынка страны (машин в год) — от него зависят цена отделения и завода
function impK(s,c){return clamp(Math.sqrt(((s.mkY&&s.mkY[c])||3000)/3000),1,12);}
function impCost(s,c,lv){if(lv===1)return Math.round(1000*cpi(s)/100)*100;return Math.round(IMP_LV[lv].cost*cpi(s)*impK(s,c)/1000)*1000;}
function impUpkeep(s,c){const L=impOf(s,c);return L&&L.up?L.up*cpi(s)*impK(s,c):0;}
// Сколько дилеров может быть в стране: дома — все города; у импортёра — только большие города
function dealerMax(s,c){const n=dealerNeed(c,s);if(c===s.country)return Math.ceil(n*1.3);const lv=impLv(s,c);return lv?Math.max(3,Math.ceil(n*IMP_LV[lv].cap)):0;}
function dealerRoom(s,c){if(s&&s.plan80)return 0;/* 0.80 (8.48): при плане дилеров нет */const mx=dealerMax(s,c),lim=typeof dealerSign==='function'?Math.min(mx,dealerSign(s,c)):mx;return Math.max(0,lim-dealerCount(s,c));}   // 0.76: договор подписывают, пока марку кормят продажи (10m-econ76.js)
// 0.27: дилеров не больше, чем позволяет способ торговли (импортёр — только большие города): лишние из наград, выставок и «шансов»
// не пропадают — салоны становятся больше (та же сеть продаёт больше машин). Раньше бывало «13 из 12 возможных».
function dealerFit(s){if(!s||!s.dealers)return;s.dcap=s.dcap||{};for(const c in s.dealers){const d=dealerCount(s,c);if(!d)continue;const mx=dealerMax(s,c);if(mx>0&&d>mx){const k=dealerMult(s,c);s.dcap[c]=+Math.max(k,Math.min(DLR_MULT_MAX,k*d/mx)).toFixed(3);s.dealers[c]=mx;}}}
// Новый дилер: демонстрационная машина со скидкой, вывеска, запас запчастей, выучка механика
function dealerCost(s){return Math.round(560*cpi(s)*(1+T(s)*0.02));}
// Сколько машин в месяц продаёт один дилер: новичок — dealerTP; большой салон с продавцами, гаражом и запасом машин — больше
// (множитель s.dcap[c], растёт, когда вы вкладываетесь в салоны дилеров); дома — на 30% больше (завод рядом)
const DLR_MULT_MAX=3.5;
function dealerMult(s,c){return Math.max(1,(s.dcap&&s.dcap[c])||1);}
function dealerTPc(s,c){return dealerTP(s)*dealerMult(s,c)*(c===s.country?1.3:1)*dTP(s,c);}
function dealerCapOf(s,c){return dealerCount(s,c)*dealerTPc(s,c);}
// Сколько дилеров ещё можно открыть, чтобы обслужить покупателей, ушедших ни с чем (не больше, чем осталось городов)
function dealersShort(s,c){const mk=s.last&&s.last.mk[c],tpc=dealerTPc(s,c),lost=(mk&&mk.lostDlr||0)-((s.dAdd&&s.dAdd[c])||0)*tpc;return lost>0.5?Math.min(dealerRoom(s,c),Math.ceil(lost/tpc)):0;}
// Салоны побольше: +25% продаж на каждого дилера (продавцы, гараж, запас машин в кредит) — когда городов уже не осталось
function dealerGrowCost(s,c){return Math.round(dealerCount(s,c)*0.25*dealerCost(s)/10)*10;}
function dealerGrowOk(s,c){return dealerCount(s,c)>0&&dealerMult(s,c)<DLR_MULT_MAX;}
function dealerGrow(s,c){if(!dealerGrowOk(s,c)||warCut(s,c))return false;const cost=dealerGrowCost(s,c);if(noPay(s,cost))return false;s.cash-=cost;s.dcap=s.dcap||{};
  const was=dealerCapOf(s,c);s.dcap[c]=+Math.min(DLR_MULT_MAX,dealerMult(s,c)+0.25).toFixed(3);s.dAdd=s.dAdd||{};s.dAdd[c]=(s.dAdd[c]||0)+(dealerCapOf(s,c)-was)/dealerTPc(s,c);
  (s.models||[]).forEach(m=>{if(m.status==='prod'&&(m.lostD||0)>0.2&&(m.dlrK??1)<1)m.dlrK=Math.min(1,m.dlrK*1.2);});
  const where=c!==s.country?' ('+COUNTRIES[c].name+')':'';addLog(`Дилеры${where} расширили салоны: сеть продаёт до ${fmtN(dealerCapOf(s,c))} ${word82(dealerCapOf(s,c),'машин','g')} в месяц (было ${fmtN(was)}).`,'good');
  pendingToasts.push(`🏪 Салоны дилеров${where}: до ${fmtN(dealerCapOf(s,c))} ${word82(dealerCapOf(s,c),'машин','g')} в месяц`);return true;}
// Сколько раз расширить салоны, чтобы обслужить всех ушедших покупателей
function dealerGrowSteps(s,c){const mk=s.last&&s.last.mk[c],d=dealerCount(s,c),lost=(mk&&mk.lostDlr||0)-((s.dAdd&&s.dAdd[c])||0)*dealerTPc(s,c);if(lost<=0.5||!d)return 0;
  return Math.min(Math.ceil((DLR_MULT_MAX-dealerMult(s,c))/0.25-1e-9),Math.ceil(lost/(d*0.25*dealerTP(s)*(c===s.country?1.3:1))));}
// Открыть дилеров в новых городах: деньги, журнал и сразу поправка прогноза — завод сделает машины и для новых дилеров
function buyDealers(s,c,n){if(warCut(s,c))return 0;const dc=dealerCost(s);n=Math.min(Math.floor(n),Math.floor((s.cash+(typeof payRoom==='function'?payRoom(s):0))/dc),dealerRoom(s,c));if(n<1)return 0;
  const was=dealerCount(s,c),r0=reachOf(s,c),k=was>0?(was+n)/was:2;s.cash-=n*dc;s.dealers[c]=was+n;s.dAdd=s.dAdd||{};s.dAdd[c]=(s.dAdd[c]||0)+n;const r1=reachOf(s,c);
  (s.models||[]).forEach(m=>{if(m.status==='prod'&&(m.lostD||0)>0.2&&(m.dlrK??1)<1)m.dlrK=Math.min(1,m.dlrK*k);});
  const where=c!==s.country?' ('+COUNTRIES[c].name+')':'';
  addLog(`Открыто ${fmtN(n)} ${pluralT(n,'дилер','дилера','дилеров')} в новых городах${where}: ваши машины теперь видят ${Math.round(r1*100)}% покупателей${r1>r0+0.005?` (было ${Math.round(r0*100)}%)`:''}.`,'good');
  pendingToasts.push(`🏪 +${fmtN(n)} ${pluralT(n,'дилер','дилера','дилеров')}${where}: покупателей видят ${Math.round(r1*100)}%`);
  return n;}
// Представительство за границей: договор с импортёром → своё отделение → сборочный завод
function impUp(s,c){const lv=impLv(s,c);if(c===s.country||lv>=4||impBuilding(s,c)||licOn(s,c)||(s.lic&&s.lic[c]))return false;if(lv>=2&&typeof intIn==='function'&&intIn(s,c)&&!(typeof intShort80==='function'&&intShort80(s,c)))return false;/* 0.40: поглощённая марка уже строит на месте; 0.80 (8.44): пока её завода хватает (105s-cost80.js) */const L=IMP_LV[lv+1],cost=impCost(s,c,lv+1);
  if(noPay(s,cost)||(L.y&&s.y<L.y)||warCut(s,c)||(lv+1<=2&&tradeBan(s,c)&&!(lv+1===2&&lv===1)))return false;
  // отделение, сборка и завод строятся месяцами (13b/105b): деньги сразу, уровень — когда достроят
  const mo=impMonths(s,c,lv+1);if(mo>0){s.cash-=cost;s.impB=s.impB||{};s.impB[c]={lv:lv+1,left:mo,t:mo};addLog(`${COUNTRIES[c].name}: ${lv+1===2?'открываем своё отделение':lv+1===3?'строим цех сборки из комплектов':'строим свой завод'} — ${money(cost)}, ${mo} мес.`,'good');return true;}
  s.cash-=cost;s.imp=s.imp||{};s.imp[c]=lv+1;const C=COUNTRIES[c];(s.impSince=s.impSince||{})[c]=s.impSince[c]??mi(s);
  if(lv+1===1){s.dealers[c]=Math.max(dealerCount(s,c),2);addLog(`${C.name}: подписан договор с импортёром. Он берёт ${Math.round(IMP_LV[1].cut*100)}% цены и продаёт ваши машины через агентов в больших городах.`,'good');pendingToasts.push('🤝 Импортёр: '+C.name);}
  else if(lv+1===2){s.plantVal+=cost*0.3;addLog(`${C.name}: открыто своё отделение «${s.company}». Посредник больше не берёт свою долю, дилеров можно открыть по всей стране.`,'good');pendingToasts.push('🏢 Отделение: '+C.name);}
  else{s.plantVal+=cost*0.6;addLog(`${C.name}: сборочный завод собирает машины из комплектов. Пошлина за комплекты ниже, доставка дешевле, а покупатели считают машины своими.`,'good');pendingToasts.push('🏭 Сборочный завод: '+C.name);}
  return true;}
// Во сколько месяцев окупится следующий шаг за границей: отделение возвращает долю импортёра и открывает всю страну,
// сборочный завод снижает пошлину (машины дешевле для покупателя) и доставку
function impPayback(s,c){const lv=impLv(s,c);if(lv<1||lv>=4||impBuilding(s,c)||warCut(s,c)||(s.lic&&s.lic[c])||(IMP_LV[lv+1].y&&s.y<IMP_LV[lv+1].y))return Infinity;if(lv>=2&&typeof intIn==='function'&&intIn(s,c))return Infinity;/* 0.40: своя марка уже строит на месте */const sold=(s.dsm&&s.dsm[c])||0;if(sold<1)return Infinity;
  const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return Infinity;const P=act.reduce((a,m)=>a+m.price,0)/act.length;
  const cost=impCost(s,c,lv+1),up=impUpkeep({...s,imp:{...(s.imp||{}),[c]:lv+1}},c);
  const du=tradeRule(c,s.country,tNow(s)).duty||0,nx=IMP_LV[lv+1],cu=IMP_LV[lv];
  const gain=lv===1?sold*P*IMP_LV[1].cut*1.3:sold*(P*du*((cu.tar??1)-(nx.tar??1))*0.6+shipCostTo(s,c)*((cu.ship??1)-(nx.ship??1)))+sold*P*0.05*((cu.pen||0)-(nx.pen||0));
  return gain>up?cost/(gain-up):Infinity;}
// первые агенты (до ~1905) — велосипедные мастерские и каретники: берут машины на комиссию и заводу почти ничего не стоят
function dealerUpkeep(s,c){return 22*cpi(s)*(c?dealerMult(s,c):1)*clamp(0.4+0.06*(yf(s)-1895),0.4,1);}
function dealerCount(s,c){return (s.dealers&&s.dealers[c])||0;}
// пошлина страны для ваших машин (без учёта способа ввоза) и доставка — 105b-trade.js
function tariffAt(c,s){const r=tradeRule(c,s.country,tNow(s));return r.ban?0:(r.duty||0);}
function shipCost(s){return 60*cpi(s);}
// Сеть живёт сама: когда покупателей больше, чем успевают обслужить, дилеры понемногу нанимают продавцов сами (до +25%);
// дома к марке, которая хорошо продаётся, новые города просятся сами (за границей сеть растит импортёр или ваше отделение)
function dealersMonth(s,r){s.dcap=s.dcap||{};s.dsm=s.dsm||{};s.dAdd={};
  for(const c in s.dealers){const d=dealerCount(s,c);if(!d)continue;const mk=r.mk[c]||{},sold=mk.sold||0,lost=mk.lostDlr||0,k=dealerMult(s,c);
    if(lost>0.5&&k<1.25)s.dcap[c]=+Math.min(1.25,k*1.01).toFixed(3);
    const sm=s.dsm[c]=s.dsm[c]===undefined?sold:s.dsm[c]*0.75+sold*0.25,spd=sm/d,v=tabAt({1895:0.25,1905:0.4,1913:0.8,1920:1.2,1929:1.5},yf(s)),room=dealerRoom(s,c);
    if(c===s.country&&mi(s)>=12&&room>0&&spd>3*v&&(s.models||[]).some(m=>m.status==='prod')){const n=Math.max(1,Math.round(room*0.01));s.dealers[c]=d+n;
      if(mi(s)-(s.dlrSaid||-99)>=12){s.dlrSaid=mi(s);addLog(`Торговцы сами просятся в дилеры: ${fmtN(n)} ${pluralT(n,'новый город','новых города','новых городов')}${c!==s.country?' ('+COUNTRIES[c].name+')':''}. Марка, которая хорошо продаётся, нужна всем.`,'good');}}
    if(typeof dealersLeave==='function')dealersLeave(s,r,c,sold);}}
/* ---------- finance ---------- */
function stockValue(s){return s.models.reduce((a,m)=>a+m.stock*matCost(m,s),0);}
function companyValue(s){const pr=(s.hist.profit||[]).slice(-12),avg=pr.length?pr.reduce((a,b)=>a+b,0)/pr.length:0;return s.cash-s.loan+s.plantVal+stockValue(s)+arTotal(s)+(typeof invValue==='function'?invValue(s)+finTotal(s):0)+Math.max(0,avg*12*7)+(typeof maHoldValue==='function'&&s.hold&&s.hold.length?maHoldValue(s):0);}
// Кредит под залог завода и склада; в кризисы банки урезают лимит (13b-economy.js: creditState)
// 0.21: в послевоенный спад и в крах 1929 года банки прежде всего режут кредит тем, у кого долг велик по сравнению с прибылью
function levCut(s,cs){if(cs.k!=='tight'&&cs.k!=='crash'||!(s.loan>0))return 1;const pr=((s.hist&&s.hist.profit)||[]).slice(-12),py=Math.max(1,pr.reduce((a,b)=>a+b,0)),lev=s.loan/py;
  return lev>1?clamp(1-0.25*(lev-1),0.35,1):1;}
function maxLoan(s){const cs=creditState(s);return Math.round((0.6*(s.plantVal+stockValue(s))+(typeof arBank==='function'?arBank(s):0)+15000*cpi(s))*cs.lim*levCut(s,cs)*bn('loan')/1000)*1000;}   /* 0.80 (8.43): банк даёт и под долги дилеров — лимит растёт вместе с оборотом (13y-cash80.js) */   // bn('loan') — 0.35: финансисту банки дают больше
function devCost(md,s){s=s||G;return Math.round(((isMoto(md)?400:1500)+designEffort(md)*35)*cpi(s)*(1+T(s)*0.03)*bn('devCost')*outsrcK(md,s,'dev')*(studyIns(md,s)?0.8:1)*(typeof prog60==='function'?prog60(md,s):1)/100)*100;}   // 0.76: штампы и линии массовой машины (10m-econ76.js)
function devMonths(md){return Math.max(1,Math.round((2+Math.ceil(designEffort(md)/32))*bn('devTime')*outsrcK(md,G,'dev')*kitK(G,'dev'))-(studyIns(md)?1:0));}
/* 0.51: оснастка — по масштабу завода и по новизне модели (ТЗ 0.51, тема 2: «смена модели стоит заводу переоснащения»).
   Раньше оснастка стоила тысячи долларов при заводе в десятки миллионов, и новая модель каждый год была почти бесплатной. В истории
   переход Ford с Model T на Model A (1927) — полгода без выпуска и $100–250 млн. Теперь у оснастки есть нижняя планка: RETOOL_K
   стоимости завода × новизна × доля мощностей под модель. Новизна — доля крупных узлов, которых нет ни у одной вашей модели в серии
   или распродаже (мотор 35 %, рама 25 %, кузов 20 %, коробка 10 %, тормоза и колёса по 5 %): обновить кузов дёшево, сменить всё —
   дорого. Первая модель фирмы стоит по-прежнему: завода ещё нет. */
const RETOOL_K=0.18,RETOOL_W={e:0.35,c:0.25,b:0.2,g:0.1,k:0.05,w:0.05};
function retoolNovelty(md,s){const L=(s.models||[]).filter(m=>m!==md&&m.id!==md.id&&(m.status==='prod'||m.status==='sale')&&isMoto(m)===isMoto(md));if(!L.length)return 1;
  let best=1;L.forEach(m=>{let d=0;for(const k in RETOOL_W)if(m[k]!==md[k])d+=RETOOL_W[k];if(d<best)best=d;});return best;}
function retoolShare(md,s){let v=0;try{v=md.vol>0&&md.id>0&&md.status==='prod'?md.vol:forecastDemand(md,s);}catch(_){errQuiet(_);}return clamp(v*complexity(md)/Math.max(1,s.cap||1),0.1,1);}
function toolingBase(md,s){return Math.round(((isMoto(md)?250:800)+300*complexity(md))*cpi(s)*(techLv(s,'line')===2?4:techLv(s,'tools')>=2?2:1)/100)*100;}
/* 0.80 (ТЗ 8.34): оснастка — от выпуска этой модели и её новых узлов, а не от стоимости всего завода: мотоциклетные цеха, склады,
   гоночный отдел и отделения за границей в расчёт не входят, и «не меньше десятой части завода» больше нет. Считается от цены
   мощностей, которые модель займёт (её выпуск × трудоёмкость × цена места в цехе). */
function toolingUnits(md,s){let v=0;try{v=typeof progVol80==='function'?progVol80(md,s):(md.vol>0&&md.id>0&&md.status==='prod'?md.vol:forecastDemand(md,s));}catch(_){errQuiet(_);}
  const cx=complexity(md)*(isMoto(md)&&typeof motoCxK==='function'?motoCxK(s):1);return Math.max(0,Math.min(v*cx,Math.max(1,typeof capEff==='function'?capEff(s):s.cap||1)));}
function toolingCost(md,s){const base=toolingBase(md,s);if(!s||!(s.plantVal>0)||md.legend)return base;return Math.max(base,Math.round(RETOOL_K*retoolTechK(s)*capUnitCost(s)*toolingUnits(md,s)*retoolNovelty(md,s)/100)*100);}
// 0.61: большие прессы и автоматические линии делаются под одну модель — переналадка дороже (штампы, линии «под деталь»);
// станки с программой возвращают гибкость. Источник: автоматические линии «не переносили даже малых перемен конструкции» (claude/issledovanie-0.61.md)
function retoolTechK(s){const a=techLv(s,'auto');return (techLv(s,'bigpress')?1.2:1)*(a>=2?1.2:a>=1?1.5:1);}
function qLabel(r){return r<0.85?['Хуже соперников','bad']:r<1.08?['Как у соперников','warn']:['Лучше соперников','good'];}
function totalSold(s){return s.models.reduce((a,m)=>a+(isMoto(m)?0:m.totalSold),0)+(s.milTotal||0);}   // 0.24: и машины для армии (0.32: мотоциклы — отдельно)
function motoSold(s){return s.models.reduce((a,m)=>a+(isMoto(m)?m.totalSold||0:0),0)+(s.mmilTotal||0);}
function addLog(text,kind=''){G.log.push({d:dstr(G),text,kind});if(G.log.length>400)G.log.shift();}
// 0.36: город компании — по основателю (Фрезе — Петербург) и по эпохе: Петербург с осени 1914 года — Петроград, с 1924-го — Ленинград
function cityOf(s){const P=s&&PIONEERS[s.pioneer],C=s&&COUNTRIES[s.country];let n=(P&&P.c===s.country&&((typeof heroCity==='function'&&heroCity(s.pioneer,(s.y||1895)+(s.m||0)/12))||P.city))||(C?C.city:'');
  if(n==='Петербург'){const t=(s.y||1895)+(s.m||0)/12;n=t>=1924.08?'Ленинград':t>=1914.66?'Петроград':'Петербург';}return n;}
function hostName(c){return c==='intl'?'Международная':(COUNTRIES[c]?COUNTRIES[c].name:({be:'Бельгия',es:'Испания',mc:'Монако',at:'Австрия',ch:'Швейцария'}[c]||c));}
const fmtN=n=>{n=Math.round(n);return Math.abs(n)>=1e6?(n/1e6).toFixed(n>=1e7?1:2).replace('.',',')+' млн':Math.abs(n)>=1e4?Math.round(n/1000)+' тыс.':n.toLocaleString('ru-RU');};
function lastOf(arr,y,f){const a=arr.filter(x=>x.y<=y&&(!f||f(x)));return a[a.length-1];}
// 0.60, этап 5: opt.y0 — год старта по выбору игрока; у героев истории год и активы — из HERO_START (01e-start60.js, 10h-start60.js)
function newGame(pioneer,country,company,diff,firstName,opt){
  const C=COUNTRIES[country],ST=startPlan(pioneer,country,opt);
  const comps={};for(const k in COMPS)comps[k]=COMPS[k].map((a,i)=>({name:a.n,color:COMP_COLORS[i%COMP_COLORS.length],last:0,yr:0,prev:0}));
  const mcomps={};for(const k in MCOMPS)mcomps[k]=MCOMPS[k].map((a,i)=>({name:a.n,color:COMP_COLORS[(i+3)%COMP_COLORS.length],last:0,yr:0,prev:0}));
  const mname=(firstName||'').trim()||'Тип 1';
  G={v:8,diff:diff||'normal',rd:{lvl:1,projs:[],upg:{},early:[]},drivers:[],contracts:{},pioneer,y:ST.y,m:ST.m,country,company:company||PIONEERS[pioneer].co,cash:0,loan:0,
     cap:ST.cap,capBuild:[],plantVal:0,shifts:1,workers:Math.max(6,Math.round(ST.cap*4)),staffAuto:true,wagePol:'market',tech:{},techBuild:null,dealers:{[country]:1},imp:{},dcap:{},ad:30,rep:30,wh:Math.max(12,Math.round(ST.cap*4)),whBuild:[],
     military:false,strikeNext:false,supplyNext:1,nextId:2,comps,mcomps,lines:{car:1},pw:{},rv:{},orders:[],tenders:[],shows:{},showFx:{},medals:[],raceDone:{},raceLog:[],season:{},cres:{},rdept:0,titles:[],ach:{},firsts:{},papers:[],ui:{},
     models:[{id:1,name:mname,e:'e1',g:'g2',c:'c1',k:'k1',b:'b1',t:'t1',w:'w2',paint:'#1b1d22',price:1000,plan:'auto',status:'prod',devLeft:0,launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0}],
     hist:{cash:[],sales:[],market:[],profit:[],share:[]},peak:{year:0,share:{}},yearSold:0,last:null,log:[],pending:[],seen:{},over:false};
  if(DIF().helper)G.helper={on:1};
  if(!ST.legacy){G.y0=ST.y+ST.m/12;startTech(G,ST.y,ST.big);}
  if(ST.late)G.lateStart=1;   // 0.72: малый завод своего героя после 1960 года
  if(ST.org)G.origin=ST.org;   // 0.77: из какого дела пришла новая фирма (10n-origin77.js)
  // места большого завода — так, чтобы с его техникой выходил выпуск из источника (поток и станки умножают выпуск на место)
  if(!ST.legacy&&ST.big){try{const k=capEff(G)/G.cap;if(k>1.01)G.cap=Math.max(BIG_CAP,Math.round(ST.cap/k));}catch(e){console.warn('startCap',e);}}
  G.plantVal=G.cap*capUnitCost(G);
  G.cash=Math.round(ST.cash*bn('cash')*DIF().cash);G.rep=bn('rep',ST.rep);
  // 0.43: первая модель — легенда марки, если она ровесница старта и все её детали уже есть («Вело» Бенца 1895, «Яковлев и Фрезе» 1896).
  // Отзыв: «очень странно, что я начинаю игру с „Тип 1“, а не легендарной модели, которая также базовая и идентична»
  // (герою, который входит не в 1895 году, машину подбирают по рынку его года — парк и спрос нужны до подбора)
  if(!ST.legacy){G.fleet={};G.mkY={};for(const c in COUNTRIES){G.fleet[c]=fleetHist(c,yf(G));const R=mkCountry(c,G,[]);G.mkY[c]=SEGK.reduce((a,g)=>a+R.segs[g].inc,0)*12/SEASON[0];}
    G.dealers[country]=startDealers(G,country);}
  let SL=null;try{SL=ST.legacy?startLegend(G,firstName):startModel(G,ST,firstName);}catch(e){console.warn('startLegend',e);}
  const md=G.models[0];
  // 0.60, этап 5: герой с большим заводом — касса без числа из источника и штат на четверть мощности (10h-start60.js)
  // завод, который герой принимает на ходу: первая машина уже идёт потоком (vol), а у рабочих — год опыта на автомобилях (run)
  if(!ST.legacy&&ST.known){try{const q=heroVolCap(pioneer,ST.y,ST.m);if(q>0){md.vol=q;if(ST.HS.run)md.made=Math.round(q*12);}}catch(e){console.warn('startRun',e);}}
  if(!ST.legacy&&ST.cashEst){try{G.cash=Math.round(startCashEst(G,md)*bn('cash')*DIF().cash/1000)*1000;}catch(e){console.warn('startCash',e);}}
  if(!ST.legacy&&ST.big){try{G.workers=Math.max(6,Math.ceil(hoursPerCar(md,G)*capEff(G)*START_STAFF_K/hoursPerWorker(G)));}catch(e){console.warn('startStaff',e);}}
  // 0.80 (613): цех героя с первого дня работает на свою мощность — себестоимость и цену первой машины считаем при этом выпуске,
  // а не при одной машине в месяц (иначе надбавки малой серии поднимали цену выше цены класса: Hyundai 1968, Tata 1954)
  if(!ST.legacy&&!md.vol){try{md.vol=Math.max(1,Math.round(capEff(G)/Math.max(0.2,complexity(md))));}catch(e){console.warn('startVol',e);}}
  md.price=ST.legacy?Math.round(refPrice(md,G)/10)*10:startPrice(G,md,ST.big);
  G.dealers[country]=ST.legacy?Math.max(1,Math.round(dealerNeed(country,G)/3)):startDealers(G,country);
  if(ST.late){try{G.dealers[country]=Math.max(10,Math.min(G.dealers[country],Math.round(capEff(G)/15)));}catch(_){errQuiet(_);}}   // 0.72: дилеров — под выпуск завода (около пятнадцати машин на дилера в месяц), а не под кассу
  G.fleet={};G.mkY={};for(const c in COUNTRIES){G.fleet[c]=fleetHist(c,yf(G));const R=mkCountry(c,G,[]);G.mkY[c]=SEGK.reduce((a,g)=>a+R.segs[g].inc,0)*12/SEASON[0];}
  G.maV=30;try{awInit(G,true);}catch(_){errQuiet(_);}
  const P=PIONEERS[pioneer];
  if(!ST.legacy&&ST.known){G.aw=G.aw||{};G.aw[country]=1;}   // 0.60, этап 5: марку, которую герой принимает, дома уже знают
  if(!ST.legacy){startIntroLog(G,ST,P,md,SL);try{ownSync(G);}catch(_){errQuiet(_);}return;}
  startLead(ST);
  addLog(`${P.name==='Свой персонаж'?'Вы основали':P.name+' основал'} компанию «${G.company}», ${cityOf(G)}. В мастерской ${G.workers} ${word82(G.workers,'рабочих')}, первая модель — «${md.name}»${SL?' (легенда марки)':''}, дилеров — ${G.dealers[country]}.`,'hist');
  if(country==='uk')addLog('По закону перед автомобилем должен идти человек с красным флагом. Продажи пока скромные.','hist');
  if(country==='us')addLog('Богатых семей в Америке много, но дороги плохи и машины пока в диковинку. Во Франции они уже в моде — там стоит найти импортёра.','hist');
  if(country==='it')addLog('Богатых семей в Италии немного, и свой рынок крошечный. Покупателей в разы больше во Франции и Германии — найдите там импортёров.','hist');
  try{ownSync(G);}catch(_){errQuiet(_);}   // 0.51, этап 4в: свои узлы прошлой партии — долой
  if(country==='ru')addLog('Машин в России — десятки: покупают великие князья, купцы-миллионщики и казна. Дорог нет, полгода снег и распутица, ввоз из-за границы облагается пошлиной. Основной рынок — Франция и Германия: найдите там импортёров, а дома держитесь заказов казны.','hist');
}
