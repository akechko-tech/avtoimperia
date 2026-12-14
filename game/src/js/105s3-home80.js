/* ================= 0.80, проба №2 — решение автора 12 декабря (развилка 3, 5.1): недоверие к новой марке дома =================
   Замер 5.1: «свой герой» 1960 года в ФРГ с помощником берёт 20–30 % рынка (BMW в 1970-х — 5–7 %). На зрелом рынке, где
   покупатель много лет ездит на машинах известных марок, новая марка своей страны доверие набирает годами — как чужая
   (8.40), но быстрее: потолок доли дома — 1 % рынка машин в первый год и ещё 0,6 % за каждый год продаж первые 15 лет,
   0,2 % за год дальше (оценка: щедрее потолка чужой марки, 0,45 %/0,15 %). Замер ботом-помощником, ФРГ 1960–1977, «Норма»:
   к 1975 году 3–14 % рынка по зёрнам (без потолка — 33 %; BMW в 1970-х — 5–7 %). Уровни сложности — та же мерка, что у потолка чужой марки:
   «Историк» и «Магнат» — вровень, «Норма» — в полтора раза, «Лёгкая» — втрое, «Юный магнат» — без потолка.
   Рынок зрелый — с года, когда машина в стране стала массовой покупкой (оценка по истории моторизации: США — 1925, Британия,
   Франция, Германия, Швеция — 1955, Италия — 1960, Япония — 1970, Корея — 1990; Чехословакия, СССР, Китай, Индия — нет:
   план или рынок ещё молод). Правило только для «своего героя», начавшего на зрелом рынке; исторические герои, купленная
   местная марка той же страны, плановая экономика и легендарные сценарии — без потолка. Старая партия, где доля выше потолка, —
   снижается к нему на 0,4 % рынка в месяц, как у чужой марки. */
const HOME_MATURE80={us:1925,uk:1955,fr:1955,de:1955,se:1955,it:1960,jp:1970,kr:1990};
const HOME_PER80=0.006,HOME_LATE80=0.002;
function homeNew80(s){if(!s||s.pioneer!=='custom'||s.leg)return false;const c=s.country,my=HOME_MATURE80[c];if(!my)return false;
  try{if(typeof planOn==='function'&&planOn(s))return false;}catch(e){errQuiet(e);}let y0=1895;try{y0=gameStartY(s);}catch(e){errQuiet(e);}return y0>=my;}
function homeYrs80(s){if(!s)return 0;const y0=(()=>{try{return gameStartY(s);}catch(_){return s.y;}})();return Math.max(0,yf(s)-y0);}
function homeCeil80(s){if(!homeNew80(s))return 1;try{if(acqIn(s,s.country).length)return 1;}catch(e){errQuiet(e);}const dk=FCEIL_K[s.diff||'normal'];if(!dk)return 1;
  const yrs=homeYrs80(s);let cap=(HOME_PER80*Math.min(15,yrs)+HOME_LATE80*Math.max(0,yrs-15)+0.01)*dk;
  // свои машины на дорогах — доверие: марке, у которой уже много машин в парке страны, предел не меньше полуторной доли парка
  try{const fl=fleetOf(s,s.country),pf=s.pfleet&&s.pfleet[s.country];if(fl>0&&pf>0)cap=Math.max(cap,1.5*pf/fl);}catch(e){errQuiet(e);}
  const g0=s.hceil80&&s.hceil80.g;if(g0>cap)cap=Math.max(cap,g0-0.004*Math.max(0,mi(s)-s.hceil80.t));return Math.min(1,cap);}
function hceilFix80(s){if(!s||s.hceil80||!homeNew80(s))return;const k=s.last&&s.last.mk&&s.last.mk[s.country];s.hceil80={t:mi(s),g:0};if(!k||!(k.size>0))return;
  const sh=(k.sold||0)/k.size;s.hceil80.g=0;let cap=1;try{cap=homeCeil80(s);}catch(e){errQuiet(e);}if(sh>cap*1.05)s.hceil80.g=sh;}
if(typeof fix80==='function'){const f0=fix80;fix80=function(s){const r=f0.apply(this,arguments);try{hceilFix80(s);}catch(e){errQuiet(e);}return r;};}
{const f0=mkCountry;mkCountry=function(c,s,models){const R=f0.apply(this,arguments);try{if(R&&R.by&&models&&models.length&&s&&c===s.country&&homeNew80(s)){
      if(!s.hceil80)hceilFix80(s);const sh=homeCeil80(s);if(sh<1){let M=0;for(const g of CARSEG)if(g!=='truck')M+=segAnnual(c,g,s);M/=12;let tot=0;
        const L=models.filter(md=>md&&md.b&&R.by[md.id]>0&&!isMoto(md)&&!isTruck(md));L.forEach(md=>tot+=R.by[md.id]);
        if(M>0&&tot>sh*M){const k=sh*M/tot;L.forEach(md=>{const v=R.by[md.id];R.by[md.id]=v*k;lostTo80(R,md,c,s,v*(1-k));});R.hceil80={k,sh,lost:tot-sh*M};
          if(typeof G!=='undefined'&&s===G&&!s.hceilN80){s.hceilN80=1;try{logTo80(s,`${COUNTRIES[c].name}: покупатель годами ездит на машинах известных марок и новой марке доверяет не сразу — ${pct(sh,1)} рынка машин страны сейчас её предел; он растёт с каждым годом продаж (у BMW в ФРГ 1970-х было 5–7 %).`,'hist');}catch(e){errQuiet(e);}}}}}}catch(e){errQuiet(e);}return R;};}
