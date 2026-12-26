/* ===== 0.83 (ТЗ 83.24, п. 5): КТО К НАЧАЛУ ПАРТИИ УЖЕ НА БИРЖЕ =====
   Партия героя или сценарий начинаются после настоящего выхода фирмы на биржу — фирма стартует акционерным обществом: облигации и новые акции открыты,
   часть прибыли — акционерам. Даты: Ford — 17 января 1956 года, 10,2 млн акций из 53,5 млн (Goldman Sachs, Motley Fool); Toyota — май 1949 года
   (global.toyota); Honda — декабрь 1957 года (global.honda). Доля акционеров у «Тойоты» и «Хонды» — оценка для игры. */
const LISTED83={ford:{t:1956.04,sh:.19,x:'Нью-Йоркская биржа, январь 1956 года'},toyoda:{t:1949.37,sh:.35,x:'Токийская биржа, май 1949 года'},honda:{t:1957.92,sh:.3,x:'Токийская биржа, декабрь 1957 года'}};
function listed83(s){const L=s&&LISTED83[s.pioneer];if(!L||s.jsc80||s.mode==='racer'||s.soviet||s.airOnly||PIONEERS[s.pioneer].c!==s.country)return false;if(s.y+s.m/12<L.t)return false;
  s.jsc80={t:Math.round((L.t-1895)*12),h83:1};const P=s.partners=s.partners||[];if(partnersShare(s)+L.sh<=PART_MAX)P.push({n:'Акционеры на бирже',sh:L.sh,t:s.jsc80.t,in:0,pub:1});
  addLog(`«${s.company}» — на бирже (${L.x}): ${Math.round(L.sh*100)} % акций — у публики, она получает свою долю прибыли. Облигации и новые акции можно выпускать.`,'');return true;}
{const f0=newGame;newGame=function(){const r=f0.apply(this,arguments);try{listed83(G);}catch(e){errQuiet(e);}return r;};}
