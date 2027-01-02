/* ================= 0.89: КОРОБКА, МАССА И ТЕМП РАННИХ ГОНОК (ТЗ 89.7, 89.14 п. 1) =================
   89.7. Автор: «Разница в массе 200 кг, но ТТХ всё равно в пользу более тяжёлой машины — не понимаю».
   1. Число передач — настоящее, по коробке (решение автора): у планетарной и ремённой две, у трёхступенчатой три — во все годы, у игрока и у
      соперников (раньше: до 1905 года три, после — четыре у всех). Мотор тянет в верхней половине оборотов: ниже половины оборотов передачи тяга
      падает (постоянный момент). У коробок с тремя и более передачами соседние передачи перекрывают этот провал — для них ничего не изменилось,
      кроме более раннего перехода вниз; у двухскоростной между передачами дыра: с низшей она уходит на 35 % оборотов высшей. Автоматы с
      гидротрансформатором и вариатор провала не имеют. В расчёте без заезда — та же дыра: время разгона 0,3–0,8 наибольшей скорости с коробкой
      против ровной тяги, вес — доля разгона в круге по типу трассы (как у массы, MASS88.w). Мотоциклы — как были.
   2. Предел поправки на массу — плавный (mSoft89 вместо жёсткого 0,87–1,15): две машины разной массы не получают одну и ту же поправку.
   3. Заявка: на кнопке машины — мощность, масса, разгон и итог для этой трассы той же мерой, что в расчёте (rankOf с типом трассы; время ∝ сила^−0,56);
      порядок кнопок — по итогу; по нажатию — таблица сравнения своих машин и причина простыми словами; наибольшая скорость — для покрытия этой гонки.
   89.14 п. 1. Автор: Кубок Вандербильта 1909 — победитель 150 км/ч в среднем, в истории 101,3. Замер (test/zamer89-pace.js, чистый проезд лучшей
      машины поля): 85 гонок 1900–1914 годов с известной средней — в среднем на 29 % мимо, 64 дальше 10 % (Вандербильт 1906 — ×1,53, Лион 1914 —
      ×1,40, Париж — Мадрид — ×0,79). Показанная средняя — честная физика заезда: длина участка на время победителя. Причины: участок в 5–7 км —
      кусок круга в 20–100 км, и поворотов, деревень и переездов на нём не столько, сколько на всём круге; до 1919 года сцепление на грунте и
      щебне стояло 1,1–1,2 (с 1919 года дорожная поправка 0.85 даёт 0,72); в истории в среднюю входят смена шин и заправка.
      Поправка — состояние дороги этой гонки: один множитель скорости на всех (сцепление и наибольшая скорость — через сопротивление, мощность и
      разгон с места прежние), подобранный на старте так, чтобы расчётный проезд лучшей машины соперников давал среднюю из паспорта. Множитель
      общий для игрока и соперников — расстановка сил прежняя. Гонкам без средней в паспорте — среднее по годам. Расчёт без заезда — время от
      паспортной средней. */
/* ---------- 1. коробка: число передач ---------- */
const GEARS89={g1:2,g2:3,g3:3,g4:2,g5:4,g6:3,g7:4,g8:4,g9:2,g10:5,g11:3,g13:3,g15:1,g16:4,g17:5,g18:6,g19:6,g81pf:2},GTC89={g8:1,g9:1,g11:1,g13:1,g15:1,g16:1,g17:1,g81pf:1};
const GRAT89={1:[1.02],2:[.36,1.02],3:[.42,.7,1.02],4:[.3,.52,.76,1.02],5:[.27,.43,.6,.8,1.02],6:[.24,.36,.5,.66,.83,1.02],7:[.22,.32,.44,.57,.71,.86,1.02]};
const GB89={r:.5,min:.35,v1:.3,v2:.8};   // r — доля оборотов передачи, ниже которой тяга падает
const GBC89=new Map();
function gearN89(g,dep){if(!g)return 0;if(GEARS89[g.id])return GEARS89[g.id];if(g.base&&!dep){let b=null;try{b=byId(GEARBOX,g.base);}catch(e){errQuiet(e);}const n=b&&b!==g?gearN89(b,1):0;if(n)return n;}
  const t=String(g.name||''),m=/(\d)\s*(?:скорост|передач|ступен)/i.exec(t);if(m)return clamp(+m[1],1,7);if(/ариатор/i.test(t))return 1;
  const W=[[/[Дд]вух/,2],[/[Тт]р[её]х/,3],[/[Чч]етыр[её]х/,4],[/[Пп]яти/,5],[/[Шш]ести/,6],[/[Сс]еми/,7]].find(x=>x[0].test(t));return W?W[1]:0;}
// коробка машины: {n — передач, R — верх каждой передачи в долях наибольшей скорости, tc — гидротрансформатор или вариатор, hole — есть провал тяги}
function gearBox89(md){try{if(!md||!md.e||isMoto(md))return null;const g=parts(md).g;if(!g||g.moto)return null;let B=GBC89.get(g);if(B)return B;let n=gearN89(g);if(!n)n=(g.y||1900)<1905?3:4;
    let tc=GTC89[g.id]||/ариатор|трансформатор|автомат/i.test(g.name||'')?1:0;if(g.base&&GTC89[g.base])tc=1;const R=GRAT89[n]||GRAT89[4];B={n,R,tc,id:g.id,eff:g.eff||0,name:g.name||'',hole:!tc&&n>1&&R.some((x,i)=>i&&.96*R[i-1]<GB89.r*x-.001)?1:0};GBC89.set(g,B);return B;}catch(e){errQuiet(e);return null;}}
function gearsOf89(md){const B=gearBox89(md);return B?B.n:0;}
function gearRatios89(md){const B=gearBox89(md);return B?B.R:null;}
function gearsTxt89(B){return !B?'':B.n===1&&B.tc?'вариатор':B.n+' '+plural(B.n,'передача','передачи','передач')+(B.tc&&B.n>1?', автомат':'');}
// доля тяги на скорости v (в долях наибольшей) при разгоне: низшая передача, которая ещё не на пределе оборотов
function gearPull89(B,u){const R=B.R;let i=0;while(i<R.length-1&&u>=.96*R[i])i++;return i>0&&!B.tc&&u<GB89.r*R[i]?Math.max(GB89.min,u/(GB89.r*R[i])):1;}
// время разгона v1→v2 (м/с) с коробкой и с ровной тягой; mu — предел по сцеплению (0 — без предела)
function accGear89(st,B,v1,v2,mu,flat){const g=9.81,m=st.kg,vm=st.vmax||30;let v=Math.max(.5,v1),t=0;while(v<v2&&t<300){const k=flat?1:gearPull89(B,v/vm);let a=(st.P*k/Math.max(v,3.5)-st.kd*v*v-st.crr*m*g)/m;if(mu)a=Math.min(mu*g*.56,a);if(a<=.01)return 999;if(v+a*.05>=v2){t+=(v2-v)/a;break;}v+=a*.05;t+=.05;}return t;}
function gearQ89(st,B,v1,v2,mu){if(!B||!B.hole||!st||!(st.vmax>3))return 1;const a=accGear89(st,B,v1,v2,mu,0),b=accGear89(st,B,v1,v2,mu,1);return a<999&&b<999&&b>0?Math.max(1,a/b):1;}
// машина: коробка в числах и разгон с её провалом (0–60 почти всегда упирается в сцепление — там разница мала)
{const f0=carStats;carStats=function(md,prep,y){const st=f0.apply(this,arguments);try{const B=st&&gearBox89(md);if(B){st.gb89=B;if(B.hole&&!st.gq89){let w=1;try{w=parts(md).w.grip||1;}catch(e){errQuiet(e);}const mu=.75*w;st.gq89=1;
      if(st.acc<999)st.acc*=gearQ89(st,B,.5,16.7,mu);if(st.acc30<999)st.acc30*=gearQ89(st,B,.5,8.33,mu);}}}catch(e){errQuiet(e);}return st;};}
{const f0=acc2Of88,C=new WeakMap();acc2Of88=function(st){const o=f0.apply(this,arguments);try{const B=st&&st.gb89;if(!o||!B||!B.hole||o.t>=999)return o;let q=C.get(st);if(!q){q={t:o.t*gearQ89(st,B,o.a/3.6,o.b/3.6,.75*(st.grip||1)),a:o.a,b:o.b};C.set(st,q);}return q;}catch(e){errQuiet(e);return o;}};}
// расчёт без заезда: сила с провалом коробки. У коробок без провала множитель ровно 1 — расстановка сил прежняя
function gearK89(md,prep,y,t){try{const B=gearBox89(md);if(!B||!B.hole||md.g84||md.legRace)return 1;const st=carStats(md,prep,y),vm=st.vmax,q=gearQ89(st,B,GB89.v1*vm,GB89.v2*vm,0),w=MASS88.w[t]!==undefined?MASS88.w[t]:MASS88.w0;return 1/((1-w)+w*q);}catch(e){errQuiet(e);return 1;}}
{const f0=rankOf;rankOf=function(md,prep,y,t){return f0.apply(this,arguments)*gearK89(md,prep,y,t);};}
// заезд: коробка у машины, ранний переход вниз и провал тяги ниже половины оборотов передачи
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{if(c.cls!=='moto'){const B=gearBox89(e.md);if(B&&c.gr&&c.gr.length===B.n)c.gb89=B;}}catch(x){errQuiet(x);}return c;};}
{const f0=carStep;carStep=function(c,T,h){const B=c.gb89;if(!B||B.tc||B.n<2||c.rev||c.dnf)return f0.apply(this,arguments);const v=c.vx,G0=c.gr;let g=c.gear;
    if(g>1&&c.shift<=0&&v>.5&&v<GB89.r*G0[g-1]&&v<.8*G0[g-2]){c.gear=--g;c.shift=.2*(c.shT82||1);}
    if(g<2||v>=GB89.r*G0[g-1])return f0.apply(this,arguments);
    const P0=c.P;c.P=P0*Math.max(GB89.min,v/(GB89.r*G0[g-1]));try{return f0.apply(this,arguments);}finally{c.P=P0;}};}
/* ---------- 2. масса: плавный предел поправки ---------- */
// до ±10 % массы поля (у лёгкой — до −9 %) поправка равна отношению масс; дальше растёт всё медленнее и стремится к +18 % и −15 %, не достигая их
function mSoft89(K){const d=K-1,a=Math.abs(d),d0=d>0?.10:.09,L=d>0?.18:.15;return !(a>d0)?K:1+(d>0?1:-1)*(d0+(L-d0)*(1-Math.exp(-(a-d0)/(L-d0))));}
