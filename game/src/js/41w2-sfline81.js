/* ================= 0.81 · трассы: ЛИНИЯ СТАРТА И ФИНИША — НА НАСТОЯЩЕМ МЕСТЕ =================
   Найдено при 81.Т14: на настоящих картах линия старта и финиша стояла там, где начиналась ломаная карты (OpenStreetMap отдаёт
   гоночную дорогу с любого места), а не на прямой боксов: у Индианаполиса пит-лейн начинался через 300 м после «линии», у Судзуки
   и Шарада — за 1,6–1,9 км до неё, у Спа и Дижона — через 0,5–1 км после. Линия финиша на настоящих автодромах — на прямой
   боксов, против них; точного места линии в выгрузке OSM нет, поэтому берём середину пит-лейна (PITLOC81, 41w-pitloc81.js) —
   оценка с точностью до половины пит-лейна (±150–500 м), подписано.
   Как: круг карты поворачивается так, чтобы первая точка ломаной стояла против середины пит-лейна; все ссылки карты на точки
   круга (участки дороги, мосты, рельсы, берег, приметы, заметки, схема для окна настройки) пересчитываются; места пит-лейна
   в PITLOC81 — от новой линии. Карты без пит-лейна в выгрузке — как были. */
/* Развилка 16 (решение автора 14.12, «искать по OSM»): настоящая линия — узел OSM raceway=start-finish / finish / «Start-Ziel» / «Finish Line»
   (выгрузка «Рельефа» <id>.sf81.json, `media` 857a3c3; разбор — research/0.81/pits/sf81.tsv). Берём узел, только если он против боксов
   (в пределах пит-лейна ±100 м): у Сильверстоуна и Спа в OSM — нынешняя линия (Сильверстоун с 2011 года — на прямой Гамильтона), не та,
   что в 1950–1999 годах, — там остаётся середина пит-лейна. Нет узла (Индианаполис, Монца, Себринг, Судзука, Уоткинс-Глен, Шарад,
   Маньи-Кур) — середина пит-лейна. Число — метры от первой точки ломаной карты. */
const SFOSM81={m81_imola_1980:0,m81_monaco_1986:-168,m81c_dijon:1312,m81c_donington:320,m81c_hockenheim:-56,m81c_interlagos:-168,m81c_nurb:-184};
const SF81={};
(function(){for(const id in PITLOC81){const L=PITLOC81[id];if(L.s0===undefined||L.s1===undefined)continue;const mid=SFOSM81[id]!==undefined?SFOSM81[id]:Math.round((L.s0+L.s1)/2);
  if(SFOSM81[id]!==undefined)L.sfOsm81=1;if(Math.abs(mid)<40)continue;
  SF81[id]=mid;L.s0-=mid;L.s1-=mid;L.sf81=mid;}})();
function sfRot81(D,off){if(!D||!D.closed||!D.pts||D.pts.length<20)return D;if(D._sf81&&D._sf81.off===off)return D._sf81.F;
  const n=D.pts.length,st=D.step||8,L=n*st,k=((Math.round(off/st))%n+n)%n;if(!k)return D;
  const mp=i=>i==null?i:((i-k)%n+n)%n,rot=a=>a.slice(k).concat(a.slice(0,k));
  const F=Object.assign({},D,{pts:rot(D.pts),_sf81:undefined,_lmK:undefined,sfOff81:k*st});
  const span=(o,a,b,put)=>{const x=mp(a),y=mp(b);if(x<=y)return [put(o,x,y)];return [put(o,x,n-1),put(o,0,y)];};
  if(D.seg)F.seg=D.seg.flatMap(s=>span(s,s[1],s[2],(o,x,y)=>{const q=o.slice();q[1]=x;q[2]=y;return q;}));
  if(D.coast)F.coast=D.coast.flatMap(q=>span(q,q.i0,q.i1,(o,x,y)=>Object.assign({},o,{i0:x,i1:y})));
  if(D.bridges)F.bridges=D.bridges.map(b=>Object.assign({},b,{i:mp(b.i),i0:b.i0===undefined?undefined:mp(b.i0),i1:b.i1===undefined?undefined:mp(b.i1)}));
  if(D.rails)F.rails=D.rails.map(r=>Object.assign({},r,{i:mp(r.i)}));
  if(D.notes)F.notes=D.notes.map(q=>q.i===0?q:Object.assign({},q,{i:mp(q.i)}));
  if(D.lm)F.lm=D.lm.map(o=>o.i===undefined||o.i===0?o:Object.assign({},o,{i:mp(o.i),d:o.d===undefined?o.d:Math.round(((o.d-k*st)%L+L)%L)}));
  if(D.map&&Array.isArray(D.map.route)&&D.map.route.length>3){const R=D.map.route,m=R.length,kk=Math.round(k/n*m)%m;F.map=Object.assign({},D.map,{route:R.slice(kk).concat(R.slice(0,kk))});}
  D._sf81={off,F};return F;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{if(!D||!D.closed)return D;const id=realIdOf(rc),off=id&&SF81[id];if(!off)return D;return sfRot81(D,off);}catch(e){errQuiet(e);return D;}};}
