// 0.88 (88.10), замер, не набор: не стал ли путь гонщика слишком лёгким — доля побед и среднее место в расчёте без руля на своей машине с доводкой «2 из 2»
// (партии автора ms-1903-08, ms-1905-07, ms-1906-05; все гонки года, куда машину пускают; 300 расчётов на гонку).
// node test/zamer88-tunewin.js   · для сравнения с прежним кодом: SRC=<папка прежних src/js> node test/zamer88-tunewin.js
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
let W=0,N=0,P=0,F=0;
for(const sv of ['ms-1903-08','ms-1905-07','ms-1906-05'])for(const full of [0,1]){let w=0,n=0,p=0,f=0,nr=0;const s=LOAD(sv);if(full){const C=s.racer.car;C.u={e:2,g:2,c:2,k:2,w:2,b:2};C.md=Object.assign({},C.md,{u84:C.u});}else{const C=s.racer.car;C.u={};C.md=Object.assign({},C.md,{u84:{}});}
 for(const rc of RACES.filter(r=>r.y===s.y&&!r.match&&!r.dx&&!isMoto(aiCarMd(r.y,r))&&['road','circuit','hill','sprint','rally','oval','endurance'].includes(r.t)).slice(0,14)){let okR=1;
  for(let i=0;i<300&&okR;i++){SEED(100+i*13);try{const C=calc84({rc,mode:'calc',racer:1,entries:[{drv:'me',md:s.racer.car.md,prep:1,tyre:'hard',gear:0,works:''}]});const me=C.res.find(r=>r.you);n++;if(!me.dnf){f++;p+=me.pos/C.res.length;if(me.pos===1)w++;}}catch(e){okR=0;}}nr+=okR;}
 console.log(sv,full?'доводка 2 из 2':'без доводки   ','гонок',nr,'расчётов',n,'побед %',(w/n*100).toFixed(1),'финишей %',(f/n*100).toFixed(1),'ср. место (доля поля)',(p/f).toFixed(3));}
}`);
