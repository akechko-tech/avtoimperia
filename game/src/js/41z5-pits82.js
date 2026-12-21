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
/* ---------- серийные машины на овале (NASCAR): вес, шины и воздух — по правилам класса ----------
   Поле серии даёт мотор (около 600 л. с. в 1980 году), а кузов выходил весом 1 045 кг со сцеплением гоночной «Формулы» — круг на Норт-Уилксборо
   быстрее истории. Наименьший вес Гранд Нэшнл и Уинстон Кап — 3 700–4 000 фунтов (с пилотом около 1 680–1 800 кг), шина — узкая слик-радиалка без
   прижимной силы. Одинаково для всех машин заезда, и для машины игрока. */
const STOCK82={kg:[[1949,1750],[1965,1800],[1981,1760],[1990,1660],[1999,1620]],grip:[[1949,0.95],[1965,1.15],[1972,1.3],[1980,1.38],[1990,1.45],[1999,1.52]],kd:[[1949,0.66],[1969,0.56],[1980,0.57],[1990,0.5],[1999,0.5]]};
function tab82(A,y){if(y<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(y<=A[i][0]){const a=A[i-1],b=A[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return A[A.length-1][1];}
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{const rc=trk&&trk.rc;if(!rc||rc.cls81!=='stock'||rc.y<1949||c.cls==='moto')return c;
    const m=Math.max(c.m,tab82(STOCK82.kg,rc.y)),kd=Math.max(c.kd,tab82(STOCK82.kd,rc.y)),v0=c.vtop;c.grip=Math.min(c.grip,tab82(STOCK82.grip,rc.y)*(e.tyre==='soft'?1.03:0.98));if(m===c.m&&kd===c.kd)return c;
    c.Iz*=m/c.m;c.m=m;c.kd=kd;let v=c.vtop;for(let i=0;i<30;i++){const f=kd*v*v*v+c.crr*m*GRAV*v-c.P,df=3*kd*v*v+c.crr*m*GRAV;v=Math.max(3,v-f/df);}c.vtop=v;c.gr=c.gr.map(g=>g*v/v0);}catch(err){errQuiet(err);}return c;};}
