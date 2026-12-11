// 0.80, блок 8 «Выставки и газета» в node: паспорта выставок (8.14, Р3), заметка года, цена стенда, М4, авиасалоны.
//   node game/test/blk8.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;
  CK(SHOWS.every(sh=>!SHOWP80[sh.id]||SHOWP80[sh.id].h0!==0),'выставок, которых не было, в календаре нет');
  const withNote=SHOWS.filter(sh=>showNote80(sh)).length;CK(withNote>=280,'заметка года по паспорту — у '+withNote+' выставок (было 64)');
  const p52=SHOWS.find(x=>x.h==='paris'&&x.y===1952);CK(p52&&/октября 1952/.test(showWhen80(p52))&&/Bugatti Type 101/.test(showFacts(p52,{})),'Парижский салон 1952 — даты и премьеры года');
  const paris=SHOWS.filter(x=>x.h==='paris').map(x=>showFacts(x,{}));CK(new Set(paris).size>=paris.length*0.6,'у Парижского салона заметки разные по годам');
  const s=migrate(__S.read('ford-1957-06'));G=s;CK(standCost(p52,s,3)<500000&&standCost(p52,s,3)/standCost(p52,s,1)<=8.01,'павильон Форда в Париже — сотни тысяч, а не $4,35 млн');
  CK(airshowsYear80(1957).length>=2&&airshowsYear80(1909).some(a=>/Парижский/.test(airshowName80(a))),'авиасалоны: Париж 1909, Фарнборо и другие по годам');
  CK(AIRSHOWS80.length>=100,'105 авиасалонов по паспортам');
  CK(SHOWS.filter(x=>x.nat80&&SHOW_HOST[x.h].c==='in').length>=5&&SHOWS.some(x=>x.nat80&&SHOW_HOST[x.h].c==='cn'),'ярмарки Индии и выставки Китая — в календаре (8.41)');
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
