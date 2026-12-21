// 0.82 · 3D: самолёты и вертолёты после 1933 года — свои пропорции (46m9za-jet82.js, 46m9zb-prop82.js)
//   node game/test/airlook82.js
require('./harness.js')(`{console.warn=()=>{};ERRLOG.mute=1;let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};window.AIR81_ERR=[];errQuiet=e=>{bad++;console.log('ОШИБКА',e&&e.stack||e);};
  g3Mesh=m=>m&&m.n?{tri:m.ix.length/3,mb:m,n:m.n}:null;g3Free=()=>{};
  const RV=Object.entries(AIR_RIVAL).flatMap(([k,v])=>v.map(r=>Object.assign({role:k,y:r[0],name:r[1]},r[2]))),L=RV.filter(q=>J82[q.f]||P82[q.f]);
  const add=(name,o,y,ch)=>{const q=Object.assign({},L.find(r=>r.f===o)||L.find(r=>r.f==='fjl'),{name,y,f:o},ch);L.push(q);};
  add('DC-9','fjl',1968,{n:2});add('727','fjl',1964,{n:3});add('DC-10','fwb',1972,{n:3});add('A300','fwb',1975,{n:2});add('Конкорд','fsst',1977,{e:'j17',n:4});add('Су-27','f4g',1986,{n:2});add('Фантом','fsw',1962,{n:2});
  L.push({name:'UH-60',f:'fhe',m:'m5',e:'p71',c:'c4',g:'g6',p:'p6',a:'w0',k:'k1',w:'mid',role:'recon',y:1980},{name:'R-4',f:'fhe',m:'m5',e:'p71',c:'c4',g:'g6',p:'p6',a:'w0',k:'k1',w:'mid',role:'recon',y:1946});
  // длина к размаху у настоящих машин (±18 %)
  const LB={'Piper J-3 Cub':0.64,'Cessna 172':0.75,'Як-18':0.78,'Як-52':0.83,'Messerschmitt Me 262':0.85,'North American F-86 Sabre':1.01,'North American F-100':1.2,'Boeing B-17':0.72,'Boeing B-29':0.7,'Douglas DC-3':0.68,'Douglas DC-6':0.9,'Vickers Viscount':0.87,'Boeing 707':1.05,'Boeing 747':1.18,'Airbus A320':1.1,'DC-9':1.12,'727':1.23,'DC-10':1.1,'A300':1.2,'Конкорд':2.1};
  for(const q of L){const nm=q.name+' '+q.y,md=Object.assign({},q);let m;try{m=air3dMesh(md,q.y,'us');}catch(e){CK(false,nm+': '+e.message);continue;}const G=air3dGeo(md,q.y),K=G.j82,M=m.op.mb,s=M.st>>2;CK(K&&m.a81,nm+': свой строитель');if(!K)continue;
    let fin=true,lo=1e9;for(let i=0;i<M.n;i++){const y=M.f[i*s+1];if(!isFinite(M.f[i*s]+y+M.f[i*s+2]))fin=false;lo=Math.min(lo,y);}CK(fin,nm+': числа целы');CK(m.op.tri<13000,nm+': треугольников '+m.op.tri);
    CK(Math.abs(m.gear.span-G.b)<1e-6&&Math.abs(M.bb[3]-(K.k==='heli'?M.bb[3]:G.b/2))<0.35+G.b*0.02,nm+': размах прежний ('+(M.bb[3]*2).toFixed(1)+' при '+G.b.toFixed(1)+')');
    if(LB[q.name])CK(Math.abs(K.L/G.b/LB[q.name]-1)<0.18,nm+': длина к размаху '+(K.L/G.b).toFixed(2)+' при '+LB[q.name]);
    // стоит на колёсах: низ главных колёс — на земле, корпус землю не задевает
    const g=m.gear,th=g.gp||0,ground=p=>p.y*Math.cos(th)+p.z*Math.sin(th)-p.r+Math.max(g.gearY*Math.cos(th)-g.wheelZ*Math.sin(th),g.skidY*Math.cos(th)-g.skidZ*Math.sin(th));
    const W=(m.wheels||[]).map(w=>({x:w.x,y:w.y,z:w.z,r:w.s*(m.whl.mb.bb[4])}));if(W.length){CK(W.length>=3,nm+': колёс '+W.length);CK(W.every(w=>Math.abs(ground(w))<0.16),nm+': колёса на земле ('+W.map(w=>ground(w).toFixed(2)).join(' ')+')');
      const zs=W.map(w=>w.z);CK(Math.min(...zs)<0&&Math.max(...zs)>0,nm+': центр тяжести между колёсами');}
    CK(lo>-g.gearY-0.12,nm+': под землю не уходит ('+(lo+g.gearY).toFixed(2)+')');
    // винты — того же радиуса, не бьют по земле и по фюзеляжу
    for(const p of m.props){CK(p.r-p.y<g.gearY+0.02,nm+': винт выше земли ('+(g.gearY+p.y-p.r).toFixed(2)+')');if(p.eng)CK(Math.abs(p.x)-p.r>K.D/2,nm+': винт не задевает фюзеляж');}
    CK(m.elev&&m.elevH,nm+': руль высоты на шарнире');CK((m.rud&&m.rudH)||K.two&&K.k==='f4g',nm+': руль направления на шарнире');CK(isFinite(m.eye[2])&&m.eye[2]<K.zF,nm+': место лётчика внутри');}
  // двигатели: у «Боинга 747» — четыре гондолы под крылом; у трёхмоторного — в хвосте
  {const q=L.find(r=>/747/.test(r.name)),K=air3dGeo(q,1970.1).j82;CK(K.k==='liner'&&K.n===4&&K.eng==='wing'&&K.hump,'«Боинг 747»: четыре мотора под крылом и верхняя палуба');CK(air3dGeo(L.find(r=>r.name==='727'),1964).j82.eng==='rear','727: моторы в хвосте');}
  // винты: число и площадь для физики — прежние
  for(const q of RV.filter(r=>P82[r.f])){const G=air3dGeo(q,q.y);CK(G.props.length===Math.max(1,q.n||1)||q.n===3,q.name+': винтов '+G.props.length);}
  CK(!window.AIR81_ERR.length,'ошибок строителя нет: '+window.AIR81_ERR.slice(0,1));
  console.log('airlook82: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;}`);
