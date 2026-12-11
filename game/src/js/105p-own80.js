/* ================= 0.80, блок 5 (ТЗ 8.39, п. 1; 8.33, п. 2): СВОЯ МАРКА ГЕРОЯ НИГДЕ НЕ СОПЕРНИК =================
   Слово автора (Хонда, 1971): «другая Хонда» в Японии, «другие Форды» по странам.
   Было: место исторической марки героя свободно только у него дома (метка pk на одной строке страны). За границей его же отделения
   стояли соперниками: у Форда — «Ford (Манчестер)», «Ford (Кёльн)», «Ford France», «Ford-Japan»; у Хонды — «Honda (США)» и автомобильная
   «Honda» в самой Японии (герой записан у мотоциклов). В строках ввоза («Ввоз из Японии») сидел и объём самого героя.
   Теперь:
     • строка-отделение настоящей марки героя — его: соперником не считается, её место на рынке свободно (как дома: взять его надо
       делом — моделью, дилерами, заводом). Список — OWN_ROWS80; лицензиаты и совместные заводы (Kia-Honda, Hero Honda, Ideal Jawa,
       Premier, Лесснер, британский Daimler) — чужие фирмы, они остаются соперниками;
     • у смешанной строки (ввоз, «Toyota и Honda») доля героя (hs) вынимается из соперника и тоже становится свободной.
       Доли по странам и годам — из исследований (заполняются в 105p2-own80-data.js); пока доли нет — строка считается чужой
       целиком, а пара «герой — строка» стоит в списке ownOpen80() для ведомости.
   Отделения как событие-возможность в год по истории (8.39, п. 2) — ниже по блоку, с данными об отделениях. */
const OWN_ROWS80=[   // [таблица, страна, строка, герои]
  ['cars','uk','Ford (Манчестер)',['ford']],['cars','de','Ford (Кёльн)',['ford']],['cars','fr','Ford France',['ford']],['cars','jp','Ford-Japan',['ford']],
  ['cars','fr','Fiat (Франция)',['agnelli']],['cars','uk','Renault (Британия)',['renault']],['cars','it','Renault (Италия)',['renault']],
  ['cars','uk','Nissan (Британия)',['hashimoto']],['cars','us','Nissan (США)',['hashimoto']],['cars','us','Toyota (США)',['toyoda']],
  ['cars','us','Honda (США)',['honda']],['cars','jp','Honda',['honda']],['cars','us','Hyundai (США)',['chung']],
  ['cars','us','Mercedes-Benz (США)',['benz','maybach']],['cars','cn','Shanghai GM',['durant']]];
const OWN_SHARE80=[];   // [таблица, страна, строка, герой, доля или {год: доля}] — смешанные строки; данные — 105p2-own80-data.js
const OWN_MISS80=[];    // строки из списка, которых в таблицах не нашлось (для проверки)
function ownRow80(tab,c,n){const T=tab==='moto'?MCOMPS:COMPS;return (T[c]||[]).find(x=>x.n===n)||null;}
(function(){for(const [tab,c,n,hs] of OWN_ROWS80){const cp=ownRow80(tab,c,n);if(!cp){OWN_MISS80.push(tab+':'+c+':'+n);continue;}cp.pks=(cp.pks||[]).concat(hs);}})();
function ownShareInit80(){for(const [tab,c,n,h,v] of OWN_SHARE80){const cp=ownRow80(tab,c,n);if(!cp){OWN_MISS80.push(tab+':'+c+':'+n);continue;}(cp.hs=cp.hs||{})[h]=v;}}
// марка игрока: как было (основанная или купленная) — и отделения настоящей марки героя
{const f0=pkIs;pkIs=function(X,s){if(f0.apply(this,arguments))return true;return !!(X&&s&&!s.brandRef&&Array.isArray(X.pks)&&X.pks.includes(s.pioneer));};}
// доля героя в смешанной строке на эту дату (0 — нет)
function heroShare80(cp,s){if(!cp||!cp.hs||!s||s.brandRef)return 0;const v=cp.hs[s.pioneer];if(v==null)return 0;return clamp(typeof v==='number'?v:tabAt(v,yf(s)),0,1);}
// выпуск строки-соперника — без доли героя
{const f0=compVol;compVol=function(cp,s){const v=f0.apply(this,arguments);if(!v||!cp||!cp.hs)return v;const h=heroShare80(cp,s);return h>0?v*(1-h):v;};
  // свободное место в классе: все строки героя в стране (дом, отделения) и его доли в смешанных строках
  ghostShare=function(c,g,s){const S=segAnnual(c,g,s),K=(globalThis.GHOSTK??GHOST_K[c]??1);let v=0;
    if(S>0)for(const cp of compList(c,g)){if(!cp.mix||!cp.mix[g])continue;if(pkIs(cp,s))v+=f0(cp,s)*cp.mix[g]/S*K;else{const h=heroShare80(cp,s);if(h>0)v+=f0(cp,s)*h*cp.mix[g]/S*K;}}
    return Math.min(0.97,v+(isMotoSeg(g)?mBoughtShare(c,g,s):boughtShare(c,g,s)));};}
// пары «герой — строка», где марка героя названа в строке или в её моделях, а доля ещё не задана (для ведомости и исследований)
function ownOpen80(){const W={},add=(k,w)=>{if(w&&w.length>=3)(W[k]=W[k]||new Set()).add(w);},out=[];
  for(const k in HERO_BRAND)add(k,String(HERO_BRAND[k][1]).split(/[\s/(]/)[0]);
  for(const T of [COMPS,MCOMPS])for(const c in T)for(const cp of T[c])if(cp.pk)add(cp.pk,String(cp.n).split(/[\s/(&]/)[0]);
  const scan=(T,tn)=>{for(const c in T)for(const cp of T[c]){if(cp.pk)continue;const nm=cp.n+' | '+(cp.models||[]).map(m=>m[1]).join('; ');
      for(const k in W){if((cp.pks||[]).includes(k)||(cp.hs&&cp.hs[k]!=null))continue;for(const w of W[k])if(new RegExp('(^|[^A-Za-zА-Яа-яё])'+w.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'([^A-Za-zА-Яа-яё]|$)','i').test(nm)){out.push({tab:tn,c,hero:k,row:cp.n,imp:!!cp.imp});break;}}}};
  scan(COMPS,'cars');scan(MCOMPS,'moto');return out;}
