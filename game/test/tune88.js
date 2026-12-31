// 88.10: доводка своей машины («Мастерская», ступени u84) действует и до 1927 года — в карточке, в расчёте (rankOf) и в живом заезде.
// Причина была в порядке обёрток carStats: поправка эпохи (70d-early87.js) назначала мощность и вес заново поверх доводки (66a-skills84.js).
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
const F={e:2,g:2,c:2,k:2,w:2,b:2};
for(const sv of ['ms-1906-05','ms-1905-07','ms-1903-08']){const s=LOAD(sv),C=s.racer.car,M=u=>Object.assign({},C.md,{u84:u}),a=carStats(M({}),2,s.y),b=carStats(M(F),2,s.y);
 CK(Math.abs(b.hp/a.hp-1.06)<.005,sv+': мотор 2 из 2 — мощность '+a.hp.toFixed(1)+' → '+b.hp.toFixed(1)+' л. с. (+6 %)');
 CK(Math.abs(b.P/a.P-1.06*1.016)<.005,sv+': мотор и коробка — мощность на колёсах +'+((b.P/a.P-1)*100).toFixed(1)+' %');
 CK(Math.abs(b.kg-(a.kg-(a.kg-185)*.049))<1.01,sv+': рама, кузов, коробка — масса '+a.kg+' → '+b.kg+' кг (−4,9 % сухой массы, 88.6)');CK(b.rel<a.rel&&b.rel>a.rel-.02,sv+': облегчённые рама и кузов ломаются чуть чаще — надёжность '+a.rel.toFixed(3)+' → '+b.rel.toFixed(3));
 CK(b.vmax>a.vmax*1.02&&b.acc<a.acc*.97,sv+': наибольшая скорость '+(a.vmax*3.6).toFixed(0)+' → '+(b.vmax*3.6).toFixed(0)+' км/ч, разгон '+a.acc.toFixed(2)+' → '+b.acc.toFixed(2)+' с');
 CK(b.brk>a.brk*1.07&&b.grip>a.grip*1.04,sv+': тормоза и сцепление');
 const r0=rankOf(M({}),2,s.y),r1=rankOf(M(F),2,s.y);CK(r1>r0*1.03,sv+': сила в расчёте '+r0.toFixed(2)+' → '+r1.toFixed(2));
 // каждая ступень каждого узла что-то даёт, и чем выше ступень, тем больше
 for(const k of GKB84){const q=l=>{const st=carStats(M({[k]:l}),2,s.y);return [st.P,-st.kg,-st.kd,st.grip,st.brk];},x0=q(0),x1=q(1),x2=q(2);CK(x1.some((v,i)=>v>x0[i]*1.0005)&&x2.some((v,i)=>v>x1[i]*1.0005)&&x1.every((v,i)=>v>=x0[i]-1e-9),sv+': узел «'+rkbUnit80(k).n+'» — ступени 1 и 2 действуют');
  {const q1=rankOf(M({[k]:1}),2,s.y),q2=rankOf(M({[k]:2}),2,s.y);CK('kw'.includes(k)?q2>=q1&&q1>=r0:q2>q1&&q1>r0,sv+': узел «'+rkbUnit80(k).n+'» — сила в расчёте '+('kw'.includes(k)?'не падает (тормоза и шины решают в заезде)':'растёт'));}}
 // машина без доводки не изменилась от самой правки: поле u84 пустое или его нет — одно и то же
 {const m0=Object.assign({},C.md);delete m0.u84;const z=carStats(m0,2,s.y);CK(z.kg===a.kg&&Math.abs(z.P-a.P)<1e-6&&Math.abs(z.vmax-a.vmax)<1e-9,sv+': без доводки — как раньше');}
 // живой заезд
 const L=u=>{const rc=RACES.find(r=>r.y===s.y&&r.t==='circuit');SEED(3);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md:M(u),prep:1,tyre:'hard',gear:0,works:''}]});const c=R.me,o={m:c.m,P:c.P,v:c.vtop,b:c.brakeK,g:c.grip};R=null;return o;},l0=L({}),l1=L(F);
 CK(l1.m<l0.m-15&&l1.P>l0.P*1.06&&l1.v>l0.v*1.02&&l1.b>l0.b*1.07&&l1.g>l0.g*1.04,sv+': живой заезд — масса '+Math.round(l0.m)+' → '+Math.round(l1.m)+' кг, мощность +'+((l1.P/l0.P-1)*100).toFixed(1)+' %, скорость '+(l0.v*3.6).toFixed(0)+' → '+(l1.v*3.6).toFixed(0)+' км/ч');}
// после 1927 года — как было: та же доводка, тот же прирост
{const m=aiCarMd(1935,'Mercedes-Benz'),a=carStats(m,2,1935),b=carStats(Object.assign({},m,{u84:F}),2,1935);CK(Math.abs(b.P/a.P-1.06*1.016)<.005&&b.kg<a.kg,'1935 год: доводка действует, как раньше');}
// соперники (без u84) не тронуты: мощность заводов 1903–1914 — по таблице
for(const [n,y,hp] of [['Mercedes',1903,90],['FIAT',1906,135],['Peugeot',1912,148]])CK(Math.abs(carStats(aiCarMd(y,n),2,y).hp/hp-1)<.15,n+' '+y+' — мощность по источнику');
// у машин 1926 и 1927 годов (граница поправки эпохи) прибавка одинаковая; годы 1903–1930 — мощность и масса меняются у всех
{const g=y=>{const m=aiCarMd(y,'Bugatti'),a=carStats(m,2,y),b=carStats(Object.assign({},m,{u84:F}),2,y);return [b.P/a.P,b.kg/a.kg,b.hp/a.hp,b.brk/a.brk,b.grip/a.grip,b.kd/a.kd];},a=g(1926),b=g(1927);CK(a.every((v,i)=>Math.abs(v-b[i])<.004),'1926 и 1927: прибавка одна — '+a.map(v=>v.toFixed(3)).join(' ')+' и '+b.map(v=>v.toFixed(3)).join(' '));
 for(const y of [1903,1908,1912,1914,1920,1924,1930]){const q=g(y);CK(q[0]>1.07&&q[1]<.985&&q[2]>1.055,y+': мощность на колёсах ×'+q[0].toFixed(3)+', масса ×'+q[1].toFixed(3));}}
// строка в хронике идущей партии — один раз и только там, где доводка была
{const s=LOAD('ms-1906-05'),n=s.log.filter(l=>/Мастерская: доводка мотора и веса теперь действует/.test(l.text)).length;CK(n===1,'хроника: строка о доводке — '+n);const s2=migrate(JSON.parse(JSON.stringify(s)));CK(s2.log.filter(l=>/Мастерская: доводка мотора и веса/.test(l.text)).length===1,'хроника: повторно не пишется');
 const j=JSON.parse(SV83['ms-1906-05']);j.racer.car.u={};delete j.racer.car.md.u84;const s3=migrate(j);CK(!s3.log.some(l=>/Мастерская: доводка мотора и веса/.test(l.text)),'хроника: без доводки строки нет');}
// частники поля на пути гонщика до 1927 года тоже с доводкой (одна ступень из двух), заводские — нет; у фирмы поле прежнее
{const s=LOAD('ms-1906-05'),rc=RACES.find(r=>r.y===1906&&r.t==='circuit'),L=raceField(rc,s,1,['me']),P=L.filter(e=>e.priv),W=L.filter(e=>!e.priv&&!e.you);CK(P.length>0&&P.every(e=>e.md.u84&&e.md.u84.e===1)&&W.every(e=>!e.md.u84),'поле 1906 года: частников с доводкой '+P.length+', заводских без неё '+W.length);
 newGame('ford','us','T','normal');G.y=1906;const L2=raceField(rc,G,1,[]);CK(L2.every(e=>!e.md||!e.md.u84),'у фирмы поле не меняется');}
END('tune88');}`);
