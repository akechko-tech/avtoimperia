/* ================= 0.81 · трассы, 81.38 п. 6: ПИЛОТЫ ДЛЯ ЗАВОДА КНР =================
   Слово автора: «Нанял себе пилота на гонку — китайцев нет». В КНР до 1980-х автоспорта не было (первый китайский гонщик в ралли
   Гонконг — Пекин 1985 года — Лу Нинцзюнь, исследование Китая, раздел 6). Поэтому заводу КНР на рынке пилотов — свои заводские
   испытатели: имена вымышленные (так и подписано), начинают слабыми и растут с каждой гонкой (до +0,25 к мастерству).
   Пилоты Гонконга и Макао по участникам Гран-при Макао — следующей правкой (данные — research/0.81/china-races/). */
const CN_TEST81=[['cn81_wang','Ван Цзяньго (王建国)',1956,1985,0.34],['cn81_li','Ли Чжицян (李志强)',1956,1982,0.32],['cn81_zhang','Чжан Вэйдун (张卫东)',1964,1993,0.33],
  ['cn81_liu','Лю Гоцин (刘国庆)',1966,1995,0.31],['cn81_chen','Чэнь Лисинь (陈立新)',1978,1999,0.36],['cn81_zhao','Чжао Хунцзюнь (赵红军)',1979,1999,0.35]];
CN_TEST81.forEach(([id,n,from,to,sk])=>{if(!DRIVERS.find(d=>d.id===id))DRIVERS.push({id,n,nat:'Китай',from:9999,y081:from,to,sk,sk0:sk,mq:[],cn81:1,   // from 9999 — в общие пулы соперников и «любого пилота» не попадают

  note:'заводской испытатель (имя вымышленное: в КНР этих лет автоспорта не было); растёт с каждой гонкой'});});
function cnPilSync81(s){const X=s&&s.cnxp81||{};DRIVERS.forEach(d=>{if(d.cn81)d.sk=Math.round((d.sk0+Math.min(0.25,(X[d.id]||0)*0.012))*1000)/1000;});}
/* Решение автора 14.12: пилоты Гонконга и Макао на рынке завода КНР — с 1985 года (первый совместный старт — ралли Гонконг — Пекин 1985);
   раньше — только заводские испытатели и пилоты КНР. */
const CN_HKMO81=1985;
{const f0=availDrivers;availDrivers=function(s){const L=f0.apply(this,arguments);try{cnPilSync81(s);if(!s||s.country!=='cn')return L;const ex=s.drivers||[];
    return L.concat(DRIVERS.filter(d=>d.cn81&&d.y081<=s.y&&d.to>=s.y&&!(d.real81&&d.nat!=='Китай'&&s.y<CN_HKMO81)&&!ex.includes(d.id)&&!(typeof drvOut==='function'&&drvOut(s,d.id))));}catch(e){errQuiet(e);return L;}};}
{const f0=drvAfterRace;drvAfterRace=function(s,rc,res){try{(res||[]).forEach(r=>{const d=r.you&&r.drvId&&DRIVERS.find(x=>x.id===r.drvId);if(d&&d.cn81){s.cnxp81=s.cnxp81||{};s.cnxp81[d.id]=(s.cnxp81[d.id]||0)+1;}});cnPilSync81(s);}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
