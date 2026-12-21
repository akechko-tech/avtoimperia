/* ================= 0.82 · авиация: ПЕРВЫЙ ПОЛЁТ — ПРОГРАММА ПО ТИПУ МАШИНЫ, ПОСАДКА НА ПОЛОСУ (82.20, 82.24) =================
   Раньше программа 0.38 (41n-flymis.js) была одна на всех: вираж вокруг пилона радиусом 260 м, пролёт ниже 45 м, посадка к кругу на траве —
   и у бомбардировщика тоже. Теперь:
     • лёгкие и истребители — как раньше: взлёт, набор на время, вираж вокруг пилона, низкий проход, посадка;
     • тяжёлые (бомбардировщик, лайнер, транспортный — flHeavy82) — набор 300 м, широкий разворот на обратный курс с креном до 30°, проход над полосой на 100–150 м, посадка;
     • вертолёт — взлёт, висение 10 секунд, облёт поля, посадка на площадку.
   Где у аэродрома есть бетонная полоса (с 1936 года) — садятся на неё: цель — знак «Т» у торца, против ветра; оценка — по месту касания, оси и мягкости.
   Полосы нет (ранние годы) — круг посреди поля, как в 1909-м. «Автопилот» ведёт всю программу сам. */
const TEST82={passLo:80,passHi:180,passH:125,turn:3.0,hover:10,tz:1/3};
function test82Kind(md,st){return st.A&&st.A.P&&st.A.P.f.heli?'heli':flHeavy82(md,st)?'heavy':'light';}
// оценка посадки на полосу: td — где коснулись {st, xt, vy}; R — полоса. 0…1 и слова
function test82Land(td,R,stop){if(!td)return {q:0,t:''};const RL=R.hl*2,on=Math.abs(td.xt)<=R.hw&&td.st>=-5&&td.st<=RL,m=Math.round(Math.abs(td.st-Math.min(150,RL*0.12)));
  if(!on){const d=Math.round(td.st<0?-td.st:td.st>RL?td.st-RL:Math.abs(td.xt)-R.hw);return {q:0.15,off:1,t:td.st<-5?`посадка мимо полосы — недолёт ${fmtN(d)} м`:td.st>RL?`посадка мимо полосы — перелёт ${fmtN(d)} м`:`посадка мимо полосы — в ${fmtN(Math.max(1,d))} м сбоку`};}
  const z=clamp(1.15-m/(RL*0.35),0,1),ax=clamp(1.2-Math.abs(td.xt)/R.hw,0,1),sk=clamp(1.35-Math.max(0,-td.vy)/3,0,1),over=stop>RL+5;
  return {q:clamp(0.45*z+0.3*ax+0.25*sk-(over?0.35:0),0,1),over,t:`посадка на полосу, в ${fmtN(m)} м от знака${Math.abs(td.xt)>R.hw*0.5?`, ${Math.round(Math.abs(td.xt))} м от оси`:''}${over?', но выкатились за полосу':''}`};}
function flTest82(M,X){const {s,t,md,P,st,me,agl,altF,gyA}=X,early=t<1909,kind=test82Kind(md,st),heavy=kind==='heavy',heli=kind==='heli',jet=!!st.A.P.e.jet;
  const need=heli?0:heavy?(t<1936?150:300):early?25:t<1911?80:t>=1944&&jet?300:150;
  Object.assign(M,{title:`Первый полёт: «${md.name}»`,phase:0,maxH:0,mood:'clear',sc:{},prog82:kind,warpAuto:8,noSkip:1,turnA:0,hov:0});
  // пилон — лёгким и вертолёту; быстрой машине — дальше от поля
  const far=clamp(st.vs/3.6*st.vs/3.6/4,0,900),py=[M.A[0]+(early?500:900+far),M.A[1]+(early?300:500)],pyR=early?220:260+far*0.35;
  if(!heavy)M.objs.push({k:'pylon',x:py[0],z:py[1],h:20,col:'#f0d040'});
  const strip=()=>M.rw81>0&&!heli&&!M.sea,Rw=()=>{if(!strip())return null;if(M.R82)return M.R82;const y=gyA(),R=typeof rwAt82==='function'?rwAt82([M.A[0],M.A[1],y]):null;return FW&&FW.rw80&&R?(M.R82=R):{x:M.A[0],z:M.A[1],hw:t>=1945?20:15,hl:M.rw81/2,y};};
  // подход к полосе — без леса на пять километров осевой (просеки), круг у ангаров — только где полосы нет
  M.fix82=()=>{if(heli)M.start={x:M.A[0]+25,z:M.A[1]-25,hdg:0};if(strip())M.objs.push({k:'clear',a:[M.A[0],M.A[1]-M.rw81/2-1600],b:[M.A[0],M.A[1]+M.rw81/2+1600],w:150});else M.objs.push({k:'gate',x:M.A[0],z:M.A[1],a:0,w:heli?40:120,h:heli?2:6});};
  const dA=()=>Math.hypot(me().p[0]-M.A[0],me().p[2]-M.A[1]),bank=()=>Math.round(Math.abs(flBank(me()))*57.3),dirNow=()=>{const R=Rw();return M.dir82||(M.dir82=R?rwDir82(R,me().p):1);};
  /* строка захода: сбоку от оси, выше или ниже глиссады, скорость */
  const apr=()=>{const R=Rw();if(!R)return 'Газ убрать, планировать на круг, у земли — ручку на себя. Чем ближе к кругу, тем лучше';const a=me(),d=M.dir82=(M.lock82?M.dir82:rwDir82(R,a.p)),q=rwPos82(R,a.p,d),vs=flVs82(a,Math.max(a.flapL82||0,0),1)*3.6,h=a.p[1]-R.y;
    if(a.gnd)return 'На полосе: газ убран, держите ось, тормоз';if(q.st>-300&&!(M.lock82&&q.st<R.hl))return `Заходите по оси полосы — стрелка: к точке захода ${fmtN(Math.round(Math.hypot(a.p[0]-R.x,a.p[2]-(R.z-d*(R.hl+2200)))/10)*10)} м`;
    const vA=vs/3.6*1.3,gs=M.gsD===d?M.gs82:(M.gsD=d,M.gs82=rwGlide82(R,d,vA>38?0.0524:0.07)),gl=Math.max(0,rwAim82(R.hl*2,vA)-q.st)*gs+2,dh=Math.round(h-gl),off=Math.round(Math.abs(q.xt));return `${off<R.hw?'По оси':`Ось — ${fmtN(off)} м ${q.xt>0?'левее':'правее'}`} · ${Math.abs(dh)<=Math.max(8,-q.st*0.012)?'на глиссаде':dh>0?`выше глиссады на ${dh} м`:`ниже глиссады на ${-dh} м`} · держите ${Math.round(vs*1.3/5)*5} км/ч`;};
  const PH=heli?[['Взлёт',()=>'Газ — шаг винта вверх: вертолёт оторвётся сам'],['Висение',()=>`Держите 10–40 м над площадкой: ${Math.min(TEST82.hover,Math.floor(M.hov))} из ${TEST82.hover} с`],
      ['Облёт поля',()=>M.nearPy?'Обогнули — назад к площадке':'Дойдите до жёлтого пилона и вернитесь'],['Посадка',()=>'На площадку: снижение медленнее 3 м/с, скорость — почти ноль']]
    :heavy?[['Взлёт',()=>'Газ — до отказа, ручку не трогать: тяжёлая машина бежит долго'],['Набор высоты — на время',()=>`${Math.round(altF())} из ${need} м${M.tAir?' · '+flFmtT(FL.t-M.tAir):''}`],
      ['Широкий разворот',()=>`Обратный курс, крен — до 30° (сейчас ${bank()}°): ${Math.min(180,Math.round(Math.abs(M.turnA)*57.3))}° из 180°`],
      [`Проход над ${strip()?'полосой':'полем'}`,()=>`Вдоль ${strip()?'полосы':'поля'} на ${TEST82.passLo}–${TEST82.passHi} м (сейчас ${Math.round(altF())} м) — наземная комиссия смотрит шасси и рули`],['Посадка',apr]]
    :[['Взлёт',()=>'Газ — до отказа, ручку не трогать: оторвётся сам.'],['Набор высоты — на время',()=>`${Math.round(altF())} из ${need} м${M.tAir?' · '+flFmtT(FL.t-M.tAir):''}`],
      ['Вираж вокруг жёлтого пилона',()=>M.nearPy?'Обогнули — возвращайтесь к полю':'Обогните пилон и вернитесь к аэродрому'],
      ['Пролёт над полем',()=>`Пройдите над ${strip()?'полосой':'кругом у ангаров'} ниже ${lowH} м — пусть видят, что аэроплан слушается`],['Посадка',apr]];
  const lowH=early?30:t>=1944&&jet?70:45,N=PH.length,LAND=N-1;M.phases82=PH.map(p=>p[0]);
  M.goal=()=>`<b>${M.phase+1} из ${N}: ${PH[M.phase][0]}</b><span>${PH[M.phase][1]()}</span>`;
  M.target=()=>{const g=gyA();if(M.phase===LAND){const R=Rw();if(!R)return [M.A[0],g+2,M.A[1],heli?'площадка':'круг'];const a=me(),d=dirNow(),q=rwPos82(R,a.p,d);
      if(q.st<-250&&Math.abs(q.xt)<Math.max(250,-q.st*0.35)||a.gnd||M.lock82&&q.st<R.hl)return [R.x,g+2,R.z-d*(R.hl-Math.min(150,R.hl*0.24)),'знак «Т»'];const D=R.hl+2200;return [R.x,g+115,R.z-d*D,'заход на полосу'];}
    if(heli)return M.phase===2&&!M.nearPy?[py[0],undefined,py[1],'пилон']:M.phase>=1?[M.A[0],g+20,M.A[1],'площадка']:null;
    if(heavy)return M.phase===3?[M.A[0],g+TEST82.passH,M.A[1],strip()?'над полосой':'над полем']:null;
    return M.phase===2?(M.nearPy?[M.A[0],g+30,M.A[1],'к полю']:[py[0],undefined,py[1],'пилон']):M.phase===3?[M.A[0],g+20,M.A[1],strip()?'над полосой':'над кругом']:null;};
  const next=(k,txt)=>{M.phase=k;M.pat=null;flToast(txt,'good');};
  M.step=()=>{const a=me();if(a.crash){M.done('crash');return;}a.fl82=1;if(heavy&&!a.heavy82){a.heavy82=1;a.dif=Object.assign({},a.dif,{stall:Math.min(a.dif.stall,-0.03)});}
    if(!M.flew&&!a.gnd){M.flew=1;M.tAir=FL.t;flToast('Оторвался!','good');M.phase=1;M.hd0=undefined;}
    if(!M.flew)return;const h=agl(),d=dA(),tr=Math.atan2(a.v[0],a.v[2]);if(!a.gnd)M.maxH=Math.max(M.maxH,h);
    if(heli){if(M.phase===1){if(h>=8&&h<=45&&d<90&&a.V<7)M.hov+=Math.min(0.1,FL.t-(M.tl||FL.t));if(M.hov>=TEST82.hover){M.sc.hover=1;next(2,'Висит как вкопанный — теперь облёт поля');}}
      else if(M.phase===2){if(!M.nearPy&&Math.hypot(a.p[0]-py[0],a.p[2]-py[1])<200){M.nearPy=1;flToast('Пилон обогнут — назад к площадке','good');}if(M.nearPy&&d<250){M.sc.turn=1;next(3,'Облёт выполнен — садитесь на площадку');}}M.tl=FL.t;}
    else{if(M.phase===1&&h>need){M.sc.climb=FL.t-M.tAir;next(2,`Высота ${need} м за ${flFmtT(M.sc.climb)} — ${heavy?'широкий разворот на обратный курс, крен до 30°':'теперь вираж вокруг пилона'}`);M.hd0=tr;}
      else if(M.phase===2&&heavy){if(M.hd0!==undefined&&!a.gnd)M.turnA+=angWrap(tr-M.hd0);M.hd0=tr;M.bankX=Math.max(M.bankX||0,Math.abs(flBank(a)));if(Math.abs(M.turnA)>TEST82.turn){M.sc.turn=(M.bankX<0.62)?1:0.6;next(3,`Разворот выполнен${M.bankX<0.62?'':` — крен ${Math.round(M.bankX*57.3)}° тяжёлой машине велик`} — проход над ${strip()?'полосой':'полем'} на ${TEST82.passH} м`);}}
      else if(M.phase===2){if(!M.nearPy&&Math.hypot(a.p[0]-py[0],a.p[2]-py[1])<pyR){M.nearPy=1;flToast('Пилон обогнут — назад к полю','good');}if(M.nearPy&&d<(strip()?Math.max(700,M.rw81*0.6):700)){M.sc.turn=1;next(3,'Вираж выполнен — пролёт над полем, пониже');}}
      else if(M.phase===3){const lo=heavy?TEST82.passLo:4,hi=heavy?TEST82.passHi:lowH,R=Rw(),in0=R?Math.abs(a.p[0]-R.x)<(heavy?150:110)&&Math.abs(a.p[2]-R.z)<R.hl*0.6:d<(heavy?250:150);
        if(in0&&h<hi&&h>lo&&!a.gnd){M.sc.fly=1;next(LAND,strip()?'Проход засчитан! Заходите на полосу — стрелка ведёт к точке захода':'Публика в восторге! Заходите на посадку');try{auSfx('cheer',0.7);}catch(_){errQuiet(_);}}}
      if(M.phase===LAND&&!a.gnd){const R=Rw();if(R){const q=rwPos82(R,a.p,dirNow());M.lock82=q.st>-2600&&q.st<R.hl&&Math.abs(q.xt)<500&&Math.abs(angWrap(tr-(M.dir82>0?0:Math.PI)))<0.9;}}}
    // касание: где, как далеко от оси и с какой вертикальной скоростью
    if(!a.gnd)M.airT=1;else if(M.airT){M.airT=0;const R=Rw();if(R){const dir=Math.cos(flHdg(a))>=0?1:-1,q=rwPos82(R,a.p,dir);if(!M.td||q.st>M.td.st+400||FL.t-M.td.t>15)M.td={st:q.st,xt:q.xt,vy:a.tdV||0,dir,t:FL.t};}}
    if(a.gnd&&a.Vg<2.5){if(FL.t-M.tAir<20||M.maxH<8){M.flew=0;M.phase=0;M.td=null;flToast('Это подлёт — нужен настоящий полёт');}else M.stop82();}};
  // остановились: место посадки — по полосе или до круга
  M.stop82=(auto)=>{const R=Rw(),a=me();if(R&&M.td){const q=rwPos82(R,a.p,M.td.dir),L=test82Land(M.td,R,q.st);M.sc.land=L.off?Math.abs(M.td.xt):0;M.sc.lq=L.q;M.sc.lt=L.t;M.sc.off=L.off;M.sc.over=L.over;}else M.sc.land=dA();M.done('land',auto);};
  /* автопилот — вся программа; посадка — flAutoLand (полоса или круг) */
  M.auto=(dt)=>{const a=me(),g=gyA(),R=Rw(),vC=Math.min(st.v/3.6*0.8,a.Vs*(heavy?1.7:jet?1.75:2)),b=heavy?0.44:0.6,vm=heli?0:flVs82(a,undefined,1)*1.14/a.Vs,ld=typeof flyLandGo==='function'&&M.phase===LAND&&!FLY.landing;
    if(ld&&flyLandGo(heli?'Лётчик садится на площадку':R?'Лётчик заходит на полосу':'Лётчик заходит на посадку'))return;
    if(heli){flHeli82(a,M.phase===2&&!M.nearPy?{x:py[0],z:py[1],h:60,spd:40}:{x:M.A[0],z:M.A[1],h:M.phase===2?60:22,spd:40});return;}
    if(M.phase<=1){if(M.hdA===undefined)M.hdA=flHdg(a);const vs=flVs82(a,undefined,1),go=clamp((a.V/vs-1.12)*4,0,1);/* у земли сначала разгон, потом набор */
      flAuto(a,{hdg:M.hdA,alt:a.gnd?g+need+80:Math.min(g+need+80,a.p[1]+4+go*80),thr:1,bank:0.2,floor:0,climbK:0.35+0.65*go,vmin:vs*1.1/a.Vs});a.ctl.thr=a.V>vC*1.35?0.55:1;return;}
    if(M.phase===2&&heavy){flAuto(a,{hdg:flHdg(a)+0.6*(M.trn||(M.trn=1)),alt:g+need+30,spd:vC,bank:b,floor:80,vmin:vm});flFlapMan82(a,false,dt);return;}
    if(M.phase===2){const o=turnTo(a,...(M.nearPy?M.A:py),vC,b);flAuto(a,Object.assign(o,{alt:g+need,spd:vC,bank:b,floor:50,vmin:vm}));flFlapMan82(a,false,dt);return;}
    // низкий проход: по оси полосы, как заход, но без касания; без полосы — над кругом
    if(R)flPat82(a,R,M.pat||(M.pat={}),dt,{pass:heavy?TEST82.passH:lowH*0.72});else{flAuto(a,{x:M.A[0],z:M.A[1],alt:g+(heavy?TEST82.passH:lowH*0.7),spd:Math.min(vC,a.Vs*1.6),bank:b,floor:heavy?70:lowH*0.4,vmin:vm});}};
  // к точке: если она внутри дуги виража — сначала отойти по прямой, иначе быстрая машина кружит вокруг неё без конца
  const turnTo=(a,x,z,v,b)=>{const Rt=v*v/(FLG*Math.tan(b)),d=Math.hypot(x-a.p[0],z-a.p[2]),br=Math.atan2(x-a.p[0],z-a.p[2]),e=Math.abs(angWrap(br-flHdg(a)));if(M.out82!==undefined){if(d>2.5*Rt)M.out82=undefined;else return {hdg:M.out82};}else if(d<1.9*Rt&&e>0.7){M.out82=flHdg(a);return {hdg:M.out82};}return {x,z};};
  M.canLand=()=>(heli?M.phase>=1:M.phase>=2)&&!me().gnd&&dA()<(Rw()?9000:1600);M.land=()=>M.stop82(1);M.ldg82=()=>M.phase===LAND&&!me().gnd;
  // оценка испытателя: подъём против расчёта, разворот, проход, посадка; хорошая программа уменьшает шанс «не так, как задумано»
  M.score=()=>{const ref=Math.max(20,st.t1k*60*need/1000);let q=0.25;if(heli)q+=M.sc.hover?0.3:0;else if(M.sc.climb)q+=0.25*clamp(ref/M.sc.climb,0.4,1.2);if(M.sc.turn)q+=0.2*M.sc.turn;if(M.sc.fly||heli&&M.sc.turn)q+=0.15;
    if(M.sc.lq!=null)q+=0.15*M.sc.lq*1.2;else if(M.sc.land!=null)q+=0.15*clamp(1.2-M.sc.land/250,0,1);return clamp(q,0,1);};
  M.done=(how,auto)=>{const a=me(),risk=airTestRisk(s,md,P),q=M.score();let res;if(how==='crash')res=airTestApply(s,md,P,'crash',{why:a.crash,self:1});
    else{const eng=!a.eng.run&&a.eng.fail&&a.eng.fail!=='кончился бензин'?a.eng.fail:'';/* 0.49: мотор отказал в первом полёте — это не «летает!», а доводка: в отчёте так и сказано */
      // мимо полосы — по мягкой земле: шасси тяжёлой машины страдает
      const gear=M.sc.off&&Math.random()<(heavy?0.4:0.12);
      res=airTestApply(s,md,P,eng||gear||Math.random()<risk*0.55*(1.35-0.7*q)?'flaw':'ok',{self:1,secs:(FL.t-(M.tAir||0)),hard:a.hard||auto&&!Rw()&&Math.random()<0.2,prog:q,eng,strip:!!Rw(),tric:!(a.gr&&a.gr.gp>0.05)});if(gear)res.text+=' На мягкой земле у полосы подломилась стойка шасси.';}
    const prog=[M.sc.hover?'висение':'',M.sc.climb?`подъём на ${need} м — ${flFmtT(M.sc.climb)}`:'',M.sc.turn?(heli?'облёт поля':heavy?'широкий разворот':'вираж вокруг пилона'):'',M.sc.fly?(heavy?`проход над ${strip()?'полосой':'полем'}`:'пролёт над полем'):'',
      M.sc.lt?M.sc.lt:M.sc.land!=null?`посадка в ${Math.round(M.sc.land)} м от ${heli?'центра площадки':'круга'}`:(auto?'посадку сделал испытатель':'')].filter(Boolean).join(', ');
    if(res.kind!=='crash'&&prog)res.text+=` Программа: ${prog}. Оценка испытателя — ${Math.round(q*10)} из 10.`;
    M.fin(res.kind==='crash'?'Аэроплан разбит':res.kind==='flaw'?'Летает — но не так, как задумано':'«'+md.name+'» летает!',res.text,res,res.kind==='crash'?'bad':res.kind==='ok'?'good':'');};
  M.quit=()=>{if(!M.flew){flyClose();return;}const res=airTestAuto(s,md,P.id);M.res=res;M.over=true;M.apply();flyClose();};M.quitText=()=>M.flew?'Испытатель посадит аэроплан сам — результат определит его посадка.':'Аэроплан вернётся в ангар; лететь можно позже — с карточки модели.';
  M.apply=()=>{airFlightNews(s,md,M.res);};M.fallback=()=>{const res=airTestAuto(s,md,P.id);airFlightNews(s,md,res);};
  return M;}
/* посадка вертолёта — своим лётчиком: flAutoLand самолёта ему не подходит */
{const f0=flAutoLand;flAutoLand=function(ac,A,gy,dt){if(!ac.heli)return f0.apply(this,arguments);const r=flHeli82(ac,{x:A[0],z:A[1],h:40,land:1});ac.ld=ac.ld||{st:'final'};return ac.gnd?(ac.ld.st='done'):'final';};}
/* до разбега: хватит ли полосы и на посадку */
{const f0=rwWarn80;rwWarn80=function(M,md,t){const w=f0.apply(this,arguments);try{if(w||M.carrier||M.sea||t<1936||M.st&&M.st.A.P.f.heli)return w;const L=G&&G.air?rwLen80(G):810,d=ldDist82(md,t);return d>L?`Для посадки полоса коротка: нужно ≈ ${fmtN(d)} м, есть ${fmtN(L)} м. Удлинить — в авиацехе («Завод»).`:'';}catch(_){return w;}};}
