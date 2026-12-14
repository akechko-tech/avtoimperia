// 0.81 · экономика, П-2 8.23 п. 6 — трёхколёсный грузовичок как вид техники (research/0.81/econ/trikes81.tsv).
//   node game/test/tri81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};seed(3);
  CK(KIND_NAME.tri==='Трёхколёсный грузовичок'&&KIND_GRP.cargo.kinds.includes('tri'),'вид есть в группе «Грузовик»');
  CK(kindIsTruck('tri')&&TUSE.includes('tri')&&TRUCK_USE.tri.own,'грузовой вид со своей работой и своим рынком');
  START1895=false;newGame('custom','jp','','normal','Т',{y0:1949});const s=G;s.m=5;
  const P=jobOwnPool('tri','jp',s)*12/SEASON[s.m];CK(P>20000&&P<35000,'Япония 1949: рынок ~27,5 тыс. в год ('+Math.round(P)+')');
  CK(jobOwnPool('tri','us',s)===0,'в США рынка нет');
  const r=rivalCar('tri',1949,'jp');CK(/Mazda/.test(r[1])&&byId(BODIES,r[2].b).kind==='tri','эталон Японии 1949 — Mazda на трёхколёсном кузове ('+r[1]+')');
  const rd=rivalCar('tri',1952,'de');CK(/Tempo|эталон|Hanseat/i.test(rd[1])||refRow80('tri',1952,'de'),'ФРГ 1952 — свой эталон');
  // модель-трёхколёсник продаётся в Японии 1955 года
  s.y=1955;s.m=4;const md={...s.models[0],...autoDesign('tri',s,null,{cap:1}),id:-21,name:'проба',status:'prod',stock:0};md.price=Math.round(refPrice(md,s));s.models=[md];let D=null;try{D=demandAll(s);}catch(e){console.log(e.stack);}
  const n=D&&D.by&&D.by[-21]?Object.values(D.by[-21]).reduce((a,x)=>a+(+x||0),0):0;CK(n>0,'трёхколёсник 1955 года находит покупателя в Японии ('+Math.round(n)+' в месяц, рынок '+Math.round(jobOwnPool('tri','jp',s))+')');
  CK(byId(BODIES,md.b).kind==='tri','помощник собирает трёхколёсник на трёхколёсном кузове');
  CK(jobsOf(md).length===1&&jobsOf(md)[0]==='tri','работа трёхколёсника — только развозка на трёх колёсах');
  CK(tabAt(TRI_MKT81.jp,1960)===283993&&tabAt(TRI_MKT81.jp,1975)===0,'пик 1960 года и конец в 1974-м');
  console.log((bad?'ПРОВАЛОВ '+bad:'ok')+' · tri81 '+ok+'/'+(ok+bad));if(bad)process.exitCode=1;
}`);
