// 0.80, блок 12 — проверка трёхмерных обликов и картинок. node game/test/look80.js
// Что проверяем: у каждого кузова 1960–2000, вида военной техники, мотороллера и мопеда — свой облик (не форма 1948 года);
// размеры модели — по образцу (длина, ширина, высота ±12 %); формульная машина и прототип — по эпохе; модели строятся без ошибок
// и на простом уровне детализации (гонка, завод).
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log('FAIL',m);}};
const box=M=>{let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];M.F.forEach(f=>{if(f.l===3)return;(f.p||[]).forEach(q=>{for(let i=0;i<3;i++){if(q[i]<a[i])a[i]=q[i];if(q[i]>b[i])b[i]=q[i];}});});return {w:b[0]-a[0],h:b[1]-a[1],l:b[2]-a[2]};};
const mk=(o,lod)=>{MLOD=1;return carModel(Object.assign({key:'t80'+Math.random(),color:'#9e2b25',wheel:'disc',mech:false,num:0,lod},o));};
// 1. кузова 1960–2000: своя форма и размеры образца (мм; источник — research/0.80/looks/forms.jsonl и статьи о моделях)
const REF=[['b70',1962,'compact','Ford Falcon 1960',4590,1780,1380],['b71',1965,'pony','Ford Mustang 1964½',4613,1732,1300],
  ['b72',1966,'hatch65','Renault 16',4230,1650,1450],['b72',1976,'hatch74','Volkswagen Golf 1974',3705,1610,1410],['b84',1993,'hatch91','Volkswagen Golf III',4020,1695,1425],
  ['b73',1967,'miura','Lamborghini Miura',4360,1760,1050],['b73',1976,'wedge','Lamborghini Countach',4140,1890,1070],['b74',1975,'sclass','Mercedes-Benz W116',4960,1870,1430],
  ['b78',1985,'aero','Audi 100 C3',4793,1814,1422],['b76',1985,'minivan','Dodge Caravan 1984',4468,1760,1630],['b79',1995,'crossover','Toyota RAV4 1994',4115,1695,1655],
  ['b81',1988,'supercar','Ferrari F40',4358,1970,1124],['b80',1990,'roadster89','Mazda MX-5 1989',3970,1675,1230],['b77',1972,'luxoff','Range Rover 1970',4470,1780,1780],
  ['b91',1958,'bubble','Fiat 500 1957',2970,1320,1325],['b75',1968,'kei','Honda N360',2995,1295,1345]];
REF.forEach(([b,y,k,name,L,W,H])=>{const S={style:'sedan',b,y};CK(workKind80(S)===k,b+' '+y+' — облик '+k+' (было '+(workKind60(S)||'—')+')');
  let M=null,e='';try{M=mk(S);}catch(x){e=x.message;}CK(M&&M.F.length>300,b+' строится '+e);if(!M)return;
  const d=box(M),dl=d.l*1000/L-1,dw=d.w*1000/W-1,dh=d.h*1000/H-1;
  console.log('   '+k.padEnd(11)+name.padEnd(26)+' длина '+Math.round(d.l*1000)+'/'+L+', ширина '+Math.round(d.w*1000)+'/'+W+', высота '+Math.round(d.h*1000)+'/'+H);
  CK(Math.abs(dl)<0.12&&Math.abs(dh)<0.12&&Math.abs(dw)<0.15,k+': размеры по образцу '+name);});
// 2. военная техника: у каждого вида свой облик, восток и запад — разные
const MIL=[['b60',1941,'de','halftrack'],['b60',1962,'ru','apc8'],['b60',1965,'us','apc113'],['b61',1943,'de','stug'],['b61',1965,'us','sph'],['b62',1943,'de','htank'],['b62',1944,'ru','htank'],
  ['b62',1957,'us','htank'],['b63',1967,'ru','bmp'],['b63',1972,'de','marder'],['b64',1965,'ru','mbt'],['b64',1985,'us','mbt']];
const sig=new Set();MIL.forEach(([b,y,cc,k])=>{const S={style:'truck',b,y,cc};CK(workKind80(S)===k,b+' '+cc+' '+y+' — '+k);let M=null,e='';try{M=mk(S);}catch(x){e=x.message;}
  CK(M&&M.F.length>200,k+' строится '+e);if(M){const d=box(M);sig.add(k+Math.round(d.l*10)+'|'+Math.round(d.h*10)+'|'+M.F.length);}});
CK(sig.size===MIL.length,'все 12 образцов техники различаются по размерам и числу граней ('+sig.size+')');
// 3. мотороллер и мопед — не мотоцикл
[['mb4',1950,'scooter'],['mb4',1960,'scooter'],['mb7',1954,'moped'],['mb7',1960,'moped']].forEach(([b,y,k])=>{const S={style:'moto',b,y,me:'me15',mf:'mf10',mt:'mt6',mw:'mw3'};
  CK(workKind80(S)===k,b+' '+y+' — '+k);let M=null,e='';try{M=mk(S);}catch(x){e=x.message;}CK(M&&M.F.length>200&&M.lean===1,k+' '+y+' строится, клонится в повороте '+e);});
CK(workKind80({style:'moto',b:'mb5',y:1960})==='','обычный мотоцикл — прежний облик');
// 4. формула и прототипы по эпохам
[[1937,'f37'],[1955,'f55'],[1962,'f62'],[1970,'f70'],[1975,'f75'],[1979,'f79'],[1986,'f85'],[1996,'f95']].forEach(([y,k])=>{const S={style:'gp1925',b:'b1',y,num:3};
  CK(workKind80(S)===k,'формула '+y+' — '+k);let M=null,e='';try{M=mk(S);}catch(x){e=x.message;}CK(M&&M.F.length>200,k+' строится '+e);
  if(M&&y>=1968){const d=box(M);CK(d.h>0.78,k+': заднее крыло над колёсами (высота '+d.h.toFixed(2)+' м)');}});
CK(workKind80({style:'gp1925',b:'b1',y:1926})==='','гоночная машина 1926 года — прежняя (gp1925)');
[[1955,'p55'],[1966,'p64'],[1971,'p70'],[1985,'p82'],[1996,'p95']].forEach(([y,k])=>{const S={style:'sport',b:'b35',y,mq:'X'};CK(workKind80(S)===k,'прототип '+y+' — '+k);let M=null,e='';try{M=mk(S);}catch(x){e=x.message;}CK(M&&M.F.length>200,k+' строится '+e);});
CK(workKind80({style:'sport',b:'b35',y:1966})==='roadster'||workKind80({style:'sport',b:'b35',y:1966})==='','спортивная машина игрока (без марки соперника) — не прототип');
// 5. грузовик по году
CK(workKind80({style:'truck',b:'b8',y:1940})===''&&workKind80({style:'truck',b:'b8',y:1952})==='truck48'&&workKind80({style:'truck',b:'b8',y:1970})==='cabover'&&workKind80({style:'truck',b:'b86',y:1963})==='cabover','грузовик: до 1946 — прежний, 1947–1964 — «Big Job», с 1965 — кабина над мотором');
// 6. простая детализация (гонка, завод) — все облики строятся
let lo=0,loBad=[];const ALL=REF.map(r=>({style:'sedan',b:r[0],y:r[1]})).concat(MIL.map(r=>({style:'truck',b:r[0],y:r[1],cc:r[2]})),[{style:'gp1925',b:'b1',y:1990},{style:'sport',b:'b35',y:1984,mq:'X'},{style:'moto',b:'mb4',y:1958}]);
ALL.forEach(S=>{try{const M=carModel(Object.assign({key:'lo'+Math.random(),color:'#335',lod:'lo'},S));if(M.F.length>50)lo++;else loBad.push(S.b);}catch(x){loBad.push(S.b+' '+x.message);}});MLOD=1;
CK(!loBad.length,'простая детализация: строится '+lo+' из '+ALL.length+' '+loBad.join(', '));
// 7. легенды по паспорту (8.46, п. 5 и 7): размеры модели — по паспорту; легенды одного кузова различаются; снимок своего поколения ±2
{let n=0,fit=0,same=[];const boxes={};const ids=Object.keys(LEGEND_LOOK80).filter(id=>LEGEND_LOOK80[id].len&&LEGEND_BY[id]);
  ids.forEach(id=>{const L=LEGEND_BY[id],P=LEGEND_LOOK80[id];const md=Object.assign({},L.d,{legend:id,paint:'#335'});let sp=null;try{sp=modelSpec(md,0,L.y,{});}catch(e){return;}
    if(!sp.lg||sp.style==='moto')return;n++;const M=mk(sp),d=box(M);boxes[id]=[L.d.b,d,M.b81||''];/* 0.81 · 3D: разный вид облика (b81) — разные модели, даже при близких габаритах */if(Math.abs(d.l*1000/P.len-1)<0.1&&(!P.hgt||Math.abs(d.h*1000/P.hgt-1)<0.12))fit++;});
  CK(n>=60&&fit>=n*0.85,'легенды с паспортом: длина и высота модели — по паспорту у '+fit+' из '+n);
  const ks=Object.keys(boxes);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=boxes[ks[i]],b=boxes[ks[j]];if(a[0]!==b[0]||a[2]!==b[2])continue;const P=LEGEND_LOOK80[ks[i]],Q=LEGEND_LOOK80[ks[j]];
    if(P.len===Q.len&&P.hgt===Q.hgt)continue;   // одна и та же машина у двух героев
    if(Math.abs(a[1].l/b[1].l-1)<0.02&&Math.abs(a[1].h/b[1].h-1)<0.02&&Math.abs(a[1].w/b[1].w-1)<0.02)same.push(ks[i]+'='+ks[j]);}
  CK(!same.length,'легенды одного кузова не совпадают по облику: '+(same.slice(0,5).join(', ')||'совпадений нет'));
  const ph=Object.keys(LEGEND_LOOK80).filter(id=>LEGEND_LOOK80[id].ph);CK(ph.length>=80&&ph.every(id=>PHOTO_FILE['L80 '+id]&&allTitles().includes('L80 '+id)),'снимок своего поколения — у '+ph.length+' легенд, все в списке фото');
  const cr=LEGEND_LOOK80.ty_crown||{};CK(cr.len&&cr.ph&&/Crown/.test(PHOTO_FILE['L80 ty_crown']||''),'«Краун»: размеры по паспорту и снимок '+(PHOTO_FILE['L80 ty_crown']||'—'));}
// 8. стиль марки и видимые узлы
{const S0={style:'sedan',b:'b70',y:1966};const f=x=>mk(Object.assign({},S0,x)).F.length;CK(f({bs:'split+s'})!==f({bs:'bars'})&&f({vis:'v021'})>f({vis:'v000'}),'стиль марки и видимые узлы меняют модель');
  CK(visParts80({e:{name:'Малолитражный 4 цил. сзади, 21 л.с.'},w:{grip:1.2}},21)==='v100'&&visParts80({e:{name:'V8'},w:{grip:1.6}},300)==='v021','видимые узлы: мотор сзади, сильный мотор, широкие шины');}
console.log('look80: проверок '+(ok+bad)+', ошибок: '+bad);
`);
