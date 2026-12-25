// 0.83 (83.16 пп. 5–8, 83.29 пп. 2 и 8, 83.12): приказы, занятый бокс, быстрейшие боксы, авиакомпания при плане.   node game/test/team83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const team=(id,y,n)=>{const rc=RC83(id,y)||RACES.find(r=>r.key===id);const md=LEAD83(rc);const D=DRIVERS.filter(d=>d.sk>0.7).slice(0,n);SEED(4);startRace({rc:Object.assign({},rc),mode:'manage',entries:D.map(d=>({drv:d.id,car:md.id,md,prep:3,tyre:'hard',gear:0}))});return R;};
  let okk=false;try{team('indy',1968,3);okk=R.team.length===3;}catch(e){console.log(e.message);}CK(okk,'команда из трёх машин на старте');const T=R.trk,a=R.team[0],b=R.team[1];
  ordGive83(a,'pit');CK(a.ord83.at===a.lap+1,'1968, овал: приказ — табличкой, со следующего круга');R.rc.y=1990;ordGive83(b,'hold');ordTick83();CK(b.hold83===true,'1990: радио — сразу');R.rc.y=1968;
  let n=0,wait=0;const seen={};GO83(420,()=>{for(const c of R.team){if(c.pitRail===1&&c.vx<0.5)wait+=1/30;if(c.pitRail&&!seen[c.num]){seen[c.num]=c.lap;}}if(R.cars.filter(c=>c.fin===null&&!c.dnf).length<2)return false;});console.log('  круги заезда: '+JSON.stringify(seen)+', ожидание '+wait.toFixed(1)+' с');
  CK(wait<4,'свои машины друг друга не ждут');const q=pitBest83();CK(q&&q.t>5&&q.n,'быстрейшие боксы: '+(q&&q.n+' '+q.t.toFixed(1)));R=null;
  const h1=pitHand83(DRIVERS.slice().sort((x,y)=>y.sk-x.sk)[0]),h2=pitHand83(DRIVERS.slice().sort((x,y)=>x.sk-y.sk)[0]);CK(h1.in>h2.in&&h1.out>h2.out,'рука пилота: '+h1.in+'/'+h1.out+' против '+h2.in+'/'+h2.out);
  LOAD('faw-1962-05');let s=G;delete s.al80;CK(planOn(s),'Первый автозавод: план');CK(!alOpen80(s)&&!alCardHTML80(s),'авиакомпании при плане нет');s.al80={n:'Авиалинии',cap:328000,t:0,pay:0.5,pr:0,tot:0};const c0=s.cash;alTick80(s);CK(!s.al80&&s.cash===c0+328000,'прежняя авиакомпания — вложенное вернулось');
  END('team83');}`);
