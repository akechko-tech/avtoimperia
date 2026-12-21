/* ================= 0.82 · живой заезд, 82.3 п. 4: ПИТ-СТОП ПО СЕРИИ И ГОДУ =================
   1) Овал после 1931 года шёл по порядку дощатых треков двадцатых (35 с на колесо) — отсюда «18 с · по-настоящему 2 мин» на Норт-Уилксборо 1980 года.
      У серийных машин (NASCAR и родня) — свои строки: семеро через стенку, пять гаек гайковёртом, две канистры по 11 галлонов (около 20 с);
      чемпионат США (AAA, USAC, CART) на овалах — по порядку «Инди» своего года.
   2) Гран-при 1958–1981 годов ехали без плановых остановок (PROC81: «остановки редки») — бака и шин хватает на заезд; остановка — только из-за
      прокола или удара. Раньше все соперники в Монце 1971 года заезжали в боксы на круге из двух. */
PROC81.push({s:'stock',y0:1932,y1:1959,crew:3,fuel:'can',lps:4,tank:83,wheel:'nuts',wT:16,wMen:1,jack:'hand',jT:5,stop:[45,70],est:1,src:'серийные машины до 1960 года: ручной ключ и домкрат — оценка'},
  {s:'stock',y0:1960,y1:1969,crew:5,fuel:'can',lps:6,tank:83,wheel:'gun',wT:8,wMen:1,jack:'lever',jT:2,stop:[25,45],est:1,src:'бригада Wood Brothers, начало 1960-х: остановка около 25–45 с — оценка'},
  {s:'stock',y0:1970,y1:1999,crew:7,fuel:'can',lps:7.5,tank:83,wheel:'gun',wT:5,wMen:1,jack:'lever',jT:1.5,stop:[16,25],est:1,src:'NASCAR 1970–1990-х: семеро через стенку, бензин и четыре колеса — 16–25 с, оценка'});
{const f0=pitSer81;pitSer81=function(rc){const s=f0.apply(this,arguments);if(s!=='board'||!rc||rc.y<=1931)return s;return /^(champ|aaa|usac|cart|irl|indycar)/.test(rc.ser81||'')?'indy':'stock';};}
function noStopGP82(rc){return !!rc&&rc.t==='circuit'&&rc.y>=1958&&rc.y<=1981&&rc.km<=460&&pitSer81(rc)==='gp';}
{const f0=wearSetup;wearSetup=function(c,trk,rc){f0.apply(this,arguments);try{if(trk.cfg.pits&&noStopGP82(rc)){if(c.fuelRate)c.fuelRate=Math.min(c.fuelRate,100/(1.18*trk.raceLen));c.tyreRate=Math.min(c.tyreRate,100/(1.7*trk.raceLen));}}catch(e){errQuiet(e);}};}
{const f0=stopsTxt82;stopsTxt82=function(rc){const t=f0.apply(this,arguments);return t&&noStopGP82(rc)?t.replace('боксы открыты до последнего круга','в эти годы Гран-при ехали без остановок: бака и шин хватает, в боксы — только с проколом или после удара'):t;};}
