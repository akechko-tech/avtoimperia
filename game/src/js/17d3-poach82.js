/* ================= 0.82 · экономика, ТЗ 82.26: УДЕРЖАТЬ КОНСТРУКТОРА — ОТ ЕГО ЖАЛОВАНЬЯ, А НЕ ОТ ОБОРОТА ФИРМЫ =================
   Снимок автора (декабрь 1980 года): «Cadillac переманивает вашего главного конструктора · удержать — $483 782 300».
   Причина: poachCost брал шесть месячных содержаний КБ, а содержание КБ большой фирмы — доля оборота.
   Стало: жалованье главного конструктора — в разах от зарплаты рабочего страны и года: 5 у маленькой фирмы, до 12 у самой большой.
   Источники (research/0.82/econ/chief-pay82.tsv): Уиллс у Форда, 1904 год — в 5 раз больше рабочего; Яно в Alfa Romeo, 1923–1925 —
   в 4,5–6,4 раза; руководитель программы по обзорам BLS 1960–1990 годов — около 4 (главный инженер выше); вице-президент Форда,
   1981 год — $140 000, в 8,6 раза. Цедер в Chrysler (1937, в 62 раза) — совладелец и директор, в правило не взят. Числа 5 и 12 — оценка.
   Удержать: прибавка за год (соперник предлагает вдвое) и премия в половину годового жалованья. Переманить чужого — вдвое дороже: двойное
   жалованье за два года. */
const POACH82={lo:5,hi:12,r0:5e6,keep:1.5,take:3};
function chiefPay82(s){const w=wageBase(s)*12,r=bizRev(s)/Math.max(0.5,cpi(s)),k=r>POACH82.r0?clamp(Math.log(r/POACH82.r0)/Math.log(200),0,1):0;return Math.round(w*(POACH82.lo+(POACH82.hi-POACH82.lo)*k)/100)*100;}
poachCost=function(s){return Math.max(100,Math.round(chiefPay82(s)*POACH82.keep/100)*100);};
rivPoachCost=function(s){return Math.max(1000,Math.round(chiefPay82(s)*POACH82.take/1000)*1000);};
{const f0=firmPoachEng;firmPoachEng=function(s){const ok=f0.apply(this,arguments);try{if(ok&&s.poachEng&&s.pending.length){const e=s.pending[s.pending.length-1],P=s.poachEng,pay=chiefPay82(s),dm=Math.round((POACH_SLOW-1)*100);
      if(/^eng:keep/.test(e.choices[0][1])){e.text=`${P.n} готовит ответ вашей машине и начала с людей: вашему главному конструктору предложили вдвое больше и свой отдел. Сейчас он получает у вас ${money(pay)} в год.\n• Удержать — ${money(P.cost)} сразу: прибавка за год и премия в полгода жалованья. КБ работает как работало.\n• Отпустить — ничего не платить, но проекты вашего КБ полтора года пойдут на ${dm} % дольше, а новая модель ${P.n} переймёт заметно больше вашего перевеса.\n`+e.text.split('\n').slice(-1)[0];}}}catch(er){errQuiet(er);}return ok;};}
// предложение, пришедшее до 0.82 с суммой от оборота, — по новой цене
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{const P=s&&s.poachEng;if(P&&s.pending){const c=poachCost(s);if(P.cost>c*3){const was=money(P.cost),now=money(c);P.cost=c;s.pending.forEach(e=>{if(e&&e.choices&&e.choices.some(q=>q[1]==='eng:keep')){['deck','text'].forEach(k=>{if(e[k])e[k]=String(e[k]).split(was).join(now);});e.choices.forEach(q=>{q[0]=String(q[0]).split(was).join(now);});}});}}}catch(e){errQuiet(e);}return s;};}
