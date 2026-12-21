/* ===== 0.80, блок 13 (4.22): СССР после 1960 года вывозит машины.
   Вывоз легковых из СССР по годам (research/0.80/ussr/totals.jsonl): сводка su90.ru по «Внешней торговле СССР», поверх неё —
   официальные точки «Народного хозяйства СССР» (1960, 1970, 1975, 1980, 1985–1990). 1970 — 84,8 тыс., 1978 — 388 тыс. (рекорд),
   1990 — 361 тыс.; после 1990 года — нет данных, вывоз идёт по последней точке и гаснет к 1995 году.
   1) В мире: советские марки — импортом на рынках Британии и Швеции (research/0.80/ussr/export.jsonl): Британия — «Москвич»
      1969–1975 (300, 3 589, 10 581 в 1973 году, 344), Lada с 1974 года, 1988 — 30 728 (SMMT, 1,39 %), 1989 — 28 061, 1996 — 4 762;
      Швеция — 1 369 (1974) и 1 773 (1975). Доли между точками — по ряду, до и после — гаснут.
   2) Игроку в СССР (плановая экономика): «Автоэкспорт» каждый месяц забирает часть выпуска на вывоз — по доле фирмы в выпуске
      страны от вывоза СССР этого года; итог года — строкой журнала, первый вывоз — газетой. ===== */
const USSR_EXP80={1960:30200,1961:33000,1962:40000,1963:36000,1964:45000,1965:49000,1966:67000,1967:69000,1968:82000,1969:74000,1970:84800,1971:150000,1972:195000,1973:238000,1974:287000,1975:295600,1976:345000,1977:362000,1978:388000,1979:379000,1980:329000,1981:253000,1982:252000,1983:252000,1984:259000,1985:266000,1986:306000,1987:330000,1988:341000,1989:385000,1990:361000};
function ussrExpY80(y){const ks=Object.keys(USSR_EXP80).map(Number).sort((a,b)=>a-b);if(y<ks[0])return 0;if(y>ks[ks.length-1])return Math.max(0,USSR_EXP80[ks[ks.length-1]]*(1-(y-ks[ks.length-1])/5));
  let a=ks[0];for(const k of ks){if(k<=y)a=k;}const b=ks.find(k=>k>y);if(b==null||a===y)return USSR_EXP80[a];return USSR_EXP80[a]+(USSR_EXP80[b]-USSR_EXP80[a])*(y-a)/(b-a);}
// импорт советских марок — строками соперников: доля рынка новых легковых (Британия — около 2,2 млн в 1988 году: 30 728 = 1,39 %)
function ussrComp80(c,o){const cp={n:o.n,since:o.since,mix:o.mix,v:{[o.since]:1},models:o.models||[],a60:o.a,new60:1,new2000:1,est60:Object.keys(o.a).map(Number),c60:c,imp:1,until:o.until};(COMPS[c]=COMPS[c]||[]).push(cp);}
ussrComp80('uk',{n:'Lada и «Москвич» (из СССР)',imp:1,since:1969,until:1998,mix:{people:1},a:{1969:.0002,1972:.002,1973:.006,1975:.0003,1977:.004,1988:.0139,1989:.0125,1996:.0024,1998:.0005},models:[[1969,'Москвич-412',''],[1974,'Lada 1200',''],[1977,'Lada Niva',''],[1984,'Lada Riva','']]});
ussrComp80('se',{n:'Lada и «Москвич» (из СССР)',imp:1,since:1970,until:1992,mix:{people:1},a:{1970:.002,1974:.006,1975:.0075,1985:.004,1992:.0005},models:[[1970,'Москвич-412',''],[1974,'Lada 1200','']]});
function ussrExpMonth80(s){if(!s||s.country!=='ru'||!s.plan80||s.y<1960||s.over)return;const r=s.last||{},made=r.made||0;if(!made)return;
  const mk=r.mk&&r.mk.ru,size=mk&&mk.size?mk.size:0,sh=size>0?Math.min(1,(r.homeSold||made)/size):0.2,py=s.m===0?s.y-1:s.y;
  const n=Math.min(Math.round(made*0.4),Math.round(ussrExpY80(py)/12*sh));if(n<=0)return;
  const E=s.uexp80=s.uexp80||{};E[py]=(E[py]||0)+n;
  if(!s.uexpFirst80){s.uexpFirst80=py;try{pushEvent({own:1,noArt:1,kicker:'Внешняя торговля',title:`«${s.company}» — на вывоз`,deck:`${MONTHS[(s.m+11)%12]} ${py}`,text:`«Автоэкспорт» забирает часть выпуска «${s.company}» за границу — за валюту. В ${py} году СССР вывозит около ${fmtN(Math.round(ussrExpY80(py)/1000)*1000)} легковых машин: в соцстраны, Финляндию, Бельгию, Британию, Швецию.`,choices:[['Хорошо','ok']]});}catch(e){errQuiet(e);}}
  if(s.m===0&&E[py])addLog(`«Автоэкспорт»: за ${py} год вывезено ${fmtN(E[py])} ${word82(E[py],'машин')} «${s.company}» — из ${fmtN(Math.round(ussrExpY80(py)))} советских легковых на вывоз.`,'good');}
{const f0=startFundsMonth;startFundsMonth=function(s){f0(s);try{ussrExpMonth80(s);}catch(e){errNote(e,'вывоз из СССР');}};}
