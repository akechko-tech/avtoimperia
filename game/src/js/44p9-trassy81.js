/* 0.81 · трассы (ТЗ 0.81, раздел «Трассы»): правки настоящих карт по сверке с автором.
   REAL_CUT81 — настоящий маршрут года короче данных карты: точки после поворота гонки срезаются (с мостами, сёлами, приметами).
   LM_FROM81 — примета, которой в год гонки ещё не было: с какого года показывать (по Wikidata-номеру приметы), с источником. */
const REAL_CUT81={
  // 81.Т3: гонка Chicago Times-Herald 28.11.1895 — в Эванстоне по Шеридан-роуд, Мейн, Форест, Дэвис и на юг по Чикаго-авеню
  // (Evanston Public Library, epl.org/?p=4742); севернее Дэвис-стрит (≈42,0465° с. ш.) гонка не шла — данные же тянутся к маяку Гросс-Пойнт
  evanston:{lat1:42.0466,why:'поворот гонки 1895 года — Дэвис-стрит (Evanston Public Library)'}};
const LM_FROM81={
  // 81.Т3: церковь св. Николая в Эванстоне — нынешнее здание строилось в 1904–1906 годах (Catholic New World, 2001; приход St. John XXIII);
  // первая церковь прихода (1887) сгорела 3 февраля 1898 года, где она стояла — не найдено
  Q60029833:{y:1906,why:'нынешнее здание 1904–1906'}};
function realCut81(D,rc){if(!D)return D;const C=REAL_CUT81[D.id],y=rc&&rc.y||0;
  const lmGone=(D.lm||[]).some(m=>m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y);if(!C&&!lmGone)return D;
  const key='_c81|'+y+'|'+(C?1:0)+'|'+(lmGone?1:0);D._c81=D._c81||{};if(D._c81[key])return D._c81[key];
  const E=Object.assign({},D);let n=D.pts.length;
  if(C&&!D.closed&&C.lat1){const k=D.ll0;for(let i=0;i<D.pts.length;i++){if(k[0]+D.pts[i][1]/10/110540>C.lat1){n=i;break;}}}
  const gone=new Set((D.lm||[]).filter(m=>m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y).map(m=>m.n));
  if(n<D.pts.length){E.pts=D.pts.slice(0,n);
    E.seg=(D.seg||[]).filter(s=>s[1]<n).map(s=>{const t=s.slice();t[2]=Math.min(t[2],n-1);return t;});
    E.bridges=(D.bridges||[]).filter(b=>b.i<n&&(b.i1==null||b.i1<n));E.rails=(D.rails||[]).filter(r=>r.i<n);
    E.coast=(D.coast||[]).filter(c=>c.i0<n).map(c=>Object.assign({},c,{i1:Math.min(c.i1,n-1)}));
    if(D.map&&D.map.route){const k=D.ll0,lat=C.lat1;E.map=Object.assign({},D.map,{route:D.map.route.filter(p=>p[0]<=lat)});}}
  E.notes=(D.notes||[]).filter(q=>q.i<n&&!gone.has(q.n));E.lm=(D.lm||[]).filter(m=>!(m.wd&&LM_FROM81[m.wd]&&y<LM_FROM81[m.wd].y)&&(m.i==null||m.i<n));
  E.cut81={n,of:D.pts.length,why:C&&C.why||''};return D._c81[key]=E;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{return realCut81(D,rc);}catch(e){errQuiet(e);return D;}};}
// развилка 2 (решение автора 12.12): схема года ещё не построена — на схеме и в подписи прямо сказано, что карта другого года
{const f0=smapSVG;smapSVG=function(T,rc){const o=f0.apply(this,arguments);try{const O=T&&T.real&&T.real.d&&T.real.d.otherYear81;
  if(o&&O)o.html=o.html.replace('· трасса по настоящей карте',`· трасса по настоящей карте <b style="color:#ffb14a">другого года</b>: круг карты ${String(O.lapMap).replace('.',',')} км, в ${O.y} году — ${String(O.lapYear).replace('.',',')} км; схема ${O.y} года строится`);}catch(e){errQuiet(e);}return o;};}
