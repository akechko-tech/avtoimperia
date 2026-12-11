// 0.60, этап 10: авиация 1930–1960 — каталог, эталоны, реактивные и волновой кризис, вертолёт, фирмы, рекорды, полёт на 1600 км/ч
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
newGame('custom','us','Т','normal');
const ids={};AIR_ENG.forEach(e=>ids[e.id]=(ids[e.id]||0)+1);
CK(!Object.keys(ids).some(k=>ids[k]>1)&&AIR_ENG.filter(e=>e.y>=1930).length>=19,'моторы 1936–1956 годов, у каждого свой код ('+AIR_ENG.filter(e=>e.y>=1930).length+')');
CK(['fa','ff','fh','fj','fsw','fjl','fhe'].every(id=>AIR_FRAME.filter(f=>f.id===id).length===1),'семь новых схем: моноплан, истребитель, четырёхмоторный, реактивный, стреловидный, реактивный лайнер, вертолёт');
const RF=n2=>{for(const r in AIR_RIVAL){const x=AIR_RIVAL[r].find(q=>q[1]===n2);if(x)return {md:{...x[2],role:r,name:n2},y:x[0]};}return null;};
const V=n2=>{const o=RF(n2);return airStats(o.md,o.y).v;};
CK(V('Messerschmitt Bf 109E')>480&&V('Messerschmitt Bf 109E')<600,'Bf 109E у земли — '+Math.round(V('Messerschmitt Bf 109E'))+' км/ч (по истории около 500)');
CK(V('Messerschmitt Me 262')>760&&V('Messerschmitt Me 262')<900,'Me 262 — '+Math.round(V('Messerschmitt Me 262'))+' км/ч (около 830)');
CK(V('North American F-86 Sabre')>1000&&V('North American F-86 Sabre')<1200,'F-86 — '+Math.round(V('North American F-86 Sabre'))+' км/ч у земли (около 1100)');
CK(V('Lockheed F-104')>1400,'F-104 с форсажем — '+Math.round(V('Lockheed F-104'))+' км/ч у земли');
CK(V('Douglas DC-3')>290&&V('Douglas DC-3')<380,'DC-3 — '+Math.round(V('Douglas DC-3'))+' км/ч (около 330)');
// волновой кризис: прямое крыло не уходит за звук, стреловидное — ближе к нему
{const A=airAero(RF('Messerschmitt Me 262').md,1945),B=airAero(RF('North American F-86 Sabre').md,1950);CK(airMachK(A,330,RHO0)>2&&airMachK(B,330,RHO0)<1.3&&airMachK(A,150,RHO0)===1,'волновой кризис: у скорости звука сопротивление прямого крыла — больше вдвое, у стреловидного — на треть');}
{const o=RF('Boeing 707'),A=airAero(o.md,1959);CK(A.jet&&Math.abs(airThrust(A,200,0,1)-4*4500*AG)<1,'у «Боинга 707» форсажа нет: тяга — 4 × 4500 кгс');}
// вертолёт: посадочная скорость 0, наибольшая — не больше 150 км/ч; с 0.80 (блок 10, ТЗ 4.15) летает своим расчётом — висит на общем шаге
{const md={f:'fhe',m:'m5',e:'a41',c:'c4',g:'g2',p:'p4',k:'k2',a:'w0',w:'mid',role:'recon'},st=airStats(md,1945);CK(st.vs===0&&st.v<=150.5&&st.climb>0,'вертолёт: садится без пробега, скорость '+Math.round(st.v)+' км/ч');
  const ac=flCraft(md,1945);ac.p=[0,0,0];ac.v=[0,0,0];ac.gnd=true;ac.ctl.th=1;for(let i=0;i<200;i++)flStep(ac,0.05);CK(ac.heli&&ac.p[1]>5&&!ac.crash,'вертолёт летит: за 10 с на полном шаге поднялся на '+Math.round(ac.p[1])+' м');}
// правила проекта
G.y=1950;G.m=6;G.air=G.air||{models:[],tech:{}};
CK(airDesignErr(G,{f:'fsw',m:'m5',e:'b46',c:'c4',g:'g6',p:'p5',k:'k1',a:'w12',w:'mid',role:'fight'}).some(e=>/реактивный мотор/.test(e))&&airDesignErr(G,{f:'ff',m:'m5',e:'j3',c:'c4',g:'g5',p:'p5',k:'k1',a:'w12',w:'mid',role:'fight'}).some(e=>/реактивную схему/.test(e)),'реактивная схема — только с реактивным мотором, и наоборот');
// фирмы: 92 % рынка страны во все годы 1930–1960
{const bad2=[];for(const c in ACOMPS)for(let y=1930;y<=1960;y++){const t=y+0.5,mk=['priv','mil','line'].reduce((a,s)=>a+(AIR_MKT[c][s]?tabAt(AIR_MKT[c][s],t):0),0);if(!mk)continue;const R=ACOMPS[c].filter(x=>x.since<=t&&(!x.until||x.until>t)).reduce((a,x)=>a+tabAt(x.v,t),0);if(Math.abs(R/mk-0.92)>0.02)bad2.push(c+' '+y+' '+Math.round(R/mk*100)+'%');}
  CK(!bad2.length,'авиазаводы — 92 % рынка своей страны во все годы 1930–1960'+(bad2.length?': '+bad2.slice(0,5).join(', '):''));}
CK(airComps('de','fight',1943.5).some(o=>/Messerschmitt/.test(o.x.n))&&airComps('ru','fight',1950.5).some(o=>/Микояна/.test(o.x.n))&&!airComps('us','fight',1950.5).some(o=>o.x.n==='Curtiss'),'истребители: Messerschmitt в 1943 году, МиГ в 1950-м; Curtiss после 1947 года нет');
// война: стороны Второй мировой
CK(airFoe('de','uk',1941)&&!airFoe('de','ru',1940)&&airFoe('de','ru',1942)&&!airFoe('it','uk',1944.5)&&!airWarOn('se',1942)&&!airFoe('us','de',1940.5),'стороны войны в воздухе: Германия — Британия; СССР — с июня 1941 года; Италия — до сентября 1943-го; США — с декабря 1941-го; Швеция не воюет');
// рекорды
CK(AIR_REC.speed.some(r=>r[0]>1958&&r[1]>2200)&&AIR_REC.alt.some(r=>r[1]===17083)&&AIR_REC.dist.some(r=>r[1]===18084),'рекорды: F-104 — 2259 км/ч (1958), Пецци — 17 083 м, «Трукулент Тёртл» — 18 084 км');
// полёт: F-104 на 3000 м — без нечисел и быстрее 1400 км/ч
{const o=RF('Lockheed F-104'),ac=flCraft(o.md,o.y,{});ac.gnd=0;ac.p=[0,3000,0];ac.v=[0,0,300];ac.thr=1;ac.ctl.thr=1;let vm=0,nan=0;
  for(let i=0;i<60*60;i++){ac.ctl.sy=clamp((3000-ac.p[1])*0.002-ac.v[1]*0.02,-0.3,0.3);flStep(ac,1/60);const v=l3(ac.v);if(!isFinite(v))nan++;vm=Math.max(vm,v);}
  CK(!nan&&vm*3.6>1400&&!ac.crash,'полёт F-104: '+Math.round(vm*3.6)+' км/ч на 3000 м, без нечисел');}
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');
`);
