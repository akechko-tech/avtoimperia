/* ================= 0.83: МЕРКА РЕКОРДА — ЛУЧШЕЕ ДЕСЯТИЛЕТИЕ НАСТОЯЩЕЙ МАРКИ (ТЗ 83.42, п. 1; решение автора 25 декабря) =================
   Было: итог марки за всю эпоху 1895–2000 против вашего с первого дня — недосягаемо ни на одном уровне: у General Motors 30 млрд л. с.
   Стало: доля мира за десять лет против лучшей доли настоящей марки за десять лет. Мерка не зависит от того, каким годом кончается игра.
   Числа — из тех же таблиц истории, что двигают мир игры (histMonthAdd): node game/test/gen_peak83.js. Военные годы, когда мир сжимался
   (Alfa Romeo 1942–1951 — 79 % спорта), в рекорд не идут. Капитал — доля стоимости в лучший год, а не за десять лет. */
const PEAK83={scale:{n:'Ford',v:0.397,w:'1914–1923'},market:{n:'Ford',v:0.336,w:'1914–1923'},sport:{n:'Ferrari',v:0.72,w:'1976–1985'},
  innov:{n:'General Motors',v:0.333,w:'1966–1975'},capital:{n:'Ford',v:0.373,w:'1920'},brand:{n:'Ford',v:0.502,w:'1914–1923'}};
// «Юный магнат» — мерка своих лет: лучшая настоящая марка этих же десяти лет (доля мира к этому году)
const DEC83={scale:[[1915,.365,'Ford'],[1923,.397,'Ford'],[1935,.304,'General Motors'],[1945,.2,'General Motors'],[1955,.351,'General Motors'],[1965,.339,'General Motors'],[1975,.278,'General Motors'],[1985,.244,'General Motors'],[1995,.154,'General Motors'],[2000,.132,'General Motors']],
  market:[[1915,.264,'Ford'],[1923,.336,'Ford'],[1935,.265,'General Motors'],[1945,.093,'General Motors'],[1955,.302,'General Motors'],[1965,.31,'General Motors'],[1975,.242,'General Motors'],[1985,.233,'General Motors'],[1995,.171,'General Motors'],[2000,.151,'General Motors']],
  brand:[[1915,.404,'Ford'],[1923,.502,'Ford'],[1935,.315,'General Motors'],[1945,.346,'General Motors'],[1955,.33,'General Motors'],[1965,.28,'General Motors'],[1975,.213,'General Motors'],[1985,.193,'General Motors'],[1995,.129,'General Motors'],[2000,.162,'General Motors']],
  capital:[[1915,.341,'Ford'],[1920,.373,'Ford'],[1930,.267,'General Motors'],[1940,.214,'General Motors'],[1945,.125,'General Motors'],[1955,.355,'General Motors'],[1965,.313,'General Motors'],[1975,.241,'General Motors'],[1985,.252,'General Motors'],[1995,.177,'General Motors'],[2000,.164,'General Motors']],
  sport:[[1915,.5,'Mercedes'],[2000,.65,'Ferrari']],innov:[[1915,.333,'General Motors'],[2000,.333,'General Motors']]};
const DEC83_Y0=1908;   // раньше доля в мире из нескольких тысяч машин ничего не значит
function domDec83(s){return !!(s&&s.diff==='kids');}
function domYear83(s){return !domDec83(s)||s.y>=DEC83_Y0;}
function dec83At(k,t){const T=DEC83[k];if(t<=T[0][0])return {n:T[0][2],v:T[0][1]};for(let i=1;i<T.length;i++)if(t<=T[i][0]){const a=T[i-1],b=T[i],f=(t-a[0])/(b[0]-a[0]);return {n:f<0.5?a[2]:b[2],v:a[1]+(b[1]-a[1])*f};}const z=T[T.length-1];return {n:z[2],v:z[1]};}
// какая доля мира нужна в категории и какой рекорд надо превзойти
function domNeed83(s,k){return domDec83(s)?dec83At(k,s.y+s.m/12).v:DOM_SHARE;}
function histPeak83(s,k){if(domDec83(s)){const d=dec83At(k,s.y+s.m/12);return {n:d.n,v:d.v,w:k==='capital'?String(s.y):`${s.y-10}–${s.y}`,dec:1};}return PEAK83[k]||null;}
function domRule83(s){return domDec83(s)?`доля мира за десять лет не меньше, чем у лучшей настоящей марки этих же лет, и больше любого соперника (с ${DEC83_Y0} года)`
  :`не меньше ${Math.round(DOM_SHARE*100)} % мира за последние десять лет — больше любого соперника и больше лучшего десятилетия настоящей марки`;}
