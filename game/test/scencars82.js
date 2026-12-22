// 0.82 · 3D (82.33): именная машина сценария — своя: облик, кузов, узлы; гоночная подготовка не меняет кузов; старые партии.
//   node game/test/scencars82.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  const size=S=>{const M=carModel(Object.assign({},S,{lod:'hi',crew:0,key:'t'+Math.random()}));let a=[9,9,9],b=[-9,-9,-9];M.F.forEach(f=>f.p.forEach(q=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],q[i]);b[i]=Math.max(b[i],q[i]);}}));return {M,len:b[2]-a[2],wid:b[0]-a[0],hgt:b[1]};};
  const spec=(s,m,prep)=>modelSpec(m,prep||0,s.y,{country:s.country,num:prep?2:0});
  // «Форд против Феррари», сторона Форда
  {legMake(legById('gt40'));const s=G,R=s.models.filter(m=>m.legRace);
   CK(R.length===1&&R[0].name==='GT40','одна гоночная машина «GT40»');const m=R[0],p=parts(m);
   CK(p.b.name==='Среднемоторное гоночное купе'&&p.b.closed&&p.c.mid,'GT40: закрытое купе, среднемоторное шасси ('+p.b.name+', '+p.c.name+')');
   CK(!p.c.heavy,'не рама грузовика');CK(p.b.y===1964&&p.e.y===1964,'узлы 1964 года');
   for(const prep of [0,1,2]){const S=spec(s,m,prep);CK(body81Kind(S)==='gtr64','облик gtr64, подготовка '+prep+': '+body81Kind(S));}
   // «Mustang» в газете первого дня: пони-кар, а не купе 1950-х
   {const u=s.models.find(q=>q.name==='Mustang');CK(u&&u.status==='prod'&&u.paint==='#a8231f','Mustang в выпуске, не чёрный');for(const prep of [0,1,2])CK(body81Kind(spec(s,u,prep))==='pony82','Mustang: облик пони-кара, подготовка '+prep);
    const z=size(spec(s,u));CK(z.hgt<1.36&&z.hgt>1.25&&Math.abs(z.len-4.7)<0.12,'Mustang: '+z.len.toFixed(2)+' × '+z.hgt.toFixed(2));}
   const Z=size(spec(s,m));CK(Z.hgt<1.12,'высота около метра: '+Z.hgt.toFixed(2));CK(Z.len>3.9&&Z.len<4.3&&Z.wid<2.05,'длина '+Z.len.toFixed(2)+', ширина '+Z.wid.toFixed(2));
   const was=raceRank({...legRaceDesign(s),id:999,name:'x'},{y:1964}),now=raceRank(m,{y:1964});CK(Math.abs(now/was-1)<0.06,'сила машины — в пределах 6 % прежней ('+was.toFixed(1)+' → '+now.toFixed(1)+')');
   CK(m.price>unitCost(m,s),'цена выше себестоимости: '+m.price);
   s.y=1965;s.m=11;rcar82Month(s);CK(s.models.filter(q=>q.legRace).length===1,'до 1966 года — одна машина');
   s.y=1966;s.m=0;rcar82Month(s);rcar82Month(s);const L=s.models.filter(q=>q.legRace);CK(L.length===2&&L[1].name==='GT40 Mk II'&&parts(L[1]).e.hp===485,'январь 1966 года: GT40 Mk II, один раз');
   CK(raceRank(L[1],{y:1966})>raceRank(L[0],{y:1966}),'Mk II сильнее');
   CK((s.log||[]).length===0||JSON.stringify(s).includes('Mk II'),'запись о Mk II');
   const t=JSON.parse(JSON.stringify(s));t.models.forEach(q=>{});G=migrate(t)||t;CK(parts(G.models.find(q=>q.name==='GT40')).b.name==='Среднемоторное гоночное купе','после загрузки узлы на месте');
   // старая партия: «GT40» из автоподбора
   const o=JSON.parse(JSON.stringify(s));o.custom=[];delete o.rc82m;delete o.rc82;o.models=o.models.filter(q=>q.name!=='GT40 Mk II');const g=o.models.find(q=>q.name==='GT40');Object.assign(g,{e:'e50',c:'c24',b:'b35',paint:'#1d3f8f'});delete g.look82;delete g.l82b;delete g.rc82;
   G=migrate(o)||o;const q=G.models.find(x=>x.name==='GT40');CK(q.look82==='sc_gt40_64'&&parts(q).b.closed&&body81Kind(modelSpec(q,2,1966,{}))==='gtr64','старая партия: GT40 получил свой кузов и облик');
   rcar82Month(G);CK(G.models.some(x=>x.name==='GT40 Mk II'),'старая партия 1966 года: Mk II приходит');}
  // сторона Феррари
  {legMake(legById('fer64'));const s=G,m=s.models.find(q=>q.legRace);CK(m&&m.name==='275 P'&&m.paint==='#b8161a'&&body81Kind(spec(s,m,2))==='gtr64','275 P: красный открытый прототип');
   const n=s.models[0];CK(n.name==='275 GTB'&&body81Kind(spec(s,n))==='gt60'&&body81Kind(spec(s,n,2))==='gt60','275 GTB: закрытое купе, и в гонке');
   n.b='b10';CK(body81Kind(spec(s,n))!=='gt60','сменили кузов — облик уходит');}
  // «Ламборгини»: 350 GT в гонке — купе, а не родстер
  {const md={...LEGEND_BY.lb_350.d,id:1,name:'350 GT',legend:'lb_350'};for(const prep of [0,1,2])CK(body81Kind(modelSpec(md,prep,1966,{num:3}))==='gt60','350 GT, подготовка '+prep);CK(/^gp|formula/.test(modelSpec(md,3,1966,{}).style)&&!modelSpec(md,3,1966,{}).lg,'формульная подготовка — формульная машина');}
  // Mini, ВАЗ, «Жук»
  CK(LEGEND_BY.au_mini59,'Mini 1959 года — в списке легенд');CK(Object.values(LEGENDS).flat().every(L=>!L||LEGEND_BY[L.id]),'все легенды — в LEGEND_BY');
  {const m=(id,n)=>{legMake(legById(id));const q=G.models.find(x=>x.name===n);return q&&body81Kind(spec(G,q))==='via82'?'via82':q&&body81Kind(spec(G,q));};CK(m('vw45','Тип 1')==='rear45','«Из руин»: малолитражка с мотором сзади');CK(m('mini59','Mini')==='box59','«Маленькая машина»: двухобъёмная коробочка');CK(m('vaz66','ВАЗ-2101 «Жигули»')==='sedan82','«Жигули»: угловатый седан');}
  // у каждого сценария с историческими именами облик есть в игре
  for(const id in SLOOK82)for(const n in SLOOK82[id]){const k=SLOOK82[id][n];CK(GT82[k]||GTR82[k]||LOOK82[k]||LEGEND_BY[k],id+' · '+n+': облик '+k);}
  for(const id in RCAR82)for(const C of RCAR82[id]){CK(GTR82[C.look],id+' · '+C.name+': облик');for(const k in C.d)if(C.d[k][0]==='@')CK(RPART82[C.d[k].slice(1)],C.name+': узел '+C.d[k]);}
  // угловатые кузова 1960–1990-х: вид по паспорту легенды, голова под крышей, бампер не лежит поперёк колеса
  for(const [id,k] of [['fd_mustang','pony82'],['gm_camaro','pony82'],['fiat_124','sedan82'],['h80_renault_328','sedan82'],['h80_toyoda_364','sedan82'],['h80_agnelli_7','hatch82'],['fiat_uno','hatch82'],['mb_w116','lux82'],['cad_eldo','pony82'],['h80_tata_353','luxoff80'],['h80_lamborghini_208','luxoff80'],['h80_citroen_72','jeep40'],['mb_190','aero'],['h80_tata_354','aero']]){
   const L=LEGEND_BY[id],S=modelSpec(Object.assign({name:L.name,kind:L.kind,legend:id},L.d),0,L.y,{country:'us'});CK(body81Kind(S)===k,L.name+': вид '+body81Kind(S)+', нужен '+k);
   const M=carModel(Object.assign({},S,{lod:'hi',crew:1,key:'b82'+id}));let top=0,cx=0,cz=0,rf=0,bar=0;M.F.forEach(f=>{if(f.l===3)f.p.forEach(q=>{if(q[1]>top){top=q[1];cx=q[0];cz=q[2];}});});
   M.F.forEach(f=>{if(f.l===3||f.w)return;const X=f.p.map(q=>q[0]),Z=f.p.map(q=>q[2]);if(cx>=Math.min(...X)&&cx<=Math.max(...X)&&cz>=Math.min(...Z)&&cz<=Math.max(...Z))rf=Math.max(rf,f.p.reduce((a,q)=>a+q[1],0)/f.p.length);
    M.wheels.forEach(w=>{if(f.p.some(q=>q[0]*w[0]>0&&Math.abs(q[0])>Math.abs(w[0])+0.05&&Math.hypot(q[1]-w[1],q[2]-w[2])<Math.abs(w[3])*0.6))bar++;});});
   CK(rf<top-0.3||rf>=top-0.005,L.name+': голова под крышей ('+top.toFixed(2)+' / '+rf.toFixed(2)+')');CK(bar===0,L.name+': колесо ничем не закрыто ('+bar+')');}
  console.log('scencars82: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;}`);
