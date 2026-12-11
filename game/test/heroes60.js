// 0.60, этап 6, часть 2 — герои новых стран: Швеция, Чехословакия, Япония. node game/test/heroes60.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
START1895=false;
const CAR=['erikson','volvo','ledwinka','hashimoto','toyoda'],MOTO=['laurin','janecek','honda'];
CK(CAR.concat(MOTO).every(k=>PIONEERS[k]&&PIONEERS[k].name&&PIONEERS[k].bio&&PIONEERS[k].co&&HERO_START[k]&&HERO_START[k].lead&&PIONEERS[k].plus.length>=2&&PIONEERS[k].minus.length>=1),'у восьми героев есть имя, фирма, справка, сильные и слабые стороны и строка старта');
CK(CAR.every(k=>!!PIONEERS[k].role&&!PIONEERS[k].moto)&&MOTO.every(k=>PIONEERS[k].moto===1&&HERO_START[k].moto===1),'пять — автомобильные, три — на пути «Мотоциклы»');
CK(CAR.concat(['laurin','janecek']).every(k=>{const cp=heroBrand(k);return cp&&cp.pk===k;}),'у героя — своя автомобильная марка в таблице соперников (Лаурин и Клемент — Škoda, Янечек — Jawa)');
CK(MOTO.every(k=>(MCOMPS[PIONEERS[k].c]||[]).some(x=>x.pk===k)),'у мотоциклетных героев — своя мотомарка');
const WANT={erikson:[1897,5],volvo:[1927,3],ledwinka:[1897,5],hashimoto:[1911,6],toyoda:[1935,10]};let bd=[],e='';
for(const k of CAR){try{seed(181);BOTS_OFF=false;newGame(k,PIONEERS[k].c,'','normal','');const s=G,c=s.country,md=s.models[0];
    if(s.y!==WANT[k][0]||s.m!==WANT[k][1])bd.push(k+':год '+s.y+'/'+s.m);
    if(c!==PIONEERS[k].c)bd.push(k+':страна');
    if((COMPS[c]||[]).some(cp=>cp.pk===k&&!pkIs(cp,s)))bd.push(k+':марка-соперник');
    if(!md||!(md.price>0)||!(s.cash>0))bd.push(k+':машина/касса');
    for(let i=0;i<12;i++){s.pending=[];step();}if(s.over)bd.push(k+':разорение за год');
  }catch(x){e+=k+': '+x.message+'; ';}}
BOTS_OFF=true;CK(!bd.length&&!e,'пять автомобильных героев: свой год и месяц, своя страна, своей марки среди соперников нет, год без решений — без ошибок '+bd.join(',')+' '+e);
seed(181);newGame('volvo','se','','normal','');{const s=G;CK(s.cap===35&&s.cash===Math.round(322000*bn('cash')*DIF().cash)&&s.rep>=50,'Вольво: цех по 297 машинам 1927 года (35 в месяц), касса — акции и кредит SKF ($322 000), марку знают');}
// 0.60, этап 13: у «Вольво» в феврале 1928 года выходит грузовик LV Serie 1 на моторе и коробке «Якоба» (по истории)
seed(181);newGame('volvo','se','','normal','');{const s=G;for(let i=0;i<11;i++){s.pending=[];step();}const t=s.models.find(m=>m.name==='LV Serie 1');const f=s.models[0];
  CK(t&&isTruck(t)&&t.status==='prod'&&t.e===f.e&&t.g===f.g&&s.y===1928&&s.m>=1,'Вольво: в феврале 1928 года — грузовик LV Serie 1 на узлах «Якоба»');
  const n=s.models.length;for(let i=0;i<3;i++){s.pending=[];step();}CK(s.models.length===n,'грузовик выдаётся один раз');}
seed(181);newGame('toyoda','jp','','normal','');{const s=G,md=s.models[0];CK(s.cap===40&&s.cash===Math.round(870000*bn('cash')*DIF().cash)&&isTruck(md),'Тоёда: ноябрь 1935 года, первая машина — грузовик (G1), 40 в месяц, 3 млн иен капитала ($870 000)');}
for(const k of ['erikson','ledwinka']){seed(181);newGame(k,PIONEERS[k].c,'','normal','');CK(G.cash===Math.round(60000*bn('cash')*DIF().cash),k+': касса вагонного завода — $60 000 (оценка)');}
{const F=HERO_START.hashimoto.funds;CK(F&&F.length===1&&F[0].y===1918&&F[0].sum===300000,'Хасимото: в 1918 году пайщики «Кайсинся» предлагают 600 000 иен ($300 000) — за долю');}
// ловушка класса (17-advisor.js, classTrap): полгода убытка — помощник называет класс, где «Самая прибыльная» окупается
seed(181);newGame('volvo','se','','normal','');{const s=G,md=s.models[0];/* 0.80 (баланс блока 5, 8.40/8.44, потолки по стране и году): «средний» класс Вольво 1927 года стал стоить заметно больше (4,7 тыс. против 7,7 тыс. у «люкса»), и порог «в полтора раза лучше» уже не берётся; убыточной в пробе сделана малолитражка — тогда совет о классе выходит как задумано */Object.assign(md,autoDesign('people',s));md.launched=mi(s)-8;s.hist.profit=[-5000,-6000,-4000,-7000,-5000,-6000];CT_CACHE=null;
  const R=classTrap(s),T=adviceList(s).find(t=>t.icon==='🧭');
  CK(R&&R.k!==segOf(md)&&R.v>0&&T&&/не окупаются/.test(T.text)&&T.btn==='Конструктор','Вольво 1927 года в убытке: помощник советует другой класс ('+(R&&R.k)+', ~'+(R&&Math.round(R.v))+' в месяц)');
  s.hist.profit=[5000,6000,4000,7000,5000,6000];CT_CACHE=null;CK(!classTrap(s)&&!adviceList(s).some(t=>t.icon==='🧭'),'фирма в прибыли — совета о классе нет');
  s.hist.profit=[-5000,-6000,-4000,-7000,-5000,-6000];md.launched=mi(s)-2;CT_CACHE=null;CK(!classTrap(s),'машине меньше полугода — совета о классе нет');}
const MW={laurin:[1899,10],janecek:[1929,9],honda:[1949,7]};let me='';
for(const k of MOTO){try{seed(181);BOTS_OFF=false;newMotoGame(k,PIONEERS[k].c,'','normal','');const s=G;
    if(s.y!==MW[k][0]||s.m!==MW[k][1])me+=k+':год '+s.y+'/'+s.m+'; ';
    if((MCOMPS[s.country]||[]).some(cp=>cp.pk===k&&!pkIs(cp,s)))me+=k+':мотомарка; ';
    for(let i=0;i<12;i++){s.pending=[];step();}if(s.over)me+=k+':разорение; ';
  }catch(x){me+=k+': '+x.message+'; ';}}
BOTS_OFF=true;CK(!me,'три мотоциклетных героя: свой год, своей мотомарки среди соперников нет, год без ошибок '+me);
console.log('heroes60: '+ok+' ок, '+bad+' ошибок');if(bad)process.exitCode=1;
`);
