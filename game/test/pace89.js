// 89.7, 89.14 п. 1: число передач по коробке (заезд и расчёт), плавный предел поправки на массу, заявка (кнопки машин, сравнение, причина, скорость на покрытии),
// темп гонок 1900–1914 против паспорта. Партия автора duryea-1908-10 (MSM 20 и MSL 16).
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
LOAD('duryea-1908-10');const s=G;s.y=1909;s.m=1;playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const A=s.models.find(m=>/MSM 20/.test(m.name)),B=s.models.find(m=>/MSL 16/.test(m.name)),C=Object.assign(JSON.parse(JSON.stringify(A)),{g:B.g,name:'MSM 20 с коробкой MSL 16',id:A.id+900});
// 1. передачи
CK(gearsOf89(A)===2&&gearsOf89(B)===4,'MSM 20 — две передачи, MSL 16 — четыре');
CK([1898,1903,1909,1922,1936,1955,1992].map(y=>gearsOf89(aiCarMd(y,''))).join()==='3,3,4,4,4,5,6','соперники по годам: '+[1898,1903,1909,1922,1936,1955,1992].map(y=>gearsOf89(aiCarMd(y,''))).join());
CK(GEARBOX.filter(g=>!g.moto).every(g=>gearN89(g)>=1),'у каждой коробки каталога число передач известно: '+GEARBOX.filter(g=>!g.moto).map(g=>g.id+'='+gearN89(g)).join(' '));
CK(gearBox89(A).hole===1&&!gearBox89(B).hole&&[1903,1909,1936,1955,1992].every(y=>!gearBox89(aiCarMd(y,'')).hole&&gearK89(aiCarMd(y,''),2,y,'circuit')===1),'провал тяги — только у двухскоростной; у остальных сила в расчёте прежняя');
{const a=carStats(A,2,1909),c=carStats(C,2,1909);CK(a.acc>c.acc&&acc2Of88(a).t>acc2Of88(c).t*1.03,'MSM 20 разгоняется хуже, чем с четырьмя передачами: 0–60 '+a.acc.toFixed(1)+' против '+c.acc.toFixed(1)+', 60–100 '+acc2Of88(a).t.toFixed(1)+' против '+acc2Of88(c).t.toFixed(1));}
for(const t of ['road','circuit','hill','rally','sprint','oval','endurance'])CK(rankOf(C,2,1909,t)>rankOf(A,2,1909,t)*1.005,t+': с четырёхступенчатой MSM 20 сильнее — '+rankOf(C,2,1909,t).toFixed(2)+' против '+rankOf(A,2,1909,t).toFixed(2));
// 2. предел поправки на массу
{let ok1=true,p=0;for(let k=.5;k<=1.8;k+=.005){const v=mSoft89(k);if(!(v>p))ok1=false;p=v;}CK(ok1&&mSoft89(1)===1&&mSoft89(1.05)===1.05&&mSoft89(3)<1.1801&&mSoft89(.3)>.8499&&Math.abs(mSoft89(1.1001)-1.1001)<1e-3,'поправка растёт с массой всегда, до ±10 % — как была, предел +18 % и −15 %');
 CK(mClamp88(1.2)!==mClamp88(1.3)&&mClamp88(.8)!==mClamp88(.7),'за прежним пределом две массы — две разные поправки');}
// 3. машины, которые различаются только массой: лёгкая сильнее в расчёте на всех типах трасс
{const b0=parts(B).b,lt=Object.assign({},B,{id:B.id+901,name:'MSL лёгкая'}),hv=Object.assign({},B,{id:B.id+902,name:'MSL тяжёлая'});const f=carStats;carStats=function(md){const r=f.apply(this,arguments);if(md&&md.id===hv.id){const o=Object.assign({},r);o.kg=r.kg+200;o.hpKg=o.hp/o.kg*1000;return o;}return r;};
 const kl=carStats(lt,2,1909).kg,kh=carStats(hv,2,1909).kg;let n=0;for(const t of ['road','circuit','hill','rally','sprint','oval','endurance'])if(rankOf(lt,2,1909,t)>rankOf(hv,2,1909,t))n++;CK(kh===kl+200&&n===7,'+200 кг: лёгкая сильнее на '+n+' типах трасс из 7');carStats=f;}
// 4. заявка
{const rc=RACES.find(r=>r.key==='vanderbilt-1909');s.m=rc.m;const e={drv:'me',car:A.id,prep:2,tyre:'hard',gear:0},cars=[B,A],h=carChips89(s,rc,e,0,cars,A);
 RS={key:rc.key,entries:[e],open:0,mode:'drive',more:false,cmp89:1};const h2=carChips89(s,rc,e,0,cars,A);
 CK(/быстрее всех здесь/.test(h)&&/медленнее на [\\d,]+ %/.test(h)&&/кг/.test(h)&&/\\d+–\\d+ за [\\d,]+ с/.test(h),'кнопка машины: мощность, масса, разгон и итог для этой трассы');
 const ia=h.indexOf('MSM 20'),ib=h.indexOf('MSL 16'),ra=rankOf(A,2,1909,rc.t),rb=rankOf(B,2,1909,rc.t);CK((ra>rb)===(ia<ib),'порядок кнопок — по итогу');
 CK(/Сравнить машины/.test(h)&&/<table/.test(h2)&&/Скорость здесь/.test(h2)&&/Коробка/.test(h2)&&/Итог здесь/.test(h2),'по нажатию — таблица сравнения');
 const w=why89({m:A,st:carStats(A,2,1909),r:ra},{m:B,st:carStats(B,2,1909),r:rb},rc);console.log('   причина: '+w);
 CK(/на 212 кг/.test(w)&&/две передачи/.test(w)&&/Итог на этой трассе/.test(w),'причина простыми словами — на грунте этой гонки');
 const st=carStats(B,2,1909),va=Math.round(st.vmax*3.6),vs=vSurf89(st,rc),as=RACES.find(r=>r.y>=1960&&r.t==='circuit'&&trackCfg(r).terr==='asphalt');CK(vs<va-5&&vs>60,'скорость в заявке — для грунта этой гонки: '+vs+' км/ч (на асфальте '+va+')');
 {const w2=why89({m:A,st:carStats(A,2,1909),r:ra},{m:B,st:carStats(B,2,1909),r:rb},as);console.log('   на асфальте: '+w2);CK(/«MSL 16» быстрее на прямой на \\d+ км\\/ч: её коробка теряет меньше\\. На разгоне и в поворотах проигрывает: тяжелее на 212 кг\\./.test(w2)&&/две передачи/.test(w2)&&/Итог на этой трассе/.test(w2),'причина на асфальте: быстрее на прямой — коробка, проигрывает — масса');}
 CK(as&&vSurf89(carStats(aiCarMd(as.y,''),2,as.y),as)===Math.round(carStats(aiCarMd(as.y,''),2,as.y).vmax*3.6),'на асфальте после 1919 года — как в паспорте машины');
 const ad=raceAdvice(rc,e,A,carStats(A,2,1909),s);CK(ad.tips.some(t=>/две передачи/.test(t)&&/быстрее на/.test(t)),'совет про коробку появляется сам: '+(ad.tips.find(t=>/передач/.test(t))||'нет'));
 CK(!raceAdvice(rc,Object.assign({},e,{car:B.id}),B,carStats(B,2,1909),s).tips.some(t=>/две передачи/.test(t)),'у четырёхступенчатой такого совета нет');RS=null;
 // множитель дороги в заявке: ключ без месяца, счёт по шагам — тот же ответ; вне листа заявки — сразу (в листе — после показа, ui_pace89.py)
 {const k1=(s.m=2,paceKey89(rc)),v1=pacePrev89(rc),k2=(s.m=10,paceKey89(rc)),v2=pacePrev89(rc);delete PACE89_P[k1];const J=paceJob89(rc);let n=0;while(!J.step())n++;
  CK(k1===k2&&v1===v2&&k1.split('|').length===3,'множитель дороги считается раз на гонку и год, не на месяц: '+k1);CK(n>=5&&J.s===v1&&J.mx.length===5,'счёт по шагам ('+n+') даёт тот же множитель: ×'+J.s.toFixed(3));PACE89_P[k1]=v1;
  CK(!paceLazy89()&&!pacePend89(rc)&&typeof vSurf89(carStats(B,2,1909),rc)==='number','вне листа заявки скорость — сразу числом');}
 // гоночная линия по шагам — та же, что целиком
 {let bad1=0,st1=0;for(const k of ['vanderbilt-1909','lyon1914-1914']){const q=RACES.find(r=>r.key===k),T=buildTrack(q,40),A=lineBuild(T),L=lineSteps(T);while(!L.next())st1++;for(let i=0;i<T.n;i++)if(A.lat[i]!==L.line.lat[i]||A.K[i]!==L.line.K[i])bad1++;}CK(!bad1&&st1>200,'гоночная линия по шагам ('+st1+') совпала с построенной целиком, расхождений '+bad1);}}
// 5. одиночный заезд: коробка в заезде, лёгкая быстрее, «быстрее всех здесь» — лучшее время
const solo=(rc,m,sd)=>{SEED(sd);G.y=1909;G.m=rc.m||5;G.raceDone={};startRace({rc:Object.assign({},rc,{y:1909}),mode:'drive',entries:[{drv:'me',car:m.id,md:m,prep:2,tyre:'hard',gear:0}]});const c=R.me,o={n:c.gr.length,riv:R.cars.filter(x=>!x.you&&x.cls!=='moto').map(x=>x.gr.length===gearsOf89(x.md)?4:0),ps:R.ps89,k:c.ps89};
 R.cars=[c];c.fuelRate=0;c.tyreRate=0;c.punctRate=0;c.rel=1;c.relT=0;c.wait=0;R.hz0=0;R.inc82=1;let fr=0,t0=null;while(R&&!R.done&&fr<30*900){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;c.stopT=0;R.wetK=0;if(c.punct){c.tp=[0,0,0,0];twSync(c);c.flat=false;}/* и без проколов (яма пробивает колесо и без гвоздей): смена колеса — 10 с, втрое больше разницы между машинами */playerControl(c,1/30);raceTick(1/30);if(!R)break;if(t0===null&&c.vx>.5)t0=R.time;if(c.fin!==null||c.dnf)break;}
 o.t=R&&c.fin!==null&&!c.dnf?c.fin-(t0||0):999;R=null;return o;};
{s.models.push(C);let agree=0,tot=0,g2=0;const TR=['ormond-1909','santamonica-1909','vanderbilt-1908'];
 for(const k of TR){const rc=RACES.find(r=>r.key===k),T={};for(const m of [A,B,C]){let b=null;for(const sd of [7,8]){const o=solo(rc,m,sd);if(!b||o.t<b.t)b=o;}T[m.id]=b;}
  if(T[A.id].n===2&&T[B.id].n===4&&T[B.id].riv.every(n=>n===4))g2++;
  const rk=m=>rankOf(m,2,1909,rc.t);for(const [x,y] of [[A,B],[A,C],[B,C]]){const dt=T[x.id].t/T[y.id].t;if(Math.abs(dt-1)<.004)continue;tot++;if((rk(x)>rk(y))===(dt<1))agree++;}
  console.log('   '+k+': '+[A,B,C].map(m=>m.name+' '+T[m.id].t.toFixed(1)+' с').join(' · ')+(T[A.id].ps?' · дорога ×'+T[A.id].ps.toFixed(2):''));
  if(k===TR[0])CK(T[C.id].t<T[A.id].t,'в заезде MSM 20 с двумя передачами медленнее, чем с четырьмя: '+T[A.id].t.toFixed(1)+' против '+T[C.id].t.toFixed(1));}
 CK(g2===TR.length,'в заезде у MSM 20 две передачи, у MSL 16 четыре, у каждого соперника — по его коробке');CK(tot>=5&&agree>=Math.ceil(tot*.9-1e-9),'итог заявки совпал с одиночным заездом в '+agree+' парах из '+tot);
 // машины, которые различаются только массой: лёгкая быстрее и в заезде
 {const rc=RACES.find(r=>r.key==='ormond-1909'),hv=Object.assign({},B,{id:B.id+902,name:'MSL тяжёлая'});s.models.push(hv);const f=carStats;carStats=function(md){const r=f.apply(this,arguments);if(md&&md.id===hv.id){const o=Object.assign({},r);o.kg=r.kg+200;return o;}return r;};
  const a=Math.min(solo(rc,B,7).t,solo(rc,B,8).t),b=Math.min(solo(rc,hv,7).t,solo(rc,hv,8).t);carStats=f;CK(a<b,'+200 кг в одиночном заезде: '+a.toFixed(1)+' с против '+b.toFixed(1)+' с');}}
// 6. темп 1900–1914: расчёт — у всех гонок с паспортом не дальше 10 %; заезд — поправка общая
{LOAD('duryea-1908-10');const s2=G;let n=0,bad1=0;for(const rc of RACES.filter(r=>r.y>=1900&&r.y<=1914&&paceOn89(r)&&paceHist89(r)>0&&!r.ser81)){s2.y=rc.y;s2.m=rc.m||5;SEED(5);const Cc=raceCalc({rc,entries:[]}),w=Cc.res.find(r=>!r.dnf&&r.cls!=='moto');if(!w)continue;n++;const v=Cc.info.len/w.fin*3.6,h=paceHist89(rc);if(Math.abs(v/h-1)>.1){bad1++;if(bad1<6)console.log('   ',rc.key,v.toFixed(0),h.toFixed(0));}}
 CK(n>60&&bad1===0,'расчёт: гонок с паспортом '+n+', дальше 10 % от истории — '+bad1);
 CK(Math.abs(paceHist89(RACES.find(r=>r.key==='vanderbilt-1909'))-101.3)<.2&&Math.abs(paceHist89(RACES.find(r=>r.key==='pm1903-1903'))-105)<1,'средняя из паспорта: Вандербильт 1909 — 101,3 км/ч');
 for(const k of ['vanderbilt-1909','lyon1914-1914']){const rc=RACES.find(r=>r.key===k);s2.y=rc.y;s2.m=rc.m;SEED(7);startRace({rc,mode:'watch',entries:[]});const Tk=R.trk,L=R.cars.filter(c=>c.cls!=='moto'),ps=R.ps89,h=paceHist89(rc);
  CK(ps>0&&ps<.95&&L.every(c=>c.ps89===ps),k+': поправка одна на всё поле — ×'+(ps||0).toFixed(2));
  let fr=0;while(R&&!R.done&&fr<30*900){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;raceTick(1/30);if(!R)break;if(L.every(c=>c.fin!==null||c.dnf))break;}
  const F=L.filter(c=>c.fin!==null&&!c.dnf).map(c=>Tk.raceLen/Math.max(1,scnElapsed(c,c.fin))*3.6).sort((a,b)=>b-a);R=null;CK(F.length>=2&&F[0]>h*.82&&F[0]<h*1.18,k+': победитель заезда — '+(F[0]||0).toFixed(0)+' км/ч, в истории '+h.toFixed(0));}
 {const rc=RACES.find(r=>r.y===1925&&r.t==='circuit'&&!r.match&&!r.dx);s2.y=1925;s2.m=rc.m;SEED(7);startRace({rc,mode:'watch',entries:[]});CK(R.ps89===undefined&&R.cars.every(c=>!c.ps89),'после 1918 года поправки нет');R=null;}
 // малый ход: соперник, вставший в яме с грязью, выезжает сам — плохая дорога не отнимает сцепление у машины, которая трогается
 {const rc=RACES.find(r=>r.key==='vanderbilt-1909');s2.y=rc.y;s2.m=rc.m;SEED(7);startRace({rc,mode:'watch',entries:[]});const T=R.trk,p=(T.patches||[]).filter(q=>q.kind==='mudhole'&&!q.rain&&q.i1-q.i0>=2&&q.i0>60).sort((a,b)=>(b.i1-b.i0)-(a.i1-a.i0))[0],c=R.cars.find(x=>!x.you&&x.cls!=='moto');
  CK(!!p&&R.ps89<.95&&c.pg89<.95&&paceLow89(Object.assign({},c,{vx:2}))>1.05&&paceLow89(Object.assign({},c,{vx:12}))===1,'до 4 м/с сцепление прежнее, с 10 м/с — по дороге');
  if(p){R.cars=[c];R.t=5;c.punctRate=0;c.rel=1;c.wait=0;c.idx=p.i0+1;respawn(c);trackLocal(T,c);c.prog=c.idx*T.step;let out=-1;for(let f=0;f<30*30&&out<0;f++){R.t+=1/30;R.time+=1/30;aiControl(c,T,1/30);carStep(c,T,1/30);trackLocal(T,c);if(f>5&&c.surf!=='mudhole')out=f/30;}
   CK(out>0&&out<15,'соперник, вставший в яме с грязью ('+((p.i1-p.i0)*T.step)+' м), выехал за '+out.toFixed(1)+' с');}R=null;}}
END('pace89');}`);
