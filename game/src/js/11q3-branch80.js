/* ================= 0.80, блок 5 (ТЗ 8.39, п. 2): СВОИ ОТДЕЛЕНИЯ ЗА ГРАНИЦЕЙ — ВОЗМОЖНОСТЬЮ, А НЕ СОПЕРНИКОМ =================
   В год и месяц, когда настоящая марка героя открыла за границей отделение, сборку или завод (BRANCH80 — исследования помощников),
   герою приходит газета: «В истории Форд в 1911 году открыл сборку в Манчестере — открыть?» с ценой и сроком стройки.
   Откроет — отделение его (уровни ввоза игры: 2 — своё отделение, 3 — сборка из комплектов, 4 — свой завод); не откроет — место
   пустует (строка-отделение и так не соперник, 105p-own80.js) и его можно взять позже кнопками «Сети».
   Не предлагается: если уровень уже есть, в стране плановая экономика (8.33, п. 8), война отрезала страну, ввоз в неё закрыт
   или герой играет «чужой» маркой (brandRef). */
const IMP_N80={2:'своё отделение',3:'сборку из комплектов',4:'свой завод'};
function branchCost80(s,c,lv){const l0=impLv(s,c);let v=0;for(let k=l0+1;k<=lv;k++)v+=impCost(s,c,k);return v;}
function branchOk80(s,B){if(!s||s.brandRef||s.pioneer!==B.h||B.c===s.country)return false;if(impLv(s,B.c)>=B.lv||impBuilding(s,B.c)||licOn(s,B.c)||intIn(s,B.c))return false;
  if(typeof planTrade80==='function'&&planTrade80(s,B.c))return false;if(warCut(s,B.c)||tradeBan(s,B.c))return false;const L=IMP_LV[B.lv];return !(L&&L.y&&s.y<L.y);}
function branchOpen80(s,B){const c=B.c,lv=B.lv,cost=branchCost80(s,c,lv);if(!branchOk80(s,B))return 'Открыть уже нельзя: '+COUNTRIES[c].name+' — '+(impLv(s,c)>=lv?'там у «{co}» это уже есть.':'сейчас туда не пробиться.');
  if(noPay(s,cost))return `Денег не хватило: нужно ${money(cost)}. Открыть можно и позже — в «Сети», страна ${COUNTRIES[c].name}.`;
  s.cash-=cost;s.imp=s.imp||{};const l0=impLv(s,c);if(l0<1){s.imp[c]=1;s.dealers[c]=Math.max(dealerCount(s,c),2);}(s.impSince=s.impSince||{})[c]=s.impSince[c]??mi(s);
  const mo=impMonths(s,c,lv);if(mo>0){s.impB=s.impB||{};s.impB[c]={lv,left:mo,t:mo};}else{s.imp[c]=lv;s.plantVal+=cost*(lv>=3?0.6:0.3);}
  addLog(`${COUNTRIES[c].name}: «{co}» открывает ${IMP_N80[lv]} — как в истории (${B.n}${B.city?', '+B.city:''}). ${money(cost)}${mo?`, ${mo} мес`:''}.`.replace('{co}',s.company),'good');
  return `«{co}» открывает ${IMP_N80[lv]} в стране ${COUNTRIES[c].name}${mo?` — стройка ${mo} мес.`:''}. Дилеров по всей стране можно нанимать в «Сети».`;}
for(let i=0;i<BRANCH80.length;i++){const B=BRANCH80[i];
  WORLD.push({id:'br80-'+i,y:B.y,m:B.m,pk:B.h,req:s=>branchOk80(s,B),title:`${COUNTRIES[B.c].name}: ${B.lv===4?'завод':B.lv===3?'сборка':'отделение'} по истории`,
    deck:`В ${B.y} году ${B.b||'марка'} ${B.lv===4?'построила завод':B.lv===3?'открыла сборку':'открыла своё отделение'}: ${B.n}${B.city?' ('+B.city+')':''}`,
    text:B.w?B.w.charAt(0).toUpperCase()+B.w.slice(1)+'.':'',textF:s=>{const cost=branchCost80(s,B.c,B.lv),mo=impMonths(s,B.c,B.lv);return `Открыть ${IMP_N80[B.lv]} «${s.company}» — ${money(cost)}${mo?`, стройка ${mo} мес.`:''}. Не откроете — место на рынке пустует, взять его можно позже.`;},
    mean:'Своё отделение — без посредника, дилеры по всей стране; сборка и завод — меньше пошлины и доставки.',
    fx:()=>{},ch:[['Открыть','open'],['Не сейчас','no']],res:{open:s=>branchOpen80(s,B),no:()=>'Место пока пустует: открыть можно в «Сети».'}});}
