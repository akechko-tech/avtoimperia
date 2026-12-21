// 0.82 (82.12): грузовой рынок после 1950 года — покупателей не больше, чем в истории, работа и эталоны по годам, мощность на тонну
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,t)=>{console.log((c?'  ок: ':'ПРОВАЛ: ')+t);c?ok++:bad++;};
START1895=false;newGame('custom','it','','normal','Т',{y0:1980});const s=G;s.m=5;s.pending=[];s.age82=1;
const run=(c,y)=>{s.y=y;const z=mkCountry(c,s,[]).segs.truck,k=12/SEASON[5];return {h:segAnnual(c,'truck',s),v:(z.riv||z.inc)*k,p:truckPool(c,s)*k};};
{let w=0,at='',room=0;for(const c of ['us','uk','de','fr','it','jp','se'])for(const y of [1955,1965,1975,1985,1995]){const r=run(c,y),e=Math.abs(r.v/r.h-1);if(e>w){w=e;at=c+' '+y;}if(y>=1965)room=Math.max(room,r.p/r.h);}
  CK(w<.13,'мир без игрока продаёт столько же, сколько в истории: худшее расхождение '+Math.round(w*100)+' % ('+at+')');CK(room<1.4,'с 1965 года желающих купить — не больше чем в '+room.toFixed(2)+' раза против проданных (было до 6)');}
{s.y=1980;s.age82=mi(s);const p0=truckPool('it',s);s.age82=1;CK(p0/truckPool('it',s)>2,'старая партия до перехода — прежний запас, после — втрое меньше');}
{s.y=1945;CK(trkF82(s)===0&&truckPool('us',s)===truckPool82raw('us',s)&&trkLift82('us',s)===0&&kappa('us','truck',s)>-50,'до 1950 года ничего не меняется');}
{s.y=1980;const sh=truckUseSh('us',s),e=truckUseSh('it',s),q=o=>TRK82_W.reduce((a,u)=>a+o[u],0);CK(sh.van/q(sh)>.8&&e.van/q(e)<.45&&e.bulk/q(e)>.12,'США 1980 — до тонны '+Math.round(100*sh.van/q(sh))+' %, Италия — '+Math.round(100*e.van/q(e))+' %, магистраль — '+Math.round(100*e.bulk/q(e))+' %');}
{const PT=prefP('truck','it',s),mk=(b,e)=>({...truckRef('haul',1980,'it'),ref:0,rl:0,b,e,id:-1}),q=(md,u)=>{const r=truckRef(u,1980,'it');return truckCost(md,u,'it',s,PT*payK(md)).cpk/truckCost(r,u,'it',s,PT*payK(r)).cpk;};
  CK(q(mk('b86','e48'),'bulk')>2.5,'тягач с мотором малолитражки (50 л. с.) — тонно-километр в '+q(mk('b86','e48'),'bulk').toFixed(1)+' раза дороже эталона');
  CK(q(mk('b86','e56'),'bulk')<1.1,'тягач с дизелем 350 л. с. — наравне с эталоном');
  CK(q(mk('b94','e57'),'haul')<1.1&&q(mk('b93','e61'),'haul')>1.6,'между городами — семитонка, а не двухтонка');
  CK(q(mk('b7','e61'),'city')>q(mk('b93','e61'),'city'),'кузов 1910 года в 1980-м хуже нового двухтонного: '+q(mk('b7','e61'),'city').toFixed(2)+' против '+q(mk('b93','e61'),'city').toFixed(2));
  CK(TRUCK_USE.haul.s===2.6&&TRUCK_USE.bulk.d===120,'числа работ после расчёта — на месте');}
{for(const id of ['b93','b94']){const b=byId(BODIES,id);CK(b&&b.y===1959&&b.note&&kindBodyOk('truck',b),b.name+' — в каталоге с 1959 года');let a='';try{a=carSVG({...autoDesign('truck',s),b:id});}catch(e){a='';}CK(/<svg|<path/.test(a),b.name+' — рисунок есть');}}
{const md={...autoDesign('truck',s),b:'b86',e:'e48',id:901,name:'Т',status:'prod',launched:mi(s),price:30000,totalSold:0,made:0,vol:10,useD:{}};CK(/Мотор слаб для такого груза/.test(truckHint(md,s)),'карточка: слабый мотор — с причиной и нужной мощностью');}
{const a=autoDesign('truck',s);CK(byId(BODIES,a.b).y>=1940,'подбор грузовика 1980 года — кузов «'+byId(BODIES,a.b).name+'»');}
console.log(bad?'ЕСТЬ ПРОВАЛЫ: ok '+ok+', провалов '+bad:'ВСЁ В ПОРЯДКЕ: ok '+ok+', провалов 0');if(bad)process.exitCode=1;
`);
