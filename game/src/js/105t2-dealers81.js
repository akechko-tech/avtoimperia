/* ===== 0.81 · экономика (ТЗ 81.43 п. 1): ДИЛЕР ЗА ГРАНИЦЕЙ ЖИВЁТ С ДЕНЕГ, А НЕ СО ШТУК =====
   Слово автора («Ламборгини», май 1965, США): «Не понимаю, почему я не могу добавить себе дилеров». Правило 5.5 (105t-econ80.js):
   торговец подписывает договор, если продажи марки кормят его вдвое против меры «дилер живёт» — DEALER_LIVE, в штуках, одна на всех
   (1965 — около 4,75 машины в месяц). Торговцу «Ламборгини» хватает одной-двух машин: с машины за $15 000 при марже 16 % ему остаётся
   около $2 400, а дилеру народной машины за $2 000 — $320 с машины, $1 500 за 4,75 машины. Теперь мера — в деньгах: торговец живёт,
   если доход с машин марки (маржа дилера × цена × продажи) не меньше дохода дилера народной машины своего года и страны
   (DEALER_LIVE × цена народного класса страны × маржа). Для народной машины — прежнее число штук; для дорогой — меньше (не меньше
   десятой части), для дешёвой — больше (не больше вдвое). Маржа дилера — та же DEALER_MARGIN (16 %): по источникам у дилеров США —
   24 % в 1920-х, 20 % в 1935, 21 % в 1939–1941, 15 % в 1960-х (research/0.81/econ/dealer-income.tsv) — на проверку автору.
   Дома правило прежнее (0.76). Строку причины на экране и подсказку делает основная сессия (81.43 п. 2–4) — для неё dlrRoomWhy81. */
// средняя цена машин марки, которые идут в страну c (по продажам прошлого месяца; иначе — по всем легковым в серии)
function dlrBrandPrice81(s,c){const A=(s.models||[]).filter(m=>m.status==='prod'&&!isTruck(m)&&!(typeof milOnly==='function'&&milOnly(m)));if(!A.length)return 0;
  let w=0,v=0;A.forEach(m=>{const k=Math.max(0.01,m.lastSold||0);w+=k;v+=k*(m.price||0);});return w>0?v/w:0;}
// сколько машин этой марки в месяц нужно торговцу в стране c, чтобы жить
function dlrLiveAt81(s,c){const base=dealerLive(s);if(!s||c===s.country)return base;let ref=0,p=0;try{ref=prefP('people',c,s);p=dlrBrandPrice81(s,c);}catch(e){errQuiet(e);}
  if(!(ref>0)||!(p>0))return base;return base*clamp(ref/p,0.1,2);}
dealerSignAbroad80=function(s,c){return Math.max(DLR_ABROAD_MIN,Math.ceil(Math.max(dlrFed80(s,c),dlrTrust80(s,c))/(2*dlrLiveAt81(s,c))));};
{const f0=dealerKeep80;dealerKeep80=function(s,c){if(!s||c===s.country)return f0.apply(this,arguments);return Math.max(DLR_ABROAD_MIN,Math.ceil(((s.dsl&&s.dsl[c])||0)/dlrLiveAt81(s,c)));};}
// для строки на экране (основная сессия): почему кнопки «+N» нет и что сделать — с числами
function dlrRoomWhy81(s,c){if(!s||c===s.country||!dlrAbroadOn80(s,c))return '';const room=dealerRoom(s,c);if(room>=1)return '';const d=dealerCount(s,c),fed=dlrFed80(s,c),v=dlrLiveAt81(s,c),need=(d+1)*2*v;
  const f=x=>String(Math.round(x*10)/10).replace('.',',');
  return `Новых дилеров нет: в ${COUNTRIES[c].name} вы продаёте ${f(fed)} ${plural(Math.round(fed),'машину','машины','машин')} в месяц; ${d+1}-й подпишет договор, когда продажи превысят ${f(need)} в месяц (по ${f(2*v)} на дилера — вдвое против ${f(v)}, на которые он живёт при ваших ценах). Поднять продажи: реклама, гонка в стране, цена, модель для этого рынка. Своё отделение само дилеров не добавит: правило то же.`;}
